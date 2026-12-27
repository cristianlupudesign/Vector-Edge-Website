/* Shared magnet artwork (used by 48-magnet-spike-mockups.html and 49-magnet-cars.html).
   Needs 47-magnet-spike-ideas.js loaded first. */
  const BL = '#0057FF', YL = '#E5E521', CH = '#2B2B2B', DK = '#1E1E1E', LINE = '#3A3A3A', GLASS = '#3C4854';
  const TITLES = { A: 'IDEA A · SWEEP UP', B: 'IDEA B · SWEEP DOWN', C: 'IDEA C · CLEAN TAPER' };
  const BANDS = { A: [YL, BL, YL, BL], B: [BL, YL, BL, YL], C: [BL, YL, BL] };
  let uid = 0;

  // Artwork for one magnet in its own mm coordinates (offside points; mirrored for nearside).
  function magnetArt(idea, side) {
    const s = window.SPIKES[idea], W = s.width, H = s.height, os = side === 'offside';
    const pts = os ? s.offside : s.nearside;
    const id = 'm' + (uid++);
    // geometry is read from the offside outline, then mirrored with X()
    const o = s.offside, X = (x) => (os ? x : W - x);
    const V = s.tip, rootX = s.bodyX;   // tail tip and where the full-height body starts (from the generator)
    // one smooth surface: the spikes fade from the body colour into blue at the tips (no separate triangles)
    const gx1 = X(V[0]), gx2 = X(rootX + 30);
    const grad = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="0" x2="${gx2}" y2="0">
        <stop offset="0" stop-color="${BL}"/><stop offset="0.55" stop-color="#123c9e"/><stop offset="1" stop-color="${DK}"/></linearGradient>`;
    const tailFill = `<rect x="${Math.min(X(-20), X(rootX + 30))}" y="-20" width="${rootX + 50}" height="${H + 40}" fill="url(#${id}g)"/>`;
    // a single thin yellow line running parallel to the nose, nothing else up front
    const n = o.slice(0, 3);   // top-front, nose point, bottom-front
    const off = 34;
    const blade = [[n[0][0] - off - 5, -10], [n[0][0] - off, -10], [n[1][0] - off, n[1][1]], [n[2][0] - off, H + 10], [n[2][0] - off - 5, H + 10], [n[1][0] - off - 5, n[1][1]]];
    const poly = (p, f) => `<polygon points="${p.map(([x, y]) => `${X(x)},${y}`).join(' ')}" fill="${f}"/>`;
    // lettering block, scaled to fit the full-height part of the body (between the tail and the nose)
    const topY = n[0][1], botY = n[2][1], midY = (topY + botY) / 2;
    const x0 = rootX + 30, avail = n[0][0] - off - 26 - x0, availH = botY - topY - 26;
    const sc = Math.min(1, avail / 336, availH / 214);
    const anchor = os ? 'start' : 'end';
    const t = (y, attrs, txt) => `<text transform="translate(0,${y}) skewX(-11)" text-anchor="${anchor}" ${attrs}>${txt}</text>`;
    const logoW = 176, logoH = logoW * 213 / 655;
    const block = `<g transform="translate(${X(os ? x0 : x0 + 14)},${midY}) scale(${sc.toFixed(3)})">
        <image href="../assets/logo-full-on-dark.svg" x="${os ? 0 : -logoW}" y="-106" width="${logoW}" height="${logoH}"/>
        ${t(-22, `font-family="Bebas Neue" font-size="14" letter-spacing="3" fill="${YL}"`, 'MOBILE SIGNWRITING · WEST LONDON')}
        ${t(42, `font-family="Bebas Neue" font-size="66" letter-spacing="0.3" fill="#fff"`, '07348 580 359')}
        ${t(73, `font-family="Barlow Condensed" font-weight="700" font-size="21" fill="${YL}"`, 'vectoredge.co.uk')}
        ${t(98, `font-family="Bebas Neue" font-size="13" letter-spacing="2" fill="#cfcfca"`, 'VANS · SHOP WINDOWS · OFFICE GLASS')}
      </g>`;
    const d = 'M' + pts.map((p) => p.join(',')).join(' L') + 'Z';
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath>${grad}</defs>
      <g clip-path="url(#${id})">
        <rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${DK}"/>
        ${tailFill}${poly(blade, YL)}
        ${block}
      </g>`;
  }
