// Export the flat door magnet artwork as transparent PNGs trimmed to the cut line (no bleed),
// for photo mockups. Run from brand-kit/:  node tools/export_magnet_png.js
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const root = path.resolve(__dirname, '..');
  const b = await chromium.launch();
  const ctx = await b.newContext({ deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('file://' + path.join(root, 'src/50-magnet-flat.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: 'html,body{background:transparent!important} .page{background:transparent!important}' });
  // clip the artwork to the trim outline (the cut line), not the bleed outline
  await p.evaluate(() => {
    document.querySelectorAll('.page[data-mode="art"]').forEach((pg) => {
      const side = pg.dataset.side;
      const d = rounded(shape(side), 0);
      pg.querySelector('clipPath path').setAttribute('d', d);
    });
  });
  await p.waitForTimeout(200);
  const pages = await p.$$('.page[data-mode="art"]');
  for (const el of pages) {
    const side = await el.getAttribute('data-side');
    const name = side === 'os' ? 'offside' : 'nearside';
    await el.screenshot({ path: path.join(root, `artwork/shapes/magnet-flat-${name}.png`), omitBackground: true });
  }
  await b.close();
})();
