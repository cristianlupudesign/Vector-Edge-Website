/* Reel 23, read it from there: eleven lines get further away and the offcut falls asleep reading them. Then three lines, from the same place. */
window.VIDEO = (() => {
  const { io, mix, key, spring, blink, tape, pull, arrive, strip, film } = LIB, FAR = .62, B = 2.9, END = 7.8, LINES = ['Boilers', 'Bathrooms', 'Radiators', 'Leaks and repairs', 'Landlord checks', 'Power flushing', 'Wet rooms', 'Taps and showers', 'www.kervo.co.uk', '07123 456 789'];
  const cam = v => { const s = 1 / mix(1, 1 / FAR, v); return { s, x0: mix(590, 29, v), y0: mix(275, 20, v) }; }, units = (g, c, f) => { g.save(); g.scale(c.s, c.s); g.translate(-c.x0, -c.y0); f(g); g.restore(); };
  const him = (g, c, o) => units(g, c, g => CAST.offcut(g, { x: 1503, y: 800, s: 1.55, ...o })), far = cam(1), box = [826, 432, 620, 376].map((v, i) => i === 0 ? (v - far.x0) * FAR : i === 1 ? (v - far.y0) * FAR : v * FAR); let bare, many, three, last;
  const scenes = [
    { at: 0, reel: { h: 'How many lines|<b>can you read?</b>' }, draw(g, t) {
      const c = cam(key(t, [[.6, 0], [2.5, 1]])); g.drawImage(PICS.van({ ...c, lines: LINES }), 0, 0); const row = (t * 2.6) % 1;
      him(g, c, { look: [t < 1.9 ? -1 + row * .55 : -.7, key(t, [[0, -.9], [1.9, .8]])], bend: key(t, [[0, -.14], [1.9, -.1], [2.5, .1]]), lid: Math.max(blink(t, .55, 1.15), key(t, [[1.45, 0], [1.75, .55], [1.95, .4], [2.45, 1]])), squash: key(t, [[1.5, 0], [2.6, .5]]), brow: t < 1.5 ? null : t < 2.3 ? -1 : null }); } },
    { at: B, reel: { h: 'Keep three:|<b>name, trade, number</b>' }, draw(g, t) {
      const off = pull(t, .2, 1.05), inn = io((t - 1.5) / .5); g.drawImage(inn < 1 ? bare : three, 0, 0);
      if (off <= 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(many, 0, 0); g.restore(); } else if (t < 1.6) strip(g, many, box, off);
      if (t > 1.5 && inn < 1) arrive(g, box, (inn - 1) * 640, g => units(g, far, g => PICS.lettering(g)));
      him(g, far, { squash: key(t, [[0, .5], [.35, .5], [.55, 0]]) + spring(t, .5, -.3, 3, 7) + spring(t, 2, .2, 3, 7), lid: Math.max(key(t, [[.3, 1], [.42, 0]]), blink(t, .7, 2.02, 3.75)), look: [key(t, [[.45, 0], [.6, -1], [3.1, -1], [3.3, 0]]), key(t, [[.6, 0], [1.2, .2], [2.2, -.6], [3, .5], [3.3, 0]])], bend: key(t, [[.45, .1], [.6, -.16], [3.1, -.16], [3.35, 0]]) }); if (inn >= 1) tape(g, box, pull(t, 2.3, 3.15), { r: 26 }); } },
    { at: END, reel: { kind: 'last', h: 'Send a photo|<b>of your van</b>', t: 'vectoredge.co.uk' }, draw(g, t) {
      g.drawImage(last, 0, 0); CAST.offcut(g, { x: 1503 - 560, y: 800 - 330, s: 1.55, look: [key(t, [[0, 0], [.7, 0], [.85, -1], [1.7, -1], [1.9, 0]]), 0], lid: blink(t, .3, 2.1), curl: key(t, [[1.9, .32], [2.2, .42], [2.6, .32]]) }); } }
  ];
  const sounds = [{ kind: 'slide', t: .6, dur: 1.9, size: .5 }, { kind: 'tear', t: B + .2, dur: 1.05, size: .9 }, { kind: 'slide', t: B + 1.5, dur: .5 }, { kind: 'pat', t: B + 2 }, { kind: 'tape', t: B + 2.3, dur: .95 }];
  return film({ dur: 10.8, scenes, sounds, ready: async () => { bare = PICS.van({ ...far, show: 0 }); three = PICS.van(far); last = PICS.van({ y0: 330 }); many = PICS.layer(g => units(g, far, g => PICS.lettering(g, { lines: LINES }))); } });
})();
