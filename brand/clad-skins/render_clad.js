const { chromium } = require('playwright');
const fs = require('fs');
const D = '/home/user/Vector-Edge-Website/brand/clad-skins/logo';
const P = D.replace('/logo', '/png');
fs.mkdirSync(P, { recursive: true });
const jobs = [
  ['clad-skins-primary', 1200], ['clad-skins-stacked', 1200], ['clad-wordmark', 1200],
  ['clad-skins-primary-reversed', 1200, '#151513'], ['clad-skins-primary-ink', 1200],
  ['clad-skins-1col-ink', 1200], ['clad-skins-1col-white', 1200, '#151513'], ['clad-skins-1col-red', 1200],
  ['clad-icon', 512], ['clad-icon-ink', 512], ['clad-favicon', 32], ['clad-favicon', 180], ['clad-favicon', 512],
  ['clad-avatar', 1080],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const [n, w, bg] of jobs) {
    const s = fs.readFileSync(`${D}/${n}.svg`, 'utf8');
    const vb = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const h = Math.round(w * vb[3] / vb[2]);
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><body style="margin:0;background:transparent">${s.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${h}"`)}</body></html>`);
    const out = `${P}/${n}${n === 'clad-favicon' ? '-' + w : ''}${bg ? '' : ''}.png`;
    await p.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
  }
  // contact sheet for checking
  const items = fs.readdirSync(D).filter(f => f.endsWith('.svg'));
  let h = '<html><body style="margin:0;padding:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;width:1200px;background:#ddd;font:12px monospace">';
  for (const f of items) {
    const dark = /reversed|white/.test(f);
    h += `<div style="background:${dark ? '#151513' : '#F3F0E8'};padding:18px;border-radius:12px;display:grid;place-items:center;min-height:150px;position:relative">${fs.readFileSync(`${D}/${f}`, 'utf8').replace(/width="[\d.]+" height="[\d.]+"/, 'style="max-width:100%;max-height:150px"')}<span style="position:absolute;left:8px;bottom:6px;color:#888">${f}</span></div>`;
  }
  await p.setViewportSize({ width: 1240, height: 900 });
  await p.setContent(h + '</body></html>');
  await p.screenshot({ path: 'clad-sheet.png', fullPage: true });
  await b.close();
})();
