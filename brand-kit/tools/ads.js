#!/usr/bin/env node
/*
  Finishing step for the ads. Run after "node build.js 51- 52- 43".
    node tools/ads.js scenes    example designs on stock photos -> assets/stock/scene-*.jpg (needed once, before the build)
    node tools/ads.js private   pictures with the owner's job photos -> digital/private/ads (git-ignored)
    node tools/ads.js export    upload copies (.jpg) of the finished ads -> digital/ads
    node tools/ads.js words     checks the ad words and writes digital/ads/ad-words.json and .md
*/
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), P = (...a) => path.join(ROOT, ...a);
const settle = (p) => p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); });
const mk = (f) => fs.mkdirSync(path.dirname(f), { recursive: true });

async function scenes(b) {
  const p = await (await b.newContext({ deviceScaleFactor: 2, viewport: { width: 2000, height: 1200 } })).newPage();
  await p.goto('file://' + P('src/ads/scenes.html')); await settle(p);
  for (const el of await p.$$('.scene')) { const n = await el.getAttribute('data-out'); await el.screenshot({ path: P(`assets/stock/scene-${n}.jpg`), type: 'jpeg', quality: 90 }); console.log('scene', n); }
}

// the pages with the owner's own job photos: each one saved as a jpg in the git-ignored folder
async function priv(b) {
  let made = 0;
  for (const s of ['1.3333', '1']) {
    const q = await (await b.newContext({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: +s })).newPage();
    await q.goto('file://' + P('src/ads/private.html')); await settle(q);
    for (const el of await q.$$(`[data-scale="${s}"]`)) {
      const d = await el.evaluate((e) => ({ ...e.dataset, w: e.offsetWidth, h: e.offsetHeight })), f = P(`digital/private/ads/${d.dir}/${d.name}.jpg`); mk(f);
      // whole pixels, so 1080 at 1.3333 is saved as exactly 1440
      const r = Math.round(+s * 3) / 3, buf = await el.screenshot({ type: 'png' });
      const out = await q.evaluate(async ([src, w, h]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/jpeg', .88); }, ['data:image/png;base64,' + buf.toString('base64'), Math.round(d.w * r), Math.round(d.h * r)]);
      fs.writeFileSync(f, Buffer.from(out.split(',')[1], 'base64')); made++;
    }
  }
  console.log('private', made);
}

async function exportAll(b) {
  const p = await b.newPage(), dir = P('artwork'), count = {}, bad = [];
  // the browser turns each finished png into a jpg, so nothing extra has to be installed
  const jpg = async (f, to, want, max) => {
    let q = 88, buf, d; const src = 'data:image/png;base64,' + fs.readFileSync(P('artwork', f)).toString('base64');
    do {
      d = await p.evaluate(async ([src, q]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); return [c.toDataURL('image/jpeg', q / 100), c.width + 'x' + c.height]; }, [src, q]);
      buf = Buffer.from(d[0].split(',')[1], 'base64'); q -= 6;
    } while (max && buf.length > max && q > 40);
    if (max && buf.length > max) bad.push('too heavy: ' + to);
    if (d[1] !== want) bad.push(`${to} is ${d[1]}, not ${want}`);
    mk(P('digital/ads', to)); fs.writeFileSync(P('digital/ads', to), buf); const k = path.dirname(to); count[k] = (count[k] || 0) + 1;
  };
  for (const d of ['meta', 'google', 'occasions']) fs.rmSync(P('digital/ads', d), { recursive: true, force: true });
  const SOCIAL = { '4x5': '1440x1800', '1x1': '1440x1440', '9x16': '1440x2560' };
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.png'))) {
    const n = f.slice(0, -4), size = n.match(/\d+x\d+$/); let m;
    if ((m = n.match(/^51-ads-social-(.+)$/))) await jpg(f, `meta/${m[1]}.jpg`, SOCIAL[size] || '1440x1440');
    else if ((m = n.match(/^43b-seasonal-social-(.+)$/))) await jpg(f, `occasions/${m[1]}.jpg`, n.endsWith('story') ? '1080x1920' : '1080x1350');
    else if ((m = n.match(/^52-ads-google-photo-(.+)$/))) await jpg(f, `google/pictures/${m[1]}.jpg`, String(size));
    else if ((m = n.match(/^52-ads-google-banner-(.+)$/))) await jpg(f, `google/banners/${m[1]}.jpg`, String(size), 150 * 1000);
    else if ((m = n.match(/^52-ads-google-(logo-.+)$/))) { const to = P('digital/ads/google/logos', m[1] + '.png'); mk(to); fs.copyFileSync(P('artwork', f), to); count['google/logos'] = (count['google/logos'] || 0) + 1; }
  }
  console.log('export', count); if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1; }
}

function words() {
  const w = require('../src/ads/words.js'), bad = [], len = (s) => [...s].length;
  const max = (t, n, where) => { if (len(t) > n) bad.push(`${where}: ${len(t)} of ${n}: ${t}`); if (/!|—|–|wrap|cheapest|\+ ?VAT|starting at|free fitting|24 hours|no travel charge/i.test(t) || /fitted[^.]*£|£[^.]*fitted/i.test(t)) bad.push(`${where}: word not allowed: ${t}`); };
  for (const s of w.subjects) {
    const g = s.google; if (g.headlines.length !== 15 || new Set(g.headlines).size !== 15) bad.push(s.key + ': needs 15 different headlines'); if (g.descriptions.length !== 4) bad.push(s.key + ': needs 4 descriptions');
    g.headlines.forEach((t) => max(t, 30, s.key + ' headline')); g.descriptions.forEach((t) => max(t, 90, s.key + ' description')); s.paths.forEach((t) => max(t, 15, s.key + ' path'));
    max(s.meta.text.split('\n')[0], 125, s.key + ' meta first line'); max(s.meta.headline, 40, s.key + ' meta headline'); [s.meta.text, s.caption, s.whatsapp].forEach((t) => max(t, 2000, s.key));
  }
  w.callouts.forEach((t) => max(t, 25, 'callout')); w.sitelinks.forEach((l) => { max(l.text, 25, 'sitelink'); max(l.d1, 35, 'sitelink line'); max(l.d2, 35, 'sitelink line'); });
  if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1; return; }
  const link = (l) => `${l.text}\n${l.d1}\n${l.d2}\n${w.site}${l.url}`, later = ' (page exists only after the new website is published)';
  // one flat list for copy buttons
  const items = [
    ...w.subjects.flatMap((s) => [['Google headlines', s.google.headlines.join('\n')], ['Google descriptions', s.google.descriptions.join('\n')], ['Google searches to show for', s.keywords.join('\n')], ['Page to link to', w.site + s.page], ['Facebook and Instagram ad', s.meta.text], ['Facebook and Instagram headline', s.meta.headline], ['Instagram caption', s.caption], ['WhatsApp message', s.whatsapp]].map(([t, text]) => ({ group: s.name, title: `${s.name}: ${t}`, text }))),
    { group: 'All Google ads', title: 'Callouts', text: w.callouts.join('\n') },
    ...w.sitelinks.map((l) => ({ group: 'All Google ads', title: 'Sitelink: ' + l.text + (l.later ? later : ''), text: link(l) })),
    { group: 'All Google ads', title: 'Searches to block', text: w.negatives.join('\n') }, { group: 'All Google ads', title: 'Postcodes close to us', text: w.areas.near.join('\n') }, { group: 'All Google ads', title: 'Towns', text: w.areas.towns.join('\n') }
  ];
  mk(P('digital/ads/ad-words.json')); fs.writeFileSync(P('digital/ads/ad-words.json'), JSON.stringify(items, null, 2) + '\n');
  const li = (a) => a.map((t) => '- ' + t).join('\n');
  const md = ['# Ad words', 'Copy and paste. Every Google line fits the length allowed (headline 30, description 90).', '## Before you start', li(w.notes), '## Areas', '**Postcodes close to us:** ' + w.areas.near.join(', '), '**Towns:** ' + w.areas.towns.join(', '),
    ...w.subjects.flatMap((s) => ['## ' + s.name, '**Page to link to:** ' + w.site + s.page, '**Address shown:** vectoredge.co.uk/' + s.paths.join('/'), '**Searches to show for:** ' + s.keywords.join(', '), '### Google headlines', li(s.google.headlines), '### Google descriptions', li(s.google.descriptions), '### Facebook and Instagram ad', s.meta.text, '**Headline:** ' + s.meta.headline + '  \n**Button:** ' + s.meta.button, '### Instagram caption', s.caption, '### WhatsApp message', s.whatsapp]),
    '## Google callouts', li(w.callouts), '## Google sitelinks', li(w.sitelinks.map((l) => `**${l.text}**: ${l.d1}. ${l.d2}. ${w.site}${l.url}${l.later ? later : ''}`)), '## Searches to block (negative keywords)', w.negatives.join(', ')].join('\n\n') + '\n';
  fs.writeFileSync(P('digital/ads/ad-words.md'), md); console.log('words ok', items.length, 'entries');
}
module.exports = { scenes, settle, mk, P };
if (require.main === module) (async () => {
  const b = await chromium.launch(); const what = process.argv.slice(2);
  try { for (const w of what) await ({ scenes, private: priv, export: exportAll, words }[w])(b); } finally { await b.close(); }
})();
