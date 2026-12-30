/* Reel 1, spot the mistake: the offcut reads the number, finds the gap and sticks itself in it. At the end the missing 9 goes on. */
window.VIDEO = (() => {
  const { io, mix, key, spring, blink, hop, film } = LIB, SHORT = '07123 456 78', DOOR = [150, 522], S = 1.36, A = 3.5, END = 8, HOP = [2.95, 3.48]; let wide, near, gap, w;
  const put = (g, o) => CAST.offcut(g, { s: S, ...o }), slot = () => [848 + w + 9 + 31 - 560 + 38, 541];
  const nine = (g, y0, dx) => { g.save(); g.translate(-560 + dx, -y0); g.font = '700 98px "Barlow Condensed"'; g.fillStyle = '#14233C'; if (dx) { g.shadowColor = 'rgba(0,16,46,.45)'; g.shadowBlur = 3 + dx * .07; g.shadowOffsetY = 2 + dx * .07; } g.fillText('9', 848 + w, 782); g.restore(); };
  const scenes = [
    { at: 0, reel: { h: 'What’s wrong|<b>with this van?</b>' }, draw(g, t) {
      g.drawImage(wide, 0, 0); const read = key(t, [[.35, 0], [1.9, 1]]), step = Math.sin(read * 11 * Math.PI) ** 2, off = t > HOP[0], p = off ? hop(t, ...HOP, DOOR, slot(), 205) : { x: DOOR[0], y: DOOR[1], lift: 0 };
      put(g, { ...p, look: [key(t, [[0, 0], [.3, -.5], [.45, .1], [1.9, 1], [2.75, 1], [2.95, .6]]), .12 + step * .12], bend: key(t, [[.3, 0], [1.9, .3], [2.7, .3], [2.95, -.12], [3.2, .25]]) + spring(t, 2.08, .07, 3, 6), squash: key(t, [[2.65, 0], [2.95, .5], [3.05, -.45], [3.46, 0]]), brow: t < 2.05 ? null : -1, lid: blink(t, .12, 2.02, 2.3), curl: key(t, [[2.7, .3], [2.95, .42], [3.4, .2]]) }); } },
    { at: A, reel: { h: 'The number is|<b>one digit short</b>', t: 'We draw it, you check it' }, draw(g, t) {
      g.drawImage(wide, 0, 0); const [x, y] = slot(); put(g, { x, y, squash: spring(t, 0, .75, 3.2, 7), look: [key(t, [[.75, 0], [.9, -1], [1.75, -1], [1.95, 0], [3.1, 0], [3.25, -1], [3.9, -1], [4.1, 0]]), .05], bend: spring(t, .02, .16, 2.4, 5) + key(t, [[.75, 0], [.95, -.2], [1.75, -.2], [2, 0], [3.1, 0], [3.3, -.2], [3.9, -.2], [4.15, 0]]), brow: -1, lid: blink(t, .5, 1.98, 2.8, 4.1), curl: .3 }); } },
    { at: END, reel: { kind: 'last', h: 'Send a photo|<b>of your van</b>', t: 'vectoredge.co.uk' }, draw(g, t) {
      g.drawImage(near, 0, 0); const u = io((t - .3) / .42); if (t > .3) nine(g, 330, (1 - u) * 190);
      put(g, { x: DOOR[0], y: 467, look: [key(t, [[0, .9], [1.25, .9], [1.45, 0]]), .1], bend: key(t, [[0, .2], [1.25, .2], [1.5, 0]]), squash: spring(t, .72, .22, 3, 7), lid: blink(t, .74, 2.1), brow: t < .74 ? -1 : null }); } }
  ];
  const sounds = [{ kind: 'tear', t: 2.94, dur: .2, size: .7 }, { kind: 'snap', t: A - .02, size: .9 }, { kind: 'slide', t: END + .3, dur: .42 }, { kind: 'pat', t: END + .72 }];
  return film({ dur: 11, drive: 2.6, scenes, sounds, ready: async () => { w = LIB.cv().getContext('2d'); w.font = '700 98px "Barlow Condensed"'; w = w.measureText(SHORT).width; wide = PICS.van({ phone: SHORT }); near = PICS.van({ phone: SHORT, y0: 330 }); } });
})();
