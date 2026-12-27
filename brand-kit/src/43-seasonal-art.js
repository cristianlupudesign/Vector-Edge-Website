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

  // Example shop front: a stock photo of an empty shop window (assets/stock, see assets/STOCK.md) with an example design on the glass.
  // Fills an .art element of any shape from 2:1 to 3.2:1. o.xmas = true: evening window with the Christmas graphics, otherwise daytime with lettering.
  // Drawn in the photo's own units: 3000 x 935, main pane x 911 to 2090, side panes 723 to 870 and 2131 to 2276, glass y 50 to 846.
  function shopfront(box, o) {
    o = o || {};
    const OX = '#00205C', DEEP = '#0040BD', Y = '#E5E521', W = '#FFFFFF';
    const T = (x, y, size, f, txt, font, anchor) => `<text x="${x}" y="${y}" font-family="${font || 'VE Headline'}" font-size="${size}" fill="${f}"${font === 'Barlow' ? ' font-weight="600"' : ''} text-anchor="${anchor || 'start'}">${txt}</text>`;
    const key = 'sf' + (shopfront.n = (shopfront.n || 0) + 1);
    const panes = [[723, 147], [911, 1179], [2131, 146]].map(([x, w]) => `<rect x="${x}" y="50" width="${w}" height="798"/>`).join('');
    let g;
    if (o.xmas) {
      const r = rng(5), f = (x, y, s) => flake(x, y, s, W, r() * 20), d = (x, y, s) => star(x, y, s, Y, 4, 0.28, 0);
      g = `<g clip-path="url(#${key})">${f(1905, 250, 205)}${f(1610, 150, 86)}${f(2085, 610, 120)}${f(1700, 680, 118)}${f(1420, 800, 84)}${f(1010, 830, 130)}${f(1230, 740, 60)}${f(780, 250, 96)}${f(850, 560, 70)}${f(765, 790, 80)}${f(2215, 170, 84)}${f(2170, 830, 100)}
        ${d(1660, 330, 44)}${d(1905, 780, 56)}${d(1120, 690, 40)}${d(1380, 130, 34)}${d(1560, 640, 36)}${d(815, 410, 36)}${d(2215, 420, 44)}</g>`
        + T(975, 350, 218, W, 'MERRY') + T(975, 560, 218, Y, 'CHRISTMAS');
    } else {
      const days = [['Mon to Fri', '9 to 5.30'], ['Saturday', '9 to 1'], ['Sunday', 'Closed']];
      g = T(975, 330, 196, OX, 'YOUR NAME') + T(975, 456, 104, DEEP, 'What you do', 'Bebas Neue') + T(975, 566, 104, OX, 'Your phone number', 'Bebas Neue')
        + T(1722, 390, 64, OX, 'Opening hours', 'Bebas Neue')
        + days.map(([a, b], i) => T(1722, 454 + i * 50, 33, OX, a, 'Barlow') + T(2040, 454 + i * 50, 33, OX, b, 'Barlow', 'end')).join('')
        // a band of cut stripes at the logo's angle, right across the glass
        + `<g clip-path="url(#${key})" fill="${OX}">${[...Array(34)].map((_, i) => { const x = 690 + i * 50; return `<polygon points="${x + 60},680 ${x + 88},680 ${x + 28},760 ${x},760"/>`; }).join('')}</g>`;
    }
    const a = box.clientWidth / box.clientHeight, vw = Math.min(3000, 935 * a), vh = Math.min(935, 3000 / a);
    box.insertAdjacentHTML('afterbegin', `<img src="../assets/stock/shopfront-${o.xmas ? 'evening' : 'day'}.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
      <svg viewBox="${(3000 - vw) / 2} ${(935 - vh) / 2} ${vw} ${vh}" style="position:absolute;inset:0;width:100%;height:100%"><clipPath id="${key}">${panes}</clipPath><g opacity=".95">${g}</g></svg>`);
  }

  window.VE_SEASON = { flake, star, rng, shopfront };
})();
