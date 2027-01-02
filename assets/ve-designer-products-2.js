/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 2/4: SIGNS, FLOOR, CANVAS
   Rules: docs/ve-product-rules.md. Print <= 130 cm, shaped cuts <= 58 cm.
   Floor graphics and canvas are UPLOAD ONLY: the customer brings finished artwork. Signs take artwork or typed words.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, CUT = VED.LIMITS.cut, G = 'Signs and boards', ARTOK = VED.steps.ARTOK;
  var NOART = 'No artwork yet? Get a free mockup and price from the quote page and we’ll design it for you.';

  /* ---------- Street, parking and basic signs: artwork, or typed words ----------
     All on 3 mm aluminium composite. Standard sizes, or any size up to 120 × 74 cm (74 = the widest we laminate; a board comes
     from a 122 cm sheet). .035/cm2. PRICE IS A FIRST PASS. */
  var SIGN = {
    'Street nameplate': { sizes: { '600 × 150': [60, 15], '750 × 150': [75, 15], '900 × 150': [90, 15], '900 × 225': [90, 22.5], '1200 × 225': [120, 22.5] }, fixed: true, sample: 'name' },
    'Parking sign': { sizes: { '300 × 200': [30, 20], '400 × 300': [40, 30], '450 × 300': [45, 30], '600 × 400': [60, 40], '600 × 450': [60, 45] }, sample: 'park' },
    'Basic sign': { sizes: { 'A5 · 210 × 148': [21, 14.8], 'A4 · 297 × 210': [29.7, 21], 'A3 · 420 × 297': [42, 29.7], 'A2 · 594 × 420': [59.4, 42], '300 × 300': [30, 30], '400 × 400': [40, 40], '600 × 600': [60, 60] }, sample: 'basic' }
  };
  var BOARD = 'Aluminium composite 3 mm', OWN = 'Custom size';
  var SFIX = { 'No fixings': [0, 'Fix it your own way'], 'Drilled holes': [2, 'Four corners, 5 mm'] };
  /* Words only: typed by the customer and set in the same layouts as the examples. Same board, print and price as artwork. */
  var typed = function (s) { return s.what === 'Words only'; }, bigP = function (s) { return typed(s) && s.fam === 'Parking sign' && s.bigp === 'Yes'; };
  var WORDS = { 'Street nameplate': ['HIGH STREET', 'Black', 'White'], 'Parking sign': ['PRIVATE\nPARKING', 'White', 'Traffic Blue'], 'Basic sign': ['YOUR SIGN', 'Black', 'White'] };   /* example, words, background */
  var cm = function (n) { return Math.max(.1, Math.round(n * 10) / 10) + ' cm'; }, tall = function (s) { var c = VED.products['small-signage'].caps(s); return 'At this size the ' + (c[1] ? 'first line is about ' + cm(c[0]) + ' tall and the rest ' + cm(c[1]) : 'letters are about ' + cm(c[0]) + ' tall') + '.'; };
  var lines = function (s) { return VED.api.lines(s.words); }, big = function (s) { return s.head === 'Bigger' && lines(s).length > 1; };
  /* where the words go on a sign w x h (any unit), as big as they fit. Lines stay as typed; a long one is folded when that makes the letters bigger */
  var lay = function (s, w, h) {
    var m = Math.min(w, h), P = bigP(s), side = P && w / h > 1.45, q = P ? m * (side ? .6 : .36) : 0, gap = P ? m * .08 : 0, L = lines(s), z;
    var bw = w * .84 - (side ? q + gap : 0), bh = h * (s.fam === 'Street nameplate' ? .5 : P && !side ? .84 : .74) - (side ? 0 : q + gap);
    if (!L.length) L = WORDS[s.fam][0].split('\n');
    z = VED.lay(L.map(function (l, i) { return [l, big(s) && i ? .55 : 1]; }), bw, bh, 'Barlow');
    var last = z.rows[z.rows.length - 1], hang = s.fam === 'Street nameplate' && /[gjpqy,;]/.test(last[0]) ? z.px * last[1] * .22 : 0;   /* g and y hang down: letters and tails are centred together, clear of the border */
    z.q = q; z.side = side; z.in = q + gap; z.cap = z.px * D.cap('Barlow');
    z.x = (w - z.w - (side ? z.in : 0)) / 2; z.y = (h - z.h - hang - (side ? 0 : z.in)) / 2;
    return z;
  };
  VED.register('small-signage', {
    name: 'Street, parking and basic signs', group: G, anchor: 'board', tiers: 'sign', minTotal: 9, fills: 'art',
    facts: 'Your artwork or your words, printed on 3 mm aluminium composite · standard sizes or your own · street nameplates, parking signs, everyday notices · for private land only, not public roads · from £9 for one 15 × 10 cm sign, no fixings', tile: 'Street nameplates, parking signs and everyday signs on aluminium composite',
    steps: [
      { t: 'cards', id: 'fam', label: 'Kind of sign', v: 'Parking sign', opts: [['Street nameplate', 'Long and low, for private roads and estates'], ['Parking sign', 'Private parking, permits, no parking'], ['Basic sign', 'Notices, directions, site and door signs']] },
      { t: 'chips', id: 'what', label: 'What goes on it', v: 'My artwork', opts: ['My artwork', 'Words only'], help: 'No artwork? Pick Words only and type your sign. Same price.' },
      { t: 'area', id: 'words', label: 'Your words', req: true, reqName: 'the words for your sign', v: '', ph: 'PRIVATE ROAD\nResidents only', when: typed, help: function (s) { return 'Type it line by line, just as it should read. We set it as big as it fits, and fold a line when that makes the letters bigger.' + (lines(s).length ? ' ' + tall(s) + ' As a guide, 5 cm reads from the pavement and 2 to 3 cm from a doorway.' : ''); } },
      { t: 'chips', id: 'head', label: 'First line', v: 'Bigger', opts: ['Bigger', 'Same size'], when: function (s) { return typed(s) && lines(s).length > 1; } },
      { t: 'chips', id: 'bigp', label: 'Big P for parking', v: 'Yes', opts: ['Yes', 'No'], when: function (s) { return typed(s) && s.fam === 'Parking sign'; } },
      { t: 'colour', id: 'bg', label: 'Colour of the sign', palette: 'print', v: 'Traffic Blue', when: typed },
      { t: 'colour', id: 'ink', label: 'Colour of the words', palette: 'print', v: 'White', when: typed },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', pages: 'sign', when: function (s) { return !typed(s); }, help: 'A picture or a PDF, set to the size you pick below. We email a proof. ' + NOART },
      { t: 'cards', id: 'size', label: 'Size', unit: 'mm', v: '400 × 300', opts: function (s) { return Object.keys(SIGN[s.fam].sizes).map(function (k) { return [k]; }).concat([[OWN, 'Up to 120 × 74 cm']]); } },
      { t: 'size', id: 'cz', label: 'Your size', pairMax: VED.LIMITS.laminate, pairVerb: 'make online', fields: [{ k: 'w', l: 'Width', v: 50, min: 15, max: 120, why: 'the widest board we make online' }, { k: 'h', l: 'Height', v: 30, min: 10, max: 120, why: 'the tallest board we make online' }], when: function (s) { return s.size === OWN; } },
      { t: 'chips', id: 'ori', label: 'Orientation', v: 'Landscape', opts: ['Landscape', 'Portrait'], when: function (s) { return !SIGN[s.fam].fixed && s.size !== OWN; } },
      { t: 'chips', id: 'face', label: 'Standard or reflective', v: 'Standard', opts: ['Standard', 'Reflective'], help: 'Reflective lights up in headlights, the usual choice for driveways and car parks.' },
      { t: 'chips', id: 'corner', label: 'Corners', v: 'Rounded', opts: ['Rounded', 'Square'] },
      { t: 'cards', id: 'fix', label: 'Fixing', v: 'Drilled holes', opts: Object.keys(SFIX).map(function (k) { return [k, SFIX[k][1]]; }) },
      { t: 'qty', v: 1, presets: [1, 5, 10, 25, 50] },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling.', when: typed },
      { t: 'confirm', id: 'ok', text: ARTOK.text, when: function (s) { return !typed(s); } }
    ],
    onSet: function (k, s) { if (k === 'fam') { s.size = Object.keys(SIGN[s.fam].sizes)[1]; s.ori = 'Landscape'; s.ink = WORDS[s.fam][1]; s.bg = WORDS[s.fam][2]; } },
    caps: function (s) { var d = this.dims(s), c = lay(s, d[0], d[1]).cap; return big(s) ? [c, c * .55] : [c]; },   /* letter height in cm: the first line, then the rest */
    dims: function (s) { if (s.size === OWN) return [s.cz_w, s.cz_h]; var d = SIGN[s.fam].sizes[s.size] || [40, 30]; return s.ori === 'Portrait' && !SIGN[s.fam].fixed ? [d[1], d[0]] : d; },
    unit: function (s) { var d = this.dims(s); return Math.max(7, d[0] * d[1] * .035 * (s.face === 'Reflective' ? 1.4 : 1)) + SFIX[s.fix][0]; },
    check: function (s, api) {
      var d = this.dims(s), out = !typed(s) && VED.soft(this, 'art', s, 100) ? [VED.SOFT] : [], said = typed(s) && String(s.words).trim();
      if (said && Math.min.apply(null, this.caps(s)) < 1) out.push({ level: 'warn', msg: 'Some letters are under 1 cm tall, so people have to stand close to read them. Use fewer words or a bigger sign.' });
      if (said && bigP(s) && /^no\b/i.test(said)) out.push({ level: 'warn', msg: 'A big P means parking is allowed. For a “no parking” sign, set Big P to No.' });
      if (Math.max(d[0], d[1]) > 61) out.push({ level: 'info', msg: 'Over 61 cm, so it goes by courier rather than Royal Mail. Delivery costs the same.' });
      return out;
    },
    meta: function (s) { var d = this.dims(s); return d[0] * 10 + ' × ' + d[1] * 10 + ' mm · ' + s.face.toLowerCase() + ' · ' + s.fix.toLowerCase(); },
    props: function (s, api) { var d = this.dims(s), t = typed(s), z = t && lay(s, d[0], d[1]); return { 'Kind of sign': s.fam, Words: t ? z.rows.map(function (r) { return r[0]; }).join(' / ') : '', 'Size (mm)': d[0] * 10 + ' x ' + d[1] * 10, Colours: t ? api.colour(s.ink, 'print').name + ' on ' + api.colour(s.bg, 'print').name : '', 'Big P': bigP(s) ? 'Yes' : '', 'Letter height (mm)': t ? this.caps(s).map(function (c) { return Math.round(c * 10); }).join(', then ') : '', Font: t ? 'Barlow' : '', Board: BOARD, Face: s.face, Corners: s.corner, Fixing: s.fix }; },
    sample: function (kind, r) {
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2, m = Math.min(r.w, r.h);
      if (kind === 'name') return '<rect x="' + (r.x + m * .08) + '" y="' + (r.y + m * .08) + '" width="' + (r.w - m * .16) + '" height="' + (r.h - m * .16) + '" fill="none" stroke="#111418" stroke-width="' + m * .04 + '"/>' + D.text(cx, cy + m * .17, 'HIGH STREET', Math.min(m * .5, D.fit('HIGH STREET', 'Barlow', r.w * .78, 200)), '#111418', 'Barlow');
      if (kind === 'park') {
        /* a wide sign: P on the left, words beside it. Anything squarer or upright: P above the words */
        var side = r.w / r.h > 1.45, q = m * (side ? .6 : .42), px = side ? r.x + r.w * .07 : cx - q / 2, py = side ? cy - q / 2 : cy - m * .43, tx = side ? px + m * .72 : cx, room = side ? r.x + r.w * .95 - tx : r.w * .86, fs = Math.min(m * (side ? .2 : .19), D.fit('PARKING', 'Barlow', room, 200)), ty = side ? cy - fs * .1 : py + q + fs * 1.05, at = side ? 'start' : 'middle';
        return '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#005CB9"/><rect x="' + px + '" y="' + py + '" width="' + q + '" height="' + q + '" rx="' + q * .06 + '" fill="#fff"/>' + D.text(px + q / 2, py + q * .83, 'P', q * .93, '#005CB9', 'Archivo Black') + D.text(tx, ty, 'PRIVATE', fs, '#fff', 'Barlow', at) + D.text(tx, ty + fs * 1.15, 'PARKING', fs, '#fff', 'Barlow', at);
      }
      return D.text(cx, cy + m * .06, 'YOUR SIGN', Math.min(m * .22, 44), '#111418', 'Barlow');
    },
    /* the typed words: a border on a nameplate, the P beside (or above) them on a parking sign */
    setting: function (s, api, r) {
      var z = lay(s, r.w, r.h), ink = api.colour(s.ink, 'print').hex, bg = api.colour(s.bg, 'print').hex, m = Math.min(r.w, r.h), px = r.x + (z.side ? z.x : (r.w - z.q) / 2), py = r.y + (z.side ? (r.h - z.q) / 2 : z.y);
      return '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="' + bg + '"/>' +
        (s.fam === 'Street nameplate' ? '<rect x="' + (r.x + m * .08) + '" y="' + (r.y + m * .08) + '" width="' + (r.w - m * .16) + '" height="' + (r.h - m * .16) + '" fill="none" stroke="' + ink + '" stroke-width="' + m * .04 + '"/>' : '') +
        (z.q ? '<rect x="' + px + '" y="' + py + '" width="' + z.q + '" height="' + z.q + '" rx="' + z.q * .06 + '" fill="' + ink + '"/>' + D.text(px + z.q / 2, py + z.q * .83, 'P', z.q * .93, bg, 'Archivo Black') : '') +
        z.rows.map(function (t) { return D.text(z.side ? px + z.in : r.x + r.w / 2, r.y + z.y + (z.side ? 0 : z.in) + z.px * t[2], t[0], z.px * t[1], ink, 'Barlow', z.side ? 'start' : 'middle'); }).join('');
    },
    draw: function (s, api) {
      var d = this.dims(s), r = D.box(d[0], d[1], 400, 210, 292, 150), t = typed(s), f = t ? String(s.words).trim() : api.file('art'), rx = s.corner === 'Rounded' ? Math.min(r.w, r.h) * .07 : 0, o = D.frame(false);
      o += '<defs><clipPath id="vedsg"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" rx="' + rx + '"/></clipPath></defs><rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" rx="' + rx + '" fill="rgba(0,0,0,.4)"/><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" rx="' + rx + '" fill="#FFFFFF"/>';
      o += '<g clip-path="url(#vedsg)">' + (t ? '<g>' + this.setting(s, api, r) + '</g>' : f && f.url ? D.image(f, r) : '<g>' + this.sample(SIGN[s.fam].sample, r) + '</g>') + (s.face === 'Reflective' ? '<path d="M' + r.x + ' ' + (r.y + r.h) + 'L' + (r.x + r.w * .35) + ' ' + r.y + 'h' + r.w * .12 + 'L' + (r.x + r.w * .12) + ' ' + (r.y + r.h) + 'z" fill="#fff" opacity=".22"/>' : '') + '</g>';
      if (s.fix === 'Drilled holes') { var m = Math.max(8, Math.min(r.w, r.h) * .07); [[r.x + m, r.y + m], [r.x + r.w - m, r.y + m], [r.x + m, r.y + r.h - m], [r.x + r.w - m, r.y + r.h - m]].forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#0A121D" stroke="#6B7280"/>'; }); }
      return o + (f ? '' : D.note('EXAMPLE ONLY · YOUR ' + (t ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE', r.y - 12)) + D.known(10, r.x - 26, r.y + r.h, r.k) + D.dimH(r.x, r.x + r.w, r.y + r.h + 22, d[0] * 10 + ' MM') + D.dimV(r.x + r.w + 20, r.y, r.y + r.h, d[1] * 10 + ' MM');
    }
  });

  /* ---------- Floor graphics: upload only, max 58 cm (cut to shape on the plotter) ----------
     Die-cut follows the outline of the artwork, so one side is held to the cutter and the other
     can run on. It takes more cutting than a plain shape: +25%. PRICE IS A FIRST PASS. */
  var DIE = 'Die-cut', DIE_ADD = 1.25;
  var isDie = function (s) { return s.shape === DIE; }, typedF = VED.typed;
  var FSTART = {
    'Queue here': ['QUEUE HERE', 'Safety Yellow', 'Black', 'Frame', 'None', 'Please wait to be called'],
    'Please wait': ['PLEASE WAIT', 'Traffic Blue', 'White', 'Plain', 'None', 'We’ll be right with you'],
    'Mind the step': ['MIND THE STEP', 'Safety Yellow', 'Black', 'Plain', 'None', ''],
    'Arrow': ['THIS WAY', 'Green', 'White', 'Plain', 'Arrow', 'To the tills'],
    'Footprints': ['STAND HERE', 'Signal Red', 'White', 'Frame', 'Footprints', '']
  };
  var floorArt = function (s, api) { return VED.wordArt(FSTART, s, api, VED.products['floor-graphics'].dims(s), { shape: s.shape }); };
  /* no rectangle: the artwork on its own outline, with a thin white border and a soft shadow */
  var dieArt = function (f, r, bpx, id) {
    var cut = VED.knockout(f), box = 'x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" preserveAspectRatio="xMidYMid meet"';
    if (!cut) {
      var p = '', i, a, R; for (i = 0; i < 16; i++) { a = i * Math.PI / 8; R = i % 2 ? .82 : 1; p += (i ? 'L' : 'M') + (r.x + r.w / 2 + Math.cos(a) * r.w / 2 * R).toFixed(1) + ' ' + (r.y + r.h / 2 + Math.sin(a) * r.h / 2 * R).toFixed(1); }
      return '<path d="' + p + 'Z" transform="translate(3 4)" fill="rgba(0,0,0,.35)" stroke="rgba(0,0,0,.35)" stroke-width="' + bpx * 2 + '" stroke-linejoin="round"/><path d="' + p + 'Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="' + bpx * 2 + '" stroke-linejoin="round"/>' + D.text(r.x + r.w / 2, r.y + r.h / 2 + 8, f ? f.name : 'YOUR ARTWORK', Math.min(22, r.w / 9), 'rgba(14,24,38,.35)', 'Barlow');
    }
    return '<defs><filter id="' + id + 'b" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="' + bpx + '" result="d"/><feGaussianBlur in="d" stdDeviation=".5" result="e"/><feFlood flood-color="#fff"/><feComposite in2="e" operator="in" result="w"/><feOffset in="e" dx="3" dy="4"/><feGaussianBlur stdDeviation="3" result="o"/><feFlood flood-color="#000" flood-opacity=".35"/><feComposite in2="o" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="w"/></feMerge></filter>' +
      '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '"><image href="' + D.esc(cut) + '" ' + box + '/></mask></defs>' +
      '<image href="' + D.esc(cut) + '" ' + box + ' filter="url(#' + id + 'b)"/><image href="' + D.esc(f.url) + '" ' + box + ' mask="url(#' + id + 'm)"/>';
  };
  VED.register('floor-graphics', {
    name: 'Floor stickers and graphics', group: G, anchor: 'print', tiers: 'sign', minTotal: 15,
    facts: 'Your artwork or your words, printed and cut to shape, or die-cut round the outline of your artwork · anti-slip laminate, R10 to DIN 51130, for clean, dry, smooth floors · up to 58 cm', tile: 'Your artwork or your words for the floor, cut to shape, with anti-slip laminate',
    steps: VED.wordSteps(FSTART, { it: 'floor graphic', looks: ['Plain', 'Frame'], sym: true, art: floorArt, mini: function (k, api) { return VED.wordMini(FSTART[k], api, 40, 40, 'Circle'); } }).concat([
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', when: function (s) { return !typedF(s); }, help: 'A picture or a PDF. Keep wording 2 cm in from the edge.' },
      { t: 'chips', id: 'shape', label: 'Cut shape', v: 'Circle', opts: function (s) { return ['Circle', 'Square', 'Rectangle', 'Rounded'].concat(typedF(s) ? [] : DIE); }, help: function (s) { return typedF(s) ? '' : isDie(s) ? 'Cut round the outline of your artwork, with a small border. A transparent PNG or a plain background works best. We send a proof of the cut line. Adds 25%.' : 'Die-cut follows the outline of your artwork instead of a set shape.'; } },
      { t: 'size', id: 'one', label: 'Size', fields: [{ k: 'd', l: 'Across', v: 40, min: 15, max: CUT, why: 'the biggest floor graphic we make' }], when: function (s) { return s.shape === 'Circle' || s.shape === 'Square'; }, help: 'Floor graphics are cut on the plotter, which is 58 cm wide.' },
      { t: 'size', id: 'two', label: 'Size', fields: [{ k: 'w', l: 'Width', v: 58, min: 15, max: CUT, why: 'the biggest floor graphic we make' }, { k: 'h', l: 'Height', v: 30, min: 15, max: CUT, why: 'the biggest floor graphic we make' }], when: function (s) { return s.shape === 'Rectangle' || s.shape === 'Rounded'; }, help: 'Floor graphics are cut on the plotter, which is 58 cm wide.' },
      { t: 'size', id: 'dc', label: 'Size', pairMax: CUT, pairVerb: 'cut', ratio: function (s, api) { var f = api.file('art'); return f && f.w && f.h ? f.w / f.h : 0; }, when: isDie, fields: [{ k: 'w', l: 'Width', v: 40, min: 15, max: 200, why: 'the biggest we make online' }, { k: 'h', l: 'Height', v: 40, min: 15, max: 200, why: 'the biggest we make online' }], help: 'One side up to 58 cm, the other up to 200 cm. Change one and the other follows your artwork.' },
      { t: 'info', html: 'Goes on clean, dry, smooth floors, not on carpet. With people walking on it, the maker of the laminate gives it about 6 months.' },
      { t: 'qty', v: 1 }, { t: 'confirm', id: 'ok', text: VED.wordOk }
    ]),
    fills: 'art',
    onSet: function (k, s, api, notes) {
      VED.wordStart(FSTART, k, s, notes);
      if (k === 'shape') s._die = 0;
      if (k === 'what') { if (typedF(s) && isDie(s)) { s.shape = 'Circle'; s._die = 1; } else if (!typedF(s) && s._die) { s.shape = DIE; s._die = 0; } }   /* the outline of the artwork needs artwork: it is back when they are */
    },
    next: function (s) { return typedF(s) ? ['words', 'small'] : ['art']; },
    onFile: function (id, f, s) { if (id === 'art') VED.fitCut(s, 'dc', f, CUT, 200); },
    dims: function (s) { return isDie(s) ? [s.dc_w, s.dc_h] : s.shape === 'Circle' || s.shape === 'Square' ? [s.one_d, s.one_d] : [s.two_w, s.two_h]; },
    unit: function (s) { var d = this.dims(s); return Math.max(15, d[0] * d[1] * .0065) * (isDie(s) ? DIE_ADD : 1); },
    check: function (s, api) {
      if (!typedF(s)) return VED.soft(this, 'art', s, 100) ? [VED.SOFT] : [];
      var out = VED.wordCheck(s, api, floorArt(s, api), 'floor graphic');
      if (/\b(mind|steps?|slip|slippery|caution|danger|warning|exit|fire|keep clear)\b/i.test(String(s.words).trim() || (s.sym === 'None' ? FSTART[s.start][0] : ''))) out.push({ id: 'words', near: true, level: 'info', msg: 'Is it there for safety? Then check that the words are the ones your site needs. We print exactly what you type.' });
      return out;
    },
    printFiles: function (s, api) { return typedF(s) ? VED.wordsFile(floorArt(s, api), 'floor') : []; },
    meta: function (s) { var d = this.dims(s); return s.shape + ' · ' + d[0] + ' × ' + d[1] + ' cm · anti-slip laminate'; },
    props: function (s, api) { var d = this.dims(s); return Object.assign(typedF(s) ? VED.wordProps(s, api, floorArt(s, api)) : {}, { 'Cut shape': isDie(s) ? 'Die-cut to the artwork outline' : s.shape, 'Size (mm)': d[0] * 10 + ' x ' + d[1] * 10, Laminate: 'Anti-slip R10' }); },
    draw: function (s, api) {
      var d = this.dims(s), r = D.box(d[0], d[1], 380, 250, 292, 178), f = api.file('art'), kind = s.shape === 'Square' || s.shape === 'Rectangle' ? 'Rect' : s.shape, o = D.frame(false);
      /* floor: a few tiles in perspective-free plan view */
      o += '<rect x="20" y="20" width="560" height="330" fill="#55606B"/><path d="M20 130H580M20 240H580M160 20V350M300 20V350M440 20V350" stroke="#3E4852" stroke-width="3"/>';
      if (isDie(s)) o += dieArt(f, r, Math.max(2, .4 * r.k), 'vedfd');
      else {
        o += '<defs><clipPath id="vedfl">' + D.shape(kind, r, '') + '</clipPath></defs>' + D.shape(kind, { x: r.x + 3, y: r.y + 4, w: r.w, h: r.h }, 'fill="rgba(0,0,0,.35)"') + D.shape(kind, r, 'fill="#FFFFFF"');
        o += typedF(s) ? VED.wordsSvg(floorArt(s, api), r, kind) : f && f.url ? D.image(f, r, 'vedfl') : D.text(292, r.y + r.h / 2 + 8, f ? f.name : 'YOUR ARTWORK', Math.min(24, r.w / 8), 'rgba(14,24,38,.35)', 'Barlow');
      }
      if (typedF(s) && s.sym === 'None' && !String(s.words).trim()) o += D.note('EXAMPLE ONLY · YOUR WORDS GO HERE', r.y - 12);
      return o + D.plate(r.x - 8, r.y + r.h + 10, r.w + 16, 17 + 13 * D.big) + D.dimH(r.x, r.x + r.w, r.y + r.h + 20, d[0] + ' CM') + D.plate(r.x + r.w + 8, r.y - 6, 28 + 6 * D.big, r.h + 12) + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, d[1] + ' CM');
    },
    /* on a shop floor at real size - the shoes give the scale */
    photoLabel: 'On the floor',
    photo: function (s, api) {
      var d = this.dims(s), K = VED.SCENES['floor-1'].pxcm, w = d[0] * K, h = d[1] * K, r = { x: 300 - w / 2, y: 219 - h / 2, w: w, h: h }, f = api.file('art'), kind = s.shape === 'Square' || s.shape === 'Rectangle' ? 'Rect' : s.shape;
      if (isDie(s)) return D.scene('floor-1', dieArt(f, r, Math.max(1.5, .4 * K), 'vedfdp'));
      var o = '<defs><clipPath id="vedflp">' + D.shape(kind, r, '') + '</clipPath></defs>' + D.shape(kind, r, 'fill="#FFFFFF"');
      o += typedF(s) ? VED.wordsSvg(floorArt(s, api), r, kind) : f && f.url ? D.image(f, r, 'vedflp') : D.text(300, 219 + 8, 'YOUR ARTWORK', Math.min(24, w / 7), 'rgba(14,24,38,.35)', 'Barlow');
      return D.scene('floor-1', o);
    }
  });

  /* ---------- Canvas prints: the standard photo-canvas sizes, in inches ---------- */
  var CSIZE = { '8 × 8': 16, '8 × 10': 18, '12 × 12': 24, '12 × 16': 28, '16 × 16': 34, '16 × 20': 38, '20 × 20': 48, '20 × 24': 52, '20 × 30': 62, '24 × 36': 79, '30 × 40': 109 };
  var inches = function (k) { return k.split(' × ').map(Number); };
  /* One line of words under the photo, at no extra price: a plain band across the foot of the front, 8% of its height and never under 2.5 cm. The words
     stand in the middle of it, 2 cm or more from the sides, so they stay clear of the edges that fold; the photo fills what is left. The band's colour
     goes on round the edges the photo goes round, without the words. In inches, like all of the canvas */
  var CAPS = { 'On a white band': ['#FFFFFF', '#15171A', 'White'], 'On a black band': ['#15171A', '#FFFFFF', 'Black'] };
  var capped = function (s) { return !!CAPS[s.cap]; };
  var band = function (s, d) {
    var c = CAPS[s.cap]; if (!c) return null;
    var h = Math.max(d[1] * .08, 2.5 / 2.54), t = String(s.say || '').trim().replace(/\s+/g, ' ');
    return { bg: c[0], ink: c[1], name: c[2], t: t, h: h, cap: Math.min(h * .4, (d[0] - 2 * Math.max(d[0] * .06, .8)) / D.runCm(t, s.font, 1)) };
  };
  /* its words in a band that is h high at y, k = px an inch */
  var bandText = function (B, font, x, y, h, k) { return D.text(x, y + (h + B.cap * k) / 2, B.t, B.cap * k / D.cap(font), B.ink, font); };
  VED.register('canvas', {
    name: 'Canvas prints', group: 'Workwear and print', anchor: 'print', tiers: 'sign', fills: 'photo',
    facts: 'Your photo printed, stretched and framed in our workshop · 18 mm frame · standard sizes, ready to hang', tile: 'Your photo on a stretched canvas, ready to hang',
    steps: [
      { t: 'upload', id: 'photo', label: 'Your photo', req: true, reqName: 'your photo', cap: 'Upload photo', prop: 'Photo', accept: '.jpg,.jpeg,.png,.webp', types: 'JPG · PNG · max 20 MB' },
      { t: 'cards', id: 'size', label: 'Size', unit: 'inches', v: '16 × 20″', opts: function (s, api) { var f = api.file('photo'); return Object.keys(CSIZE).map(function (k) { var i = inches(k), dpi = f && f.w ? Math.max(f.w, f.h) / Math.max(i[0], i[1]) : 999; return [k + '″', Math.round(i[0] * 2.54) + ' × ' + Math.round(i[1] * 2.54) + ' cm', '£' + CSIZE[k], dpi < 100 ? 'your photo is ' + f.w + ' × ' + f.h + ' px, too small to print well at this size. Use a bigger photo or a smaller size' : '']; }); } },
      { t: 'chips', id: 'ori', label: 'Orientation', v: 'Landscape', opts: ['Landscape', 'Portrait'], when: function (s) { var i = inches(s.size.replace('″', '')); return i[0] !== i[1]; } },
      { t: 'cards', id: 'edge', label: 'Edges', v: 'Mirrored', opts: [['Mirrored', 'The sides mirror the photo, so none of it folds round'], ['Image wrap', 'Photo runs round the sides'], ['White', 'Plain white sides'], ['Black', 'Plain black sides']] },
      { t: 'chips', id: 'cap', label: 'Words under the photo', v: 'No words', opts: ['No words'].concat(Object.keys(CAPS)), help: function (s) { return capped(s) ? 'One line across the foot of the front, on a band ' + (Math.round(band(s, VED.products.canvas.dims(s)).h * 25.4) / 10) + ' cm high. The photo fills the rest.' : 'A name, a place or a date. No extra charge.'; } },
      { t: 'text', id: 'say', label: 'Your words', v: '', demo: 'Cornwall, August 2026', ph: 'Cornwall, August 2026', max: 40, req: true, reqName: 'the words for under your photo', when: capped },
      { t: 'font', id: 'font', label: 'Lettering', v: 'Playfair', fonts: ['Playfair', 'Montserrat', 'Barlow', 'Pacifico'], when: capped },
      { t: 'qty', v: 1 }, ARTOK
    ],
    next: function (s) { return capped(s) ? ['photo', 'say'] : ['photo']; },
    area: function (s) { var d = this.dims(s), B = band(s, d); return B ? [d[0], d[1] - B.h] : d; },
    sizeKey: function (s) { return s.size.replace('″', ''); },
    dims: function (s) { var a = inches(this.sizeKey(s)); return s.ori === 'Landscape' ? [a[1], a[0]] : a; },
    unit: function (s) { return CSIZE[this.sizeKey(s)]; },
    check: function (s) { return s.edge === 'Image wrap' ? [{ level: 'info', msg: 'Image wrap folds about 2 cm of the photo round each side. The dashed line shows what stays on the front.' }] : []; },
    meta: function (s) { var d = this.dims(s); return d[0] + ' × ' + d[1] + ' in (' + Math.round(d[0] * 2.54) + ' × ' + Math.round(d[1] * 2.54) + ' cm) · 18 mm frame · ' + s.edge.toLowerCase() + ' edges' + (capped(s) ? ' · words under the photo' : ''); },
    props: function (s) {
      var d = this.dims(s), o = { 'Size (in)': d[0] + ' x ' + d[1], 'Size (mm)': Math.round(d[0] * 25.4) + ' x ' + Math.round(d[1] * 25.4), 'Frame depth': '18 mm', Edges: s.edge }, B = band(s, d); if (!B) return o;
      return Object.assign(o, { 'Words under the photo': B.t, 'Band under the photo': B.name + ', ' + Math.round(B.h * 25.4) + ' mm high', 'Band at the edges': 'Beside and under it ' + (s.edge === 'Black' || (s.edge !== 'White' && B.name === 'Black') ? 'plain black' : 'plain white'), 'Words letter height (mm)': Math.round(B.cap * 25.4), Font: s.font, 'Photo area on the front (mm)': Math.round(d[0] * 25.4) + ' x ' + Math.round((d[1] - B.h) * 25.4) }); },
    /* the band at its real size, so the words come out as they were seen */
    printFiles: function (s) {
      var d = this.dims(s), B = band(s, d), k = 2.54;
      return B ? VED.wordsFile({ w: d[0] * k, h: B.h * k, bg: B.bg, font: s.font, items: [['text', d[0] * k / 2, (B.h + B.cap) / 2 * k, B.cap * k / D.cap(s.font), B.t, B.ink]] }, 'words-under-photo') : [];
    },
    draw: function (s, api) {
      var d = this.dims(s), r = D.box(d[0], d[1], 400, 260), f = api.file('photo'), wrap = .8 * r.k, o = D.frame(false), B = band(s, d);
      /* Image wrap: the dashed line is the edge of the front, so the band stands on it */
      var foot = B ? B.h * r.k : 0, fold = B && s.edge === 'Image wrap' ? wrap : 0, p = { x: r.x, y: r.y, w: r.w, h: r.h - foot - fold };
      o += '<rect x="' + (r.x + 6) + '" y="' + (r.y + 6) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(0,0,0,.45)"/><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#E9E4DA"/>';
      o += f && f.url ? D.image(f, p) : D.text(292, p.y + p.h / 2 + 8, 'YOUR PHOTO', 24, 'rgba(14,24,38,.35)', 'Barlow');
      if (B) o += '<rect x="' + r.x + '" y="' + (p.y + p.h) + '" width="' + r.w + '" height="' + (foot + fold) + '" fill="' + B.bg + '"/>' + bandText(B, s.font, r.x + r.w / 2, p.y + p.h, foot, r.k);
      if (s.edge === 'Image wrap') o += '<rect x="' + (r.x + wrap) + '" y="' + (r.y + wrap) + '" width="' + (r.w - wrap * 2) + '" height="' + (r.h - wrap * 2) + '" fill="none" stroke="#E5E521" stroke-dasharray="6 4"/>';
      return o + D.known(10, r.x - 26, r.y + r.h, r.k / 2.54, ['sheet', 'plug']) + D.dimH(r.x, r.x + r.w, r.y + r.h + 22, d[0] + ' IN · ' + Math.round(d[0] * 2.54) + ' CM') + D.dimV(r.x + r.w + 20, r.y, r.y + r.h, d[1] + ' IN · ' + Math.round(d[1] * 2.54) + ' CM');
    },
    /* hung on a wall at an angle, true 18 mm deep: same camera for portrait, landscape and square */
    photoLabel: 'On the wall',
    photo: function (s, api) {
      var d = this.dims(s), key = d[0] === d[1] ? 'canvas-s' : d[0] > d[1] ? 'canvas-l' : 'canvas-p', Z = VED.SCENES[key], aw = Z.planes[0].aw, ah = Z.planes[0].ah, sw = Z.planes[1].aw;
      var f = api.file('photo'), B = band(s, d), bh = B ? B.h / d[1] * ah : 0, pic = function (x, w) { return D.image(f, { x: x, y: 0, w: w, h: ah - bh }); };
      var strip = function (w) { return B ? '<rect y="' + (ah - bh) + '" width="' + w + '" height="' + bh + '" fill="' + B.bg + '"/>' : ''; }, say = B ? strip(aw) + bandText(B, s.font, aw / 2, ah - bh, bh, Math.min(aw / d[0], ah / d[1])) : '';
      if (!f || !f.url) return D.scene(key, ['<rect width="' + aw + '" height="' + ah + '" fill="#E9E4DA"/>' + D.text(aw / 2, ah / 2 + 20, 'YOUR PHOTO', 56, 'rgba(14,24,38,.35)', 'Barlow') + say, '<rect width="' + sw + '" height="' + ah + '" fill="#D9D3C7"/>']);
      var front = s.edge === 'Image wrap' ? pic(-sw, aw + sw * 2) : pic(0, aw);
      var side = s.edge === 'Image wrap' ? pic(0, aw + sw * 2) : s.edge === 'Mirrored' ? '<g transform="translate(' + sw + ' 0) scale(-1 1)">' + pic(0, aw) + '</g>' : '<rect width="' + sw + '" height="' + ah + '" fill="' + (s.edge === 'Black' ? '#15171a' : '#fff') + '"/>';
      if (B) { front += say; if (s.edge === 'Mirrored' || s.edge === 'Image wrap') side += strip(sw); }
      return D.scene(key, [front, side]);
    }
  });
})(window.VED);
