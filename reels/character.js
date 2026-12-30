/* The reel's character, as cut vinyl. Every pose is drawn from numbers, so the same code makes a still or a reel. Units: the body is 100 wide. */
window.CAST = (() => {
  const OX = '#00205C', YE = '#E5E521', YB = '#F6F6B4', YD = '#C6C61A', BL = '#0057FF', DB = '#0040BD', PN = '#00338F';
  const SH = 'rgba(0,16,46,', lerp = (a, b, t) => a + (b - a) * t;
  const path = (g, p) => { g.beginPath(); p.forEach((a, i) => i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])); g.closePath(); };
  // a closed shape with softly cut corners, sampled closely enough to bend
  function outline(pts, r = 5, step = 3) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], u = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, l / 2) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, s = u(b, a), e = u(b, c);
      for (let k = 0; k <= 6; k++) { const t = k / 6; out.push([(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * b[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * b[1] + t * t * e[1]]); }
      const f = u(c, b), L = Math.hypot(f[0] - e[0], f[1] - e[1]), m = Math.floor(L / step); for (let k = 1; k < m; k++) out.push([lerp(e[0], f[0], k / m), lerp(e[1], f[1], k / m)]); }
    return out;
  }
  // 1. The offcut: a yellow piece left over from a job. bend = leans (radians at the top), curl = how far the top left corner is off (0 to 1), squash, look = [x, y] -1 to 1, lid 0 to 1, brow -1 worried to 1 cross, lift = off the surface
  // it leans like the headlines, its top right corner is cut like the kit's cards, and a nick in the bottom gives it two feet
  const BODY = outline([[14, 0], [92, 0], [110, 26], [100, 112], [64, 112], [52, 96], [38, 112], [0, 112]], 4);
  function offcut(g, { x, y, s = 2, turn = 0, bend = 0, curl = .32, squash = 0, look = [0, 0], lid = 0, brow = null, lift = 0, flip = 1, eyes = 1 }) {
    const H = 112, sy = 1 - squash * .4, sx = 1 + squash * .28, B = ([px, py]) => { const t = (H - py) * sy, k = bend / H, w = (px - 50) * sx, a = k * t, cx = Math.abs(k) < 1e-5 ? 0 : (1 - Math.cos(a)) / k, cy = Math.abs(k) < 1e-5 ? t : Math.sin(a) / k; return [cx + w * Math.cos(a), -cy + w * Math.sin(a)]; };
    // the corner folds along a line across the top left
    const d = 24 + curl * 58, nx = Math.SQRT1_2, side = p => (p[0] + p[1]) * nx - d * nx, keep = [], fold = [];
    const pts = BODY; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], u = side(a), v = side(b); (u >= 0 ? keep : fold).push(a); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v), m = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; keep.push(m); fold.push(m); } }
    // `fold` starts and ends in two runs when the corner is the first point, so put it in order round its own middle
    const mid = fold.reduce((a, p) => [a[0] + p[0] / fold.length, a[1] + p[1] / fold.length], [0, 0]); fold.sort((a, b) => Math.atan2(a[1] - mid[1], a[0] - mid[0]) - Math.atan2(b[1] - mid[1], b[0] - mid[0]));
    const flap = fold.map(p => { const k = side(p) * 1.62; return [p[0] - k * nx, p[1] - k * nx]; });
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(s * flip, s);
    g.save(); g.shadowColor = SH + (.42 - lift * .12) + ')'; g.shadowBlur = (4 + lift * 26) * s; g.shadowOffsetY = (2 + lift * 16) * s; g.shadowOffsetX = lift * 4 * s; path(g, keep.map(B)); g.fillStyle = YE; g.fill(); g.restore();
    path(g, keep.map(B)); g.save(); g.clip(); const q = g.createLinearGradient(-50, -112, 60, 0); q.addColorStop(0, 'rgba(255,255,220,.38)'); q.addColorStop(.35, 'rgba(255,255,220,.08)'); q.addColorStop(.7, 'rgba(120,120,0,0)'); q.addColorStop(1, 'rgba(110,110,0,.22)'); g.fillStyle = q; g.fillRect(-160, -200, 320, 260); g.restore();
    if (eyes) { const E = (ex) => { const c = B([ex + look[0] * 8, 60 + look[1] * 8]), a = bend * (112 - 58) / H; g.save(); g.translate(c[0], c[1]); g.rotate(a); g.fillStyle = OX; const h = 10.5 * (1 - lid * .84); g.beginPath(); g.ellipse(0, lid * 4, 6.6, Math.max(1.7, h), 0, 0, 7); g.fill(); if (brow !== null) { const m = ex < 55 ? 1 : -1; g.rotate(m * brow * .42); g.beginPath(); g.roundRect(-8 - m * 2, -22, 15, 4.8, 2.4); g.fill(); } g.restore(); }; E(42); E(70); }
    if (curl > 0) { g.save(); g.shadowColor = SH + '.34)'; g.shadowBlur = 9 * s; g.shadowOffsetY = 4 * s; g.shadowOffsetX = 3 * s; path(g, flap.map(B)); g.fillStyle = YB; g.fill(); g.restore(); path(g, flap.map(B)); const e = B([d / 2, d / 2]), f = B([d / 2 + d * .8, d / 2 + d * .8]), r = g.createLinearGradient(e[0], e[1], f[0], f[1]); r.addColorStop(0, '#B9B91C'); r.addColorStop(.16, '#E9E95E'); r.addColorStop(.34, '#FCFCDC'); r.addColorStop(1, '#EDEDA0'); g.fillStyle = r; g.fill(); }
    g.restore();
  }
  // 2. The roll: its core is its mouth and its loose end is its tail. out = how much is unrolled, open = mouth
  function roll(g, { x, y, s = 2, turn = 0, out = 120, open = .5, look = [0, 0], lid = 0, spin = 0 }) {
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); const R = 52, D = 34;
    g.save(); g.shadowColor = SH + '.4)'; g.shadowBlur = 12 * s; g.shadowOffsetY = 5 * s; g.fillStyle = DB; path(g, [[4, 0], [-out, 0], [-out + D * .8, -13], [D, -10]]); g.fill(); g.fillStyle = '#7FA6FF'; g.beginPath(); g.moveTo(-out, 0); g.quadraticCurveTo(-out - 16, -3, -out - 12, -17); g.lineTo(-out + D * .8 - 13, -29); g.quadraticCurveTo(-out + D * .8 - 16, -16, -out + D * .8, -13); g.closePath(); g.fill(); g.beginPath(); g.ellipse(D, -R - 7, R * .96, R * .98, 0, 0, 7); g.fill(); g.restore();
    const side = g.createLinearGradient(0, -2 * R, 0, 0); side.addColorStop(0, '#2C74FF'); side.addColorStop(.35, BL); side.addColorStop(1, DB); g.fillStyle = side; g.beginPath(); g.moveTo(0, -2 * R); g.lineTo(D, -2 * R - 5); g.ellipse(D, -R - 7, R * .96, R * .98, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(0, 0); g.closePath(); g.fill();
    g.fillStyle = BL; g.beginPath(); g.arc(0, -R, R, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,32,92,.45)'; g.lineWidth = 1.1; for (const r of [47, 42, 37]) { g.beginPath(); g.arc(0, -R, r, spin, spin + 6.1); g.stroke(); }
    g.fillStyle = '#C9D6EE'; g.beginPath(); g.ellipse(0, -R + 15, 17, 15, 0, 0, 7); g.fill(); g.fillStyle = OX; g.beginPath(); g.ellipse(0, -R + 15, 13, 3 + open * 9, 0, 0, 7); g.fill();
    for (const e of [-16, 16]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(e, -R - 18, 11.5, 13 * (1 - lid * .9), 0, 0, 7); g.fill(); if (lid < .8) { g.fillStyle = OX; g.beginPath(); g.arc(e + look[0] * 5, -R - 18 + look[1] * 5, 5.6, 0, 7); g.fill(); } }
    g.restore();
  }
  // 3. The signwriter: a person cut as a sticker, with the white edge a sticker has. arm = angle of the working arm
  function person(g, { x, y, s = 2, turn = 0, arm = -.9, look = 0, lid = 0 }) {
    const shapes = (g, edge) => { const col = c => edge ? '#fff' : c, line = edge ? 13 : 0, F = () => { g.fill(); if (edge) { g.lineWidth = line; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.stroke(); } }, rr = (a, b, w, h, r, c) => { g.fillStyle = col(c); g.beginPath(); g.roundRect(a, b, w, h, r); F(); };
      rr(-24, -58, 20, 52, 3, PN); rr(4, -58, 20, 52, 3, PN); rr(-30, -9, 27, 9, 4, OX); rr(4, -9, 27, 9, 4, OX);
      rr(-45, -72, 14, 14, 7, '#F2C9A6'); rr(-46, -118, 17, 52, 8, DB); rr(-30, -122, 60, 68, [16, 16, 4, 4], BL);
      g.save(); g.translate(30, -112); g.rotate(arm); rr(-4, -8, 50, 17, 8, DB); rr(40, -8, 16, 16, 8, '#F2C9A6'); rr(50, -22, 9, 44, 2, YE); g.restore();
      rr(-10, -134, 20, 16, 4, '#DDAE88'); g.fillStyle = col('#F2C9A6'); g.beginPath(); g.ellipse(0, -150, 23, 25, 0, 0, 7); F();
      g.fillStyle = col(YE); g.beginPath(); g.moveTo(-25, -154); g.bezierCurveTo(-27, -186, 25, -188, 25, -156); g.lineTo(42, -153); g.quadraticCurveTo(43, -147, 36, -147); g.lineTo(-25, -150); g.closePath(); F();
      if (!edge) { g.fillStyle = OX; for (const e of [-5, 12]) { g.beginPath(); g.ellipse(e + look * 3, -141, 2.8, 3.8 * (1 - lid * .8), 0, 0, 7); g.fill(); } g.strokeStyle = OX; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(4 + look * 3, -136, 6, .5, 2.4); g.stroke(); } };
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); const c = document.createElement('canvas'); c.width = 260 * s; c.height = 260 * s; const q = c.getContext('2d'); q.scale(s, s); q.translate(110, 225); shapes(q, 1); shapes(q, 0); g.shadowColor = SH + '.4)'; g.shadowBlur = 12 * s; g.shadowOffsetY = 5 * s; g.drawImage(c, -110, -225, 260, 260); g.restore();
  }
  return { offcut, roll, person };
})();
