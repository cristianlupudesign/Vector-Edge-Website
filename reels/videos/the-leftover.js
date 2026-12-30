/* The leftover: what the offcut is and what it wants. A scrap of yellow wants to be on the van, but it says nothing, so it comes off. */
window.VIDEO = (() => {
  const { io, mix, key, spring, blink, strip, hop, film } = LIB, YE = '#E5E521', SHEET = [70, 96, 940, 590], BORN = [742, 646], B = 3.3, C = 6.9, END = 10.6, LET = 1.62; let mat, word, waste, wide, near, SPOT;
  const cut = g => PICS.T(g, 'OPEN', 540, 366, '700 318px Barlow', YE, 'center');
  const scenes = [
    { at: 0, reel: { h: 'Every job leaves|<b>a bit over</b>', cap: 'Example design' }, draw(g, t) {
      g.drawImage(mat, 0, 0); g.save(); g.shadowColor = 'rgba(0,10,40,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.drawImage(word, 0, 0); g.restore();
      const off = .16 + 1.02 * Math.max(0, t) ** 1.25 / 1.25, up = t > 2.92, p = up ? hop(t, 2.92, 3.34, BORN, [1250, 560], -170) : { x: BORN[0], y: BORN[1], lift: 0 };
      CAST.offcut(g, { ...p, s: 2.05, eyes: t > 1.45 ? 1 : 0, curl: key(t, [[1.2, .02], [1.6, .3]]), lid: Math.max(key(t, [[1.62, 1], [1.8, 0]]), blink(t, 1.95)), squash: key(t, [[1.45, 0], [1.62, .3], [1.85, -.12], [2, 0], [2.72, 0], [2.9, .5], [3, -.4]]), look: [key(t, [[1.8, 0], [2.05, 0], [2.17, -.9], [2.42, -.9], [2.55, .9]]), key(t, [[2.05, 0], [2.17, -.9], [2.42, -.9], [2.55, -.1]])], bend: key(t, [[2.05, 0], [2.2, -.12], [2.42, -.12], [2.6, .22], [2.9, -.1]]) });
      strip(g, waste, SHEET, off, { a: -.42, r: 40, k: .8, back: '#C9C935' }); } },
    { at: B, reel: { h: 'This one wants|<b>to go on the van</b>' }, draw(g, t) {
      g.drawImage(wide, 0, 0); // along the bottom of the van first, then up: it never crosses the phone number
      const LAND = .86, p = t < LAND ? { x: mix(-110, SPOT[0], io((t - .04) / .5)), y: mix(700, SPOT[1], io((t - .5) / (LAND - .5))), lift: 1 - io((t - .7) / (LAND - .7)) } : { x: SPOT[0], y: SPOT[1], lift: 0 };
      CAST.offcut(g, { ...p, s: 1.3, squash: t < LAND ? -.2 : spring(t, LAND, .7, 3.2, 7) + key(t, [[1.3, 0], [1.6, -.22]]), look: [key(t, [[0, .9], [LAND, 0], [1, -1], [1.7, -1], [1.85, 0]]), key(t, [[1, 0], [1.1, .3], [1.7, .3], [1.85, -.2]])], bend: key(t, [[0, .2], [LAND, 0], [1, -.14], [1.65, -.14], [1.85, .04]]), lid: Math.max(blink(t, LAND + .04, 2.5), key(t, [[1.85, 0], [2.05, .34]])), curl: key(t, [[1.6, .3], [1.9, .12]]) }); } },
    { at: C, reel: { h: 'It says nothing,|<b>so it comes off</b>' }, draw(g, t) {
      g.drawImage(wide, 0, 0); if (t < LET) { const pull = key(t, [[.45, 0], [.8, .4], [.95, .3], [LET, 1]]);
        CAST.offcut(g, { x: SPOT[0], y: SPOT[1], s: 1.3, squash: mix(-.22, -1.4, pull), bend: mix(.04, .5, pull), lid: key(t, [[.3, .34], [.42, 0]]), look: [key(t, [[.3, 0], [.45, .8], [.7, .8], [.85, -.8]]), key(t, [[.3, -.2], [.45, -.9], [.7, -.9], [.85, .5]])], brow: t < .4 ? null : -1, curl: key(t, [[.3, .12], [.5, .42], [.8, .1]]) }); }
      else { const u = (t - LET) / .42; if (u < 1) CAST.offcut(g, { x: SPOT[0] + 420 * u, y: SPOT[1] - 40 - 330 * u + 130 * u * u, s: 1.3, turn: .4 + 2.4 * u, squash: -.5 * (1 - u), brow: -1, lift: .9 }); } } },
    { at: END, reel: { kind: 'last', h: 'Send a photo|<b>of your van</b>', t: 'vectoredge.co.uk' }, draw(g, t) {
      g.drawImage(near, 0, 0); CAST.offcut(g, { x: 792, y: 664 + spring(t, 0, 5, 3, 5), s: 1.25, turn: -.24 + spring(t, 0, .12, 2.6, 4), look: [key(t, [[.5, 0], [.65, -.7], [1.6, -.7], [1.8, 0]]), key(t, [[.5, 0], [.65, -1], [1.6, -1], [1.8, 0]])], lid: blink(t, .3, 1.7, 2.4), brow: t < 1.7 ? -1 : null, curl: .3 }); } }
  ];
  const sounds = [{ kind: 'tear', t: 0, dur: 1.25, size: 1 }, { kind: 'squeak', t: 1.62 }, { kind: 'squeak', t: 2.92, size: 1.2 }, { kind: 'snap', t: B + .86, size: .5 }, { kind: 'stretch', t: C + .5, dur: LET - .5, size: 1 }, { kind: 'snap', t: C + LET, size: .9 }, { kind: 'slide', t: C + LET, dur: .4 }, { kind: 'squeak', t: END + .05, up: -1, size: .8 }];
  return film({ dur: 13.7, scenes, sounds, drive: .6, cover: 2.7, ready: async () => {
    mat = PICS.layer(g => { const q = g.createLinearGradient(0, 0, 300, 1204); for (let i = 0; i <= 6; i++) { const e = io(i / 6); q.addColorStop(i / 6, `rgb(0,${Math.round(mix(51, 36, e))},${Math.round(mix(143, 103, e))})`); } g.fillStyle = q; g.fillRect(0, 0, 1080, 1204); });
    word = PICS.layer(cut); waste = PICS.layer(g => { g.fillStyle = YE; g.fillRect(...SHEET); g.globalCompositeOperation = 'destination-out'; cut(g); }); wide = PICS.van(); near = PICS.van({ y0: 330 });
    const m = LIB.cv().getContext('2d'); m.font = '700 140px Barlow'; m.letterSpacing = '-2px'; SPOT = [978 - 560 + m.measureText('KERVO').width + 82, 291]; } });
})();
