/* The wrong number: the offcut stands in for the missing last digit. Somebody rings it. The real 9 knocks it off. */
window.VIDEO = (() => {
  const { io, mix, key, spring, blink, film } = LIB, SHORT = '07123 456 78', CAM = { x0: 812, y0: 564, s: 1.85 }, B = 3.3, C = 7.2, END = 11.5, DIAL = .35, STEP = .15; let zoom, near, pre, SLOT;
  const px = x => (x - CAM.x0) * CAM.s, py = y => (y - CAM.y0) * CAM.s, DIGITS = [...SHORT].map((c, i) => [c, i]).filter(([c]) => c !== ' ');
  const him = (g, o) => CAST.offcut(g, { x: SLOT[0], y: SLOT[1], s: 1.2, curl: .26, ...o }), dead = DIAL + 10 * STEP + .12;
  const nine = (g, dx) => { g.save(); g.font = `700 ${98 * CAM.s}px "Barlow Condensed"`; g.fillStyle = '#14233C'; if (dx > .5) { g.shadowColor = 'rgba(0,16,46,.4)'; g.shadowBlur = 4 + dx * .06; g.shadowOffsetY = 2 + dx * .06; } g.fillText('9', px(848 + pre(SHORT)) + dx, py(782)); g.restore(); };
  const scenes = [
    { at: 0, reel: { h: 'One of these|<b>isn’t a number</b>' }, draw(g, t) {
      g.drawImage(zoom, 0, 0); him(g, { lid: t < 1.05 ? 1 : Math.max(key(t, [[1.05, 1], [1.2, .25], [2.45, .25], [2.55, 1]])), look: [key(t, [[1.2, 0], [1.4, -1], [1.75, -1], [1.9, 1], [2.25, 1], [2.4, 0]]), 0], squash: spring(t, 2.55, -.1, 3, 8), curl: key(t, [[1.05, .1], [1.3, .3], [2.45, .3], [2.6, .1]]) }); } },
    { at: B, reel: { h: 'So this call|goes nowhere', t: 'Calling' }, draw(g, t, el) {
      const n = Math.floor((t - DIAL) / STEP); el.querySelector('.k-t').textContent = t < dead ? 'Calling ' + SHORT.slice(0, n < 0 ? 0 : n > 9 ? 12 : DIGITS[n][1] + 1) : 'Number not recognised';
      g.drawImage(zoom, 0, 0); if (n >= 0 && n < 10) { const [c, i] = DIGITS[n]; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#E5E521'; g.fillRect(px(848 + pre(SHORT.slice(0, i))) - 5, py(700), pre(c) * CAM.s + 10, 92 * CAM.s); g.restore(); }
      const hit = dead - .12; him(g, { lid: Math.max(key(t, [[.2, 1], [.35, 0]]), blink(t, hit, 2.72, 3.4)), look: [key(t, [[.35, 0], [.5, -1], [hit, -1], [hit + .12, 0], [2.3, 0], [2.45, 1]]), key(t, [[.35, 0], [hit, 0], [2.3, 0], [2.45, -.9]])], squash: key(t, [[.5, 0], [hit - .1, .3]]) * (t < hit) + spring(t, hit, .8, 3.6, 6), bend: key(t, [[.5, 0], [hit, .22], [hit + .1, 0], [2.3, 0], [2.5, .2]]), brow: t < .6 ? null : -1 }); } },
    { at: C, reel: { h: 'You check it|<b>before we cut it</b>', t: 'On a free mockup' }, draw(g, t) {
      const IN = [.55, .95], u = io((t - IN[0]) / (IN[1] - IN[0])), dx = (1 - u) * 520, hit = .8; g.drawImage(zoom, 0, 0);
      if (t < hit) him(g, { look: [key(t, [[0, 1], [.25, 0], [.5, 1]]), 0], bend: key(t, [[0, .2], [.3, 0], [.6, -.1], [hit, -.3]]), squash: key(t, [[.55, 0], [hit, .4]]), brow: -1, lid: blink(t, .2) });
      if (t > IN[0]) nine(g, dx);
      if (t >= hit) { const f = t - hit; if (f < .9) him(g, { x: SLOT[0] - 70 * f, y: SLOT[1] + 60 * f + 1500 * f * f, turn: -3.1 * f, brow: -1, lift: .7 }); } } },
    { at: END, reel: { kind: 'last', h: 'Send a photo|<b>of your van</b>', t: 'vectoredge.co.uk' }, draw(g, t) {
      g.drawImage(near, 0, 0); CAST.offcut(g, { x: 470, y: 706, s: 1.35, look: [key(t, [[.4, 0], [.55, .8], [1.4, .8], [1.6, 0]]), key(t, [[.4, 0], [.55, -1], [1.4, -1], [1.6, 0]])], bend: key(t, [[.4, 0], [.6, .16], [1.4, .16], [1.65, 0]]), squash: key(t, [[1.5, 0], [1.9, .3]]), lid: Math.max(blink(t, .25, 2.5), key(t, [[1.6, 0], [1.9, .4]])), brow: t < 1.6 ? -1 : null }); } }
  ];
  const sounds = [{ kind: 'squeak', t: 1.08, size: .7 }, ...DIGITS.map(([c], i) => ({ kind: 'key', t: B + DIAL + i * STEP, key: c })), { kind: 'dead', t: B + dead, dur: C - B - dead - .1 }, { kind: 'slide', t: C + .5, dur: .4 }, { kind: 'pat', t: C + .82, size: 1.2 }, { kind: 'squeak', t: C + .84, up: -1 }, { kind: 'pat', t: C + 1.5, size: .4 }];
  return film({ dur: 14.5, scenes, sounds, drive: 1.6, ready: async () => { const m = LIB.cv().getContext('2d'); m.font = '700 98px "Barlow Condensed"'; pre = s => m.measureText(s).width; SLOT = [px(848 + pre(SHORT)) + 64, py(783)]; zoom = PICS.van({ ...CAM, phone: SHORT }); near = PICS.van({ y0: 330 }); } });
})();
