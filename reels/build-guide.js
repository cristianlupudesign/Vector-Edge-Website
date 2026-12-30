// node build-guide.js        -> vector-edge-reel-rules.pdf, RULES.md and out/*.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto('file://' + path.join(__dirname, 'guide.html'));
  const over = await p.evaluate(() => window.ready); console.log(over.length ? 'Too full: ' + over.join(' | ') : 'All pages fit');
  await p.pdf({ path: path.join(__dirname, 'vector-edge-reel-rules.pdf'), width: '1123px', height: '794px', printBackground: true, pageRanges: '1-20' });
  const R = await p.evaluate(() => window.RULES), plain = t => ['| ' + t.head.join(' | ') + ' |', '|' + t.head.map(() => '---').join('|') + '|', ...t.rows.map(r => '| ' + r.join(' | ') + ' |')].join('\n');
  fs.writeFileSync(path.join(__dirname, 'RULES.md'), '# Vector Edge reel rules\n\nMade by build-guide.js from rules.js and style.js. Change those, not this file. The version with pictures is vector-edge-reel-rules.pdf.\n' + R.map(r => `\n## ${r.title}\n\n` + [r.rules.map(x => `- **${x[0]}:** ${x[1]}`).join('\n'), r.table && plain(r.table), r.checks && 'Before it goes out:\n' + r.checks.map(c => `- [ ] ${c}`).join('\n')].filter(Boolean).join('\n\n') + '\n').join(''));
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true }); const pg = await p.$$('.pg'); for (let i = 0; i < pg.length; i++) await pg[i].screenshot({ path: path.join(__dirname, `out/p${String(i + 1).padStart(2, '0')}.png`) }); console.log(pg.length, 'pages'); await b.close();
})();
