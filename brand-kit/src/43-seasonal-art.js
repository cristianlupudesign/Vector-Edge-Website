/* Shared drawing helpers for the window-graphics pieces: 43a, 43b and the window panel in 46.
   Shapes are drawn as flat, cut-vinyl style geometry (no gradients). */
(function () {
  // 6-arm snowflake from rectangles: each arm has a spine and two pairs of chevron branches.
  function flake(cx, cy, r, fill, rot) {
    const w = r * 0.085, arms = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * 60;
      arms.push(`<g transform="rotate(${a} ${cx} ${cy})">
        <rect x="${cx - w / 2}" y="${cy - r}" width="${w}" height="${r}" />
        <rect x="${cx - w / 2}" y="${cy - r * 0.62}" width="${w}" height="${r * 0.4}" transform="rotate(45 ${cx} ${cy - r * 0.62})"/>
        <rect x="${cx - w / 2}" y="${cy - r * 0.62}" width="${w}" height="${r * 0.4}" transform="rotate(-45 ${cx} ${cy - r * 0.62})"/>
        <rect x="${cx - w / 2}" y="${cy - r * 0.9}" width="${w}" height="${r * 0.22}" transform="rotate(45 ${cx} ${cy - r * 0.9})"/>
        <rect x="${cx - w / 2}" y="${cy - r * 0.9}" width="${w}" height="${r * 0.22}" transform="rotate(-45 ${cx} ${cy - r * 0.9})"/>
      </g>`);
    }
    return `<g fill="${fill}">${arms.join('')}<polygon points="${hex(cx, cy, r * 0.16)}"/></g>`;
  }
  function hex(cx, cy, r) {
    return [...Array(6)].map((_, i) => { const a = Math.PI / 3 * i - Math.PI / 2; return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
  }
  // n-point star
  function star(cx, cy, r, fill, n, inner, rot) {
    n = n || 5; inner = inner || 0.45; const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const rr = i % 2 ? r * inner : r, a = (Math.PI / n) * i - Math.PI / 2 + ((rot || 0) * Math.PI / 180);
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
  }
  // a deterministic scatter so every render is identical
  function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  // Example shop front, drawn flat: fascia, one big window, a door. w x h user units; h should be 0.36 to 0.7 of w.
  // o.xmas = true puts the Christmas graphics on the glass, otherwise lettering, opening hours and frosting.
  function shopfront(w, h, o) {
    o = o || {};
    const OX = '#00205C', PANEL = '#00338F', DEEP = '#0040BD', Y = '#E5E521', W = '#FFFFFF', WALL = '#E7ECF5', LINE = '#B9C7E4', FROST = '#D3DAE8';
    const R = (x, y, ww, hh, f, op) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="${f}"${op ? ` opacity="${op}"` : ''}/>`;
    const T = (x, y, size, f, txt, font, anchor) => `<text x="${x}" y="${y}" font-family="${font || 'VE Headline'}" font-size="${size}" fill="${f}"${font === 'Barlow' ? ' font-weight="600"' : ''} text-anchor="${anchor || 'start'}">${txt}</text>`;
    const u = h / 100, fr = 1.6 * u;                      // u: one hundredth of the height, fr: frame thickness
    const mx = w * 0.066, fasH = 17 * u, top = 23 * u, floor = 95 * u, sill = 84 * u;
    const dw = Math.min(w * 0.2, 44 * u), dx = w - mx - dw, gx = mx, gw = dx - gx - 5 * u, gh = sill - top;
    const ix = gx + fr, iy = top + fr, iw = gw - 2 * fr, ih = gh - 2 * fr;      // the glass
    // light on the glass: two slanted bands at the logo's angle
    const shine = (x, y, ww, hh, id) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${ww}" height="${hh}"/></clipPath><g clip-path="url(#${id})" fill="${W}" opacity=".07">
      <polygon points="${x + ww * 0.62},${y} ${x + ww * 0.76},${y} ${x + ww * 0.76 - hh * 0.7536},${y + hh} ${x + ww * 0.62 - hh * 0.7536},${y + hh}"/>
      <polygon points="${x + ww * 0.8},${y} ${x + ww * 0.83},${y} ${x + ww * 0.83 - hh * 0.7536},${y + hh} ${x + ww * 0.8 - hh * 0.7536},${y + hh}"/></g>`;
    const key = 'sf' + (shopfront.n = (shopfront.n || 0) + 1);
    let glass;
    if (o.xmas) {
      const r = rng(5), f = (x, y, s, c) => flake(ix + iw * x, iy + ih * y, ih * s, c, r() * 20), d = (x, y, s, c) => star(ix + iw * x, iy + ih * y, ih * s, c, 4, 0.28, 0);
      glass = `<g clip-path="url(#${key}w)">${f(0.86, 0.27, 0.3, W)}${f(0.63, 0.13, 0.13, W)}${f(0.985, 0.68, 0.17, W)}${f(0.7, 0.72, 0.16, W)}${f(0.04, 0.98, 0.18, W)}${f(0.3, 0.93, 0.1, W)}${f(0.5, 0.95, 0.13, W)}
        ${d(0.68, 0.4, 0.07, Y)}${d(0.85, 0.77, 0.09, Y)}${d(0.17, 0.87, 0.06, Y)}${d(0.45, 0.1, 0.05, Y)}${d(0.6, 0.88, 0.05, Y)}</g>`
        + T(ix + iw * 0.05, iy + ih * 0.39, ih * 0.27, W, 'MERRY') + T(ix + iw * 0.05, iy + ih * 0.66, ih * 0.27, Y, 'CHRISTMAS');
    } else {
      const hx = ix + iw * 0.7, hw = iw * 0.25, days = ['Mon to Fri', 'Saturday', 'Sunday'];
      glass = T(ix + iw * 0.05, iy + ih * 0.3, ih * 0.24, W, 'YOUR NAME') + T(ix + iw * 0.05, iy + ih * 0.47, ih * 0.125, Y, 'What you do', 'Bebas Neue') + T(ix + iw * 0.05, iy + ih * 0.62, ih * 0.125, W, 'Your phone number', 'Bebas Neue')
        + T(hx, iy + ih * 0.2, ih * 0.11, W, 'Opening hours', 'Bebas Neue')
        + days.map((t, i) => T(hx, iy + ih * (0.32 + i * 0.12), ih * 0.075, W, t, 'Barlow') + R(hx + hw * 0.62, iy + ih * (0.285 + i * 0.12), hw * 0.38, ih * 0.03, LINE)).join('')
        // frosted band with the pattern cut out of it
        + R(ix, iy + ih * 0.74, iw, ih * 0.17, FROST, '.92')
        + `<g clip-path="url(#${key}w)">${[...Array(40)].map((_, i) => { const x = ix + i * ih * 0.14, y = iy + ih * 0.785, k = ih * 0.08; return `<polygon points="${x + k * 0.7536},${y} ${x + k * 1.35},${y} ${x + k * 0.6},${y + k} ${x},${y + k}" fill="${PANEL}" opacity=".55"/>`; }).join('')}</g>`;
    }
    const gdx = dx + fr, gdw = dw - 2 * fr, band = (y) => R(gdx, y, gdw, 3.4 * u, FROST, '.92');
    return R(0, 0, w, h, WALL) + R(0, 0, w, fasH, DEEP) + R(0, fasH, w, 1.4 * u, LINE)
      + T(mx, fasH * 0.76, fasH * 0.72, W, 'YOUR SHOP')
      + R(gx, top, gw, gh, W) + R(ix, iy, iw, ih, OX) + shine(ix, iy, iw, ih, key + 'w') + glass
      + R(gx - u, sill, gw + 2 * u, 1.8 * u, LINE)
      + R(dx, top, dw, floor - top, W) + R(gdx, iy, gdw, floor - iy - 5 * u, OX) + shine(gdx, iy, gdw, floor - iy - 5 * u, key + 'd')
      + (o.xmas ? flake(gdx + gdw / 2, iy + 12.5 * u, Math.min(gdw * 0.32, 10 * u), W, 0) + star(gdx + gdw * 0.84, iy + 21 * u, 2.6 * u, Y, 4, 0.28, 0) : '')
      + band(50 * u) + band(68 * u) + R(gdx + gdw * 0.08, 55.5 * u, 1.6 * u, 10.5 * u, LINE)
      + R(0, floor, w, h - floor, LINE);
  }

  window.VE_SEASON = { flake, star, rng, shopfront };
})();
