// node build-guide.js  -> draws the frames, then vector-edge-reel-rules.pdf, RULES.md and out/pNN.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), at = (...a) => path.join(__dirname, ...a);
(async () => {
  const b = await chromium.launch(); await require('./shoot.js')(b); require('child_process').spawnSync('node', [at('videos/render.js'), 'the-wrong-number', '2.1,5.9,8.3'], { stdio: 'inherit' });
  const p = await b.newPage({ viewport: { width: 1123, height: 794 } }); p.on('pageerror', e => console.log('ERROR', e.message)); p.on('requestfailed', r => console.log('MISSING', r.url())); await p.goto('file://' + at('guide.html'));
  const over = await p.evaluate(() => window.ready); console.log(over.length ? 'Too full: ' + over.join(' | ') : 'All pages fit');
  await p.pdf({ path: at('vector-edge-reel-rules.pdf'), width: '1123px', height: '794px', printBackground: true });
  const R = await p.evaluate(() => window.RULES), plain = t => ['| ' + t.head.join(' | ') + ' |', '|' + t.head.map(() => '---').join('|') + '|', ...t.rows.map(r => '| ' + r.join(' | ') + ' |')].join('\n');
  fs.writeFileSync(at('RULES.md'), '# Vector Edge reel rules\n\nMade by build-guide.js from rules.js and style.js. Change those, not this file. The look comes from the Brand Kit page; the version with pictures is vector-edge-reel-rules.pdf.\n' + R.map(r => `\n## ${r.title}\n\n` + [r.rules.map(x => `- **${x[0]}:** ${x[1]}`).join('\n'), r.table && plain(r.table), r.checks && 'Before it goes out:\n' + r.checks.map(c => `- [ ] ${c}`).join('\n')].filter(Boolean).join('\n\n') + '\n').join(''));
  const pg = await p.$$('.pg'); for (let i = 0; i < pg.length; i++) await pg[i].screenshot({ path: at(`out/p${String(i + 1).padStart(2, '0')}.png`) }); console.log(pg.length, 'pages'); await b.close();
})();
