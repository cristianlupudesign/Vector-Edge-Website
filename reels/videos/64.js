/* Reel 64, fit it yourself: the offcut is under the tape for the hour, and comes off with it. The letters stay. */
window.VIDEO = (() => {
  const { io, mix, key, spring, blink, hop, tape, pull, film } = LIB, BOX = [50, 132, 980, 630], HOME = [172, 706], S = 1.7, B = 3.9, END = 8.3, PEEL = [.55, 3.3]; let shop;
  const him = o => PICS.layer(g => CAST.offcut(g, { x: HOME[0], y: HOME[1], s: S, ...o }));
  // an hour of daylight going past the window
  const hour = (g, u) => { const x = mix(-900, 1500, u), q = g.createLinearGradient(x, 0, x + 760, 260); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(0,32,92,${.2 * Math.sin(Math.PI * i / 8) ** 2})`); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fillRect(0, 0, 1080, 1204); g.restore(); };
  const scenes = [
    { at: 0, reel: { h: 'Rub it down,|<b>then wait an hour</b>', t: '0 min' }, draw(g, t, el) {
      const u = key(t, [[.5, 0], [3.3, 1]]); el.querySelector('.k-t').textContent = Math.round(u * 60) + ' min'; g.drawImage(shop, 0, 0);
      const nod = key(t, [[1.3, 0], [1.7, .6], [1.95, .1], [2.5, 1]]); tape(g, BOX, 0, { under: him({ look: [key(t, [[.2, 0], [.35, 1], [.7, 1], [.85, -.8], [1.2, -.8], [1.35, 0]]), key(t, [[.2, 0], [.35, -.6], [1.2, -.6], [1.4, .3]])], lid: Math.max(blink(t, .1, .76), nod), squash: .12 + nod * .4 + (t > 2.5 ? Math.sin((t - 2.5) * 4.4) * .06 : 0), curl: .1 }) }); hour(g, u); } },
    { at: B, reel: { h: 'Peel the tape|<b>back on itself</b>', t: 'Slowly. The letters stay' }, draw(g, t) {
      g.drawImage(shop, 0, 0); tape(g, BOX, pull(t, ...PEEL), { r: 50, under: him({ lid: Math.max(key(t, [[.62, 1], [.74, 0]]), blink(t, 1.05)), squash: key(t, [[.6, .52], [.78, 0], [1.1, -.25], [2, 0]]), look: [key(t, [[.75, 0], [.9, -.7], [1.6, 0]]), key(t, [[.75, 0], [.9, -.9], [1.8, .4]])], brow: t < .74 ? null : -1, curl: .1 }) }); } },
    { at: END, reel: { kind: 'last', h: 'Send a photo|<b>of your window</b>', t: 'vectoredge.co.uk' }, draw(g, t) {
      g.drawImage(shop, 0, 0); if (t > .35) { const p = hop(t, .35, .72, [HOME[0] - 330, 420], HOME, -120); CAST.offcut(g, { ...p, s: S, turn: key(t, [[.35, -.5], [.72, 0]]), squash: t < .72 ? -.2 : spring(t, .72, .75, 3.2, 7), look: [key(t, [[1.3, 0], [1.45, .9], [2.1, .9], [2.3, 0]]), key(t, [[1.3, 0], [1.45, -.6], [2.1, -.6], [2.3, 0]])], lid: blink(t, .74, 1.2, 2.4) }); } } }
  ];
  const sounds = [...[...Array(7)].map((_, i) => ({ kind: 'tick', t: .55 + i * .42, size: .8 })), { kind: 'tape', t: B + PEEL[0], dur: PEEL[1] - PEEL[0] + .3 }, { kind: 'snap', t: END + .72, size: .6 }];
  return film({ dur: 11.3, scenes, sounds, ready: async () => { shop = PICS.shop(); } });
})();
