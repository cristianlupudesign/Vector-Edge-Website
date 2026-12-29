/* The van and its lettering, drawn in centimetres. Used by 22 (our own van) and 57a, 57b (dash proof and fitting proof). */
const BL = '#0057FF', YL = '#E5E521', CH = '#00205C', LINE = '#3A3A3A', GLASS = '#3C4854';
const LR = 213 / 655, MR = 197 / 232;
const img = (src, x, y, w, h, id) => `<image ${id ? `data-spec="${id}"` : ''} href="${src}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const txt = (s, x, y, o = {}) => `<text ${o.id ? `data-spec="${o.id}"` : ''} x="${x}" y="${y}" font-family="${o.f || 'Bebas Neue'}" font-weight="${o.w || 400}" font-size="${o.s}" fill="${o.c || CH}" text-anchor="${o.a || 'start'}" ${o.ls ? `letter-spacing="${o.ls}"` : ''}>${s}</text>`;

/* ---------- Side elevation (front to the right). Units = cm. ---------- */
function vanSide(sliding) {
  const wheel = (cx) => `<circle cx="${cx}" cy="216" r="33" fill="#262626"/><circle cx="${cx}" cy="216" r="19" fill="#A7AAAD"/><circle cx="${cx}" cy="216" r="15" fill="#8C9094"/><circle cx="${cx}" cy="216" r="5" fill="#5B5F63"/>`;
  return `
  <ellipse cx="282" cy="251" rx="270" ry="5" fill="#000" opacity=".08"/>
  <path d="M20,34 Q20,30 24,30 L372,30 Q396,30 405,48 L470,126 Q512,132 530,146 Q541,154 541,172 L542,204 L536,214 L493,214 A43,43 0 0 0 407,214 L153,214 A43,43 0 0 0 67,214 L26,214 Q20,214 20,208 Z" fill="#FFFFFF" stroke="${LINE}" stroke-width="1" stroke-linejoin="round"/>
  <path d="M352,56 L398,56 Q402,56 405,60 L458,122 L352,122 Z" fill="${GLASS}"/>
  <path d="M372,58 L380,58 L360,120 L352,120 Z" fill="#ffffff" opacity=".10"/>
  <g fill="none" stroke="${LINE}" stroke-width=".7">
    <path d="M345,32 L345,206"/><path d="M345,206 L404,206"/><path d="M470,128 L474,172 L474,206"/>
    <path d="M24,34 L24,206" opacity=".5"/>
    ${sliding ? '<path d="M238,40 L338,40 L338,206 L238,206 Z"/><path d="M238,150 L338,150" opacity=".35"/>' : ''}
  </g>
  ${sliding ? '<rect x="322" y="128" width="12" height="3" rx="1.5" fill="#555"/>' : ''}
  <rect x="352" y="134" width="11" height="3" rx="1.5" fill="#555"/>
  <path d="M470,98 L486,96 L488,120 L474,122 Z" fill="#2E2E2E"/>
  <path d="M513,141 L536,150 L538,162 L512,157 Z" fill="#DADDE0" stroke="${LINE}" stroke-width=".6"/>
  <rect x="20" y="166" width="514" height="6" fill="#3A3A3A" opacity=".85"/>
  <rect x="515" y="190" width="29" height="25" rx="3" fill="#2F2F2F"/>
  <rect x="14" y="194" width="16" height="22" rx="2" fill="#2F2F2F"/>
  <rect x="20" y="112" width="5" height="56" fill="#C4412F"/><rect x="20" y="150" width="5" height="10" fill="#E39A2B"/>
  <rect x="14" y="27" width="364" height="3" rx="1.5" fill="#E4E4E2" stroke="${LINE}" stroke-width=".4"/>
  ${wheel(110)}${wheel(450)}`;
}

/* Side livery. Panel runs from the rear corner. dir = +1 rear on left (offside), -1 rear on right (nearside). */
function sideLivery(dir, tag) {
  const X = (x) => (dir === 1 ? x : 560 - x);           // mirror positions, never the artwork
  const a = dir === 1 ? 'start' : 'end';
  const lx = dir === 1 ? 40 : 560 - 40 - 150;
  let s = '';
  // diagonal motif along the lower rear quarter (yellow shard behind, blue slab on top)
  const poly = (pts, fill) => `<polygon points="${pts.map(([x, y]) => `${X(x)},${y}`).join(' ')}" fill="${fill}"/>`;
  s += `<g data-spec="${tag}-shard">${poly([[20, 157], [206, 157], [217.8, 166], [20, 166]], YL)}</g>`;
  s += `<g data-spec="${tag}-slab">${poly([[20, 146], [152, 146], [178, 166], [20, 166]], BL)}</g>`;
  s += img('../assets/logo-full.svg', lx, 42, 150, 150 * LR, `${tag}-logo`);
  s += txt('SIGNWRITING FOR VANS <tspan fill="' + BL + '">·</tspan> SHOP WINDOWS <tspan fill="' + BL + '">·</tspan> OFFICE GLASS', X(40), 106, { s: dir === 1 ? 10.4 : 9.2, a, ls: dir === 1 ? 0.9 : 0.6, id: `${tag}-strap` });
  s += txt('07348 580 359', X(40), 138, { s: 26, a, ls: 0.4, id: `${tag}-phone` });
  // Nearside: the web address sits wholly on the sliding door so no lettering crosses the door shut line.
  if (dir === 1) s += txt('vectoredge.co.uk', X(192), 137, { f: 'Barlow Condensed', w: 600, s: 12.5, c: BL, a, id: `${tag}-web` });
  else s += txt('vectoredge.co.uk', 281, 137, { f: 'Barlow Condensed', w: 600, s: 12.5, c: BL, a: 'middle', id: `${tag}-web` });
  // cab door: mark + web
  const cx = dir === 1 ? 356 : 560 - 356 - 22;
  s += img('../assets/logo-mark.svg', cx, 143, 22, 22 * MR, `${tag}-cabmark`);
  s += txt('vectoredge.co.uk', X(382), 159, { f: 'Barlow Condensed', w: 600, s: 7, c: CH, a, id: `${tag}-cabweb` });
  s += txt('MOBILE SIGNWRITING', X(382), 151, { s: 6.2, a, ls: 0.5, c: BL });
  return s;
}


/* ---------- Rear doors. Units = cm, body 200 wide from x=10 ---------- */
function vanRear() {
  return `
  <ellipse cx="110" cy="251" rx="110" ry="5" fill="#000" opacity=".08"/>
  <rect x="28" y="205" width="34" height="46" rx="6" fill="#262626"/><rect x="158" y="205" width="34" height="46" rx="6" fill="#262626"/>
  <path d="M10,36 Q10,28 20,28 L200,28 Q210,28 210,36 L210,206 L10,206 Z" fill="#FFFFFF" stroke="${LINE}" stroke-width="1"/>
  <g fill="none" stroke="${LINE}" stroke-width=".7"><rect x="22" y="38" width="176" height="166" rx="2"/><path d="M110,38 L110,204"/></g>
  <rect x="100" y="31" width="20" height="3" rx="1" fill="#C4412F"/>
  <rect x="10" y="104" width="10" height="64" rx="2" fill="#C4412F"/><rect x="10" y="146" width="10" height="10" fill="#E39A2B"/>
  <rect x="200" y="104" width="10" height="64" rx="2" fill="#C4412F"/><rect x="200" y="146" width="10" height="10" fill="#E39A2B"/>
  <rect x="113" y="150" width="4" height="15" rx="2" fill="#555"/>
  <g fill="#9a9a96"><rect x="23" y="56" width="3" height="10"/><rect x="23" y="174" width="3" height="10"/><rect x="194" y="56" width="3" height="10"/><rect x="194" y="174" width="3" height="10"/></g>
  <rect x="4" y="204" width="212" height="14" rx="3" fill="#2F2F2F"/>
  <rect x="84" y="205.5" width="52" height="11" rx="1" fill="#F2D21B" stroke="#222" stroke-width=".4"/>`;
}
function rearLivery() {
  let s = '';
  s += img('../assets/logo-full.svg', 35, 46, 150, 150 * LR, 'rear-logo');
  // set 58 mm left of centre so the door split falls in the gap between two words
  s += txt('SIGNWRITING, FITTED AT YOUR ADDRESS', 104.15, 114, { s: 10.6, a: 'middle', ls: 0.4, id: 'rear-tag' });
  s += txt('07348 580 359', 110, 146, { s: 24, a: 'middle', ls: 0.3, id: 'rear-phone' });
  // QR panel on right door
  s += `<g data-spec="rear-qr"><rect x="150" y="156" width="38" height="44" fill="#FFFFFF" stroke="${CH}" stroke-width=".8"/>` +
       img('../assets/qr/website.svg', 155, 159, 28, 28) + `</g>` +
       txt('SCAN · FREE MOCKUP', 169, 196, { s: 4.6, a: 'middle', ls: 0.3, c: BL });
  // left door: web + motif
  s += txt('vectoredge.co.uk', 66, 172, { f: 'Barlow Condensed', w: 600, s: 10, c: BL, a: 'middle', id: 'rear-web' });
  s += `<g data-spec="rear-slab"><polygon points="22,190 96,190 106,204 22,204" fill="${BL}"/></g><polygon points="22,198 112,198 116.6,204 22,204" fill="${YL}"/>`;
  return s;
}

/* ---------- Front ---------- */
function vanFront() {
  return `
  <ellipse cx="110" cy="251" rx="110" ry="5" fill="#000" opacity=".08"/>
  <rect x="26" y="205" width="34" height="46" rx="6" fill="#262626"/><rect x="160" y="205" width="34" height="46" rx="6" fill="#262626"/>
  <path d="M22,36 Q22,28 32,28 L188,28 Q198,28 198,36 L200,120 Q212,128 210,150 L208,206 L12,206 L10,150 Q8,128 20,120 Z" fill="#FFFFFF" stroke="${LINE}" stroke-width="1"/>
  <path d="M40,60 L180,60 L194,126 L26,126 Z" fill="${GLASS}"/>
  <path d="M60,62 L84,62 L66,124 L42,124 Z" fill="#fff" opacity=".08"/>
  <path d="M2,98 L18,96 L20,124 L4,124 Z" fill="#2E2E2E"/><path d="M218,98 L202,96 L200,124 L216,124 Z" fill="#2E2E2E"/>
  <path d="M22,128 L198,128 L208,148 L12,148 Z" fill="#FFFFFF" stroke="${LINE}" stroke-width=".7"/>
  <path d="M16,150 L62,150 L60,166 L18,166 Z" fill="#DADDE0" stroke="${LINE}" stroke-width=".6"/>
  <path d="M204,150 L158,150 L160,166 L202,166 Z" fill="#DADDE0" stroke="${LINE}" stroke-width=".6"/>
  <rect x="70" y="150" width="80" height="26" rx="4" fill="#2F2F2F"/>
  <g stroke="#4a4a4a" stroke-width="1.2"><line x1="74" y1="158" x2="146" y2="158"/><line x1="74" y1="166" x2="146" y2="166"/></g>
  <rect x="8" y="180" width="204" height="28" rx="4" fill="#2F2F2F"/>
  <rect x="84" y="186" width="52" height="11" rx="1" fill="#FFFFFF" stroke="#222" stroke-width=".4"/>
  <path d="M60,124 L96,118" stroke="#222" stroke-width="1.2"/><path d="M120,124 L156,118" stroke="#222" stroke-width="1.2"/>`;
}
function frontLivery() {
  let s = '';
  s += `<g data-spec="front-sun"><path d="M40,60 L180,60 L182.5,72 L37.5,72 Z" fill="${CH}"/></g>`;
  s += txt('VECTOR EDGE <tspan fill="' + YL + '">· SIGNWRITING</tspan>', 110, 69.4, { s: 9.4, a: 'middle', c: '#FFFFFF', ls: 1 });
  s += txt('vectoredge.co.uk', 110, 50, { f: 'Barlow Condensed', w: 600, s: 12, c: BL, a: 'middle', id: 'front-web' });
  s += img('../assets/logo-mark.svg', 101, 131, 18, 18 * MR, 'front-mark');
  return s;
}
