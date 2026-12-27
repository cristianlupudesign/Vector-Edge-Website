#!/usr/bin/env node
/*
  Vector Edge brand kit renderer.
  Usage:  node build.js            (all designs)
          node build.js card flyer (only files whose name contains a term)

  Each brand-kit/src/*.html declares how it is output with meta tags:
    <meta name="ve:kind"  content="print">    -> print/<name>.pdf, one PDF page per .page
    <meta name="ve:page"  content="91mm 61mm"> (print only: PDF page size incl. bleed)
    <meta name="ve:kind"  content="image">    -> artwork/<name>-<n>.png per .page
    <meta name="ve:scale" content="1">        (image only: device scale factor; 3.125 = 300dpi)
    <meta name="ve:transparent" content="1">  (image only: transparent background, for DTF/vinyl)
  Every file also gets previews/<name>-<n>.png for the catalogue.
    <meta name="ve:previews" content="none">  (no previews: the pictures are their own)
    <meta name="ve:previews" content="900 name name">  (only the pages with these data-names, 900 px on the long edge, no background)
*/
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const outs = (base) => ({ print: path.join(base, 'print'), image: path.join(base, 'artwork'), preview: path.join(base, 'previews') });
// Pieces that load assets/owner.js are built twice: with [placeholders] into the kit, and with the owner's name and
// address (assets/private/owner.js, git-ignored) into private/ (git-ignored).
const HAS_OWNER = fs.existsSync(path.join(ROOT, 'assets/private/owner.js'));
const PASSES = [{ out: outs(ROOT), query: '' }, ...(HAS_OWNER ? [{ out: outs(path.join(ROOT, 'private')), query: '?owner' }] : [])];
PASSES.forEach((s) => Object.values(s.out).forEach((d) => fs.mkdirSync(d, { recursive: true })));

const terms = process.argv.slice(2);
const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.html'))
  .filter((f) => !terms.length || terms.some((t) => f.includes(t))).sort();

function meta(html, name) {
  const m = html.match(new RegExp(`<meta\\s+name="ve:${name}"\\s+content="([^"]*)"`, 'i'));
  return m ? m[1] : null;
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await window.VE_READY;       // pieces that measure their words before they draw them
    await Promise.all([...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })));
  });
}

(async () => {
  const browser = await chromium.launch();
  for (const f of files) for (const { out: OUT, query } of PASSES) {
    const name = f.replace(/\.html$/, '');
    const html = fs.readFileSync(path.join(SRC, f), 'utf8');
    const stock = [...new Set((html + (/43-seasonal-art/.test(html) ? "'../assets/stock/shopfront-day.jpg' '../assets/stock/shopfront-evening.jpg'" : '')).match(/assets\/stock\/[\w.-]+/g) || [])].filter((s) => !fs.existsSync(path.join(ROOT, s)));
    if (stock.length) { console.warn(`! ${f}: not rebuilt, missing ${stock.join(', ')} (see assets/STOCK.md)`); continue; }
    const kind = meta(html, 'kind') || 'print';
    if (query && !/assets\/owner\.js/.test(html)) continue;
    const url = 'file://' + path.join(SRC, f) + query;

    // Measure pages at 1x
    const probeCtx = await browser.newContext({ viewport: { width: 1600, height: 1200 } });
    const probe = await probeCtx.newPage();
    await probe.goto(url); await settle(probe);
    const sizes = await probe.$$eval('.page', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height }; }));
    await probeCtx.close();
    if (!sizes.length) { console.warn(`! ${f}: no .page elements`); continue; }

    if (kind === 'print') {
      const size = meta(html, 'page');
      if (!size) { console.warn(`! ${f}: missing ve:page`); continue; }
      const [w, h] = size.split(/\s+/);
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await p.goto(url); await settle(p);
      await p.addStyleTag({ content: `@page { size: ${w} ${h}; margin: 0; } html,body{padding:0!important;gap:0!important;display:block!important;background:none!important}` });
      await p.pdf({ path: path.join(OUT.print, name + '.pdf'), width: w, height: h, printBackground: true, preferCSSPageSize: true });
      await ctx.close();
      console.log(`pdf  ${name}.pdf (${sizes.length}p, ${w} x ${h})`);
    } else {
      const scale = parseFloat(meta(html, 'scale') || '1');
      const transparent = meta(html, 'transparent') === '1';
      const ctx = await browser.newContext({ deviceScaleFactor: scale, viewport: { width: 1600, height: 1200 } });
      const p = await ctx.newPage();
      await p.goto(url); await settle(p);
      // whole pixels: the screen padding is in mm and put every picture 1 px over its size
      await p.addStyleTag({ content: 'html,body{padding:0!important;gap:0!important;margin:0!important;display:block!important} .screen-label{display:none!important}' });
      if (transparent) await p.addStyleTag({ content: 'html,body{background:transparent!important}' });
      const els = await p.$$('.page');
      for (let i = 0; i < els.length; i++) {
        const label = await els[i].getAttribute('data-name');
        const out = path.join(OUT.image, `${name}${label ? '-' + label : els.length > 1 ? '-' + (i + 1) : ''}.png`);
        await els[i].screenshot({ path: out, omitBackground: transparent });
      }
      await ctx.close();
      console.log(`png  ${name} x${els.length} @${scale}x${transparent ? ' transparent' : ''}`);
    }

    // Previews (max ~1600px on the long edge; ve:previews can turn them off or pick the pages)
    const [long, ...only] = (meta(html, 'previews') || '1600').split(/\s+/);
    if (long === 'none') continue;
    const maxDim = Math.max(...sizes.map((s) => Math.max(s.w, s.h)));
    const dsf = Math.min(2, parseFloat(long) / maxDim);
    const pctx = await browser.newContext({ deviceScaleFactor: dsf, viewport: { width: 1600, height: 1200 } });
    const pp = await pctx.newPage();
    await pp.goto(url); await settle(pp);
    if (only.length) await pp.addStyleTag({ content: 'html,body{background:transparent!important}' });
    const pels = await pp.$$('.page');
    for (let i = 0; i < pels.length; i++) {
      const label = only.length ? await pels[i].getAttribute('data-name') : i + 1;
      if (only.length && !only.includes(label)) continue;
      await pels[i].screenshot({ path: path.join(OUT.preview, `${name}-${label}.png`), omitBackground: only.length > 0 });
    }
    await pctx.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
