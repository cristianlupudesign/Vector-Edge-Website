/* Reel 81, solved with a sticker: five toolboxes, all the same. The offcut is on yours, and then your name is. */
window.VIDEO = (() => {
  const { io, mix, key, spring, blink, tape, pull, arrive, smear, film, cv } = LIB, K = 1.15, L = 136, R = 1467, PITCH = (R - L) * K, UP = 40, B = 3.6, END = 7.4, STOP = [.4, .98, 1.56, 2.14], GO = .4; let plain, words, box, named;
  // the lettering, .9 of its size on the kit's photo, between and just under the latches
  const Q = .9, WX = 800 - 797 * Q, WY = 432 - 490 * Q, RECT = [120, 435, 840, 366];
  const get = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => x(new Error('missing ' + s)); i.src = s; });
  const letters = g => { g.save(); g.translate(540 - 800 * K, -UP); g.scale(K, K); g.drawImage(words, WX, WY, 1600 * Q, 880 * Q); g.restore(); };
  // box number i, every other one turned round so that the picture runs on
  function tile(g, i, x) { g.save(); g.translate(x + 540, -UP); if (i % 2) g.scale(-1, 1); g.beginPath(); g.rect(-PITCH / 2 - .6, 0, PITCH + 1.2, 1300); g.clip(); const m = (L + R) / 2 * K; g.drawImage(plain, -m, 0, 1600 * K, 880 * K); g.translate(0, 2 * 880 * K); g.scale(1, -1); g.drawImage(plain, -m, 0, 1600 * K, 880 * K); g.restore(); }
  const him = (g, o) => CAST.offcut(g, { x: 540, y: 302, s: 1.3, ...o });
  const at = t => STOP.reduce((p, s) => p + io((t - s) / GO), 0);
  const scenes = [
    { at: 0, reel: { h: 'Which toolbox|<b>is yours?</b>' }, draw(g, t) {
      const fast = Math.abs(at(t + 1 / 60) - at(t)) > .004; smear(g, fast ? 26 : 1, k => { const p = at(t + (fast ? (k - .5) / 60 : 0)), a = Math.floor(p); for (const i of [a, a + 1]) if (i < 5) { const x = (i - p) * PITCH; tile(g, i, x); if (i === 4) { g.save(); g.translate(x, 0); him(g, { look: [key(t, [[2.6, -.8], [2.85, 0]]), 0], bend: key(t, [[2.14, -.3], [2.5, -.3], [2.62, .1]]) + spring(t, 2.6, .12, 2.6, 5), lid: blink(t, 2.85, 3.3) }); g.restore(); } } }); } },
    { at: B, reel: { h: 'The one with|<b>your name on it</b>' }, draw(g, t) {
      const u = io((t - .3) / .5), off = pull(t, 1.1, 2); g.drawImage(t < .8 ? box : named, 0, 0); if (t > .3 && t < .8) arrive(g, RECT, (1 - u) * 760, letters, .5); if (t >= .8) tape(g, RECT, off, { r: 34, flat: .5 });
      him(g, { look: [key(t, [[.2, 0], [.4, .8], [.8, 0]]), key(t, [[.2, 0], [.45, .9], [2.5, .9], [2.7, 0]])], squash: spring(t, .8, .25, 3, 7) + key(t, [[.3, 0], [.5, .12], [2.5, .12], [2.7, 0]]), lid: blink(t, .82, 2.55) }); } },
    { at: END, reel: { kind: 'last', h: 'Send a photo|<b>of your toolbox</b>', t: 'vectoredge.co.uk' }, draw(g, t) {
      g.drawImage(named, 0, -60); g.translate(0, -60); him(g, { look: [0, key(t, [[.8, 0], [.95, .9], [1.7, .9], [1.9, 0]])], lid: blink(t, .3, 2.05), curl: key(t, [[1.9, .32], [2.2, .42], [2.6, .32]]) }); } }
  ];
  const sounds = [...STOP.map(t => ({ kind: 'slide', t, dur: GO, size: 1.4 })), ...STOP.map(t => ({ kind: 'pat', t: t + GO - .05, size: .5 })), { kind: 'slide', t: B + .3, dur: .5 }, { kind: 'pat', t: B + .8 }, { kind: 'tape', t: B + 1.1, dur: .95 }];
  async function ready() {
    plain = await get('brand/toolbox-plain.jpg'); const full = await get('brand/toolbox.jpg'); words = cv(1600, 880); const g = words.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.save(); g.beginPath(); g.rect(440, 490, 710, 330); g.clip(); g.drawImage(full, 0, 0); g.restore();
    let d; try { d = g.getImageData(440, 490, 710, 330); } catch (e) { throw new Error('open with --allow-file-access-from-files'); } for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = Math.max(0, Math.min(255, (Math.max(d.data[i], d.data[i + 1], d.data[i + 2]) - 66) * 2.6)); g.clearRect(0, 0, 1600, 880); g.putImageData(d, 440, 490);
    box = PICS.layer(g => tile(g, 0, 0)); named = PICS.layer(g => { tile(g, 0, 0); letters(g); });
  }
  return film({ dur: 10.4, drive: 1.6, scenes, sounds, ready });
})();
