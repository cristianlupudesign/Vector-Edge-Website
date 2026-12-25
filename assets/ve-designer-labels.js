/* ============================================================
   VECTOR EDGE - SERVICE & RECORD LABELS: ENGINE + DESIGNERS
   Draws any design in VED.LABELS (ve-label-designs.js) as a 50 mm
   wide label, in mm. A design whose rows don't fit 50 x 90 mm at a
   writeable size moves to the tall label (50 x 180 mm) - the type
   is never shrunk. Sheets are 292 x 190 mm: 10 standard labels
   (5 x 2) or 5 tall ones (5 x 1).
   Two designers: one design in packs, and the starter set of six.
   The production sheet PDF is made by scripts/ve-label-sheets.js
   from the _spec property saved on the order.
   Matt write-on surface only. No VAT anywhere. PRICES are a first
   pass, on the store's £5 price ladder.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, L = VED.LABELS;
  var SPELL = (VED.steps && VED.steps.SPELL) || { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling. What I see in the preview is what gets printed.' };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var INK = '#111318', GREY = '#5B6068';
  var W = 50, STD = 90, TALL = 180, PAD = 2.5, TOP = 20.5, FOOT = 6.5;

  /* eight header colours the buyer can pick from */
  VED.PALETTES.labels = [['Acid Yellow', '#E5E521'], ['Deep Blue', '#0057FF'], ['Charcoal', '#2B2B2B'], ['Signal Red', '#C8102E'], ['Racing Green', '#00704A'], ['Orange', '#F26B1D'], ['Navy', '#142E5C'], ['Sky Blue', '#2F9BD8']].map(function (c) { return { code: '', name: c[0], hex: c[1], premium: false }; });
  if (VED.RULES) VED.RULES.webmail = [function (v) { return VED.RULES.web[0](v) || VED.RULES.email[0](v); }, 'a website or an email address, like yourgarage.co.uk or hello@yourgarage.co.uk'];
  var inkOn = function (hex) { return D.lum(hex) > 150 ? INK : '#FFFFFF'; };

  /* ---------- rows ---------- */
  var parse = function (r) { var p = r.split('|'); return { t: p[0], label: p[1] || '', a: p[2] || '', b: p[3] || '' }; };
  var HEIGHT = { L: 6, B: 9, D: 6, S: 5, T: 4.2 };
  var rowH = function (r) { return r.t === 'G' ? 4 + r.a.split(';').length * 4.4 : HEIGHT[r.t] || 5; };
  var need = function (d) { return d.rows.map(parse).reduce(function (t, r) { return t + rowH(r); }, 0); };
  /* tall when the rows need more than the standard label has room for */
  var isTall = L.isTall = function (d) { return need(d) > STD - TOP - FOOT; };
  var byId = L.byId = function (id) { return L.designs.filter(function (d) { return d.id === id; })[0]; };
  var byTitle = function (t) { return L.designs.filter(function (d) { return d.title === t; })[0]; };
  var inTrade = function (k) { return L.designs.filter(function (d) { return d.trade === k; }); };
  var tradeKey = function (name) { for (var k in L.trades) if (L.trades[k] === name) return k; return 'automotive'; };

  /* text: cap height c (mm), fitted to width w */
  var txt = function (x, y, t, c, w, fill, font, anchor) {
    t = String(t == null ? '' : t); if (!t) return '';
    var f = font || 'Barlow', px = c / D.cap(f), tw = D.measure(t, f, 100) / 100;
    if (w && tw * px > w) px = w / tw;
    return D.text(+x.toFixed(2), +y.toFixed(2), t, +px.toFixed(3), fill, f, anchor);
  };
  var tw = function (t, c, font) { var f = font || 'Barlow'; return D.measure(t, f, 100) / 100 * c / D.cap(f); };

  /* ---------- one label, in mm, origin top-left. o: { name, phone, web, accent, logo, bleed } ---------- */
  var drawLabel = L.draw = function (d, o) {
    var H = isTall(d) ? TALL : STD, b = o.bleed || 0, acc = o.accent || '#E5E521', x0 = PAD, x1 = W - PAD, rows = d.rows.map(parse);
    var s = '<rect x="' + -b + '" y="' + -b + '" width="' + (W + 2 * b) + '" height="' + (H + 2 * b) + '" fill="#FFFFFF"/>';
    /* header: colour band with the business name, phone and logo */
    s += '<rect x="' + -b + '" y="' + -b + '" width="' + (W + 2 * b) + '" height="' + (13 + b) + '" fill="' + acc + '"/>';
    var hi = inkOn(acc), lx = o.logo && o.logo.url ? 12.4 : 0;
    if (lx) s += '<rect x="1.8" y="1.8" width="9.4" height="9.4" rx="1" fill="#FFFFFF"/><image href="' + esc(o.logo.url) + '" x="2.2" y="2.2" width="8.6" height="8.6" preserveAspectRatio="xMidYMid meet"/>';
    var hx = lx ? lx + (W - lx - PAD) / 2 : W / 2, hw = W - lx - PAD * 2;
    s += txt(hx, 6.6, (o.name || 'YOUR BUSINESS').toUpperCase(), 4.2, hw, hi, 'Bebas', 'middle') + txt(hx, 10.6, o.phone || '01234 567890', 2.2, hw, hi, 'Barlow', 'middle');
    /* title bar */
    s += '<rect x="' + -b + '" y="13" width="' + (W + 2 * b) + '" height="6" fill="' + INK + '"/>' + txt(W / 2, 17.6, d.title.toUpperCase(), 3.1, W - 4, '#FFFFFF', 'Bebas', 'middle');
    /* rows, with any spare room shared out so short designs don't bunch at the top */
    var avail = H - TOP - FOOT, used = rows.reduce(function (t, r) { return t + rowH(r); }, 0), k = Math.min(H === TALL ? 2.2 : 1.4, Math.max(1, avail / Math.max(1, used))), y = TOP;
    rows.forEach(function (r) {
      var h = rowH(r) * k, base = y + h - 1.6;   /* text and writing line sit at the foot of each row, the space above is for the pen */
      if (r.t === 'L') {
        var lw = Math.min(tw(r.label, 1.9) , 26), uw = r.a ? tw(r.a, 1.6) + .8 : 0;
        s += txt(x0, base, r.label, 1.9, 26, INK, 'Barlow', 'start') + '<path d="M' + (x0 + lw + 1) + ' ' + (base + .3) + 'H' + (x1 - uw) + '" stroke="' + GREY + '" stroke-width=".18" stroke-dasharray=".35 .45"/>' + (r.a ? txt(x1, base, r.a, 1.6, 8, GREY, 'Barlow', 'end') : '');
      } else if (r.t === 'B') {
        s += txt(x0, y + h - 7.2, r.label, 1.6, x1 - x0, INK, 'Barlow', 'start') + '<rect x="' + x0 + '" y="' + (y + h - 6.4) + '" width="' + (x1 - x0) + '" height="5.8" rx=".6" fill="none" stroke="' + GREY + '" stroke-width=".2"/>';
      } else if (r.t === 'D') {
        var bx = x1 - 19.6, g = '';
        [0, 7, 14].forEach(function (off, i) { g += '<rect x="' + (bx + off) + '" y="' + (base - 2.9) + '" width="5.6" height="3.4" rx=".3" fill="none" stroke="' + GREY + '" stroke-width=".2"/>' + (i < 2 ? txt(bx + off + 6.3, base, '/', 1.9, 0, GREY, 'Barlow', 'middle') : ''); });
        s += txt(x0, base, r.label, 1.9, bx - x0 - 1, INK, 'Barlow', 'start') + g;
      } else if (r.t === 'S') {
        s += '<rect x="' + x0 + '" y="' + (base - 2.4) + '" width=".9" height="2.6" fill="' + acc + '"/>' + txt(x0 + 1.8, base, r.label.toUpperCase(), 2.2, x1 - x0 - 2, INK, 'Bebas', 'start') + '<path d="M' + x0 + ' ' + (base + 1) + 'H' + x1 + '" stroke="' + INK + '" stroke-opacity=".25" stroke-width=".15"/>';
      } else if (r.t === 'T') {
        s += txt(W / 2, base + .4, r.label, 1.6, x1 - x0, GREY, 'Barlow', 'middle');
      } else if (r.t === 'G') {
        var items = r.a.split(';'), cols = r.b.split(';'), cw = cols.length > 2 ? 5.2 : 6.2, cx0 = x1 - cols.length * cw, ih = 4.4 * k, hy = y + 4 * k - 1;
        s += txt(x0, hy, r.label, 1.7, cx0 - x0 - 1, INK, 'Barlow', 'start');
        cols.forEach(function (c, i) { if (c !== '✓') s += txt(cx0 + cw * (i + .5), hy, c, 1.3, cw - .4, GREY, 'Barlow', 'middle'); });
        items.forEach(function (it, j) {
          var iy = y + 4 * k + ih * (j + 1) - 1.1;
          s += txt(x0 + 1, iy, it, 1.6, cx0 - x0 - 2, INK, 'Barlow', 'start');
          cols.forEach(function (c, i) { s += '<rect x="' + (cx0 + cw * (i + .5) - 1.3) + '" y="' + (iy - 2.2) + '" width="2.6" height="2.6" rx=".3" fill="none" stroke="' + GREY + '" stroke-width=".2"/>'; });
        });
      }
      y += h;
    });
    /* footer */
    s += '<path d="M' + x0 + ' ' + (H - 5.6) + 'H' + x1 + '" stroke="' + acc + '" stroke-width=".5"/>' + txt(W / 2, H - 2.4, o.web || '', 1.7, x1 - x0, GREY, 'Barlow', 'middle');
    return s;
  };

  /* ---------- sheet imposition shared with the production tool ----------
     5 across, butted (one cut between columns - every label on a sheet is the same design, so the
     header band runs straight across). 2 mm bleed round the outside and a 4 mm gutter between rows. */
  var SHEET = L.SHEET = { w: 292, h: 190, bleed: 2, gutter: 4 };
  L.layout = function (tall) {
    var H = tall ? TALL : STD, rows = tall ? 1 : 2, gw = 5 * W, gh = rows * H + (rows - 1) * SHEET.gutter;
    var x = (SHEET.w - gw) / 2, y = (SHEET.h - gh) / 2, cells = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < 5; c++) cells.push([x + c * W, y + r * (H + SHEET.gutter)]);
    return { H: H, per: rows * 5, x: x, y: y, gw: gw, gh: gh, cells: cells, rows: rows };
  };
  /* one sheet, in mm: labels, cut guides in the margins, gutter and bleed, sheet number and design id */
  L.sheet = function (d, o, n, total) {
    var lay = L.layout(isTall(d)), H = lay.H, b = SHEET.bleed, out = '', id = 'vls' + Math.random().toString(36).slice(2, 7);
    out += '<defs><clipPath id="' + id + 'c"><rect x="' + -b + '" y="' + -b + '" width="' + (W + 2 * b) + '" height="' + (H + 2 * b) + '"/></clipPath><g id="' + id + '" clip-path="url(#' + id + 'c)">' + drawLabel(d, Object.assign({}, o, { bleed: b })) + '</g></defs>';
    lay.cells.forEach(function (c) { out += '<use href="#' + id + '" x="' + c[0] + '" y="' + c[1] + '"/>'; });
    var cut = 'stroke="#000" stroke-width=".12"', xs = [], ys = [], i;
    for (i = 0; i <= 5; i++) xs.push(lay.x + i * W);
    for (i = 0; i < lay.rows; i++) { ys.push(lay.y + i * (H + SHEET.gutter)); ys.push(lay.y + i * (H + SHEET.gutter) + H); }
    /* vertical cuts: in the top and bottom margins and across the row gutter, never over a label */
    xs.forEach(function (x) {
      out += '<path d="M' + x + ' 0V' + (lay.y - .3) + 'M' + x + ' ' + (lay.y + lay.gh + .3) + 'V' + SHEET.h + '" ' + cut + '/>';
      for (var r = 1; r < lay.rows; r++) out += '<path d="M' + x + ' ' + (lay.y + r * (H + SHEET.gutter) - SHEET.gutter + .3) + 'V' + (lay.y + r * (H + SHEET.gutter) - .3) + '" ' + cut + '/>';
    });
    /* horizontal cuts: full width of the side margins, out to the sheet edge */
    ys.forEach(function (y) { out += '<path d="M0 ' + y + 'H' + (lay.x - b - .3) + 'M' + (lay.x + lay.gw + b + .3) + ' ' + y + 'H' + SHEET.w + '" ' + cut + '/>'; });
    var info = 'SHEET ' + n + ' OF ' + total + ' · ' + d.id.toUpperCase() + ' · ' + lay.per + ' PER SHEET';
    out += '<text transform="translate(' + (lay.x / 2 + 1) + ' ' + SHEET.h / 2 + ') rotate(-90)" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1" font-size="2.6" fill="#000">' + esc(info) + '</text>';
    out += '<text transform="translate(' + (SHEET.w - lay.x / 2 + 1) + ' ' + SHEET.h / 2 + ') rotate(90)" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1" font-size="2.6" fill="#000">' + esc((o.name || '').toUpperCase() + ' · ' + n + '/' + total) + '</text>';
    return out;
  };

  /* ---------- the designers ---------- */
  var G = 'Service record labels';
  if (VED.GROUPS && VED.GROUPS.indexOf(G) < 0) { var at = VED.GROUPS.indexOf('Stickers and labels'); VED.GROUPS.splice(at < 0 ? VED.GROUPS.length : at + 1, 0, G); }
  var MOUNT = {
    windscreen: 'Goes inside the windscreen. Static cling or low-tack vinyl, so it comes off clean at the next visit.',
    'under-bonnet': 'Goes under the bonnet or on the slam panel. Matt write-on vinyl with a strong adhesive.',
    equipment: 'Goes on the equipment or machine. Matt write-on vinyl.',
    wall: 'Goes on a wall, door or cupboard. Matt write-on vinyl.'
  };
  var REG = 'This label records that the work was done and when it’s next due. It isn’t a certificate — the person responsible for the inspection stays responsible for it, and for keeping the proper records.';
  var PACK = { '100 labels': 40, '250 labels': 75, '500 labels': 130, '1000 labels': 200 };
  var TALLX = 1.6;   /* a tall label uses two label spaces */
  var person = function () {
    return [
      { t: 'text', id: 'biz', label: 'Business name', v: '', max: 28, ph: 'Bright Motors', req: true, reqName: 'your business name' },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 400, accept: '.png,.jpg,.jpeg,.svg,.pdf', types: 'PNG · JPG · SVG · PDF · max 20 MB', help: 'Sits in the header next to your name. At least 400 px wide, or a vector file.' },
      { t: 'text', id: 'phone', label: 'Phone number', v: '', max: 20, ph: '01895 000000', req: true, reqName: 'your phone number', rule: 'phone' },
      { t: 'text', id: 'web', label: 'Website or email', opt: true, v: '', max: 34, ph: 'brightmotors.co.uk', rule: 'webmail' },
      { t: 'colour', id: 'accent', label: 'Header colour', palette: 'labels', v: 'Acid Yellow' }
    ];
  };
  var custom = { t: 'info', html: function (s, api) { return 'Need a record label that isn’t in the range? ' + api.quoteLink('Tell us what it needs to record') + ' and we’ll design it.'; } };
  var labelOpts = L.opts = function (s, api) { return { name: s.biz, phone: s.phone, web: s.web, accent: api.colour(s.accent, 'labels').hex, logo: api.file('logo') }; };
  var spec = function (s, api, ids, each) { return JSON.stringify({ d: ids, n: s.biz, p: s.phone, w: s.web, a: api.colour(s.accent, 'labels').hex, m: s.mat || '', q: each }); };
  /* the big label, drawn to fit the stage height, with its safe area dashed */
  var big = function (d, o, x, y, h) {
    var H = isTall(d) ? TALL : STD, k = h / H;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="-1" y="-1" width="' + (W + 2) + '" height="' + (H + 2) + '" fill="rgba(0,0,0,.35)"/>' + drawLabel(d, o) + '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" fill="none" stroke="#2A6BFF" stroke-width=".18" stroke-dasharray=".8 .6"/></g>';
  };
  var lowRes = function (api) { var f = api.file('logo'); return f && f.w && !/svg|pdf/i.test(f.name) && f.w < 400 ? [{ level: 'warn', msg: 'Your logo is ' + f.w + ' px wide, so it will print soft. A file at least 400 px wide, or an SVG or PDF, prints sharp.' }] : []; };

  /* ----- one design, in packs ----- */
  VED.register('service-labels', {
    name: 'Service record labels', group: G, anchor: 'print', tiers: 'none',
    facts: 'Write-on record labels for garages, engineers and trades · your name, phone and logo on every one · matt surface that takes a biro · from 100',
    tile: 'Write-on service and inspection record labels, from 100',
    steps: [
      { t: 'chips', id: 'trade', label: 'Trade', v: L.trades.automotive, opts: Object.keys(L.trades).map(function (k) { return L.trades[k]; }) },
      { t: 'cards', id: 'design', label: 'Label', v: 'oil-filter-change', opts: function (s) { return inTrade(tradeKey(s.trade)).map(function (d) { return [d.id, d.title, isTall(d) ? 'Tall label' : '']; }); }, help: 'The layout is fixed; you add your details below.' },
      { t: 'info', when: function (s) { var d = byId(s.design); return d && d.reg; }, html: REG }
    ].concat(person(), [
      { t: 'cards', id: 'mat', label: 'Material', v: 'Static cling', when: function (s) { var d = byId(s.design); return d && d.mount === 'windscreen'; }, opts: [['Static cling', 'No glue — clings to the inside of the screen'], ['Low-tack matt vinyl', 'Peels off clean, stays put in the sun']] },
      { t: 'info', html: function (s) { var d = byId(s.design) || L.designs[0]; return '<b>Matt write-on surface</b> — takes a biro or marker without smearing. ' + MOUNT[d.mount]; } },
      { t: 'cards', id: 'pack', label: 'Quantity', v: '100 labels', opts: function (s) { var d = byId(s.design) || L.designs[0], t = isTall(d); return Object.keys(PACK).map(function (k) { var n = parseInt(k, 10); return [k, n / (t ? 5 : 10) + ' sheets of ' + (t ? 5 : 10), '£' + Math.ceil(PACK[k] * (t ? TALLX : 1) / 5) * 5]; }); } },
      custom, SPELL
    ]),
    onSet: function (k, s) { if (k === 'trade') s.design = inTrade(tradeKey(s.trade))[0].id; },
    qty: function () { return 1; },
    unit: function (s) { var d = byId(s.design) || L.designs[0]; return PACK[s.pack] * (isTall(d) ? TALLX : 1); },
    check: function (s, api) { return byId(s.design) ? lowRes(api) : [{ level: 'error', msg: 'Pick a label.' }]; },
    meta: function (s) { var d = byId(s.design) || L.designs[0], t = isTall(d); return d.title + ' · ' + s.pack + ' · ' + (t ? '50 × 180 mm' : '50 × 90 mm') + ' · ' + parseInt(s.pack, 10) / (t ? 5 : 10) + ' sheets'; },
    props: function (s, api) {
      var d = byId(s.design) || L.designs[0], t = isTall(d);
      return { Design: d.title, 'Design ID': d.id, Trade: L.trades[d.trade], Business: s.biz, Phone: s.phone, 'Website or email': s.web, 'Header colour': s.accent, Material: d.mount === 'windscreen' ? s.mat : 'Matt write-on vinyl', Labels: parseInt(s.pack, 10), Sheets: parseInt(s.pack, 10) / (t ? 5 : 10), 'Label size': t ? '50 x 180 mm' : '50 x 90 mm', _spec: spec(s, api, [d.id], parseInt(s.pack, 10)) };
    },
    draw: function (s, api) {
      var d = byId(s.design) || L.designs[0], o = labelOpts(s, api), lay = L.layout(isTall(d)), out = D.frame(false);
      out += big(d, o, 34, 14, 362);
      /* a whole sheet to the right, so the buyer sees what 10 (or 5) to a sheet looks like */
      var k = 300 / SHEET.w, sx = 270, sy = 120;
      out += '<g transform="translate(' + sx + ' ' + sy + ') scale(' + k + ')"><rect width="' + SHEET.w + '" height="' + SHEET.h + '" fill="#F4F6F8"/>' + L.sheet(d, o, 1, parseInt(s.pack, 10) / lay.per) + '</g>';
      out += D.word(sx + 150, sy - 10, 'ONE SHEET · ' + lay.per + ' LABELS · 292 × 190 MM', 11, '#E8F338');
      return out + D.note('DASHED LINE: KEEP WRITING INSIDE IT · ' + (isTall(d) ? 'TALL LABEL 50 × 180 MM' : 'LABEL 50 × 90 MM'), 390);
    }
  });

  /* ----- the starter set: any six designs, 100 of each ----- */
  var SET_N = 6, SET_PRICE = 180;
  var picked = function (s) { return s.picks.map(byTitle).filter(Boolean); };
  VED.register('service-label-set', {
    name: 'Service label starter set', group: G, anchor: 'print', tiers: 'none',
    facts: 'Any six designs from the range, 100 of each, all with your name, phone and logo · how a garage actually buys them · matt write-on surface',
    tile: 'Pick any six record labels, 100 of each',
    steps: [
      { t: 'chips', id: 'trade', label: 'Show', v: L.trades.automotive, opts: Object.keys(L.trades).map(function (k) { return L.trades[k]; }) },
      { t: 'chips', id: 'picks', label: 'Your six labels', multi: true, v: ['Oil & filter change', 'Next service due', 'Cambelt / timing belt', 'Air-con service', 'Brake fluid change', 'MOT reminder'], opts: function (s) { return inTrade(tradeKey(s.trade)).map(function (d) { return d.title; }); }, help: 'Tap to add or remove. Picks stay when you switch trade.' },
      { t: 'info', html: function (s, api) { var P = picked(s); return '<b>' + P.length + ' of ' + SET_N + ' picked</b>' + (P.length ? ': ' + P.map(function (d) { return api.esc(d.title); }).join(' · ') : '') + '.'; } },
      { t: 'info', when: function (s) { return picked(s).some(function (d) { return d.reg; }); }, html: REG }
    ].concat(person(), [
      { t: 'cards', id: 'mat', label: 'Windscreen labels', v: 'Static cling', when: function (s) { return picked(s).some(function (d) { return d.mount === 'windscreen'; }); }, opts: [['Static cling', 'No glue — clings to the inside of the screen'], ['Low-tack matt vinyl', 'Peels off clean, stays put in the sun']], help: 'For the designs that go on the windscreen. The rest are matt write-on vinyl.' },
      { t: 'info', html: '<b>Matt write-on surface</b> — takes a biro or marker without smearing. 100 of each design: 10 sheets each (5 for a tall label).' },
      custom, SPELL
    ]),
    qty: function () { return 1; },
    unit: function (s) { return SET_PRICE + picked(s).filter(isTall).length * 25; },
    check: function (s, api) {
      var n = picked(s).length;
      return (n === SET_N ? [] : [{ level: 'error', msg: n < SET_N ? 'Pick ' + (SET_N - n) + ' more — the set is six designs.' : 'That’s ' + n + '. Remove ' + (n - SET_N) + ' — the set is six designs.' }]).concat(lowRes(api)).concat(picked(s).some(isTall) ? [{ level: 'info', msg: 'Tall labels in your set add £25 each — they use two label spaces.' }] : []);
    },
    meta: function (s) { return picked(s).length + ' of ' + SET_N + ' designs · 100 of each · matt write-on'; },
    props: function (s, api) {
      var P = picked(s);
      return { Set: 'Starter set — 6 designs x 100', Designs: P.map(function (d) { return d.title; }).join(', '), 'Design IDs': P.map(function (d) { return d.id; }).join(', '), Business: s.biz, Phone: s.phone, 'Website or email': s.web, 'Header colour': s.accent, 'Windscreen material': P.some(function (d) { return d.mount === 'windscreen'; }) ? s.mat : '', _spec: spec(s, api, P.map(function (d) { return d.id; }), 100) };
    },
    draw: function (s, api) {
      var P = picked(s).slice(0, SET_N), o = labelOpts(s, api), out = D.frame(false), any = P.some(isTall), k = Math.min(1.72, (any ? 330 : 300) / (any ? TALL : STD)), gap = 8, tot = P.length * W * k + (P.length - 1) * gap, x = 300 - tot / 2;
      P.forEach(function (d) { out += '<g transform="translate(' + x.toFixed(1) + ' 24) scale(' + k + ')">' + drawLabel(d, o) + '</g>'; x += W * k + gap; });
      if (!P.length) out += D.text(300, 200, 'PICK SIX LABELS', 18, 'rgba(234,240,251,.5)', 'Barlow');
      return out + D.note(P.length + ' OF 6 · 100 OF EACH · ' + (P.length ? 'YOUR DETAILS ON EVERY ONE' : ''), 390);
    }
  });
})(window.VED);
