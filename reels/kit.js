/* The parts every reel is drawn from. All sizes come from style.js. */
window.KIT = (() => {
  const S = window.STYLE, C = S.colour; let W = S.frame.w, H = S.frame.h;
  const size = (w, h) => { W = w; H = h; };
  const canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const layer = f => { const c = canvas(); f(c.getContext('2d')); return c; };
  const HEAD = s => `900 ${s}px "VE Headline"`, NUM = s => `400 ${s}px "Bebas Neue"`, COND = (s, w = 700) => `${w} ${s}px "Barlow Condensed"`;
  const fonts = () => Promise.all([HEAD(80), NUM(80), COND(40), '500 20px Barlow', '700 20px Barlow'].map(f => document.fonts.load(f, 'ABC 0123')));
  const image = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  function text(g, s, x, y, font, fill, al = 'left') { g.font = font; g.fillStyle = fill; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); return g.measureText(s).width; }
  const poly = (g, p, fill) => { g.fillStyle = fill; g.beginPath(); p.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.closePath(); g.fill(); };
  const rect = (g, x, y, w, h, fill, r = 0) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  // lay a piece of vinyl down. state: pressed or lifted
  function lay(g, l, state = 'pressed') { const s = S.shadow[state]; g.save(); g.shadowColor = 'rgba(0,10,38,.55)'; g.shadowOffsetX = s.y * .4; g.shadowOffsetY = s.y; g.shadowBlur = s.blur; g.drawImage(l, 0, 0); g.restore(); }
  const piece = (g, f, state) => lay(g, layer(f), state);
  const ground = g => { g.fillStyle = C.oxford; g.fillRect(0, 0, W, H); };
  function highlight(g, s, x, y, px) { const h = S.highlight; g.font = HEAD(px); const w = g.measureText(s).width; piece(g, k => { k.fillStyle = C.yellow; k.fillRect(x - h.left * px, y - h.up * px, w + (h.left + h.right) * px, h.height * px); text(k, s, x, y, HEAD(px), C.oxford); }); return w; }
  // on white, yellow is too weak alone, so an Oxford ring goes under it
  function ring(g, cx, cy, rx, ry, onWhite) { if (onWhite) piece(g, k => { k.strokeStyle = C.oxford; k.lineWidth = S.ring * 2.2; k.beginPath(); k.ellipse(cx, cy, rx, ry, -.06, 0, 7); k.stroke(); }); piece(g, k => { k.strokeStyle = C.yellow; k.lineWidth = S.ring; k.beginPath(); k.ellipse(cx, cy, rx, ry, -.06, 0, 7); k.stroke(); }); }
  // the blade: x,y = where the sharp end is; px = its length
  const slice = new Path2D(window.MARK.yellow), arrow = new Path2D(window.MARK.blue);
  function blade(g, x, y, px = S.blade.medium, turn = -1.25, shadow = 1) { const s = px / 237; g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); if (shadow) { g.shadowColor = 'rgba(0,10,38,.55)'; g.shadowBlur = 16; g.shadowOffsetX = 6; g.shadowOffsetY = 12; } g.translate(-229.5, -9.5); g.fillStyle = C.yellow; g.fill(slice); g.restore(); }
  function mark(g, x, y, s, withBlade = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = C.blue; g.fill(arrow, 'evenodd'); if (withBlade) { g.fillStyle = C.yellow; g.fill(slice); } g.restore(); }
  // roll a layer back. ang = the side that is off, at = a point on the line where it still holds, r = how tight it curls
  function peel(g, src, { ang, at, r, back, flat = 1 }) {
    const D = Math.ceil(Math.hypot(W, H) * 1.12), mk = () => { const c = canvas(D, D); return [c, c.getContext('2d')]; };
    const [rot, ro] = mk(); ro.translate(D / 2, D / 2); ro.rotate(-ang); ro.translate(-W / 2, -H / 2); ro.drawImage(src, 0, 0);
    const fx = Math.round(D / 2 + (at[0] - W / 2) * Math.cos(ang) + (at[1] - H / 2) * Math.sin(ang)), q = Math.PI * r;
    const [fr, f] = mk(); f.drawImage(rot, 0, 0); f.globalCompositeOperation = 'source-atop'; let gr = f.createLinearGradient(fx - r * .3, 0, fx + q / 2, 0); gr.addColorStop(0, 'rgba(0,20,70,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(0,20,70,.35)'); f.fillStyle = gr; f.fillRect(fx - r * .3, 0, D, D);
    const [bk, b] = mk(); b.drawImage(rot, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = back; b.fillRect(0, 0, D, D); b.globalCompositeOperation = 'source-atop'; gr = b.createLinearGradient(fx + q / 2, 0, fx + q * 1.25, 0); gr.addColorStop(0, 'rgba(0,20,70,.42)'); gr.addColorStop(.3, 'rgba(0,20,70,.12)'); gr.addColorStop(.52, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = gr; b.fillRect(fx, 0, D, D);
    const [tp, t] = mk(); for (let s = 0; s < D - fx; s++) { const th = s / r, x = th <= Math.PI ? fx + r * Math.sin(th) : fx - (s - q); t.drawImage(th < Math.PI / 2 ? fr : bk, fx + s, 0, 1, D, x - .6, 0, 1.9, D); }
    g.save(); g.translate(W / 2, H / 2); g.rotate(ang); g.globalAlpha = flat; g.drawImage(rot, 0, 0, fx, D, -D / 2, -D / 2, fx, D); g.globalAlpha = 1; const bl = Math.max(18, r * .7); g.shadowColor = 'rgba(0,10,38,.6)'; g.shadowBlur = bl; g.shadowOffsetX = bl * .25; g.shadowOffsetY = bl * .6; g.drawImage(tp, -D / 2, -D / 2); g.restore();
  }
  // what a letter closes in: the bits that get weeded out
  function centres(ch, font, x, y) {
    const d = layer(g => text(g, ch, x, y, font, '#fff')).getContext('2d').getImageData(0, 0, W, H).data, out = new Uint8Array(W * H), q = [0]; out[0] = 1;
    while (q.length) { const i = q.pop(), px = i % W; for (const n of [px ? i - 1 : -1, px < W - 1 ? i + 1 : -1, i - W, i + W]) if (n >= 0 && n < W * H && !out[n] && d[n * 4 + 3] < 128) { out[n] = 1; q.push(n); } }
    const core = i => !out[i] && d[i * 4 + 3] < 128;
    return layer(g => { const o = g.createImageData(W, H); for (let i = W * 3; i < W * (H - 3); i++) { if (out[i] || d[i * 4 + 3] >= 250) continue; let near = 0; for (let a = -2; a <= 2 && !near; a++) for (let b = -2; b <= 2; b++) if (core(i + a * W + b)) { near = 1; break; } if (near) { o.data.fill(255, i * 4, i * 4 + 3); o.data[i * 4 + 3] = 255 - d[i * 4 + 3]; } } g.putImageData(o, 0, 0); });
  }
  const recolour = (l, col) => layer(g => { g.drawImage(l, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H); });
  function box(l) { const d = l.getContext('2d').getImageData(0, 0, W, H).data; let a = W, b = H, c = 0, e = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 60) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } return { cx: (a + c) / 2, cy: (b + e) / 2 }; }
  // the edge as a label: right side of the frame. y = top of the blue
  function label(g, s, y, k = 1, right = W) { piece(g, q => { const w = 430 * k; poly(q, [[right - w * .62, y - 22 * k], [right, y - 22 * k], [right, y + 10 * k], [right - w * .62 - 24 * k, y + 10 * k]], C.yellow); poly(q, [[right - w + 48 * k, y], [right, y], [right, y + 64 * k], [right - w, y + 64 * k]], C.blue); text(q, s, right - w / 2 + 18 * k, y + 46 * k, NUM(S.type.label * k), C.white, 'center'); }); }
  const corner = (g, k = 1) => { poly(g, [[W - 486 * k, H - 125 * k], [W, H - 125 * k], [W, H], [W - 580 * k, H]], C.yellow); poly(g, [[W - 212 * k, H - 250 * k], [W, H - 250 * k], [W, H], [W - 400 * k, H]], C.blue); };
  // the van, side on, facing right: 1000 units long, wheels stand on y = 462
  const WHITE = { body: C.white, glass: C.deep, glass2: C.blue, sill: C.pale, lamp: C.soft, tail: C.blue, line: C.line }, DARK = { body: C.oxford, glass: C.pale, glass2: '#BCCBE8', sill: C.road, lamp: C.white, tail: C.blue, line: '#3B5792' };
  function van(g, x, y, k, c = WHITE, words) {
    g.save(); g.translate(x, y); g.scale(k, k); const P = (d, f) => { g.fillStyle = f; g.fill(new Path2D(d)); }, L = (d, w) => { g.strokeStyle = c.line; g.lineWidth = w; g.stroke(new Path2D(d)); };
    P('M18 372V74Q18 40 52 39L632 32Q694 32 730 66L838 176L934 206Q984 222 988 280L992 352Q993 386 962 388L886 390A86 86 0 0 0 714 390L304 392A86 86 0 0 0 132 392L40 392Q18 392 18 372Z', c.body);
    P('M664 76H706Q722 77 734 90L816 176H664Z', c.glass); P('M700 76H706Q722 77 734 90L752 109L716 176H664V160Z', c.glass2);
    P('M18 340H126Q120 356 118 392H40Q18 392 18 372ZM318 340H700Q704 360 706 390L318 392ZM898 340H991L992 352Q993 386 962 388L900 390Z', c.sill);
    P('M930 214Q972 226 982 262L926 252Z', c.lamp); P('M18 120H34V214H18Z', c.tail); L('M642 40V340M838 178V300', 2.2); L('M664 214H700', 7);
    for (const cx of [218, 800]) { const O = (a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }; O(cx, 392, 70, C.tyre); O(cx, 392, 43, C.soft); for (let i = 0; i < 5; i++) O(cx + 25 * Math.cos(i * 1.2566 - 1.57), 392 + 25 * Math.sin(i * 1.2566 - 1.57), 8.5, C.tyre); O(cx, 392, 8, C.tyre); }
    if (words) words(g); g.restore();
  }
  const kervo = (a = C.oxford, b = C.blue, t = ['PLUMBING', 'AND HEATING']) => g => { text(g, 'KERVO', 54, 166, HEAD(178), a); text(g, t[0], 442, 120, COND(40), a); if (t[1]) text(g, t[1], 442, 162, COND(40), a); text(g, '07123 456 789', 56, 288, NUM(118), b); };
  // the van from behind: 400 units wide, same scale as the side
  function vanBack(g, x, y, k, words) {
    g.save(); g.translate(x, y); g.scale(k, k); const P = (d, f) => { g.fillStyle = f; g.fill(new Path2D(d)); };
    P('M44 380H112V452Q112 462 102 462H54Q44 462 44 452ZM288 380H356V452Q356 462 346 462H298Q288 462 288 452Z', C.tyre); P('M10 372V96Q14 34 70 33H330Q386 34 390 96V372Q390 392 370 392H30Q10 392 10 372Z', C.white); P('M10 340H390V372Q390 392 370 392H30Q10 392 10 372Z', C.pale);
    P('M10 130H26V236H10ZM374 130H390V236H374Z', C.blue); g.strokeStyle = C.line; g.lineWidth = 2.4; g.stroke(new Path2D('M200 40V340')); g.lineWidth = 7; g.stroke(new Path2D('M212 206H240')); P('M150 352H250V376H150Z', C.soft); if (words) words(g); g.restore();
  }
  // a person: 318 units tall, the same scale as the van (175 cm next to a van 240 cm high). feet on y = 318
  function person(g, x, y, k, { cap, top = C.white, legs = C.deep, prop } = {}) {
    g.save(); g.translate(x, y); g.scale(k, k); const P = (d, f) => { g.fillStyle = f; g.fill(new Path2D(d)); };
    P('M24 176H62L58 300H26ZM60 176H94L100 300H68Z', legs); P('M22 298H60V318H12Q12 304 22 298ZM68 298H106Q118 304 118 318H68Z', C.tyre); P('M10 88H26L24 186H8Q2 184 3 176Z', C.pale); P('M34 62H84Q100 64 102 82L98 184H20L16 82Q18 64 34 62Z', top); P('M92 84L108 88L116 176Q116 186 106 186H96Z', C.pale); P('M49 46H69V68Q59 76 49 68Z', C.pale); g.fillStyle = C.pale; g.beginPath(); g.arc(59, 30, 25, 0, 7); g.fill();
    if (cap) P('M33 27Q34 2 59 2Q84 2 85 27H104Q108 30 104 34H33Z', cap); if (prop) prop(g); g.restore();
  }
  function road(g, y, slope = 40, depth = 454) { piece(g, q => poly(q, [[0, y + slope], [W, y], [W, y + depth], [0, y + depth + slope * 1.5]], C.road)); piece(g, q => { for (let x = -40; x < W; x += 460) poly(q, [[x + 12, y + 304], [x + 330, y + 304], [x + 318, y + 320], [x, y + 320]], C.white); }); }
  function squeegee(g, x, y, k = 1, turn = -.3) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); g.shadowColor = 'rgba(0,10,38,.55)'; g.shadowBlur = 20; g.shadowOffsetY = 12; rect(g, -120, -118, 240, 118, C.blue, 14); g.shadowColor = 'transparent'; rect(g, -120, -26, 240, 26, C.pale, 4); rect(g, -84, -92, 168, 14, C.deep, 7); g.restore(); }
  const tape = () => layer(q => { q.fillStyle = '#D9E2F2'; q.fillRect(0, 0, W, H); q.globalAlpha = .05; q.fillStyle = C.oxford; for (let y = 0; y < H; y += 9) q.fillRect(0, y + ((y * 7) % 5), W, 2); });
  let logo; const ready = async () => { await fonts(); logo = await image('look/logo-full-on-dark.svg'); };
  // the end card, the same in every reel. off: 0 = tape still on, 1 = the corner that is left when it holds
  function endCard(g, off = 1) { ground(g);
    const l = S.logo; g.drawImage(logo, l.x, l.y, l.w, l.w * 213 / 655); // the logo is never a piece of vinyl: no shadow, no tilt
    piece(g, q => { text(q, 'FREE MOCKUP AND PRICE', 72, 720, HEAD(108), C.white); text(q, 'WITHIN 2 WORKING DAYS', 72, 822, HEAD(108), C.white); });
    piece(g, q => { q.fillStyle = C.yellow; q.fillRect(0, 900, W, 230); text(q, '07348 580 359', 72, 1070, NUM(S.type.number), C.oxford); }); piece(g, q => text(q, 'VECTOREDGE.CO.UK', 72, 1226, NUM(74), C.white)); piece(g, q => corner(q));
    peel(g, tape(), { ang: -.9, at: [(1 - off) * 1080, 1590 * off + (1 - off) * 300], r: S.curl.tape, back: C.tape, flat: .8 }); }
  return { S, C, HEAD, NUM, COND, size, canvas, layer, text, poly, rect, lay, piece, ground, highlight, ring, blade, mark, peel, centres, recolour, box, label, corner, van, vanBack, kervo, WHITE, DARK, person, road, squeegee, tape, endCard, ready, image, get W() { return W; }, get H() { return H; }, get logo() { return logo; } };
})();
