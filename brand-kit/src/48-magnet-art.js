/* Shared magnet artwork (used by 48-magnet-spike-mockups.html and 49-magnet-cars.html).
   Needs 47-magnet-spike-ideas.js loaded first. */
  const BL = '#0057FF', YL = '#E5E521', CH = '#00205C', DK = '#00205C', LINE = '#3A3A3A', GLASS = '#3C4854';
  const TITLES = { A: 'Idea A: sweep up', B: 'Idea B: sweep down', C: 'Idea C: clean taper' };
  let uid = 0;

  // Artwork for one magnet in its own mm coordinates (offside points; mirrored for nearside).
  function magnetArt(idea, side) {
    const s = window.SPIKES[idea], W = s.width, H = s.height, os = side === 'offside';
    const pts = os ? s.offside : s.nearside;
    const id = 'm' + (uid++);
    // geometry is read from the offside outline, then mirrored with X()
    const o = s.offside, X = (x) => (os ? x : W - x);
    const rootX = s.bodyX;   // where the full-height body starts (from the generator)
    const poly = (p, f) => `<polygon points="${p.map(([x, y]) => `${X(x)},${y}`).join(' ')}" fill="${f}"/>`;
    const n = o.slice(0, 3);   // top-front, nose point, bottom-front
    // a line running parallel to the nose, moved back by dx
    const chevron = (dx) => [[n[0][0] - dx, -10], [n[1][0] - dx, n[1][1]], [n[2][0] - dx, H + 10]];
    // flat colours: the tail is blue, and ends on the same angle as the nose, well clear of the lettering.
    // The finger next to the body reaches past that line, so it is filled too (corner numbers from the outline).
    const finger = { A: [5, 6, 7], B: [10, 11, 12] }[idea];
    const tail = poly([[-20, -20], ...chevron(n[1][0] - rootX + 14), [-20, H + 20]], BL) + (finger ? poly(finger.map((i) => o[i]), BL) : '');
    // a single thin yellow line running parallel to the nose, nothing else up front
    const off = 34;
    const blade = poly([...chevron(off), ...chevron(off + 5).reverse()], YL);
    // lettering block, scaled to fit the full-height part of the body (between the tail and the nose)
    const topY = n[0][1], botY = n[2][1], midY = (topY + botY) / 2;
    const x0 = rootX + 30, avail = n[0][0] - off - 26 - x0, availH = botY - topY - 26;
    const sc = Math.min(1, avail / 336, availH / 214);
    const line = (y, size, fill, txt, font = 'font-family="Bebas Neue"') => `<text y="${y}" text-anchor="${os ? 'start' : 'end'}" font-size="${size}" fill="${fill}" ${font}>${txt}</text>`;
    const logoW = 176, logoH = logoW * 213 / 655;
    const block = `<g transform="translate(${X(x0)},${midY}) scale(${sc.toFixed(3)})">
        <image href="../assets/logo-full-on-dark.svg" x="${os ? 0 : -logoW}" y="-106" width="${logoW}" height="${logoH}"/>
        ${line(-20, 21, YL, 'MOBILE SIGNWRITING · WEST LONDON')}
        ${line(41, 68, '#fff', '07348 580 359')}
        ${line(71, 24, YL, 'vectoredge.co.uk', 'font-family="Barlow Condensed" font-weight="700"')}
        ${line(97, 19, '#fff', 'VANS · SHOP WINDOWS · OFFICE GLASS')}
      </g>`;
    const d = 'M' + pts.map((p) => p.join(',')).join(' L') + 'Z';
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
      <g clip-path="url(#${id})">
        <rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${DK}"/>
        ${tail}${blade}
        ${block}
      </g>`;
  }
