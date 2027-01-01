/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 19: PRINTED LOGO DECALS
   A logo in full colour, laminated and cut to its own shape, for a vehicle, a machine or a toolbox. Only the width is
   asked for: the height follows the logo (VED.byWidth, products 15). Loads after products 15.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, R = VED.RIDES, RIM = .3;   /* cm of white round the logo: that is where the sticker designer cuts too */
  var DOOR = 'Car or van door', SIDE = 'Van or lorry side', BACK = 'Back of a van', TRAILER = 'Trailer or horsebox', BOX = 'Machine or toolbox';
  var OFF = 'Cut it away', KEEP = 'Print it too', WIDE = 40;

  /* ---------- their logo, as it is printed ----------
     A plain background comes off from the edges inwards, as in the sticker designer (VEFiles.cutout): a white one unless they want
     it, a coloured one only when they say so, because it is often part of the logo.
     alone = the logo without it: { src, a: width / height, px: dots across, white }. null: there is no plain background */
  function alone(f) {
    if (!f || !f.img) return null;
    if (f.alone !== undefined) return f.alone;
    f.alone = null;
    try {
      var im = f.img, nw = im.naturalWidth || f.w, nh = im.naturalHeight || f.h, c = document.createElement('canvas'), x = c.getContext('2d'), k = f.vec ? Math.max(1, 1200 / Math.max(nw, nh)) : 1, W, H, d, i, q, l, t, r = 0, b = 0;
      if (k > 1) { c.width = Math.round(nw * k); c.height = Math.round(nh * k); x.drawImage(im, 0, 0, c.width, c.height); im = c; }
      var cut = VEFiles.cutout(im); if (!cut) return null;
      l = W = cut.art.width; t = H = cut.art.height; d = cut.art.getContext('2d').getImageData(0, 0, W, H).data;
      for (i = 0; i < W * H; i++) if (d[i * 4 + 3] > 60) { q = i % W; if (q < l) l = q; if (q > r) r = q; b = (i - q) / W; if (b < t) t = b; }
      W = r - l + 1; H = b - t + 1; k = Math.min(1, 1000 / Math.max(W, H)); c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
      c.getContext('2d').drawImage(cut.art, l, t, W, H, 0, 0, c.width, c.height);
      f.alone = { src: c.toDataURL('image/png'), a: W / H, px: W * cut.up * f.w / nw, white: cut.white };
    } catch (e) {}
    return f.alone;
  }
  var bare = function (f, s) { var c = alone(f); return c && s.ground === OFF ? c : null; };
  var SIZE = VED.byWidth({ id: 'sz', long: 200, eg: 400 / 230, fine: true, shape: function (f, s) { var c = bare(f, s); return c ? c.a : f.w / f.h; } });

  /* the example, 400 x 230: a flame and a drop over the name, with the shades cut vinyl can't do */
  var EG = '<defs><linearGradient id="veda" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E7BDA"/><stop offset="1" stop-color="#00337A"/></linearGradient><linearGradient id="vedb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD23A"/><stop offset="1" stop-color="#F0641E"/></linearGradient><linearGradient id="vedc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ADBFF"/><stop offset="1" stop-color="#1E86E0"/></linearGradient></defs>' +
    '<path d="M168 104C138 92 128 64 142 42C150 30 162 22 162 2C188 18 206 42 200 72C197 88 190 98 180 104Z" fill="url(#vedb)"/><path d="M236 12C256 40 270 56 270 74A34 34 0 0 1 202 74C202 56 216 40 236 12Z" fill="url(#vedc)"/><path d="M216 72A20 20 0 0 0 232 94" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>' +
    '<rect y="92" width="400" height="98" rx="16" fill="url(#veda)"/>' + D.text(200, 170, 'KERVO', 84, '#FFFFFF', 'Archivo Black') + '<rect x="50" y="180" width="300" height="50" rx="10" fill="#FFD500"/>' + D.text(200, 216, 'PLUMBING & HEATING', 33, '#00205C', 'Barlow');
  /* the logo, w x h px at x, y, on its white edge. k = px to a cm. The edge is a blur made hard again, so its corners are round */
  function logo(s, api, x, y, w, h, k) {
    var f = api.file('logo'), c = bare(f, s), e = RIM * k, box = 'x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"';
    if (f && !f.url) return '<rect ' + box + ' fill="#FFFFFF"/><rect ' + box + ' fill="none" stroke="#8A94A3" stroke-width="2" stroke-dasharray="8 6"/>' + D.text(x + w / 2, y + h / 2 + Math.min(12, w / 18), 'YOUR LOGO', Math.min(40, w / 6, h / 2), '#5B6673', 'Barlow');
    return '<defs><g id="vedlg">' + (f ? '<image href="' + D.esc(c ? c.src : f.url) + '" ' + box + ' preserveAspectRatio="none"/>' : '<g transform="translate(' + x + ' ' + y + ') scale(' + w / 400 + ')">' + EG + '</g>') + '</g>' +
      '<filter id="vedrm" filterUnits="userSpaceOnUse" x="' + (x - 3 * e) + '" y="' + (y - 3 * e) + '" width="' + (w + 6 * e) + '" height="' + (h + 6 * e) + '" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="' + e * .61 + '"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 24 -.8"/></filter></defs>' +
      '<use href="#vedlg" filter="url(#vedrm)"/><use href="#vedlg"/>';
  }

  /* ---------- where it goes ----------
     Drawn to scale, as in products 15: k px to a cm, c = the middle of the flat part, flat = how big that usually is, in cm */
  var AT = {};
  AT[SIDE] = R.side; AT[TRAILER] = R.trailer;
  AT[BACK] = { on: 'van’s back door', flat: [60, 55], k: 2.2, c: [392, 118], tip: 'On one door, clear of the gap between them, the hinges, the handle, the lights and the number plate.', svg: function (P) {
    var o = '<path d="M122 320H166V366Q166 374 158 374H130Q122 374 122 366ZM434 320H478V366Q478 374 470 374H442Q434 374 434 366Z" fill="#16191E"/>' + P.body('M104 60Q106 18 150 16H450Q494 18 496 60L502 318H98Z');
    [[116, 299], [301, 484]].forEach(function (d, i) { o += P.gap('M' + d[0] + ' 40Q' + d[0] + ' 28 ' + (d[0] + 12) + ' 28H' + (d[1] - 12) + 'Q' + d[1] + ' 28 ' + d[1] + ' 40V300H' + d[0] + 'Z') + P.crease('M' + (d[0] + 14) + ' 52Q' + (d[0] + 14) + ' 44 ' + (d[0] + 22) + ' 44H' + (d[1] - 22) + 'Q' + (d[1] - 14) + ' 44 ' + (d[1] - 14) + ' 52V186Q' + (d[1] - 14) + ' 194 ' + (d[1] - 22) + ' 194H' + (d[0] + 22) + 'Q' + (d[0] + 14) + ' 194 ' + (d[0] + 14) + ' 186Z'); [64, 262].forEach(function (y) { o += '<rect x="' + (i ? 480 : 110) + '" y="' + y + '" width="11" height="24" rx="3" fill="#2A323C"/>'; }); });
    return o + '<path d="M100 150L103 92Q112 92 112 100V206Q112 214 99 214Z" fill="#A81F2B"/><path d="M500 150L497 92Q488 92 488 100V206Q488 214 501 214Z" fill="#A81F2B"/><path d="M100 168H112V188H99.500Z" fill="#F2F4F6" opacity=".8"/><path d="M500 168H488V188H500.500Z" fill="#F2F4F6" opacity=".8"/>' +
      '<rect x="306" y="214" width="50" height="16" rx="5" fill="#1D242C"/><rect x="150" y="226" width="114" height="25" rx="2" fill="#F5C400"/><path d="M92 300H508V322Q508 332 498 332H102Q92 332 92 322Z" fill="#262D36"/>'; } };
  AT[BOX] = { on: 'toolbox', flat: [100, 42], k: 3.3, c: [300, 258], hex: '#5E666F', tip: 'Smooth, clean metal or hard plastic. Not on rough, oily or hot parts.', ground: '<rect y="346" width="600" height="54" fill="#A7B0BC"/><ellipse cx="300" cy="352" rx="232" ry="11" fill="#000" opacity=".3" filter="url(#vedso)"/>', svg: function (P) {
    return '<path d="M112 336H152V352H112ZM448 336H488V352H448Z" fill="#20262E"/>' + P.body('M92 162H508V340H92Z') + P.body('M84 112Q84 104 92 104H508Q516 104 516 112V164H84Z') + P.gap('M84 164H516') + P.crease('M92 120H508') +
      '<path d="M128 150h46v34h-46ZM426 150h46v34h-46Z" fill="#20262E"/><circle cx="151" cy="172" r="5" fill="#C9D0D8"/><circle cx="449" cy="172" r="5" fill="#C9D0D8"/><path d="M92 226H74Q66 226 66 236V268Q66 278 74 278H92M508 226H526Q534 226 534 236V268Q534 278 526 278H508" fill="none" stroke="#20262E" stroke-width="8"/>'; } };
  /* a door is a car's while it fits there, as with the magnetic signs */
  var spot = function (s) { var z = SIZE.of(s), car = z[0] <= 70 && z[1] <= 42; return AT[s.where] || Object.assign({}, car ? R.car : R.van, { on: car ? 'car door' : 'van door', flat: car ? [70, 42] : [95, 55], tip: 'Under the handle. Keep clear of door gaps, handles and creases: measure the flat part.' }); };

  /* ---------- price ----------
     What the sticker designer charges for a glossy laminated sticker of this size (CONFIG in ve-sticker-editor): 2.6p a cm² x 1.3, never
     under 25p each, its drops for more, £5 at least for the first. Change it there, change it here */
  var LEAST = .25, each = function (s) { var z = SIZE.of(s); return Math.max(LEAST, z[0] * z[1] * .026 * 1.3); };

  VED.register('logo-decals', {
    name: 'Printed logo decals', group: 'Delivery and fleet', anchor: 'print', minTotal: function (s) { return s.air === 'Yes' ? 6 : 5; },
    tiers: function (s) { var u = each(s); VED.TIERS.logo = VED.TIERS.decal.map(function (t) { return { min: t.min, mult: Math.max(t.mult, LEAST / u) }; }); return 'logo'; },
    facts: 'Your logo printed in full colour, laminated, cut to its own shape · for vans, cars, trailers, machines and toolboxes',
    tile: 'Your logo in full colour, cut to its shape',
    steps: [
      { t: 'upload', id: 'logo', label: 'Logo', req: true, reqName: 'your logo', cap: 'Upload logo', prop: 'Logo', tight: .98, help: 'An SVG, or a big PNG with a see-through background, gives the cleanest edge.' },
      { t: 'chips', id: 'ground', label: 'Background', ask: 'Your logo’s background', v: KEEP, opts: [OFF, KEEP], when: function (s, api) { return !!alone(api.file('logo')); }, help: function (s) { return s.ground === OFF ? 'We cut round the logo itself.' : 'We cut round the whole picture.'; } }
    ].concat(SIZE.steps, [
      { t: 'chips', id: 'where', label: 'Goes on', ask: 'Where does it go', free: true, v: DOOR, opts: [DOOR, SIDE, BACK, TRAILER, BOX], help: function (s) { return spot(s).tip; } },
      { t: 'qty', v: 1, presets: [1, 2, 5, 10], help: function (s) { return s.where === BOX ? '' : 'For both sides of a vehicle, order 2.'; } },
      { t: 'vehicle', id: 'veh', when: function (s) { return s.where !== BOX; }, many: function (s) { return s.qty > 2 ? s.qty : 1; } },
      { t: 'info', html: '<b>Putting it on</b><br>It comes with fitting steps. ' + R.care },
      { t: 'confirm', id: 'ok', text: 'I own this logo or have permission to use it.' }
    ]),
    /* a white background comes off by itself. Until they have set a width, a tall logo opens as tall as the example is wide */
    onFile: function (id, f, s) {
      if (id !== 'logo') return; var c = alone(f), a; s.ground = c && c.white ? OFF : KEEP; a = SIZE.shape(s);
      SIZE.set(s, s.sz_w === WIDE && a < 1 ? Math.round(WIDE * a) : s.sz_w);
    },
    /* fitw = the button that makes it fit the place */
    onSet: function (k, s) { if (k === 'fitw') { var Z = spot(s), z = SIZE.of(s); SIZE.set(s, Math.min(Z.flat[0], Z.flat[1] * z[0] / z[1])); delete s.fitw; } else if (k === 'ground') SIZE.set(s, s.sz_w); },
    unit: each,
    check: function (s, api) {
      var out = [], f = api.file('logo'), z = SIZE.of(s), Z = spot(s), c = bare(f, s), px = f && f.img ? c ? c.px : f.w : 0;
      if (px && !f.vec && px / z[0] * 2.54 < 72) out.push({ id: 'sz', near: true, level: 'warn', msg: 'This logo is ' + Math.round(px) + ' dots wide, so at ' + z[0] + ' cm it will print soft. Upload a bigger one, an SVG or a PDF, or make it smaller.' });
      if (f && f.img && !alone(f) && f.tone == null) out.push({ id: 'logo', near: true, level: 'info', msg: 'We cut round the whole picture. To have it cut round the logo itself, upload it with a see-through background.' });
      if (f && (z[0] > Z.flat[0] || z[1] > Z.flat[1])) out.push({ id: 'where', near: true, level: 'warn', msg: 'A ' + Z.on + ' usually has about ' + Z.flat.join(' × ') + ' cm of flat space, and your logo is ' + z.join(' × ') + ' cm. <button type="button" class="ved-link" data-set="fitw" data-v="1">Make it fit</button>, or measure yours.' });
      return out;
    },
    meta: function (s, api) { var z = SIZE.of(s); return z[0] + ' cm wide, ' + z[1] + ' cm high · full colour, laminated' + (api.file('logo') ? '' : ' · example logo'); },
    props: function (s, api) {
      var z = SIZE.of(s), c = alone(api.file('logo')), all = z.map(function (n) { return Math.round((n + RIM * 2) * 10) / 10; });
      return { 'Logo size': z[0] + ' cm wide, ' + z[1] + ' cm high' + (SIZE.blind() ? ' (typed by the customer: check it against the file)' : ''), Background: c ? s.ground === OFF ? 'Cut away' : 'Printed too' : '', Cut: '3 mm outside the logo, so ' + all.join(' x ') + ' cm in all', Made: 'Full-colour print, gloss laminate', 'Goes on': s.where };
    },
    photoLabel: 'In place', flatLabel: 'Flat, with sizes',
    photo: function (s, api) {
      var z = SIZE.of(s), Z = spot(s), w = z[0] * Z.k, h = z[1] * Z.k;
      return R.place(Z, Z.hex || R.silver, logo(s, api, Z.c[0] - w / 2, Z.c[1] - h / 2, w, h, Z.k), 'Your logo on a ' + Z.on, (api.file('logo') ? '' : 'EXAMPLE: ') + z.join(' × ') + ' CM ON A ' + Z.on.toUpperCase() + ', TO SCALE', Z.ground);
    },
    draw: function (s, api) {
      var z = SIZE.of(s), k = Math.min(430 / (z[0] + RIM * 2), 260 / (z[1] + RIM * 2)), w = z[0] * k, h = z[1] * k, e = RIM * k, x = 282 - w / 2, y = 166 - h / 2;
      return '<rect width="600" height="400" fill="#B9C5D3"/>' + logo(s, api, x, y, w, h, k) + D.dimH(x, x + w, y + h + e + 14, z[0] + ' CM', true) + D.dimR(x + w + e + 12, [y, y + h], z[1] + ' CM', D.ink(true)) + D.note('WE CUT 3 MM OUTSIDE THE LOGO', 388, true);
    }
  });
})(window.VED);
