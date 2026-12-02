/* Shared drawing helpers for the 43a/43b seasonal window-graphics campaign.
   Shapes are drawn as flat, cut-vinyl style geometry (no gradients). */
(function () {
  // 6-arm snowflake from rectangles: each arm has a spine and two pairs of chevron branches.
  function flake(cx, cy, r, fill, rot) {
    const w = r * 0.12, arms = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * 60;
      arms.push(`<g transform="rotate(${a} ${cx} ${cy})">
        <rect x="${cx - w / 2}" y="${cy - r}" width="${w}" height="${r}" />
        <rect x="${cx - w / 2}" y="${cy - r * 0.62}" width="${w}" height="${r * 0.36}" transform="rotate(45 ${cx} ${cy - r * 0.62})"/>
        <rect x="${cx - w / 2}" y="${cy - r * 0.62}" width="${w}" height="${r * 0.36}" transform="rotate(-45 ${cx} ${cy - r * 0.62})"/>
        <rect x="${cx - w / 2}" y="${cy - r * 0.9}" width="${w}" height="${r * 0.22}" transform="rotate(45 ${cx} ${cy - r * 0.9})"/>
        <rect x="${cx - w / 2}" y="${cy - r * 0.9}" width="${w}" height="${r * 0.22}" transform="rotate(-45 ${cx} ${cy - r * 0.9})"/>
      </g>`);
    }
    return `<g fill="${fill}">${arms.join('')}<polygon points="${hex(cx, cy, r * 0.2)}"/></g>`;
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

  // Generic shop front with window graphics (evergreen theme). w x h user units.
  function shopfront(w, h, o) {
    o = o || {};
    const C = o.charcoal || '#2B2B2B', B = '#0057FF', Y = '#E5E521', W = '#FFFFFF';
    const fascia = h * 0.16, gx = w * 0.06, gy = fascia + h * 0.06, gw = w * 0.6, gh = h * 0.68, dx = gx + gw + w * 0.04, dw = w - dx - w * 0.06;
    const frost = `<rect x="${gx}" y="${gy + gh * 0.56}" width="${gw}" height="${gh * 0.16}" fill="#DDE7FF" opacity=".85"/>
      ${[...Array(9)].map((_, i) => `<rect x="${gx + gw * 0.06 + i * gw * 0.1}" y="${gy + gh * 0.6}" width="${gw * 0.05}" height="${gh * 0.08}" fill="${W}" opacity=".9"/>`).join('')}`;
    const bands = (y) => `<rect x="${dx}" y="${y}" width="${dw}" height="${h * 0.028}" fill="#DDE7FF" opacity=".9"/>
      ${[...Array(6)].map((_, i) => `<circle cx="${dx + dw * (0.12 + i * 0.152)}" cy="${y + h * 0.014}" r="${h * 0.008}" fill="${B}"/>`).join('')}`;
    return `
      <rect x="0" y="0" width="${w}" height="${h}" fill="${C}"/>
      <rect x="0" y="0" width="${w}" height="${fascia}" fill="${B}"/>
      <text x="${w * 0.06}" y="${fascia * 0.68}" font-family="Bebas Neue" font-size="${fascia * 0.62}" fill="${W}" letter-spacing="2">YOUR SHOP</text>
      <polygon points="${w * 0.72},0 ${w},0 ${w},${fascia} ${w * 0.64},${fascia}" fill="${Y}"/>
      <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#3B4652"/>
      <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="none" stroke="#1E1E1E" stroke-width="${w * 0.012}"/>
      <text x="${gx + gw * 0.07}" y="${gy + gh * 0.2}" font-family="Bebas Neue" font-size="${gh * 0.15}" fill="${W}">OPEN FOR</text>
      <text x="${gx + gw * 0.07}" y="${gy + gh * 0.36}" font-family="Bebas Neue" font-size="${gh * 0.15}" fill="${Y}">BUSINESS</text>
      <rect x="${gx + gw * 0.07}" y="${gy + gh * 0.42}" width="${gw * 0.42}" height="${gh * 0.035}" fill="${W}"/>
      ${frost}
      <g>
        <rect x="${gx + gw * 0.62}" y="${gy + gh * 0.08}" width="${gw * 0.3}" height="${gh * 0.38}" fill="none" stroke="${W}" stroke-width="${w * 0.004}"/>
        <text x="${gx + gw * 0.77}" y="${gy + gh * 0.16}" text-anchor="middle" font-family="Bebas Neue" font-size="${gh * 0.055}" fill="${W}">OPENING HOURS</text>
        ${[0, 1, 2, 3, 4].map((i) => `<rect x="${gx + gw * 0.65}" y="${gy + gh * (0.21 + i * 0.05)}" width="${gw * 0.24}" height="${gh * 0.012}" fill="${W}" opacity=".8"/>`).join('')}
      </g>
      <rect x="${dx}" y="${gy}" width="${dw}" height="${h - gy}" fill="#3B4652"/>
      <rect x="${dx}" y="${gy}" width="${dw}" height="${h - gy}" fill="none" stroke="#1E1E1E" stroke-width="${w * 0.012}"/>
      ${bands(gy + (h - gy) * 0.36)}${bands(gy + (h - gy) * 0.62)}
      <rect x="${dx + dw * 0.08}" y="${gy + (h - gy) * 0.5}" width="${dw * 0.05}" height="${h * 0.08}" fill="#A9AEB4"/>
      <rect x="0" y="${h * 0.965}" width="${w}" height="${h * 0.035}" fill="#1E1E1E"/>`;
  }

  window.VE_SEASON = { flake, star, rng, shopfront };
})();
