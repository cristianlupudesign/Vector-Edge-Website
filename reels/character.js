/* The reels' characters, only for videos. Cut from the Brand Kit's own colours, with the logo's angle (37 degrees) and the headline’s lean (7 degrees, measured from the font).
   Every pose is drawn from numbers, so the same code makes a still or a reel. */
window.CAST = (() => {
  const OX = '#00205C', YE = '#E5E521', BL = '#0057FF', DB = '#0040BD', PN = '#00338F', PALE = '#D1DBEE', WH = '#FFFFFF', LEAN = Math.tan(7 * Math.PI / 180), CUT = .7536;
  const SH = 'rgba(0,16,46,', lerp = (a, b, t) => a + (b - a) * t;
  // one eye for all of them: a bar that leans like the headline letters. lid 0 to 1
  const bar = (g, x, y, w, h, c, lean = LEAN) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w / 2 + h / 2 * lean, y - h / 2); g.lineTo(x + w / 2 + h / 2 * lean, y - h / 2); g.lineTo(x + w / 2 - h / 2 * lean, y + h / 2); g.lineTo(x - w / 2 - h / 2 * lean, y + h / 2); g.closePath(); g.fill(); };
  const path = (g, p) => { g.beginPath(); p.forEach((a, i) => i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])); g.closePath(); };
  // a closed shape with softly cut corners, sampled closely enough to bend
  function outline(pts, r = 5, step = 3) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], u = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, l / 2) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, s = u(b, a), e = u(b, c);
      for (let k = 0; k <= 6; k++) { const t = k / 6; out.push([(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * b[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * b[1] + t * t * e[1]]); }
      const f = u(c, b), L = Math.hypot(f[0] - e[0], f[1] - e[1]), m = Math.floor(L / step); for (let k = 1; k < m; k++) out.push([lerp(e[0], f[0], k / m), lerp(e[1], f[1], k / m)]); }
    return out;
  }
  // 1. The offcut: a yellow piece left over from a job. bend = leans further (radians at the top), curl = how far the top left corner is off (0 to 1),
  // squash, look = [x, y] -1 to 1, lid 0 to 1, brow -1 worried to 1 cross, lift = off the surface
  const HT = 112, R = y => 88 + (HT - y) * LEAN, NX = 38 + 18 * LEAN;
  const BODY = outline([[HT * LEAN, 0], [R(27) - 27 * CUT, 0], [R(27), 27], [88, HT], [NX + 18 * CUT, HT], [NX, HT - 18], [38, HT], [0, HT]], 1.2);
  function offcut(g, { x, y, s = 2, turn = 0, bend = 0, curl = .32, squash = 0, look = [0, 0], lid = 0, brow = null, lift = 0, flip = 1, eyes = 1 }) {
    const H = 112, sy = 1 - squash * .4, sx = 1 + squash * .28, B = ([px, py]) => { const t = (H - py) * sy, k = bend / H, w = (px - 50) * (squash < 0 ? 1 + squash * .1 * Math.min(1, t / 60) : sx), a = k * t, cx = Math.abs(k) < 1e-5 ? 0 : (1 - Math.cos(a)) / k, cy = Math.abs(k) < 1e-5 ? t : Math.sin(a) / k; return [cx + w * Math.cos(a), -cy + w * Math.sin(a)]; };
    // the corner folds along a line across the top left
    curl = Math.min(curl, .42); squash = Math.max(squash, -1.4); // the top always stays flat and wide, never a point
    const d = 28 + curl * 50, nx = Math.SQRT1_2, side = p => (p[0] + p[1]) * nx - d * nx, keep = [], fold = [];
    const pts = BODY; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], u = side(a), v = side(b); (u >= 0 ? keep : fold).push(a); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v), m = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; keep.push(m); fold.push(m); } }
    // `fold` starts and ends in two runs when the corner is the first point, so put it in order round its own middle
    const mid = fold.reduce((a, p) => [a[0] + p[0] / fold.length, a[1] + p[1] / fold.length], [0, 0]); fold.sort((a, b) => Math.atan2(a[1] - mid[1], a[0] - mid[0]) - Math.atan2(b[1] - mid[1], b[0] - mid[0]));
    const flap = fold.map(p => { const k = side(p) * 1.62; return [p[0] - k * nx, p[1] - k * nx]; });
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(s * flip, s);
    g.save(); g.shadowColor = SH + (.42 - lift * .12) + ')'; g.shadowBlur = (4 + lift * 26) * s; g.shadowOffsetY = (2 + lift * 16) * s; g.shadowOffsetX = lift * 4 * s; path(g, keep.map(B)); g.fillStyle = YE; g.fill(); g.restore();
    if (eyes) for (const [ex, m] of [[42, 1], [68, -1]]) { const c = B([ex + look[0] * 8, 60 + look[1] * 8]); g.save(); g.translate(c[0], c[1]); g.rotate(bend * 52 / H); bar(g, 0, lid * 5, 12, 22 * (1 - lid * .82), OX); if (brow !== null) { g.translate(-m * 2 + 4, -21); g.rotate(m * brow * .42); bar(g, 0, 0, 16, 5, OX); } g.restore(); }
    if (curl > 0) { g.save(); g.shadowColor = SH + '.34)'; g.shadowBlur = 9 * s; g.shadowOffsetY = 4 * s; g.shadowOffsetX = 3 * s; path(g, flap.map(B)); g.fillStyle = '#F4F4A8'; g.fill(); g.restore(); path(g, flap.map(B)); const e = B([d / 2, d / 2]), f = B([d / 2 + d * .8, d / 2 + d * .8]), r = g.createLinearGradient(e[0], e[1], f[0], f[1]); r.addColorStop(0, '#B9B91C'); r.addColorStop(.16, '#E9E95E'); r.addColorStop(.34, '#FCFCDC'); r.addColorStop(1, '#EDEDA0'); g.fillStyle = r; g.fill(); }
    g.restore();
  }
  // 2. The roll: our blue vinyl, its core is its mouth and its loose end is cut at the logo's angle. out = how much is unrolled, open = mouth
  function roll(g, { x, y, s = 2, turn = 0, out = 120, open = .5, look = [0, 0], lid = 0 }) {
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); const R = 52, D = 34;
    g.save(); g.shadowColor = SH + '.4)'; g.shadowBlur = 12 * s; g.shadowOffsetY = 5 * s; g.fillStyle = PN; path(g, [[4, 0], [-out, 0], [-out + 13 * CUT + D * .6, -13], [D, -10]]); g.fill();
    g.fillStyle = DB; g.beginPath(); g.moveTo(0, -2 * R); g.lineTo(D, -2 * R - 5); g.ellipse(D, -R - 7, R * .96, R * .98, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(0, 0); g.closePath(); g.fill(); g.restore();
    g.fillStyle = BL; g.beginPath(); g.arc(0, -R, R, 0, 7); g.fill(); g.strokeStyle = DB; g.lineWidth = 1.6; for (const r of [47, 42]) { g.beginPath(); g.arc(0, -R, r, .1, 6.2); g.stroke(); }
    bar(g, 0, -R + 17, 34, 22, WH); bar(g, 0, -R + 17, 25, 4 + open * 11, OX);
    for (const e of [-13, 17]) { bar(g, e, -R - 15, 20, 27, WH); if (lid < .8) bar(g, e + look[0] * 3.6, -R - 15 + look[1] * 4, 10, 16, OX); else bar(g, e, -R - 9, 20, 5, OX); if (lid >= .8) { g.fillStyle = BL; bar(g, e + 1.6, -R - 21, 22, 18, BL); } }
    g.restore();
  }
  // 3. The signwriter: a person cut from five of the kit's colours, with the white edge a sticker has. arm = angle of the working arm
  function person(g, { x, y, s = 2, turn = 0, arm = -.9, look = 0, lid = 0 }) {
    const shapes = (g, edge) => { const P = (pts, c) => { path(g, pts); g.fillStyle = edge ? WH : c; g.fill(); if (edge) { g.lineWidth = 13; g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = WH; g.stroke(); } };
      P([[-24, -58], [-3, -58], [-3, -8], [-24, -8]], PN); P([[3, -58], [24, -58], [24, -8], [3, -8]], PN); P([[-27, -10], [-3, -10], [-3, 0], [-27, 0]], OX); P([[3, -10], [22, -10], [31, 0], [3, 0]], OX);
      P([[-34, -108], [-34 - 14, -108 + 14 / CUT], [-48, -66], [-33, -66]], DB); P([[-48, -66], [-33, -66], [-33, -54], [-48, -54]], PALE);
      P([[-34 + 14 * CUT, -122], [34 - 14 * CUT, -122], [34, -108], [34, -52], [-34, -52], [-34, -108]], BL); P([[-34, -74], [34, -74], [34, -67], [-34, -67]], YE);
      g.save(); g.translate(28, -108); g.rotate(arm); P([[-6, -8], [40, -8], [40, 8], [-6, 8]], DB); P([[40, -7], [54, -7], [54, 7], [40, 7]], PALE); P([[54, -26], [62, -26 + 8 * CUT], [62, 26], [54, 26]], YE); g.restore();
      P([[-9, -132], [9, -132], [9, -120], [-9, -120]], PALE); P([[-22, -168], [24, -168], [24, -138], [24 - 11 * CUT, -127], [-22, -127]], PALE);
      P([[-26, -158], [-26, -172], [-26 + 16 * CUT, -188], [16, -188], [28, -172], [28, -164], [50, -164], [50 - 8 * CUT, -156], [-26, -156]], YE);
      if (!edge) { for (const e of [-3, 13]) bar(g, e + look * 3, -145, 6, 12 * (1 - lid * .75), OX); } };
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); const c = document.createElement('canvas'); c.width = 300 * s; c.height = 280 * s; const q = c.getContext('2d'); q.scale(s, s); q.translate(110, 235); q.transform(1, 0, -LEAN * .6, 1, 0, 0); shapes(q, 1); shapes(q, 0); g.shadowColor = SH + '.4)'; g.shadowBlur = 12 * s; g.shadowOffsetY = 5 * s; g.drawImage(c, -110, -235, 300, 280); g.restore();
  }
  return { offcut, roll, person };
})();
