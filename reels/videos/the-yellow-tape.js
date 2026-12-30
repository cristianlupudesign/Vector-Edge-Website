/* The yellow tape: the offcut marks a toolbox and thinks it is the only one. Every box has one. Then a name goes on. */
window.VIDEO = (() => {
  const { io, mix, key, spring, blink, hop, pull, tape, arrive, smear, film, cv } = LIB, K = 1.15, L = 136, R = 1467, PITCH = (R - L) * K, UP = 40, B = 3.1, C = 7.4, END = 11.3, STOP = [.3, .92, 1.5, 2.04], GO = .36, ALL = 2.62; let plain, words, named;
  const Q = .9, WX = 800 - 797 * Q, WY = 432 - 490 * Q, RECT = [120, 435, 840, 366], MID = [540, 742], LID = [540, 302];
  const get = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => x(new Error('missing ' + s)); i.src = s; });
  const letters = g => { g.save(); g.translate(540 - 800 * K, -UP); g.scale(K, K); g.drawImage(words, WX, WY, 1600 * Q, 880 * Q); g.restore(); };
  function tile(g, i, x) { g.save(); g.translate(x + 540, -UP); if (i % 2) g.scale(-1, 1); g.beginPath(); g.rect(-PITCH / 2 - .6, 0, PITCH + 1.2, 1300); g.clip(); const m = (L + R) / 2 * K; g.drawImage(plain, -m, 0, 1600 * K, 880 * K); g.translate(0, 2 * 880 * K); g.scale(1, -1); g.drawImage(plain, -m, 0, 1600 * K, 880 * K); g.restore(); }
  // each box has its own: how it sits, and how it feels about it
  const WHO = [{}, { bend: .16, look: [-.8, 0], x: 24 }, { flip: -1, brow: 1, x: -30, y: -14 }, { lid: 1, squash: .5, x: 10 }, { bend: -.2, brow: -1, look: [.7, -.4], y: -20 }, { flip: -1, lid: .34 }, { squash: -.3 }, { flip: -1, bend: .2 }];
  const him = (g, i, { x = 0, y = 0, ...o } = {}) => { const { x: a = 0, y: b = 0, ...w } = WHO[i]; CAST.offcut(g, { s: 2.1, ...w, ...o, x: MID[0] + a + x, y: MID[1] + b + y }); };
  const at = t => STOP.reduce((p, s) => p + io((t - s) / GO), 0);
  // all of them at once: two to a row
  function wall(g, t) { const k = 540 / (R - L), h = 880 * k; g.fillStyle = '#00205C'; g.fillRect(0, 0, 1080, 1204); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = c * 540, y = r * h; g.save(); g.beginPath(); g.rect(x + (c ? 5 : 0), y + (r ? 5 : 0), 540 - 5, h - 5); g.clip(); g.translate(x + 270, y); if (c) g.scale(-1, 1); g.drawImage(plain, -(L + R) / 2 * k, 0, 1600 * k, h); g.restore();
      const i = (r * 2 + c) % 8, d = .05 * ((i * 5) % 7), see = key(t, [[.18 + d, 0], [.3 + d, 1], [.95 + d / 2, 1], [1.08 + d / 2, 0]]); CAST.offcut(g, { x: x + 270, y: y + h * .82, s: 1.02, look: [(c ? -1 : 1) * see, 0], bend: (c ? -.16 : .16) * see, lid: blink(t, .1 + d, .98 + d / 2), brow: t > 1.05 + d / 2 ? -1 : null }); } }
  const scenes = [
    { at: 0, reel: { h: 'Mine’s the one with|<b>yellow tape</b>' }, draw(g, t) {
      tile(g, 0, 0); him(g, 0, { squash: key(t, [[.25, 0], [.55, -.3], [2, -.3], [2.3, 0]]) + spring(t, 0, .16, 3, 6), look: [key(t, [[.6, 0], [.75, -.9], [1.15, -.9], [1.3, 0], [2.3, 0], [2.45, 1]]), key(t, [[.6, 0], [.75, -.2], [1.3, -.2]])], lid: Math.max(blink(t, .35, 1.2, 2.3), key(t, [[1.35, 0], [1.55, .36], [2.2, .36], [2.32, 0]])), curl: key(t, [[.25, .3], [.6, .12], [2, .12], [2.3, .3]]), bend: key(t, [[2.3, 0], [2.55, .22]]) }); } },
    { at: B, reel: { h: 'So is that one.|<b>And that one.</b>' }, draw(g, t) {
      if (t >= ALL) return wall(g, t - ALL); const fast = Math.abs(at(t + 1 / 60) - at(t)) > .004; smear(g, fast ? 26 : 1, (k, g) => { const p = at(t + (fast ? (k - .5) / 60 : 0)), a = Math.floor(p); for (const i of [a, a + 1]) if (i < 5) { const x = (i - p) * PITCH; tile(g, i, x); g.save(); g.translate(x, 0); him(g, i, i ? { lid: Math.max(WHO[i].lid || 0, blink(t, STOP[i - 1] + GO + .02)) } : { bend: .22, look: [1, 0] }); g.restore(); } }); } },
    { at: C, reel: { h: 'Put your name|<b>on it</b>' }, draw(g, t) {
      const IN = [.5, 1.1], u = io((t - IN[0]) / (IN[1] - IN[0])), dx = (1 - u) * 1000, edge = RECT[0] + dx, JUMP = [.98, 1.4]; if (u < 1) { tile(g, 0, 0); if (t > IN[0]) arrive(g, RECT, dx, letters, .5); } else { g.drawImage(named, 0, 0); }
      const shove = Math.min(0, edge - (MID[0] + 118)), hit = shove < 0; if (u >= 1 && t < JUMP[1]) tape(g, RECT, 0, { r: 34, flat: .5 });
      if (t < JUMP[0]) him(g, 0, { x: shove, bend: hit ? -.34 : key(t, [[.3, 0], [.5, .16]]), squash: hit ? -.1 : 0, look: [key(t, [[.1, 0], [.35, 1]]), 0], brow: t < .45 ? null : -1, lid: blink(t, .15) });
      else { const from = [MID[0] + Math.min(0, RECT[0] + (1 - io((JUMP[0] - IN[0]) / .6)) * 1000 - MID[0] - 118), MID[1]], p = t < JUMP[1] ? hop(t, ...JUMP, from, LID, -70) : { x: LID[0], y: LID[1], lift: 0 }; CAST.offcut(g, { ...p, s: mix(2.1, 1.3, io((t - JUMP[0]) / .4)), squash: t < JUMP[1] ? -.2 : spring(t, JUMP[1], .6, 3.2, 7), look: [0, key(t, [[1.5, 0], [1.65, .9], [3.1, .9], [3.25, 0]])], brow: t < 2.7 ? -1 : null, lid: blink(t, JUMP[1] + .03, 2.72), curl: .3 }); }
      if (t >= JUMP[1]) tape(g, RECT, pull(t, 1.75, 2.6), { r: 34, flat: .5 }); } },
    { at: END, reel: { kind: 'last', h: 'Send a photo|<b>of your toolbox</b>', t: 'vectoredge.co.uk' }, draw(g, t) {
      g.drawImage(named, 0, -60); CAST.offcut(g, { x: LID[0] - 150 * io((t - 1.35) / .5), y: LID[1] - 60, s: 1.3, look: [key(t, [[1.1, 0], [1.25, -.9], [1.9, -.9], [2.05, 0]]), key(t, [[.45, 0], [.6, .9], [1.8, .9], [2, 0]])], lid: Math.max(blink(t, .3, 2.05), key(t, [[2.2, 0], [2.4, .34]])), bend: key(t, [[1.3, 0], [1.45, -.2], [1.8, -.2], [2, 0]]) }); } }
  ];
  const sounds = [{ kind: 'squeak', t: .3 }, { kind: 'squeak', t: 2.35, size: .8 }, ...STOP.map(t => ({ kind: 'slide', t: B + t, dur: GO, size: 1.3 })), ...STOP.map(t => ({ kind: 'pat', t: B + t + GO - .04, size: .6 })), ...[0, 1, 2, 3].map(i => ({ kind: 'squeak', t: B + ALL + .2 + i * .09, size: .6, up: i % 2 ? 1 : -1 })), { kind: 'slide', t: C + .5, dur: .6 }, { kind: 'squeak', t: C + .84, up: -1 }, { kind: 'pat', t: C + 1.1 }, { kind: 'snap', t: C + 1.4, size: .4 }, { kind: 'tape', t: C + 1.75, dur: .95 }, { kind: 'squeak', t: END + 1.38, size: .6 }];
  async function ready() {
    plain = await get('brand/toolbox-plain.jpg'); const full = await get('brand/toolbox.jpg'); words = cv(1600, 880); const g = words.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.save(); g.beginPath(); g.rect(440, 490, 710, 330); g.clip(); g.drawImage(full, 0, 0); g.restore();
    const d = g.getImageData(440, 490, 710, 330); for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = Math.max(0, Math.min(255, (Math.max(d.data[i], d.data[i + 1], d.data[i + 2]) - 66) * 2.6)); g.clearRect(0, 0, 1600, 880); g.putImageData(d, 440, 490);
    named = PICS.layer(g => { tile(g, 0, 0); letters(g); });
  }
  return film({ dur: 14.3, scenes, sounds, ready, drive: 1.6 });
})();
