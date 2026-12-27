/* Streetwear range: garment drawings and film, shared by 33-streetwear-mockups.html and 34-streetwear-posts.html.
   Every garment is drawn in millimetres, size L. Shapes come from window.VE_SW (33-streetwear-data.js, made by tools/gen_streetwear.py).
   night = what a driver sees: the garment and the colour film go dark, the silver reflective film sends the light back. */
(function () {
  const SW = window.VE_SW;
  const FILM = { blue: '#0057FF', yellow: '#E5E521', white: '#FFFFFF', oxford: '#00205C', silver: '#B4B8BD' };
  const FILMNAME = { blue: 'Blue', yellow: 'Yellow', white: 'White', oxford: 'Oxford blue', silver: 'Silver reflective' };
  const COL = { black: '#19191B', charcoal: '#3A3B3E', bone: '#E9E4D9', stone: '#B7AE9C', oxford: '#00205C' };
  const COLNAME = { black: 'Black', charcoal: 'Charcoal', bone: 'Bone', stone: 'Stone', oxford: 'Oxford blue' };
  const VB = {
    tee: '-90 10 1000 780', longsleeve: '-80 10 980 740', hoodie: '-80 -110 980 905', crew: '-80 20 980 780',
    coach: '-60 -10 940 800', cargo: '80 -15 660 1130', cap: '-14 0 328 260', beanie: '10 0 280 250' };
  const NAME = { tee: 'Heavyweight boxy tee', longsleeve: 'Long-sleeve tee', hoodie: 'Oversized hoodie', crew: 'Crew-neck sweatshirt', coach: 'Coach jacket', cargo: 'Cargo trousers', cap: '5-panel cap', beanie: 'Rib beanie' };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16), f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
  }
  function mix(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const NIGHT = '#0A0D16';
  function pal(key, m) {
    const c = COL[key];
    if (m === 'night') { const f = mix(c, NIGHT, 0.86), up = (t) => mix(f, '#8FA0C8', t); return { f, st: up(0.3), sm: up(0.16), rib: up(0.05), dk: mix(f, '#000000', 0.45), cord: up(0.2), metal: up(0.25) }; }
    const n = parseInt(c.slice(1), 16), lum = (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255, light = lum > 0.55;
    return { f: c, st: shade(c, light ? -0.42 : -0.6), sm: light ? shade(c, -0.3) : shade(c, 0.26), rib: shade(c, light ? -0.07 : 0.07), dk: shade(c, light ? -0.16 : -0.38), cord: light ? '#3A3B3E' : '#CFC8B8', metal: '#9B9EA2' };
  }

  const defs = `<defs>
    <linearGradient id="veSheen" x1="0" y1="0" x2="60" y2="80" gradientUnits="userSpaceOnUse" spreadMethod="reflect"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5d6168" stop-opacity=".22"/></linearGradient>
    <filter id="veGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="veGlowS" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>`;
  function film(f, d, m, small) {
    const p = (fill, x = '') => `<path d="${d}" fill="${fill}" fill-rule="evenodd"${x}/>`;
    if (m === 'night') return f === 'silver' ? p('#DCE6FF', ` filter="url(#${small ? 'veGlowS' : 'veGlow'})" opacity=".55"`) + p('#F6F9FF') : p(mix(FILM[f], NIGHT, 0.8));
    return p(FILM[f]) + (f === 'silver' ? p('url(#veSheen)') : '');
  }
  const partSvg = (p, m, small) => Object.entries(p.films).map(([f, d]) => film(f, d, m, small)).join('');

  /* ---------- garments ---------- */
  const X = (x) => 820 - x;
  const dash = (d, c, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="6 5" opacity=".85"/>`;
  const fold = (d, o = 0.08) => `<path d="${d}" fill="#000" opacity="${o}"/>`;
  const crease = (d, p) => `<path d="${d}" fill="none" stroke="${p.st}" stroke-width="1.6" opacity=".28"/>`;
  const body = (d, p, w = 3) => `<path d="${d}" fill="${p.f}" stroke="${p.st}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const rib = (d, p) => `<path d="${d}" fill="${p.rib}" stroke="${p.st}" stroke-width="3" stroke-linejoin="round"/>`;
  function neck(p, back) {
    const y = back ? 62 : 128;
    return (back ? '' : `<path d="M330,42 Q410,66 490,42 Q410,118 330,42 Z" fill="${p.dk}"/>`) +
      `<path d="M318,40 Q410,${y} 502,40" fill="none" stroke="${p.rib}" stroke-width="20"/><path d="M318,40 Q410,${y} 502,40" fill="none" stroke="${p.st}" stroke-width="2"/>` +
      `<path d="M331,50 Q410,${y + (back ? 9 : 2)} 489,50" fill="none" stroke="${p.st}" stroke-width="1.4" opacity=".6"/>`;
  }
  function cuffs(p) {
    let l = ''; for (let i = 1; i < 7; i++) { const t = i / 7, a = -48 + 92 * t, b = 632 + 12 * t, c = -58 + 100 * t, e = 712 + 12 * t; l += `M${a},${b} L${c},${e} M${X(a)},${b} L${X(c)},${e} `; }
    return rib('M-48,632 L44,644 L42,724 L-58,712 Z', p) + rib(`M${X(-48)},632 L${X(44)},644 L${X(42)},724 L${X(-58)},712 Z`, p) + `<path d="${l}" stroke="${p.st}" stroke-width="1.2" opacity=".35"/>`;
  }
  function hem(p) { let l = ''; for (let x = 110; x < 720; x += 13) l += `M${x},706 L${x},772 `; return rib('M95,700 L725,700 L725,772 Q725,778 719,778 L101,778 Q95,778 95,772 Z', p) + `<path d="${l}" stroke="${p.st}" stroke-width="1.2" opacity=".35"/>`; }
  const G = {
    tee(p, back) {
      return body(`M318,40 Q410,${back ? 62 : 128} 502,40 L710,78 L890,196 L832,352 L710,330 L710,770 L110,770 L110,330 L-12,352 L-70,196 L110,78 Z`, p) +
        fold('M110,330 Q150,430 136,560 L110,560 Z') + fold('M710,330 Q670,430 684,560 L710,560 Z') + crease('M300,560 Q290,660 306,750 M548,560 Q560,660 532,752', p) + neck(p, back) +
        dash('M110,78 L110,330', p.sm) + dash('M710,78 L710,330', p.sm) + dash('M110,748 L710,748', p.sm) + dash('M110,742 L710,742', p.sm) + dash('M-53,185 L5,341', p.sm) + dash(`M${X(-53)},185 L${X(5)},341`, p.sm);
    },
    longsleeve(p, back) {
      return body(`M318,40 Q410,${back ? 62 : 128} 502,40 L735,92 L868,632 L784,646 L712,360 L712,740 L108,740 L108,360 L36,646 L-48,632 L85,92 Z`, p) +
        rib('M-48,632 L36,646 L32,680 L-52,666 Z', p) + rib(`M${X(-48)},632 L${X(36)},646 L${X(32)},680 L${X(-52)},666 Z`, p) +
        fold('M108,360 Q140,470 128,620 L108,620 Z') + fold('M712,360 Q680,470 692,620 L712,620 Z') + neck(p, back) +
        dash('M100,88 L108,360', p.sm) + dash('M720,88 L712,360', p.sm) + dash('M108,718 L712,718', p.sm) + dash('M108,712 L712,712', p.sm);
    },
    crew(p, back) {
      return body(`M318,40 Q410,${back ? 62 : 128} 502,40 L735,92 L868,632 L776,644 L735,392 L735,700 L85,700 L85,392 L44,644 L-48,632 L85,92 Z`, p) + cuffs(p) + hem(p) +
        fold('M85,392 Q120,500 112,690 L85,690 Z', 0.12) + fold('M735,392 Q700,500 708,690 L735,690 Z', 0.12) + neck(p, back) +
        dash('M85,92 L85,392', p.sm) + dash('M735,92 L735,392', p.sm);
    },
    hoodie(p, back) {
      let s = back ? '' : body('M300,62 Q286,-78 410,-90 Q534,-78 520,62 Z', p);
      s += body(`M322,52 Q410,${back ? 70 : 118} 498,52 L735,108 L868,632 L776,644 L735,392 L735,700 L85,700 L85,392 L44,644 L-48,632 L85,108 Z`, p) + cuffs(p) + hem(p) +
        fold('M85,392 Q120,500 112,690 L85,690 Z', 0.12) + fold('M735,392 Q700,500 708,690 L735,690 Z', 0.12) + dash('M85,108 L85,392', p.sm) + dash('M735,108 L735,392', p.sm);
      if (back) return s + body('M292,64 Q262,-72 410,-86 Q558,-72 528,64 Q524,252 410,272 Q296,252 292,64 Z', p) + fold('M300,200 Q410,300 520,200 Q524,252 410,280 Q296,252 300,200 Z', 0.18) + dash('M410,-86 L410,272', p.sm);
      return s + `<path d="M322,56 Q330,-44 410,-50 Q490,-44 498,56 Q460,82 410,124 Q360,82 322,56 Z" fill="${p.dk}"/><path d="M322,56 Q330,-44 410,-50 Q490,-44 498,56" fill="none" stroke="${p.rib}" stroke-width="12"/><path d="M300,62 Q286,-78 410,-90 Q534,-78 520,62" fill="none" stroke="${p.st}" stroke-width="3"/>` +
        body('M250,500 L570,500 L606,694 L214,694 Z', p, 2.6) + `<path d="M250,500 L264,500 L232,694 L214,694 Z M570,500 L556,500 L588,694 L606,694 Z" fill="${p.dk}" opacity=".8"/>` + dash('M262,510 L558,510', p.sm, 1.3) +
        `<g fill="none" stroke="${p.cord}" stroke-width="6" stroke-linecap="round"><path d="M388,112 Q382,170 378,222"/><path d="M432,112 Q438,170 442,222"/></g><rect x="373" y="216" width="10" height="22" rx="3" fill="${p.metal}"/><rect x="437" y="216" width="10" height="22" rx="3" fill="${p.metal}"/>` +
        `<circle cx="388" cy="110" r="6" fill="${p.dk}" stroke="${p.metal}" stroke-width="2"/><circle cx="432" cy="110" r="6" fill="${p.dk}" stroke="${p.metal}" stroke-width="2"/>`;
    },
    coach(p, back) {
      const cf = 'M-30,640 L60,650 L58,706 L-36,698 Z', cg = `M${X(-30)},640 L${X(60)},650 L${X(58)},706 L${X(-36)},698 Z`;
      let s = body(`M330,40 Q410,${back ? 56 : 66} 490,40 L705,92 L850,640 L760,650 L705,360 L705,760 L115,760 L115,360 L60,650 L-30,640 L115,92 Z`, p) + rib(cf, p) + rib(cg, p) +
        fold('M115,360 Q150,480 140,700 L115,700 Z', 0.1) + fold('M705,360 Q670,480 680,700 L705,700 Z', 0.1) +
        dash('M115,92 L115,360', p.sm) + dash('M705,92 L705,360', p.sm) + dash('M115,730 L705,730', p.sm) + dash('M115,754 L705,754', p.sm, 1.2);
      if (back) return s + `<path d="M330,40 Q410,58 490,40 L496,10 Q410,30 324,10 Z" fill="${p.rib}" stroke="${p.st}" stroke-width="2.6"/>`;
      s += `<path d="M334,42 Q410,62 486,42 L486,52 Q410,84 334,52 Z" fill="${p.dk}"/>` + body('M330,40 Q312,52 296,72 L358,156 L406,96 Z', p, 2.6) + body('M490,40 Q508,52 524,72 L462,156 L414,96 Z', p, 2.6) +
        `<rect x="396" y="100" width="28" height="660" fill="${p.f}" stroke="${p.st}" stroke-width="2"/>` + [150, 290, 430, 570, 700].map((y) => `<circle cx="410" cy="${y}" r="7.5" fill="${p.metal}" stroke="${p.st}" stroke-width="1.5"/>`).join('') +
        `<polygon points="198,466 212,464 260,602 246,604" fill="${p.dk}"/><polygon points="${X(198)},466 ${X(212)},464 ${X(260)},602 ${X(246)},604" fill="${p.dk}"/>`;
      return s;
    },
    cargo(p, back) {
      let s = body('M195,46 L625,46 L645,280 L632,1050 L424,1050 L412,330 L408,330 L396,1050 L188,1050 L175,280 Z', p) + `<rect x="195" y="0" width="430" height="46" fill="${p.rib}" stroke="${p.st}" stroke-width="3"/>` +
        [228, 318, 502, 592].map((x) => `<rect x="${x - 6}" y="-6" width="12" height="58" rx="2" fill="${p.f}" stroke="${p.st}" stroke-width="2"/>`).join('') +
        fold('M408,330 L396,1050 L370,1050 Q392,700 380,360 Z', 0.1) + fold('M412,330 L424,1050 L450,1050 Q428,700 440,360 Z', 0.1) + dash('M188,1030 L396,1030', p.sm) + dash('M424,1030 L632,1030', p.sm);
      const pk = (Y) => `<polygon points="${Y(182)},468 ${Y(302)},468 ${Y(302)},652 ${Y(182)},652" fill="${p.f}" stroke="${p.st}" stroke-width="2.4"/><polygon points="${Y(182)},468 ${Y(190)},468 ${Y(190)},652 ${Y(182)},652" fill="${p.dk}" opacity=".5"/><polygon points="${Y(178)},446 ${Y(306)},446 ${Y(306)},504 ${Y(178)},504" fill="${p.f}" stroke="${p.st}" stroke-width="2.4"/>`;
      s += `<path d="M410,46 L410,330" fill="none" stroke="${p.st}" stroke-width="2"/>`;
      if (back) s += dash('M195,70 Q410,140 625,70', p.sm) + [236, 454].map((x) => `<polygon points="${x},150 ${x + 130},150 ${x + 130},286 ${x + 65},300 ${x},286" fill="${p.f}" stroke="${p.st}" stroke-width="2.4"/><polygon points="${x - 4},134 ${x + 134},134 ${x + 134},176 ${x - 4},176" fill="${p.f}" stroke="${p.st}" stroke-width="2.4"/>`).join('');
      else s += `<circle cx="410" cy="23" r="8" fill="${p.metal}" stroke="${p.st}" stroke-width="1.5"/>` + dash('M440,52 L440,232 Q440,262 412,274', p.sm) + `<path d="M244,46 Q226,140 178,206 M576,46 Q594,140 642,206" fill="none" stroke="${p.st}" stroke-width="2.6"/>`;
      return s + pk((v) => v) + pk(X);
    },
    cap(p) {
      let s = body('M28,186 C26,62 84,22 150,20 C216,22 274,62 272,186 Z', p, 2.2) + fold('M28,186 C26,120 40,80 70,52 C52,90 48,140 52,186 Z', 0.12) + fold('M272,186 C274,120 260,80 230,52 C248,90 252,140 248,186 Z', 0.12) +
        dash('M98,30 C78,80 68,130 66,186', p.sm, 1.3) + dash('M202,30 C222,80 232,130 234,186', p.sm, 1.3) + `<circle cx="150" cy="21" r="7" fill="${p.rib}" stroke="${p.st}" stroke-width="1.6"/><circle cx="46" cy="120" r="3.5" fill="${p.dk}"/><circle cx="254" cy="120" r="3.5" fill="${p.dk}"/>` +
        `<path d="M14,184 Q150,170 286,184 Q306,224 150,242 Q-6,224 14,184 Z" fill="${p.rib}" stroke="${p.st}" stroke-width="2.2" stroke-linejoin="round"/>`;
      for (const k of [12, 22, 32]) s += dash(`M${14 + k * 0.6},${190 + k * 0.3} Q150,${176 + k * 1.75} ${286 - k * 0.6},${190 + k * 0.3}`, p.sm, 1.1);
      return s;
    },
    beanie(p) {
      let r = '', k = ''; for (let x = 36; x < 266; x += 9) r += `M${x},152 L${x},226 `; for (let x = 52; x < 250; x += 12) k += `M${x},146 Q${x + (x - 150) * 0.15},70 150,24 `;
      return body('M38,150 C36,48 96,16 150,16 C204,16 264,48 262,150 Z', p, 2.2) + `<path d="${k}" fill="none" stroke="${p.st}" stroke-width="1" opacity=".3"/><rect x="28" y="144" width="244" height="88" rx="10" fill="${p.rib}" stroke="${p.st}" stroke-width="2.2"/><path d="${r}" stroke="${p.st}" stroke-width="1.2" opacity=".35"/>`;
    },
  };

  const byId = (id) => SW.find((d) => d.id === id);
  const garOf = (d, view) => (d.garment2 && view === 'back' ? [d.garment2, d.col2] : [d.garment, d.col]);
  /* garment with the design on it. extra(view) may add size lines */
  function wear(d, view, m = 'day', extra = '', vb) {
    if (typeof d === 'string') d = byId(d);
    const [g, col] = garOf(d, view), p = pal(col, m), small = g === 'cap' || g === 'beanie';
    const put = d.place.filter((q) => q.view === view).map((q) => `<g transform="translate(${q.x},${q.y})${q.rot ? ` rotate(${q.rot})` : ''}">${partSvg(d.parts[q.part], m, small)}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || VB[g]}" preserveAspectRatio="xMidYMid meet">${defs}${G[g](p, view === 'back')}${put}${extra}</svg>`;
  }
  /* one film's cut sheet, as in the file */
  function cutSheet(d, f, pad = 6) {
    const F = d.files.find((x) => x.film === f), [w, h] = d.sheet;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}" preserveAspectRatio="xMidYMid meet"><path d="${F.body}" fill="${FILM[f]}" fill-rule="evenodd"/>${F.marks ? `<path d="${F.marks}" fill="${FILM[f]}"/>` : ''}</svg>`;
  }
  window.VE_ART = { SW, FILM, FILMNAME, COL, COLNAME, NAME, VB, wear, cutSheet, byId, garOf, shade, mix, hero: (d) => (d.place.some((q) => q.view === 'back') && !d.garment2 && !['both-halves', 'ha4', 'round-the-side'].includes(d.id) ? 'back' : 'front') };
})();
