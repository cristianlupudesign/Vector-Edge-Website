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

  /* ---- flat cut-vinyl shapes for the occasions. One or two colours each, no outlines, no faces except the pumpkin. ---- */
  const at = (x, y, k, rot, inner) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${k})">${inner}</g>`;
  const heart = (x, y, k, f, rot) => at(x, y, k, rot, `<path fill="${f}" d="M0 46C-62 6 -52 -44 -24 -44C-10 -44 -2 -34 0 -24C2 -34 10 -44 24 -44C52 -44 62 6 0 46Z"/>`);
  const firework = (x, y, k, a, b, n) => at(x, y, k, 0, [...Array(n || 12)].map((_, i) => `<g transform="rotate(${i * 360 / (n || 12)})"><rect x="-3" y="-100" width="6" height="${i % 2 ? 40 : 62}" fill="${i % 2 ? b : a}"/><circle cy="-114" r="${i % 2 ? 0 : 6}" fill="${b}"/></g>`).join(''));
  const flower = (x, y, k, petal, mid, stem, h) => at(x, y, k, 0, (h ? `<rect x="-4" y="20" width="8" height="${h}" fill="${stem}"/><path fill="${stem}" d="M0 ${h - 10}C6 ${h - 62} 34 ${h - 80} 62 ${h - 84}C58 ${h - 46} 38 ${h - 16} 0 ${h - 10}Z"/>` : '') + [...Array(6)].map((_, i) => `<ellipse cy="-31" rx="17" ry="27" fill="${petal}" transform="rotate(${i * 60})"/>`).join('') + `<circle r="15" fill="${mid}"/>`);
  let eggs = 0;
  const egg = (x, y, k, f, g, kind, rot) => { const id = 've-egg' + (++eggs), d = 'M0 -74C36 -74 56 -20 56 14C56 50 32 72 0 72C-32 72 -56 50 -56 14C-56 -20 -36 -74 0 -74Z';
    const pat = kind === 'zig' ? `<polyline points="-70,6 -46,-16 -23,6 0,-16 23,6 46,-16 70,6" fill="none" stroke="${g}" stroke-width="13"/><polyline points="-70,42 -46,20 -23,42 0,20 23,42 46,20 70,42" fill="none" stroke="${g}" stroke-width="13"/>`
      : kind === 'dot' ? [[-26, -8], [14, -30], [28, 14], [-8, 30], [-40, 34], [42, 44]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="10" fill="${g}"/>`).join('')
      : `<rect x="-70" y="-26" width="140" height="13" fill="${g}"/><rect x="-70" y="0" width="140" height="22" fill="${g}"/><rect x="-70" y="35" width="140" height="13" fill="${g}"/>`;
    return at(x, y, k, rot, `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}"/><g clip-path="url(#${id})">${pat}</g>`); };
  const sun = (x, y, k, f) => at(x, y, k, 0, `<circle r="60" fill="${f}"/>` + [...Array(16)].map((_, i) => `<polygon points="-8,-76 8,-76 0,${i % 2 ? -104 : -128}" fill="${f}" transform="rotate(${i * 22.5})"/>`).join(''));
  const wave = (x0, x1, y, h, f) => { const w = 90; let d = `M${x0} ${y}`; for (let x = x0, i = 0; x < x1; x += w, i++) d += `Q${x + w / 2} ${y + (i % 2 ? h : -h)} ${x + w} ${y}`; return `<path d="${d}" fill="none" stroke="${f}" stroke-width="15"/>`; };
  const pencil = (x, y, k, body, tip, rot) => at(x, y, k, rot, `<rect x="0" y="-22" width="54" height="44" fill="${tip}"/><rect x="62" y="-22" width="430" height="44" fill="${body}"/><polygon points="500,-22 580,0 500,22" fill="${tip}"/>`);
  const bat = (x, y, k, f, rot) => at(x, y, k, rot, `<path fill="${f}" d="M0 -20L-9 -36L-15 -20C-30 -24 -34 -6 -34 -2C-54 -34 -92 -44 -126 -30C-104 -16 -100 6 -100 22C-84 8 -64 12 -54 30C-42 14 -20 14 0 42C20 14 42 14 54 30C64 12 84 8 100 22C100 6 104 -16 126 -30C92 -44 54 -34 34 -2C34 -6 30 -24 15 -20L9 -36Z"/>`);
  const pumpkin = (x, y, k, f, cut) => at(x, y, k, 0, `<path fill="${f}" d="M-10 -66L-4 -104L24 -108L14 -66Z"/><g fill="${f}"><ellipse cx="-62" cy="4" rx="52" ry="66"/><ellipse cx="62" cy="4" rx="52" ry="66"/><ellipse cx="0" cy="4" rx="58" ry="74"/></g><g fill="${cut}"><polygon points="-52,-4 -36,-34 -18,-4"/><polygon points="52,-4 36,-34 18,-4"/><path d="M-66 20L-40 30L-28 20L-10 32L10 32L28 20L40 30L66 20C54 56 28 62 0 62C-28 62 -54 56 -66 20Z"/></g>`);
  // a row of flags on a cord across the top of the glass
  const flags = (x0, x1, y, fills) => { const n = 11, w = (x1 - x0) / n, sag = (x) => 46 * Math.sin(Math.PI * (x - x0) / (x1 - x0)); let g = `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + 92} ${x1} ${y}" fill="none" stroke="${fills[0]}" stroke-width="5"/>`;
    for (let i = 0; i < n; i++) { const a = x0 + i * w + 9, b = a + w - 18; g += `<polygon points="${a},${y + sag(a)} ${b},${y + sag(b)} ${(a + b) / 2},${y + sag((a + b) / 2) + 92}" fill="${fills[i % fills.length]}"/>`; } return g; };

  /* The occasions. night = the evening photo with white and yellow film, otherwise daytime with blue and yellow film.
     Each one is a real example of wording a shop could have: no dates, so they work every year. */
  const OX = '#00205C', DEEP = '#0040BD', Y = '#E5E521', W = '#FFFFFF';
  const T = (x, y, size, f, txt, font, anchor) => `<text x="${x}" y="${y}" font-family="${font || 'VE Headline'}" font-size="${size}" fill="${f}"${font === 'Barlow' ? ' font-weight="600"' : ''} text-anchor="${anchor || 'start'}">${txt}</text>`;
  const M = (y, size, f, txt, font) => T(1500, y, size, f, txt, font, 'middle');   // centred on the main pane
  const B = 'Bebas Neue';
  const OCC = {
    'new-year': { night: 1, draw: () => firework(1070, 215, 1.12, W, Y) + firework(1985, 235, 1.05, Y, W) + firework(1100, 690, .8, Y, W) + firework(1905, 660, .95, W, Y) + M(450, 230, W, 'NEW YEAR') + M(700, 270, Y, 'SALE') },
    'valentines': { night: 1, draw: () => M(420, 208, W, 'VALENTINE’S') + M(540, 104, Y, 'Order your flowers inside', B) + [[1010, 190, .9, W, -14], [1160, 130, .5, Y, 10], [1930, 170, 1.1, W, 12], [1790, 122, .5, Y, -10], [1000, 700, 1.5, W, -10], [1200, 740, .8, Y, 12], [1400, 716, 1.1, W, 6], [1610, 750, .7, W, -12], [1790, 710, 1.3, Y, 8], [1985, 730, .9, W, -8], [796, 420, .9, W, 8], [796, 620, .55, Y, -8], [2204, 380, .7, Y, -8], [2204, 600, 1, W, 8]].map((a) => heart(...a)).join('') },
    'mothers-day': { draw: () => M(330, 205, OX, 'MOTHER’S DAY') + M(450, 104, DEEP, 'Flowers and gifts inside', B) + [[1010, 660, 1.25, DEEP, Y, 170], [1170, 720, .95, OX, Y, 170], [1330, 640, 1.4, OX, Y, 170], [1500, 716, 1, DEEP, Y, 170], [1670, 650, 1.35, DEEP, Y, 170], [1840, 720, .95, OX, Y, 170], [1995, 660, 1.25, OX, Y, 170], [796, 640, 1.05, DEEP, Y, 200], [2204, 640, 1.05, OX, Y, 200]].map(([x, y, k, a, b, h]) => flower(x, y, k, a, b, OX, h)).join('') },
    'easter': { draw: () => M(360, 225, OX, 'OPEN AT') + M(570, 225, DEEP, 'EASTER') + [[1010, 735, 1.12, DEEP, Y, 'zig', -6], [1175, 750, .92, OX, W, 'dot', 5], [1340, 735, 1.12, Y, OX, 'band', -3], [1505, 750, .92, DEEP, W, 'band', 4], [1670, 735, 1.12, OX, Y, 'zig', -5], [1835, 750, .92, Y, DEEP, 'dot', 6], [1995, 735, 1.12, DEEP, W, 'dot', -4], [796, 745, 1, Y, OX, 'zig', 0], [2204, 745, 1, OX, W, 'band', 0]].map((a) => egg(...a)).join('') },
    'summer': { draw: () => sun(1905, 235, 1.12, Y) + T(975, 370, 235, OX, 'OPEN') + T(975, 570, 235, OX, 'TILL 8') + T(975, 680, 104, DEEP, 'All summer', B) + wave(690, 2330, 755, 34, DEEP) + wave(735, 2330, 805, 34, OX) },
    'back-to-school': { draw: () => M(330, 205, OX, 'BACK TO') + M(525, 205, DEEP, 'SCHOOL') + M(640, 98, OX, 'Shoes, bags and uniform', B) + pencil(1062, 746, 1.5, Y, OX, 0) + star(796, 300, 58, DEEP) + star(796, 470, 38, Y) + star(2204, 330, 38, Y) + star(2204, 500, 58, DEEP) },
    'halloween': { night: 1, draw: () => M(330, 218, W, 'HALLOWEEN') + M(445, 100, Y, 'Costumes and sweets inside', B) + bat(1090, 545, .85, W, -8) + bat(1890, 540, 1, W, 10) + bat(1500, 535, .6, W, 4) + bat(796, 280, .5, W, -6) + bat(2204, 340, .5, W, 8) + pumpkin(1215, 722, 1.2, Y, '#0B2F80') + pumpkin(1500, 744, .95, W, '#0B2F80') + pumpkin(1785, 722, 1.2, Y, '#0B2F80') },
    'black-friday': { night: 1, draw: () => T(960, 330, 235, W, 'BLACK') + T(960, 540, 235, Y, 'FRIDAY') + T(963, 680, 112, W, '20% off everything', B) + at(1880, 330, 1.5, 14, `<path fill="${Y}" fill-rule="evenodd" d="M-62 -70L0 -112L62 -70L62 104L-62 104ZM0 -84A13 13 0 1 0 .1 -84Z"/><text x="0" y="56" text-anchor="middle" font-family="VE Headline" font-size="112" fill="#0B2F80">%</text>`) },
    'now-open': { draw: () => flags(905, 2096, 62, [OX, Y, DEEP]) + M(500, 300, OX, 'NOW OPEN') + M(640, 120, DEEP, 'Come in and see us', B) },
    'opening-soon': { draw: () => [[723, 147], [911, 1179], [2131, 146]].map(([x, w]) => `<rect x="${x}" y="50" width="${w}" height="798" fill="${OX}"/>`).join('') + M(400, 235, W, 'OPENING') + M(610, 235, Y, 'SOON') + M(745, 100, W, 'Your shop name', B) },
    'sale': { draw: () => `<g fill="${DEEP}"><rect x="911" y="150" width="1179" height="470"/><rect x="723" y="150" width="147" height="470"/><rect x="2131" y="150" width="146" height="470"/></g>` + M(560, 500, Y, 'SALE') + M(755, 124, OX, 'On now, inside', B) },
    'opening-hours': { draw: () => M(250, 150, OX, 'NEW OPENING HOURS') + [['Monday to Friday', '8 to 6'], ['Saturday', '9 to 5'], ['Sunday', '10 to 4']].map(([a, b], i) => T(1010, 400 + i * 132, 112, i === 2 ? DEEP : OX, a, B) + T(1990, 400 + i * 132, 112, i === 2 ? DEEP : OX, b, B, 'end') + (i < 2 ? `<rect x="1010" y="${436 + i * 132}" width="980" height="4" fill="${OX}"/>` : '')).join('') + M(785, 74, OX, 'Your phone number', B) },
    'hiring': { draw: () => `<path fill="${DEEP}" d="M985 150H2015V590H1330L1210 716V590H985Z"/>` + M(350, 190, W, 'WE’RE') + M(530, 190, Y, 'HIRING') + T(1370, 745, 118, OX, 'Ask at the till', B) }
  };

  // Example shop front: a stock photo of an empty shop window (assets/stock, see assets/STOCK.md) with an example design on the glass.
  // Fills an .art element of any shape from 2:1 to 3.2:1. o.occasion = one of VE_SEASON.occasions, 'christmas' (same as o.xmas = true) or nothing: daytime with lettering for any week of the year.
  // Drawn in the photo's own units: 3000 x 935, main pane x 911 to 2090, side panes 723 to 870 and 2131 to 2276, glass y 50 to 846.
  function shopfront(box, o) {
    o = o || {};
    const occ = OCC[o.occasion], xmas = o.xmas || o.occasion === 'christmas', night = xmas || (occ && occ.night);
    const key = 'sf' + (shopfront.n = (shopfront.n || 0) + 1);
    const panes = [[723, 147], [911, 1179], [2131, 146]].map(([x, w]) => `<rect x="${x}" y="50" width="${w}" height="798"/>`).join('');
    let g;
    if (occ) g = `<g clip-path="url(#${key})">${occ.draw()}</g>`;
    else if (xmas) {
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
    box.insertAdjacentHTML('afterbegin', `<img src="../assets/stock/shopfront-${night ? 'evening' : 'day'}.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
      <svg viewBox="${(3000 - vw) / 2} ${(935 - vh) / 2} ${vw} ${vh}" style="position:absolute;inset:0;width:100%;height:100%"><clipPath id="${key}">${panes}</clipPath><g opacity=".95">${g}</g></svg>`);
  }

  window.VE_SEASON = { flake, star, rng, shopfront, occasions: Object.keys(OCC).concat('christmas') };
})();
