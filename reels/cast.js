// node cast.js  -> out/character-options.png (three candidates) and out/character-at-work.png (the offcut in six reels)
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 3540, height: 3000 } }); p.on('pageerror', e => console.log('ERROR', e.message)); p.on('requestfailed', r => console.log('MISSING', r.url()));
  await p.goto('file://' + path.join(__dirname, 'cast.html')); await p.evaluate(() => window.ready); for (const [k, f] of [['options', 'character-options'], ['six', 'character-at-work']]) await p.locator('#' + k).screenshot({ path: path.join(__dirname, `out/${f}.png`) }); await b.close(); })();
