/* Pieces on the van, numbered, with size and place measured from the drawing. Used by 57a and 57b.
   ref: what the fitter measures from. x = where that edge is in the drawing (cm), from = its name.
   also: added after the size, for a piece in two parts.
   mark: where the number goes when beside the piece is not free, [dx, dy] from the piece's left middle. */
const STRIP = 166, BUMPER = 204;
const VIEWS = {
  offside: { title: 'Offside, driver side', box: '5 10 550 250', van: () => vanSide(false), art: () => sideLivery(1, 'os'), base: STRIP, up: 'side strip', edge: 20, from: 'rear edge', items: [
    ['os-logo', 'Logo', [BL, YL]], ['os-strap', 'Services line', [CH, BL]], ['os-phone', 'Phone number', [CH]], ['os-web', 'Web address', [BL]],
    ['os-slab', 'Blue slab', [BL], { mark: [9, 0] }], ['os-shard', 'Yellow shard, under the slab', [YL], { mark: [204, 0] }], ['os-cabmark', 'Cab door mark and words', [BL, YL, CH], { edge: 345, from: 'door edge', also: ', words beside it', mark: [11, -15] }]] },
  rear: { title: 'Rear doors', box: '0 10 220 250', van: () => vanRear(), art: () => rearLivery(), base: BUMPER, up: 'bumper', edge: 22, from: 'left door edge', items: [
    ['rear-logo', 'Logo, cut at the door split', [BL, YL]], ['rear-tag', 'Services line, gap on the split', [CH]], ['rear-phone', 'Phone number, cut at the split', [CH]],
    ['rear-web', 'Web address', [BL]], ['rear-slab', 'Blue slab and yellow shard', [BL, YL], { also: ', yellow 950 × 60', mark: [9, 0] }], ['rear-qr', 'QR panel, printed', ['#FFFFFF', CH]]] },
  nearside: { title: 'Nearside, kerb side', box: '5 10 550 250', van: () => `<g transform="translate(560,0) scale(-1,1)">${vanSide(true)}</g>`, art: () => sideLivery(-1, 'ns'), base: STRIP, up: 'side strip', edge: 540, right: true, from: 'rear edge', items: [
    ['ns-logo', 'Logo', [BL, YL]], ['ns-strap', 'Services line', [CH, BL], { mark: [-13, 0] }], ['ns-phone', 'Phone number', [CH]], ['ns-web', 'Web address', [BL], { where: 'Centred on the sliding door', mark: [39, -15] }],
    ['ns-slab', 'Blue slab', [BL], { mark: [149, 0] }], ['ns-shard', 'Yellow shard, under the slab', [YL], { mark: [-7, 0] }], ['ns-cabmark', 'Cab door mark and words', [BL, YL, CH], { edge: 215, from: 'door edge', also: ', words beside it', mark: [11, -15] }]] },
  front: { title: 'Front', box: '0 10 220 250', van: () => vanFront(), art: () => frontLivery(), items: [
    ['front-web', 'Web address', [BL], { where: 'Centred above the windscreen' }], ['front-sun', 'Sunstrip', [CH, '#FFFFFF', YL], { where: 'Along the top edge of the screen', mark: [11, 0] }], ['front-mark', 'Mark', [BL, YL], { where: 'Centred on the bonnet' }]] },
};
const NAMES = { [BL]: 'Vector blue', [YL]: 'Edge yellow', [CH]: 'Oxford blue', '#FFFFFF': 'White' };
const ORDER = ['offside', 'rear', 'nearside', 'front'];

function textWidth(n) {   // measured 100 times larger, so screen rounding can't change the given size
  const c = n.cloneNode(true);
  ['font-size', 'letter-spacing'].forEach((k) => { if (n.getAttribute(k)) c.setAttribute(k, n.getAttribute(k) * 100); });
  n.parentNode.append(c); const w = c.getBBox().width / 100; c.remove(); return w;
}
function drawViews(root, filled) {
  root.querySelectorAll('svg[data-view]').forEach((el) => { const v = VIEWS[el.dataset.view]; el.setAttribute('viewBox', v.box); el.innerHTML = v.van() + (filled ? v.art() : ''); });
}
const mm = (cm) => Math.round(cm) * 10;
/* what is on the van: [{ n, view, name, colours, size, where, mark }] */
function measure(root) {
  let n = 0; const out = [];
  for (const key of ORDER) {
    const v = VIEWS[key], svg = root.querySelector(`svg[data-view="${key}"]`);
    for (const [id, name, colours, o = {}] of v.items) {
      const el = svg.querySelector(`[data-spec="${id}"]`); if (!el) throw new Error('not in the drawing: ' + id);
      const b = el.getBBox(), isText = el.tagName === 'text', fs = isText ? +el.getAttribute('font-size') : 0;
      const w = isText ? textWidth(el) : b.width, foot = isText ? +el.getAttribute('y') : b.y + b.height;
      const edge = o.edge ?? v.edge, inn = v.right ? edge - (b.x + b.width) : b.x - edge;
      const at = [inn < .5 ? `Starts at the ${o.from || v.from}` : `${mm(inn)} in from the ${o.from || v.from}`, foot > v.base - .5 ? `sits on the ${v.up}` : `${mm(v.base - foot)} up from the ${v.up}`].join(', ');
      const mid = isText ? foot - fs * .35 : b.y + b.height / 2, [dx, dy] = o.mark || [-8, 0];
      out.push({ n: ++n, view: key, name, colours, size: isText ? `${mm(w)} wide, capitals ${Math.round(fs * 7)}` : `${mm(b.width)} × ${mm(b.height)}${o.also || ''}`, where: o.where || at, mark: [b.x + dx, mid + dy] });
    }
  }
  return out;
}
const chips = (cols) => cols.map((c) => `<i class="chip" style="background:${c}"></i>`).join('');
