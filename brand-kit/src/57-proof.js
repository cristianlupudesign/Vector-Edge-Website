/* The van of the proofs 57a and 57b: photo-real pictures of one large van (tools/proof_vans.py, assets/STOCK.md) with our lettering
   on top. Units = cm on the van. Lettering stays on flat panels: off the creases, handles, sliding door rail and door gaps.
   Pieces are numbered, and their sizes and places are measured from the drawing. */
const BL = '#0057FF', YL = '#E5E521', CH = '#00205C', WH = '#FFFFFF';
const NAMES = { [BL]: 'Vector blue', [YL]: 'Edge yellow', [CH]: 'Oxford blue', [WH]: 'White' };
const LR = 213 / 655, MR = 197 / 232, DOT = `<tspan fill="${BL}">·</tspan>`;
const pic = (id, src, x, y, w, h) => `<image data-spec="${id}" href="${src}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const word = (id, s, x, y, size, o = {}) => `<text ${id ? `data-spec="${id}"` : ''} x="${x}" y="${y}" font-family="${o.web ? 'Barlow Condensed' : 'Bebas Neue'}" font-weight="${o.web ? 600 : 400}" font-size="${size}" fill="${o.c || (o.web ? BL : CH)}" text-anchor="${o.a || 'middle'}" letter-spacing="${o.ls || 0}">${s}</text>`;
const shape = (id, col, ...polys) => `<g data-spec="${id}" fill="${col}">${polys.map((p) => `<polygon points="${p.map((q) => q.join()).join(' ')}"/>`).join('')}</g>`;
const logo = (id, cx, y, w) => pic(id, '../assets/logo-full.svg', cx - w / 2, y, w, w * LR);
const mark = (id, x, y, w) => pic(id, '../assets/logo-mark.svg', x, y, w, w * MR);
const cab = (id, x, y) => mark(id, x, y, 18) + word('', 'MOBILE SIGNWRITING', x + 22, y + 6.2, 5.6, { a: 'start', ls: .4, c: BL }) + word('', 'vectoredge.co.uk', x + 22, y + 13.6, 6.8, { web: 1, a: 'start', c: CH });
/* the slab and shard above the black trim, from the rear arch forward, following the trim's slope; cut at the door gap */
const band = (id, X, gap) => {
  const y = (x) => (x - 184) * .017, P = (pts) => pts.map(([x, v]) => [X(x), v + y(x)]), g = .4;
  return shape(`${id}-shard`, YL, P([[330, 177.5], [351, 177.5], [357, 181], [330, 181]]))
    + shape(`${id}-slab`, BL, P([[186, 172], [gap - g, 172], [gap - g, 181], [186, 181]]), P([[gap + g, 172], [325, 172], [339, 181], [gap + g, 181]]));
};
const svc = `SIGNWRITING FOR VANS ${DOT} SHOP WINDOWS ${DOT} OFFICE GLASS`;
const TRIM = { where: 'Flat strip above the black trim, cut at the door gap' }, SHARD = { where: 'Same strip, touching the slab' };

/* on: the panel a piece is placed from, [name, left, right, top edge]. mark: where the number goes when left of the piece is not free,
   [dx, dy] from the piece's left middle. also: added after the size. */
const VIEWS = {
  offside: { title: 'Offside, driver side', size: [626, 280], art: () => logo('os-logo', 148, 55, 146) + word('os-strap', svc, 148, 113.5, 6.6, { ls: .4 })
      + word('os-phone', '07348 580 359', 301, 89, 24, { ls: .3 }) + word('os-web', 'vectoredge.co.uk', 301, 110, 17.5, { web: 1 }) + band('os', (x) => x, 232) + cab('os-cabmark', 412, 156),
    items: [
      ['os-logo', 'Logo', [BL, YL], { on: ['Rear panel', 66, 230, 50.5], mark: [9, 12] }], ['os-strap', 'Services line', [CH, BL], { on: ['Rear panel', 66, 230, 50.5] }],
      ['os-phone', 'Phone number', [CH], { on: ['Front panel', 236, 366, 53], mark: [2, -16] }], ['os-web', 'Web address', [BL], { on: ['Front panel', 236, 366, 53], mark: [-6, 0] }],
      ['os-slab', 'Blue slab', [BL], { ...TRIM, mark: [8, 0] }], ['os-shard', 'Yellow shard', [YL], { ...SHARD, mark: [34, 0] }], ['os-cabmark', 'Cab door mark and words', [BL, YL, CH], { also: ', words beside it', where: 'Cab door, right of the lock', mark: [72, 0] }]] },
  rear: { title: 'Rear doors', size: [244, 280], art: () => logo('rear-logo', 122, 52, 146) + word('rear-tag', 'SIGNWRITING, FITTED AT YOUR ADDRESS', 116.3, 117, 10.4, { ls: .4 })
      + word('rear-phone', '07348 580 359', 122, 169, 21, { ls: .3 }) + word('rear-web', 'vectoredge.co.uk', 78, 187, 12, { web: 1 })
      + `<g data-spec="rear-qr"><rect x="126.5" y="174.5" width="36.5" height="16" fill="${WH}" stroke="${CH}" stroke-width=".5"/><image href="../assets/qr/website.svg" x="127.5" y="175.5" width="14" height="14"/>${word('', 'SCAN', 143, 182, 6, { a: 'start', ls: .3 })}${word('', 'FREE MOCKUP', 143, 187, 4, { a: 'start', c: BL })}</g>`,
    over: () => '<path d="M122 50V172" stroke="#2B2B2E" stroke-width=".7"/>',
    items: [
      ['rear-logo', 'Logo, cut at the door gap', [BL, YL], { on: ['Door panels', 40, 204, 43], mark: [9, 12] }], ['rear-tag', 'Services line, gap in the words', [CH], { where: 'Door panels, word gap on the door gap', mark: [3, -9] }],
      ['rear-phone', 'Phone number, cut at the gap', [CH], { where: 'Centred on the doors, under the handle' }], ['rear-web', 'Web address', [BL], { where: 'Left door, just above the black trim', mark: [4, -10] }],
      ['rear-qr', 'QR panel, printed', [WH, CH], { where: 'Right door, between the gap and the badge', mark: [18, 13] }]] },
  nearside: { title: 'Nearside, kerb side', size: [626, 280], art: () => logo('ns-logo', 478, 55, 146) + word('ns-strap', svc, 478, 113.5, 6.6, { ls: .4 })
      + word('ns-phone', '07348 580 359', 325.5, 89, 24, { ls: .3 }) + word('ns-web', 'vectoredge.co.uk', 325.5, 110, 17.5, { web: 1 }) + band('ns', (x) => 626 - x, 232) + cab('ns-cabmark', 162, 156),
    items: [
      ['ns-logo', 'Logo', [BL, YL], { on: ['Rear panel', 396, 560, 51], mark: [9, 12] }], ['ns-strap', 'Services line', [CH, BL], { on: ['Rear panel', 396, 560, 51] }],
      ['ns-phone', 'Phone number', [CH], { on: ['Sliding door', 260, 391, 55], mark: [2, -16] }], ['ns-web', 'Web address', [BL], { on: ['Sliding door', 260, 391, 55], mark: [-6, 0] }],
      ['ns-slab', 'Blue slab', [BL], { ...TRIM, mark: [146, 0] }], ['ns-shard', 'Yellow shard', [YL], { ...SHARD, mark: [-7, 0] }], ['ns-cabmark', 'Cab door mark and words', [BL, YL, CH], { also: ', words beside it', where: 'Cab door, under the handle', mark: [-6, 0] }]] },
  front: { title: 'Front', size: [270, 280], art: () => word('front-web', 'vectoredge.co.uk', 135, 55, 12, { web: 1 }) + mark('front-mark', 128, 133.5, 14),
    over: () => shape('front-sun', CH, [[57, 60.7], [213, 60.7], [219.4, 63.6], [220.3, 73], [49.7, 73], [50.6, 63.6]]) + word('', `VECTOR EDGE <tspan fill="${YL}">· SIGNWRITING</tspan>`, 135, 70.2, 9.4, { c: WH, ls: 1 }),
    items: [
      ['front-web', 'Web address', [BL], { where: 'Centred above the windscreen' }], ['front-sun', 'Sunstrip', [CH, WH, YL], { where: 'Along the top edge of the screen', mark: [12, 0] }], ['front-mark', 'Mark', [BL, YL], { where: 'Centred on the bonnet, between the vents' }]] },
};
const ORDER = ['offside', 'rear', 'nearside', 'front'];

/* a little of the van's shading comes through, but the vinyl colours stay true: that is what the customer checks */
function drawViews(root, filled) {
  root.querySelectorAll('svg[data-view]').forEach((el) => {
    const v = VIEWS[el.dataset.view], [w, h] = v.size; el.setAttribute('viewBox', `0 0 ${w} ${h}`);
    el.innerHTML = `<image href="../assets/stock/van-${el.dataset.view}.jpg" width="${w}" height="${h}"/>` + (filled ? `<g style="opacity:.94">${v.art()}</g>${v.over ? v.over() : ''}` : '');
  });
  return Promise.all(ORDER.map((n) => { const i = new Image(); i.src = `../assets/stock/van-${n}.jpg`; return i.decode(); }));
}
function textWidth(n) {   // measured 100 times larger, so screen rounding can't change the given size
  const c = n.cloneNode(true);
  ['font-size', 'letter-spacing'].forEach((k) => c.setAttribute(k, n.getAttribute(k) * 100));
  n.parentNode.append(c); const w = c.getBBox().width / 100; c.remove(); return w;
}
const mm = (cm) => Math.round(cm) * 10;
/* what is on the van: [{ n, view, name, colours, size, where, mark }] */
function measure(root) {
  let n = 0; const out = [];
  for (const key of ORDER) {
    const svg = root.querySelector(`svg[data-view="${key}"]`);
    for (const [id, name, colours, o] of VIEWS[key].items) {
      const el = svg.querySelector(`[data-spec="${id}"]`); if (!el) throw new Error('not in the drawing: ' + id);
      const b = el.getBBox(), isText = el.tagName === 'text', fs = isText ? +el.getAttribute('font-size') : 0, w = isText ? textWidth(el) : b.width;
      const top = isText ? +el.getAttribute('y') - fs * .7 : b.y, high = isText ? fs * .7 : b.height;
      let where = o.where;
      if (o.on) { const [p, l, r, t] = o.on, off = b.x + b.width / 2 - (l + r) / 2; if (Math.abs(off) > 1) throw new Error('not centred: ' + id); where = `${p}, centred, ${mm(top - t)} below the top edge`; }
      const [dx, dy] = o.mark || [-8, 0];
      out.push({ n: ++n, view: key, name, colours, size: isText ? `${mm(w)} wide, capitals ${Math.round(fs * 7)}` : `${mm(b.width)} × ${mm(b.height)}${o.also || ''}`, where, mark: [b.x + dx, top + high / 2 + dy] });
    }
  }
  return out;
}
const chips = (cols) => cols.map((c) => `<i class="chip" style="background:${c}"></i>`).join('');
