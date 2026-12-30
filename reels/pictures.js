/* What moves: vinyl on the Brand Kit's own photos. Each picture is 1080 x 1204 and is drawn from numbers between 0 and 1, so the same code makes a still or a reel. */
window.PICS = (() => {
  const W = 1080, H = 1204, INK = '#14233C', TEAL = '#0E9F8D', TEAL2 = '#0E8576', AMBER = '#F4A21F', YE = '#E5E521', OX = '#00205C';
  const cv = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, layer = (f, w, h) => { const c = cv(w, h), g = c.getContext('2d'); g.save(); f(g); g.restore(); return c; };
  const img = {}, load = async () => { const get = (n, s) => new Promise((r, x) => { const i = new Image(); i.onload = () => r(img[n] = i); i.onerror = () => x(new Error('missing ' + s + ', see stock/STOCK.md')); i.src = s; });
    await Promise.all([get('van', 'stock/van.jpg'), get('shop', 'stock/shop.jpg'), get('brick', 'stock/brick.jpg'), ...['700 40px Barlow', '700 40px "Barlow Condensed"', '400 40px "VE Headline"', '400 40px "Bebas Neue"', '500 40px Barlow'].map(f => document.fonts.load(f, 'KERVO 0123'))]); };
  const T = (g, s, x, y, font, fill, al = 'left', sp = 0) => { g.font = font; g.fillStyle = fill; g.textAlign = al; g.letterSpacing = sp + 'px'; g.fillText(s, x, y); g.letterSpacing = '0px'; return g.measureText(s).width; };
  const B = s => `700 ${s}px Barlow`, C = s => `700 ${s}px "Barlow Condensed"`;
  const poly = (g, p, f) => { g.fillStyle = f; g.beginPath(); p.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.closePath(); g.fill(); };
  // Kervo's own mark: 104 x 100 units
  function K(g, x, y, s, a = INK, b = TEAL, c = AMBER) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = a; g.beginPath(); g.roundRect(0, 0, 24, 100, 8); g.fill(); poly(g, [[33, 52], [70, 0], [103, 0], [66, 52]], b); poly(g, [[47, 58], [75, 58], [104, 100], [74, 100]], c); g.restore(); }
  // a photo, seen through a window that starts at x0,y0 in its own units (units = its width) at scale s
  const photo = (g, i, units, x0, y0, s) => g.drawImage(i, -x0 * s, -y0 * s, units * s, units * s * i.height / i.width);
  // roll a layer back. ang = the side that is off, at = a point on the line where it still holds, r = how tight it curls
  function peel(g, src, { ang, at, r, back, flat = 1, k = 1, under }) {
    const W = src.width, H = src.height, D = Math.ceil(Math.hypot(W, H) * 1.12), mk = () => { const c = cv(D, D); return [c, c.getContext('2d')]; };
    const [rot, ro] = mk(); ro.translate(D / 2, D / 2); ro.rotate(-ang); ro.translate(-W / 2, -H / 2); ro.drawImage(src, 0, 0);
    const fx = Math.round(D / 2 + (at[0] - W / 2) * Math.cos(ang) + (at[1] - H / 2) * Math.sin(ang)), q = Math.PI * r;
    const [fr, f] = mk(); f.drawImage(rot, 0, 0); f.globalCompositeOperation = 'source-atop'; let gr = f.createLinearGradient(fx - r * .3, 0, fx + q / 2, 0); gr.addColorStop(0, 'rgba(0,20,70,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(0,20,70,.35)'); f.fillStyle = gr; f.fillRect(fx - r * .3, 0, D, D);
    const [bk, b] = mk(); b.drawImage(rot, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = back; b.fillRect(0, 0, D, D); b.globalCompositeOperation = 'source-atop'; let un; if (under) { const [c, u] = mk(); u.translate(D / 2, D / 2); u.rotate(-ang); u.translate(-W / 2, -H / 2); u.drawImage(under, 0, 0); un = c; b.drawImage(un, 0, 0); } gr = b.createLinearGradient(fx + q / 2, 0, fx + q * 1.25, 0); gr.addColorStop(0, 'rgba(0,20,70,.42)'); gr.addColorStop(.3, 'rgba(0,20,70,.12)'); gr.addColorStop(.52, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = gr; b.fillRect(fx, 0, D, D);
    const [tp, t] = mk(); for (let s = 0; s < D - fx; s++) { const th = s / r, x = th <= Math.PI ? fx + r * Math.sin(th) : fx - (s - q); t.drawImage(th < Math.PI / 2 ? fr : bk, fx + s, 0, 1, D, x - .6, 0, 1.9, D); }
    g.save(); g.translate(W / 2, H / 2); g.rotate(ang); if (un) g.drawImage(un, 0, 0, fx, D, -D / 2, -D / 2, fx, D); g.globalAlpha = flat; g.drawImage(rot, 0, 0, fx, D, -D / 2, -D / 2, fx, D); g.globalAlpha = 1; g.shadowColor = 'rgba(0,16,46,.5)'; g.shadowBlur = Math.max(18, r * .7) * k; g.shadowOffsetY = r * .4 * k; g.drawImage(tp, -D / 2, -D / 2); g.restore();
  }
  // the blade: a yellow shard, its sharp end at x,y, the body behind it
  function blade(g, x, y, len = 230, turn = 0) { const k = len / 230; g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); g.shadowColor = 'rgba(0,16,46,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 10; poly(g, [[0, 0], [84, 214], [18, 230]], YE); g.restore(); }
  const bare = (g, x0, y0, s) => { photo(g, img.van, 1800, x0, y0, s); const y = (1260 - y0) * s, h = 150 * s; for (let i = 0; y + i * h < H && i < 12; i++) { g.save(); if (i % 2) g.translate(0, (i + 1) * h); else { g.translate(0, 2 * y + i * h); g.scale(1, -1); } g.beginPath(); g.rect(0, y - h, W, h); g.clip(); photo(g, img.van, 1800, x0, y0, s); g.restore(); } };
  // Kervo's lettering on the van. slot = the empty yellow place of a missing digit, lines = too many small lines instead
  function lettering(g, { phone = '07123 456 789', trade = 'Plumbing and heating', lines } = {}) {
    if (lines) { K(g, 850, 440, .62); T(g, 'KERVO', 930, 502, B(86), INK, 'left', -1); lines.forEach((l, i) => T(g, l, i % 2 ? 1130 : 850, 548 + (i >> 1) * 47, C(33), i % 3 == 1 ? TEAL2 : INK)); return 0; }
    K(g, 850, 462, 1); T(g, 'KERVO', 978, 562, B(140), INK, 'left', -2); T(g, trade, 850, 632, C(51), TEAL2); return T(g, phone, 848, 782, C(98), INK);
  }
  // the van. show = is the lettering on, sheet = the taped lettering lying dx units off its place
  function van({ x0 = 560, y0 = 275, s = 1, slot, sheet, show = 1, ...o } = {}) {
    return layer(g => { bare(g, x0, y0, s); g.scale(s, s); g.translate(-x0, -y0); g.globalCompositeOperation = 'multiply';
      if (slot) { g.font = C(98); g.fillStyle = YE; g.fillRect(848 + g.measureText(o.phone).width + 9, 697, 62, 98); }
      if (show && sheet === undefined) lettering(g, o);
      if (sheet !== undefined) { g.globalCompositeOperation = 'source-over'; g.translate(sheet, 0); g.save(); g.shadowColor = 'rgba(0,16,46,.4)'; g.shadowBlur = sheet ? 34 : 8; g.shadowOffsetY = sheet ? 20 : 3; g.globalAlpha = .82; g.fillStyle = '#E4E9F1'; g.fillRect(826, 432, 620, 376); g.restore(); lettering(g, o); g.globalAlpha = .28; g.fillStyle = '#E4E9F1'; g.fillRect(826, 432, 620, 376); } });
  }
  // lettering on the glass, 1000 units wide
  const glass = (g, [trade, ...say]) => { T(g, 'KERVO', 500, 146, '400 108px "VE Headline"', INK, 'center'); T(g, trade, 500, 183, C(30), TEAL2, 'center'); g.fillStyle = INK; g.fillRect(370, 199, 260, 2.6); say.forEach((l, i) => T(g, l, 500, 231 + i * 29, C(25), INK, 'center')); T(g, '07123 456 789', 500, 304, C(30), INK, 'center'); };
  // the shop window. tape = how much of the fitting tape is still on (0 to 1), say = trade and two lines
  function shop({ tape = 0, say = ['BAKERY AND COFFEE', 'Monday to Saturday', '7 to 4'], onGlass } = {}) {
    const s = 2.139, x0 = 247.5; return layer(g => { photo(g, img.shop, 1000, x0, 0, s); g.save(); g.scale(s, s); g.translate(-x0, 0); if (!onGlass) glass(g, say); g.restore(); if (onGlass) onGlass(g);
      if (tape) { const [x, y, w, h] = [170, 88, 740, 600], l = layer(q => { q.fillStyle = '#E4E9F1'; q.fillRect(x, y, w, h); }), a = .66, d = (w * Math.cos(a) + h * Math.sin(a)) * tape; peel(g, l, { ang: Math.PI + a, at: [x + w - d * Math.cos(a), y + h - d * Math.sin(a)], r: 56, back: '#F4F6FA', flat: .62 }); } });
  }
  // the sign on the wall, 1500 units wide
  function sign() {
    const s = .985, x0 = 205, y0 = 120; return layer(g => { photo(g, img.brick, 1500, 160, 0, 1.22); g.scale(s, s); g.translate(-x0, -y0); g.save(); g.shadowColor = 'rgba(8,14,30,.7)'; g.shadowBlur = 24; g.shadowOffsetX = 9; g.shadowOffsetY = 14; g.fillStyle = INK; g.fillRect(230, 222, 1030, 556); g.restore(); g.fillStyle = AMBER; g.fillRect(230, 640, 1030, 138);
      K(g, 315, 312, 1.4, '#fff'); T(g, 'KERVO', 492, 452, B(194), '#fff', 'left', -3); T(g, 'Kitchens and bathrooms', 315, 562, C(82), '#fff'); T(g, '07123 456 789', 315, 745, C(106), INK); g.fillStyle = '#E3E7EC'; for (const x of [258, 1232]) for (const y of [250, 750]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } });
  }
  // a sheet of cut vinyl on its backing paper. off = how much of the waste is pulled off (0 to 1)
  const word = g => { K(g, 96, 330, 2.1, '#fff', '#fff', '#fff'); T(g, 'KERVO', 366, 540, B(222), '#fff', 'left', -4); };
  const backing = g => { const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#F3F5F9'); q.addColorStop(1, '#DDE4EF'); g.fillStyle = q; g.fillRect(0, 0, W, H); };
  function weed({ off = .5 } = {}) {
    return layer(g => { backing(g); const letters = layer(q => { word(q); q.globalCompositeOperation = 'source-in'; q.fillStyle = INK; q.fillRect(0, 0, W, H); }); g.drawImage(letters, 0, 0);
      const waste = layer(q => { q.fillStyle = INK; q.fillRect(0, 130, W, 700); q.globalCompositeOperation = 'destination-out'; word(q); }); if (off < 1) { const a = -.5, d = (1 - off) * 1300; peel(g, waste, { ang: a, at: [d * Math.cos(a) - 40, 830 + d * Math.sin(a)], r: 34, back: '#AEBBD3' }); } });
  }
  // the blade going round the K. done = how much of the line is cut (0 to 1)
  function cut({ done = .6 } = {}) {
    const k = 5.4, ox = 260, oy = 270, P = [[33, 52], [70, 0], [103, 0], [66, 52]].map(([x, y]) => [ox + x * k, oy + y * k]);
    return layer(g => { backing(g); g.fillStyle = INK; g.fillRect(0, 100, W, 900); g.strokeStyle = '#8FA6D2'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.roundRect(ox, oy, 24 * k, 100 * k, 8 * k); g.stroke();
      const L = P.map((a, i) => Math.hypot(P[(i + 1) % 4][0] - a[0], P[(i + 1) % 4][1] - a[1])); let left = L.reduce((a, b) => a + b) * done, e = P[0]; g.beginPath(); g.moveTo(...P[0]); for (let i = 0; i < 4 && left > 0; i++) { const a = P[i], b = P[(i + 1) % 4], u = Math.min(1, left / L[i]); e = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; g.lineTo(...e); left -= L[i]; } g.stroke(); blade(g, e[0], e[1], 330, -.25); });
  }
  return { load, K, T, lettering, peel, backing, van, shop, sign, weed, cut, blade, layer };
})();
