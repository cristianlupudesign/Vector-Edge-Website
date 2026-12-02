/* Vector Edge streetwear range: shared artwork + reflective helpers.
   Used by 33-streetwear-mockups.html (placed on garments, day + night) and
   34-streetwear-artwork.html (DTF print files at actual size).
   All units are millimetres. Each art piece is drawn with its top-left at 0,0.
   Needs window.VE_PATHS from 33-streetwear-paths.js (generated geometry). */
(function () {
  const C = { blue: '#0057FF', yellow: '#E5E521', charcoal: '#2B2B2B', white: '#FFFFFF', refl: '#B9BCC0' };
  const LR = 213 / 655; // full logo height / width
  const P = window.VE_PATHS;

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
  }
  // printed (DTF) ink: full colour by day, almost gone at night
  const ink = (hex, mode) => (mode === 'night' ? shade(hex, -0.8) : hex);
  const img = (src, x, y, w, h, mode) => `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" ${mode === 'night' ? 'opacity=".16"' : ''}/>`;
  const txt = (s, x, y, o) => `<text x="${x}" y="${y}" fill="${o.fill}" font-family="${o.f || 'Bebas Neue'}" font-weight="${o.w || 400}" font-size="${o.s}" text-anchor="${o.a || 'start'}"${o.tl ? ` textLength="${o.tl}" lengthAdjust="spacingAndGlyphs"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${s}</text>`;

  // defs every garment SVG needs (sheen pattern by day, glow filter by night)
  const defs = `<defs>
    <pattern id="veSheen" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(37)"><rect width="22" height="22" fill="none"/><rect width="4" height="22" fill="#FFFFFF" opacity=".5"/><rect x="9" width="1.5" height="22" fill="#FFFFFF" opacity=".35"/></pattern>
    <linearGradient id="veSheenGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".35"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#7d8186" stop-opacity=".25"/></linearGradient>
    <filter id="veGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="veGlowSm" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.5"/></filter>
  </defs>`;

  // A reflective HTV element from VE_PATHS, placed with an SVG transform
  function refl(key, transform, mode, opts = {}) {
    const e = P[key]; const fr = e.evenodd ? ' fill-rule="evenodd"' : '';
    const path = (fill, extra = '') => `<path d="${e.d}" fill="${fill}"${fr}${extra}/>`;
    if (mode === 'night') {
      return `<g transform="${transform}">${path('#FFFFFF', ` filter="url(#${opts.small ? 'veGlowSm' : 'veGlow'})" opacity=".95"`)}${path('#FFFFFF')}</g>`;
    }
    return `<g transform="${transform}">${path(C.refl)}${path('url(#veSheen)')}${path('url(#veSheenGrad)')}</g>`;
  }
  // Rectangular reflective tape drawn directly (piping, hem tab tape)
  function reflRect(x, y, w, h, mode, rot = '') {
    const r = (fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
    const g = mode === 'night' ? r('#FFFFFF', ' filter="url(#veGlowSm)"') + r('#FFFFFF') : r(C.refl) + r('url(#veSheen)');
    return rot ? `<g transform="${rot}">${g}</g>` : g;
  }

  /* ---------------- DTF art pieces (w, h in mm; svg(mode) draws at 0,0) ---------------- */
  const A = {};

  // Tee: small chest hit (light garment)
  A.teeChest = { w: 70, h: +(70 * LR).toFixed(1), name: 'tee-chest-hit', desc: 'Boxy tee · chest hit · 70 mm',
    svg: (m) => img('../assets/logo-full.svg', 0, 0, 70, 70 * LR, m) };

  // Tee: back-neck print
  A.teeNeck = { w: 70, h: 19, name: 'tee-back-neck', desc: 'Boxy tee · back neck · 70 mm',
    svg: (m) => txt('VECTOR EDGE', 35, 10.5, { s: 13.5, fill: ink(C.charcoal, m), a: 'middle', tl: 70 }) +
      txt('MOBILE SIGNWRITING <tspan fill="' + ink(C.blue, m) + '">·</tspan> RUISLIP · HA4', 35, 18, { f: 'Barlow Condensed', w: 600, s: 6.4, fill: ink(C.charcoal, m), a: 'middle', tl: 70 }) };

  // Tee: big back graphic. The reflective "CUT · WEED · APPLY" line is pressed into the gap at y 216.
  A.teeBack = { w: 300, h: 262, name: 'tee-back-graphic', desc: 'Boxy tee · back graphic · 300 mm (reflective line pressed separately)',
    reflGap: { x: (300 - 178.4) / 2, y: 214 },
    svg: (m) => {
      const ch = ink(C.charcoal, m), bl = ink(C.blue, m), ye = ink(C.yellow, m), wh = ink(C.white, m);
      return txt('MAKE THEM', 0, 82, { s: 117, fill: ch, tl: 300 }) +
        `<polygon points="0,98 300,98 262,196 0,196" fill="${bl}"/>` +
        `<polygon points="246,98 300,98 300,104 264,196 210,196" fill="${ye}"/>` +
        txt('SELL.', 14, 184, { s: 117, fill: wh, tl: 186 }) +
        txt('VECTOR EDGE <tspan fill="' + bl + '">·</tspan> DESIGNED, CUT AND FITTED IN-HOUSE <tspan fill="' + bl + '">·</tspan> RUISLIP · HA4', 150, 258, { f: 'Barlow Condensed', w: 700, s: 11, fill: ch, a: 'middle', tl: 300 });
    } };

  // Hoodie: centre chest wordmark (dark garment)
  A.hoodieChest = { w: 100, h: +(100 * LR).toFixed(1), name: 'hoodie-chest', desc: 'Oversized hoodie · centre chest · 100 mm',
    svg: (m) => img('../assets/logo-full-on-dark.svg', 0, 0, 100, 100 * LR, m) };

  // Hoodie: oversized logo mark, blue arrowhead printed; the shard is reflective HTV
  A.hoodieBackBlue = { w: P.hoodieMarkBlue.w, h: P.hoodieMarkBlue.h, name: 'hoodie-back-mark-blue', desc: 'Oversized hoodie · back mark (blue part) · 376 mm',
    svg: (m) => `<path d="${P.hoodieMarkBlue.d}" fill="${ink(C.blue, m)}" fill-rule="evenodd"/>` };

  // Hoodie: vertical sleeve text (art is horizontal; press it running down the sleeve)
  A.hoodieSleeve = { w: 340, h: 19, name: 'hoodie-sleeve-text', desc: 'Oversized hoodie · sleeve text · 340 mm (rotate 90°, reading down)',
    svg: (m) => txt('MOBILE SIGNWRITING <tspan fill="' + ink(C.yellow, m) + '">·</tspan> WEST LONDON', 0, 18, { s: 25.4, fill: ink(C.white, m), tl: 340, ls: 2 }) };

  // Coach jacket: left chest + back block
  A.coachChest = { w: 90, h: +(90 * LR).toFixed(1), name: 'coach-chest', desc: 'Coach jacket · left chest · 90 mm',
    svg: (m) => img('../assets/logo-full-on-dark.svg', 0, 0, 90, 90 * LR, m) };
  A.coachBack = { w: 240, h: 122, name: 'coach-back', desc: 'Coach jacket · back block · 240 mm',
    svg: (m) => img('../assets/logo-full-on-dark.svg', 0, 0, 240, 240 * LR, m) +
      txt('MOBILE SIGNWRITING <tspan fill="' + ink(C.yellow, m) + '">·</tspan> WEST LONDON', 120, 104, { s: 21, fill: ink(C.white, m), a: 'middle', tl: 240, ls: 1 }) +
      txt('DESIGNED, CUT AND FITTED IN-HOUSE', 120, 120, { f: 'Barlow Condensed', w: 700, s: 11.5, fill: ink(C.yellow, m), a: 'middle', tl: 200 }) };

  // Cargo: vertical leg print (art horizontal; runs down the shin)
  A.cargoLeg = { w: 250, h: 22, name: 'cargo-leg-text', desc: 'Cargo trousers · leg text · 250 mm (rotate 90°, reading down)',
    svg: (m) => txt('CUT <tspan fill="' + ink(C.blue, m) + '">·</tspan> WEED <tspan fill="' + ink(C.blue, m) + '">·</tspan> APPLY', 0, 21, { s: 30, fill: ink(C.charcoal, m), tl: 250, ls: 3 }) };

  // Woven-label style tabs (printed DTF; can also be ordered as real woven labels)
  function label(w, h, m, mark) {
    const ch = ink('#1E1E1F', m), ye = ink(C.yellow, m), wh = ink(C.white, m);
    return `<rect x="0" y="0" width="${w}" height="${h}" rx="1" fill="${ch}"/>` +
      `<rect x="1.6" y="1.6" width="${w - 3.2}" height="${h - 3.2}" fill="none" stroke="${ye}" stroke-width=".5" stroke-dasharray="1.6 1.1"/>` +
      (mark ? `<image href="../assets/logo-mark.svg" x="4.5" y="${(h - 11.5) / 2}" width="13.5" height="11.5" ${m === 'night' ? 'opacity=".16"' : ''}/>` : '') +
      txt('VECTOR EDGE', mark ? 21.5 : w / 2, h / 2 + 1.2, { s: mark ? 9.4 : 8.4, fill: wh, a: mark ? 'start' : 'middle', tl: mark ? w - 26 : w - 12 }) +
      txt('RUISLIP · HA4', mark ? 21.5 : w / 2, h / 2 + 6.4, { f: 'Barlow Condensed', w: 700, s: 4.4, fill: ye, a: mark ? 'start' : 'middle', ls: 0.5 });
  }
  A.cargoTab = { w: 50, h: 18, name: 'cargo-hem-tab', desc: 'Cargo trousers · back pocket tab · 50 mm', svg: (m) => label(50, 18, m, false) };
  A.beaniePatch = { w: 62, h: 22, name: 'beanie-patch', desc: 'Beanie · cuff patch · 62 mm', svg: (m) => label(62, 22, m, true) };

  // place an art piece on a garment
  function place(key, x, y, mode, extra = '') {
    const a = A[key];
    return `<g transform="translate(${x},${y})${extra}">${a.svg(mode)}</g>`;
  }

  window.VE_ART = { A, C, LR, shade, ink, txt, img, defs, refl, reflRect, place };
})();
