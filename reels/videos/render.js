// node videos/render.js too-soon            -> out/too-soon.mp4 and out/too-soon-cover.jpg
// node videos/render.js too-soon 0,1.8,3.3  -> only those moments, as out/too-soon-<time>.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), wav = require('./sound.js');
(async () => {
  const [n, only] = process.argv.slice(2), out = f => path.join(__dirname, '..', 'out', f), FPS = 30, b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), tmp = out(`f${n}`); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.log('ERROR', e.message); process.exitCode = 1; }); p.on('requestfailed', r => console.log('MISSING', r.url())); await p.goto('file://' + path.join(__dirname, 'video.html') + '?n=' + n); return [p, await p.evaluate(() => window.ready)]; };
  const shot = async (p, t, f) => { await p.evaluate(t => VIDEO.draw(t), t); await p.screenshot({ path: f, type: 'jpeg', quality: 96 }); };
  if (only) { const [p] = await open(); for (const t of only.split(',')) await shot(p, +t, out(`${n}-${t}.jpg`)); await b.close(); fs.rmSync(tmp, { recursive: true }); return; }
  const pages = await Promise.all([1, 2, 3, 4].map(open)), { dur, sounds, drive, cover = 0 } = pages[0][1], N = Math.round(dur * FPS);
  await Promise.all(pages.map(async ([p], k) => { for (let i = k; i < N; i += 4) await shot(p, i / FPS, path.join(tmp, String(i).padStart(4, '0') + '.jpg')); }));
  await shot(pages[0][0], cover, out(`${n}-cover.jpg`)); await b.close(); fs.writeFileSync(path.join(tmp, 's.wav'), wav(sounds, dur, drive));
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', path.join(tmp, '%04d.jpg'), '-i', path.join(tmp, 's.wav'), '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', String(dur), out(`${n}.mp4`)], { stdio: 'inherit' });
  console.log(r.status === 0 ? `${N} frames, ${dur} s` : 'ffmpeg failed'); fs.rmSync(tmp, { recursive: true });
})();
