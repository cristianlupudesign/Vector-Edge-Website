/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 6: DELIVERY BOXES AND MOPEDS
   Rules: docs/ve-product-rules.md. Printed on white vinyl and
   laminated, cut well inside 58 cm; no white ink.
   Box decals are UPLOAD ONLY and ready to order. Moped graphics
   are a free mockup and price: nothing is sold on the page.
   PRICING (PANEL_M2, PANEL_MIN, BOX_PRICE) is a first pass -
   review before go-live.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, G = 'Delivery and fleet', ARTOK = VED.steps.ARTOK;
  if (VED.GROUPS && VED.GROUPS.indexOf(G) < 0) VED.GROUPS.splice(VED.GROUPS.indexOf('Cars and motorsport') + 1, 0, G);
  var NOART = 'No artwork yet? Get a free mockup and price from the quote page and we’ll design it for you.';

  /* ================= Delivery box decals =================
     One box only: 53 x 53 x 38 cm, a true fixed product. We supply the corrugated foldable panels
     and the decals, nothing else: no bracket, rack, base, lock or fixings. */
  var BOX_CM = [53, 53, 38], BOX_PRICE = 45;   /* width, depth, height. The set of panels, first pass */
  var BOX_TEXT = '53 × 53 × 38 cm';
  var PANEL_M2 = 45, PANEL_MIN = 7;   /* printed + laminated, per panel */
  var PANELS = ['Left side', 'Right side', 'Back', 'Front', 'Lid'];
  var PID = { 'Left side': 'l', 'Right side': 'r', 'Back': 'b', 'Front': 'f', 'Lid': 't' };
  var own = function (s) { return s.need === 'Decals only'; };
  /* panel size in cm: back/front = width x height, sides = depth x height, lid = width x depth */
  function panel(s, p) { var d = BOX_CM; return p === 'Lid' ? [d[0], d[1]] : p === 'Back' || p === 'Front' ? [d[0], d[2]] : [d[1], d[2]]; }
  var picked = function (s) { return PANELS.filter(function (p) { return s.panels.indexOf(p) > -1; }); };
  var panelPrice = function (s, p) { var a = panel(s, p); return Math.max(PANEL_MIN, a[0] * a[1] / 10000 * PANEL_M2); };
  /* which upload carries a panel's artwork */
  function artFor(s, p, api) {
    if (s.mode === 'Different on each panel') return api.file('art_' + PID[p]);
    if (s.mode === 'Different lid' && p === 'Lid') return api.file('art_t');
    return api.file('art');
  }
  var perPanel = function (p) {
    return { t: 'upload', id: 'art_' + PID[p], label: p + ' artwork', req: true, reqName: 'the ' + p.toLowerCase() + ' artwork', cap: 'Upload ' + p.toLowerCase(), prop: p + ' artwork', minpx: 1000,
      when: function (s) { return s.panels.indexOf(p) > -1 && (s.mode === 'Different on each panel' || (p === 'Lid' && s.mode === 'Different lid')); } };
  };
  /* the box colour shaded for one face: the lid catches the light, the side falls away */
  var tone = function (hex, k) { var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; };

  VED.register('delivery-box', {
    name: 'Delivery box stickers', group: G, anchor: 'print', tiers: 'sign', minTotal: 15,
    facts: 'Your artwork printed on white vinyl and laminated, cut to fit each panel · one box size, 53 × 53 × 38 cm · decals only, or with the corrugated foldable box panels', tile: 'Branded box panels and decals for takeaways and couriers',
    steps: [
      { t: 'cards', id: 'need', label: 'What you need', v: 'Box panels and decals', opts: [['Box panels and decals', 'The corrugated foldable panels for a ' + BOX_TEXT + ' box, with your decals'], ['Decals only', 'For a ' + BOX_TEXT + ' box you already have']] },
      { t: 'info', html: function (s, api) { return own(s) ? 'Decals are cut for a <b>' + BOX_TEXT + '</b> box. Different box? ' + api.quoteLink() + '.' : '<b>Only the corrugated foldable panels for the box are supplied.</b> No mounting bracket, rack, base, lock or fixings. The one size is <b>' + BOX_TEXT + '</b>.'; } },
      { t: 'colour', id: 'bc', label: 'Box colour', v: 'White', palette: 'print' },
      { t: 'chips', id: 'panels', label: 'Panels to cover', multi: true, v: ['Left side', 'Right side', 'Back', 'Lid'], opts: PANELS, help: 'The back and the sides are what traffic sees. The front faces the rider.' },
      { t: 'chips', id: 'mode', label: 'Artwork', v: 'Same on every panel', opts: ['Same on every panel', 'Different lid', 'Different on each panel'] },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, reqName: 'your artwork', cap: 'Upload artwork', prop: 'Artwork', minpx: 1000, when: function (s) { return s.mode !== 'Different on each panel'; }, help: 'PDF, SVG or a 150 dpi image, square or at the panel size. Fill the background edge to edge: anything you leave blank prints white. ' + NOART },
      perPanel('Lid'), perPanel('Left side'), perPanel('Right side'), perPanel('Back'), perPanel('Front'),
      { t: 'chips', id: 'lam', label: 'Finish', v: 'Gloss', opts: ['Gloss', 'Matt'], help: 'Both are laminated against scratches and rain.' },
      { t: 'qty', v: 1, presets: [1, 2, 5, 10, 20] },
      { t: 'info', html: function (s) { return 'Running a fleet? Same artwork on every box gets the bigger discount above. For the bikes themselves, see <a href="' + (VED.HANDLES ? '/pages/moped-graphics' : '?p=moped-graphics') + '">moped graphics</a>.'; } },
      ARTOK
    ],
    unit: function (s) {
      var dec = picked(s).reduce(function (t, p) { return t + panelPrice(s, p); }, 0);
      return dec + (own(s) ? 0 : BOX_PRICE);
    },
    check: function (s, api) {
      var out = [];
      if (!s.panels.length) out.push({ level: 'error', msg: 'Pick at least one panel to cover.' });
      /* a box is read from a few metres away, so 60 dpi at full panel size is the floor */
      var soft = picked(s).filter(function (p) { var f = artFor(s, p, api), a = panel(s, p); return f && f.w && !/svg/i.test(f.name) && Math.max(f.w, f.h) / (Math.max(a[0], a[1]) / 2.54) < 60; });
      if (soft.length) out.push({ level: 'warn', msg: 'Your image is low resolution for the ' + soft.join(', ').toLowerCase() + ' and may print soft. Upload a larger file or a PDF.' });
      if (!own(s)) out.push({ level: 'info', msg: 'Box panels go by courier, at no extra delivery cost. Or collect from Ruislip.' });
      return out;
    },
    meta: function (s, api) { return (own(s) ? 'Decals only' : 'Box panels + decals') + ' · ' + BOX_TEXT + ' · ' + api.colour(s.bc, 'print').name.toLowerCase() + ' box · ' + picked(s).length + ' panel' + (picked(s).length === 1 ? '' : 's') + ' · ' + s.lam.toLowerCase() + ' laminate'; },
    props: function (s, api) {
      return { Order: s.need, 'Box (W x D x H mm)': BOX_CM.map(function (n) { return n * 10; }).join(' x '), 'Box colour': api.colour(s.bc, 'print').name, 'Box supplied': own(s) ? 'No - customer’s own box' : 'Corrugated foldable panels only. No bracket, rack, base or fixings', Panels: picked(s).map(function (p) { var a = panel(s, p); return p + ' ' + a[0] * 10 + 'x' + a[1] * 10; }).join(', '), 'Artwork layout': s.mode, Print: 'White vinyl, ' + s.lam.toLowerCase() + ' laminate, trimmed 5 mm inside each panel' };
    },
    /* one panel face: white vinyl with the artwork centred, or a dashed placeholder */
    face: function (f, w, h, label) {
      var r = { x: 0, y: 0, w: w, h: h };
      return '<rect width="' + w + '" height="' + h + '" fill="#FFFFFF"/>' + (f && f.url ? D.image(f, r).replace('xMidYMid slice', 'xMidYMid meet') : '<rect x="6" y="6" width="' + (w - 12) + '" height="' + (h - 12) + '" fill="none" stroke="rgba(14,24,38,.25)" stroke-dasharray="5 5"/>' + D.text(w / 2, h / 2 + w / 24, f ? f.name : label, D.fit(f ? f.name : label, 'Barlow', w * .7, w / 8), 'rgba(14,24,38,.4)', 'Barlow'));
    },
    draw: function (s, api) {
      var me = this, d = BOX_CM, o = D.frame(false), on = function (p) { return s.panels.indexOf(p) > -1; }, col = api.colour(s.bc, 'print').hex;
      /* the box, three-quarter view from behind: back face, right side, lid */
      var k = 170 / Math.max(d[0], d[2]), w = d[0] * k, h = d[2] * k, dx = d[1] * k * .55, dy = -d[1] * k * .38, x0 = 56, y0 = 202 - 32 * D.big;   /* higher on a phone: its line of small print is two lines there */
      var fills = { 'Back': tone(col, .94), 'Right side': tone(col, .76), 'Lid': tone(col, 1.1) };
      /* the box colour on every face. A decal stops short of the edges, so the colour they picked shows round it: wider
         here than the 5 mm it really is, and a lid lip on the sides, or a covered box would read as white */
      var art = function (p, pw, ph) { var e = 14, lip = p === 'Lid' ? 0 : 34; return '<rect width="' + pw + '" height="' + ph + '" fill="' + fills[p] + '"/>' + (lip ? '<rect width="' + pw + '" height="' + lip + '" fill="#000" opacity=".1"/>' : '') + (on(p) ? '<g transform="translate(' + e + ' ' + (e + lip) + ') scale(' + (pw - 2 * e) / pw + ' ' + (ph - 2 * e - lip) / ph + ')">' + me.face(artFor(s, p, api), pw, ph, p.toUpperCase()) + '</g>' : ''); };
      var P = function (p) { var a = panel(s, p); return [a[0] * 10, a[1] * 10]; };
      var pb = P('Back'), pr = P('Right side'), pt = P('Lid');
      o += '<ellipse cx="' + (x0 + w / 2 + dx / 2) + '" cy="' + (y0 + h + 12) + '" rx="' + (w / 2 + dx) + '" ry="12" fill="rgba(0,0,0,.35)"/>';
      o += '<g transform="matrix(' + [w / pb[0], 0, 0, h / pb[1], x0, y0].join(' ') + ')">' + art('Back', pb[0], pb[1]) + '</g>';
      o += '<g transform="matrix(' + [dx / pr[0], dy / pr[0], 0, h / pr[1], x0 + w, y0].join(' ') + ')">' + art('Right side', pr[0], pr[1]) + '<rect width="' + pr[0] + '" height="' + pr[1] + '" fill="#000" opacity=".1"/></g>';
      o += '<g transform="matrix(' + [w / pt[0], 0, -dx / pt[1], -dy / pt[1], x0 + dx, y0 + dy].join(' ') + ')">' + art('Lid', pt[0], pt[1]) + '<rect width="' + pt[0] + '" height="' + pt[1] + '" fill="#fff" opacity=".06"/></g>';
      var edge = D.lum(col) < 70 ? 'rgba(234,240,251,.45)' : '#4B5563';
      o += '<path d="M' + x0 + ' ' + y0 + 'h' + w + 'v' + h + 'h-' + w + 'zM' + (x0 + w) + ' ' + y0 + 'l' + dx + ' ' + dy + 'v' + h + 'l-' + dx + ' ' + (-dy) + 'M' + x0 + ' ' + y0 + 'l' + dx + ' ' + dy + 'h' + w + '" fill="none" stroke="' + edge + '" stroke-width="1.5" stroke-linejoin="round"/>';
      o += D.dimH(x0, x0 + w, y0 + h + 30, d[0] + ' CM') + D.dimV(x0 - 34, y0, y0 + h, d[2] + ' CM');
      /* every panel flat, to scale, so the artwork sizes are clear */
      var list = picked(s), cell = 94 + 10 * D.big, gx = 352;
      list.forEach(function (p, i) {
        var a = panel(s, p), r = D.box(a[0], a[1], 82, 70, gx + (i % 2) * cell + 46, 62 + Math.floor(i / 2) * 112), pw = a[0] * 10, ph = a[1] * 10;
        o += '<g transform="matrix(' + [r.w / pw, 0, 0, r.h / ph, r.x, r.y].join(' ') + ')">' + me.face(artFor(s, p, api), pw, ph, '') + '</g><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="none" stroke="rgba(234,240,251,.35)"/>';
        o += D.word(r.x + r.w / 2, r.y + r.h + 5 + 10 * D.big, p.toUpperCase() + (D.big > 1.2 ? '' : ' ' + a[0] + '×' + a[1]), 10, '#E5E521');   /* a phone has room for the name; the size is on the box beside it */
      });
      if (!list.length) o += D.text(458, 200, 'PICK THE PANELS TO COVER', D.fit('PICK THE PANELS TO COVER', 'Barlow', 270, 14 * D.big), 'rgba(234,240,251,.5)', 'Barlow');
      return o + D.note(api.colour(s.bc, 'print').name.toUpperCase() + ' BOX · ' + (own(s) ? 'DECALS ONLY' : 'FOLDABLE PANELS ONLY, NO BRACKET OR FIXINGS') + ' · SEEN FROM BEHIND', 390);
    }
  });

  /* ================= Moped graphics: free mockup and price =================
     quoteOnly: the core shows no price and no cart, only the quote button, which carries the
     details and the customer's files. unit is never shown or charged. The drawing is a stand-in. */
  var LOOKS = {
    'Logo and details': ['Your logo and number on the side panel', '<rect x="30" y="20" width="40" height="20" rx="3" fill="currentColor"/>'],
    'Bold stripes': ['Fast diagonal stripes in your colour', '<path d="M24 44L46 16h12L36 44zM46 44L68 16h10L56 44z" fill="currentColor"/>'],
    'Colour block': ['The whole rear panel in your colour', '<path d="M18 44Q20 18 44 16h38v28z" fill="currentColor"/>'],
    'Every panel': ['All the bodywork in your colour, with your logo and stripes', '<rect x="12" y="12" width="76" height="36" rx="6" fill="currentColor"/>']
  };
  var MSAFE = { x: 125, y: 40, w: 300, h: 190 };
  var MTYPE = [['Scooter', '50 to 125 cc, the usual delivery bike'], ['Maxi-scooter', 'Bigger bodywork, more panel to use'], ['Electric moped', 'Battery mopeds and e-scooters'], ['Motorbike', 'Training school, courier or blood bike'], ['Not sure', 'Tell us the model below']];
  var isBike = function (s) { return s.type === 'Motorbike'; }, noBike = function (s) { return !isBike(s); };
  VED.register('moped-graphics', {
    name: 'Moped and scooter graphics', group: G, anchor: 'print', tiers: 'none', quoteOnly: true,
    facts: 'Logos, contact details and fleet numbers for delivery and hire mopeds, and for business motorbikes · every model is shaped differently, so we draw yours and send a free mockup and a fixed price', tile: 'Fleet graphics for mopeds and motorbikes, with a free mockup',
    steps: [
      { t: 'info', html: '<b>How it works:</b> tell us about the bike and the look you’re after. We send you a free mockup and a fixed price, drawn on your own model. Nothing is printed until you approve it.' },
      { t: 'cards', id: 'type', label: 'Type of bike', v: 'Scooter', opts: MTYPE, help: function (s) { return isBike(s) ? 'Logos, names and numbers for business bikes, on smooth painted or plain plastic panels. We don’t make full race or motocross kits.' : ''; } },
      { t: 'colour', id: 'col', label: 'Colour of the bike', palette: 'print', v: 'White' },
      { t: 'picker', id: 'look', label: 'The look', v: 'Logo and details', opts: function () { return Object.keys(LOOKS).map(function (k) { return [k, LOOKS[k][0], '', '', LOOKS[k][1]]; }); } },
      { t: 'colour', id: 'acc', label: 'Your main colour', palette: 'print', v: 'Traffic Blue', custom: true },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 600, help: 'No logo yet? Leave it and we’ll set your name in a clean style.' },
      { t: 'text', id: 'biz', label: 'Business name', v: '', max: 60, req: true, reqName: 'your business name' },
      { t: 'text', id: 'phone', label: 'Phone or website on the bike', opt: true, v: '', max: 40, ph: '020 7946 0000' },
      { t: 'text', id: 'model', label: 'Make and model', opt: true, v: '', max: 60, ph: 'Honda PCX 125, Yamaha NMAX', when: noBike, help: 'More than one model? List them all.' },
      { t: 'text', id: 'model', label: 'Make and model', opt: true, v: '', max: 60, ph: 'Honda CB125F, Yamaha MT-07', when: isBike, help: 'More than one model? List them all.' },
      { t: 'cards', id: 'fleet', label: 'How many bikes', v: '2 – 5', opts: [['1'], ['2 – 5'], ['6 – 20'], ['20+']] },
      { t: 'cards', id: 'use', label: 'The bikes are for', v: 'Delivery', opts: [['Delivery', 'Takeaway, courier, pharmacy, blood bike'], ['Hire', 'Rented to riders, in removable vinyl'], ['Training', 'CBT and riding school']] },
      { t: 'chips', id: 'nums', label: 'Fleet numbers', v: 'No', opts: ['No', 'Yes'] },
      { t: 'chips', id: 'box', label: 'Top boxes too?', v: 'No', opts: ['No', 'Yes, add boxes'], help: 'Box decals can also be ordered ready-made in the delivery box designer.' },
      { t: 'upload', id: 'pic', label: 'Photo of a bike', opt: true, cap: 'Upload photo', prop: 'Bike photo', help: 'Side-on, the whole bike in shot. It helps us plan the shapes.' }
    ],
    unit: function () { return 1; },   /* never shown or charged: quoteOnly */
    meta: function (s) { return s.type + ' · ' + s.look.toLowerCase() + ' · ' + s.fleet + ' bike' + (s.fleet === '1' ? '' : 's'); },
    props: function (s, api) { return { Order: (isBike(s) ? 'Motorbike' : 'Moped') + ' graphics: free mockup and price', Business: s.biz, 'Type of bike': s.type, 'Colour of the bike': api.colour(s.col, 'print').name, Look: s.look, 'Main colour': api.colour(s.acc, 'print').name, 'Phone or website': s.phone, 'Make and model': s.model, 'Number of bikes': s.fleet, Use: s.use, 'Fleet numbers': s.nums, 'Top boxes': s.box, Vinyl: s.use === 'Hire' ? 'Removable' : '' }; },
    /* The photo scene 'moped-1': plane 0 = the rear cowl, plane 1 = the front mudguard. It has no top
       box, so that choice only shows on the "To scale" drawing. MSAFE = the flat of the cowl, in the
       plane's units, read off its keep mask: art outside it runs into the seat rail or the curve. */
    photoLabel: 'On your moped', flatLabel: 'The design',
    photo: function (s, api) {
      var Z = VED.SCENES && VED.SCENES['moped-1']; if (!Z || isBike(s)) return '';   /* the photo is a moped: a motorbike shows the flat panel */
      var A = api.colour(s.acc, 'print').hex, B = Z.planes[0], F = Z.planes[1], front = '';
      if (F && s.look === 'Every panel') front = '<rect width="' + F.aw + '" height="' + F.ah + '" fill="' + A + '"/>';
      if (F && s.look === 'Bold stripes') front = '<path d="M' + F.aw * .3 + ' ' + F.ah + 'L' + F.aw * .54 + ' 0h' + F.aw * .1 + 'L' + F.aw * .4 + ' ' + F.ah + 'z" fill="' + A + '"/>';
      return D.scene('moped-1', [this.panelArt(s, api, B.aw, B.ah, MSAFE), front], { tint: s.col === 'White' ? '' : api.colour(s.col, 'print').hex });
    },
    /* the look on a w x h panel in its own units; b = the part flat enough to carry the logo and words.
       Stay inside w x h: a scene's keep mask stops at the plane's edge, so anything past it shows on the photo. */
    behind: function (s, api) { return api.colour(s.look === 'Colour block' || s.look === 'Every panel' ? s.acc : s.col, 'print').hex; },
    panelArt: function (s, api, w, h, b) {
      var acc = api.colour(s.acc, 'print').hex, f = api.file('logo'), biz = String(s.biz || 'YOUR NAME').toUpperCase(), phone = String(s.phone || '').trim(), solid = s.look === 'Colour block' || s.look === 'Every panel', on = D.lum(solid ? acc : api.colour(s.col, 'print').hex) > 150 ? '#111418' : '#FFFFFF', o = '';
      if (solid) o += '<rect width="' + w + '" height="' + h + '" fill="' + acc + '"/>';
      if (s.look === 'Bold stripes' || s.look === 'Every panel') o += '<path d="M' + w * .58 + ' ' + h + 'L' + w * .76 + ' 0h' + w * .1 + 'L' + w * .68 + ' ' + h + 'zM' + w * .72 + ' ' + h + 'L' + w * .9 + ' 0h' + w * .05 + 'L' + w * .77 + ' ' + h + 'z" fill="' + (solid ? on : acc) + '" fill-opacity="' + (solid ? .3 : 1) + '"/>';
      if (s.look === 'Bold stripes') b = { x: b.x, y: b.y, w: Math.min(b.w, w * .6 - b.x), h: b.h };   /* the words stop short of the stripes */
      var num = s.nums === 'Yes' ? b.w * .22 : 0, tall = phone ? b.h * .22 : 0, m = { x: b.x, y: b.y, w: b.w - num * 1.2, h: b.h - tall };   /* a gap between the logo and the fleet number */
      if (f && f.url) o += D.image(f, m).replace('slice', 'meet');
      else { var px = D.fit(biz, 'Barlow', m.w, m.h * .5); o += D.text(m.x + m.w / 2, m.y + m.h / 2 + px * .36, biz, px, on, 'Barlow'); }
      if (phone) o += D.text(b.x + b.w / 2, b.y + b.h - tall * .14, phone, D.fit(phone, 'Barlow', b.w, tall), on, 'Barlow');
      if (num) o += D.text(b.x + b.w - num / 2, m.y + m.h / 2 + num * .28, '07', D.fit('07', 'Archivo Black', num * .92, num * .8), on, 'Archivo Black');
      return o;
    },
    draw: function (s, api) {
      var col = api.colour(s.col, 'print').hex, line = D.lum(col) < 70 ? '#8A95A5' : '#4B5563', o = D.frame(false) + '<rect x="30" y="338" width="540" height="3" fill="rgba(234,240,251,.18)"/>', box = s.box !== 'No';
      if (isBike(s)) {   /* one flat panel, and one for the top box */
        var pw = box ? 350 : 420, px = box ? 36 : 90, flat = function (id, x, y, w, h, b, st) { return '<defs><clipPath id="' + id + '"><rect width="' + w + '" height="' + h + '" rx="16"/></clipPath></defs><g transform="translate(' + x + ' ' + y + ')"><rect width="' + w + '" height="' + h + '" rx="16" fill="' + api.colour(st.col, 'print').hex + '" stroke="' + line + '" stroke-width="2"/><g clip-path="url(#' + id + ')">' + this.panelArt(st, api, w, h, b) + '</g></g>'; }.bind(this);
        return D.frame(false) + flat('vedmflat', px, 90, pw, 190, { x: pw * .08, y: 24, w: pw * .84, h: 142 }, s) + (box ? flat('vedmbox', 414, 135, 150, 145, { x: 14, y: 22, w: 122, h: 100 }, Object.assign({}, s, { look: 'Logo and details', nums: 'No' })) + D.text(489, 308, 'TOP BOX', 15, '#9AA8C2', 'Barlow') : '') +
          D.text(px + pw / 2, 308, 'A FLAT PANEL', 15, '#9AA8C2', 'Barlow') + D.note('MOTORBIKE · WE DRAW IT ON YOUR OWN BIKE', Math.min(392, 349 + 25 * D.big));
      }
      /* a stand-in scooter, side on, facing right, until the photo scene is in */
      o += '<circle cx="168" cy="292" r="46" fill="#1C2128" stroke="#4B5563" stroke-width="3"/><circle cx="168" cy="292" r="20" fill="#3A424E"/><circle cx="452" cy="292" r="46" fill="#1C2128" stroke="#4B5563" stroke-width="3"/><circle cx="452" cy="292" r="20" fill="#3A424E"/>';
      var body = 'M120 250Q118 196 172 186L300 182Q330 182 336 214L344 252Q350 268 380 268L404 268L430 150Q434 132 452 128L470 126L474 140L456 146L444 236Q470 238 490 262L498 280L440 252Q420 290 380 296L210 296Q160 290 120 250Z';
      var side = 'M136 242Q140 202 180 196L296 194Q318 196 322 222L328 256Q300 280 230 282Q170 280 136 242Z';
      o += '<defs><clipPath id="vedmside"><path d="' + side + '"/></clipPath></defs><path d="' + body + '" fill="' + col + '" stroke="' + line + '" stroke-width="2"/>';
      o += '<path d="M150 182Q160 160 200 158L300 156Q320 158 318 176L300 184Z" fill="#20262F"/><path d="M462 128L470 92L492 90" fill="none" stroke="#20262F" stroke-width="6" stroke-linecap="round"/>';
      o += '<path d="M104 164h70l10 22M118 164v24" fill="none" stroke="#4B5563" stroke-width="5" stroke-linecap="round"/>';
      if (s.box !== 'No') o += '<rect x="96" y="96" width="86" height="66" rx="4" fill="#F4F6F9" stroke="#4B5563" stroke-width="2"/>';
      if (s.look === 'Every panel') o += '<path d="M436 156L426 236Q448 238 470 252L482 172Z" fill="' + api.colour(s.acc, 'print').hex + '"/>';
      o += '<g clip-path="url(#vedmside)"><g transform="translate(130 192)">' + this.panelArt(s, api, 200, 92, { x: 34, y: 10, w: 132, h: 70 }) + '</g></g><path d="' + side + '" fill="none" stroke="' + line + '" stroke-width="1.5"/>';
      return o + D.note(s.type.toUpperCase() + ' · ILLUSTRATION · YOUR MOCKUP IS DRAWN ON YOUR OWN MODEL', Math.min(392, 349 + 25 * D.big));
    }
  });
})(window.VED);
