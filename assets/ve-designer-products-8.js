/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 8: DRIVING SCHOOLS, CLUBS AND EVENTS
   Driving school signs, and one designer for numbered club stickers
   and event plates. Printed on white, so no white ink is needed;
   cut to shape, so every piece stays inside the 58 cm cut limit.
   PRICING in each `unit` is a first pass - review before go-live.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, SPELL = VED.steps.SPELL, CUT = VED.LIMITS.cut;
  var inkOn = function (hex) { return D.lum(hex) > 150 ? '#111418' : '#FFFFFF'; };
  var GF = 'Delivery and fleet', GC = 'Clubs and events';
  if (VED.GROUPS && VED.GROUPS.indexOf(GC) < 0) { var at = VED.GROUPS.indexOf('Cars and motorsport'); VED.GROUPS.splice(at < 0 ? VED.GROUPS.length : at + 1, 0, GC); }
  if (VED.GROUPS && VED.GROUPS.indexOf(GF) < 0) VED.GROUPS.push(GF);

  /* A box that is full may have cut a longer text that was pasted in. The browser does that without a word, so we say it.
     For a designer that is registered already; products 15 to 17 use it too */
  VED.filled = function (key) {
    var cfg = VED.products[key], check = cfg.check;
    cfg.check = function (s, api) {
      return (check ? check.call(this, s, api) || [] : []).concat(this.steps.filter(function (st) { return st.t === 'text' && st.max > 9 && String(s[st.id] || '').length >= st.max && (!st.when || st.when(s, api)); }).map(function (st) {
        return { id: st.id, near: true, level: 'info', msg: 'We stopped at ' + st.max + (/[a-z]{3}/i.test(s[st.id]) ? ' letters' : ' characters') + ', the most this box takes. Check that nothing is missing.' };
      }));
    };
  };
  /* A logo saved with its white background: nothing in it is see-through, and a good part of its edge is white (not only the corners: the
     empty space round it is cut off when it is uploaded). On a colour it gets a white panel with round corners and the same room all
     round, so it looks meant. False for a file we can't show, such as a PDF */
  VED.onWhite = function (f) {
    if (!f || !f.img || f.tone != null) return false;
    if (f.onWhite == null) try {
      var c = document.createElement('canvas'), x = c.getContext('2d'), n = 0, d, i, a; c.width = c.height = 32; x.drawImage(f.img, 0, 0, 32, 32); d = x.getImageData(0, 0, 32, 32).data;
      for (i = 0; i < 1024; i++) { a = i % 32; if ((i < 32 || i > 991 || a === 0 || a === 31) && Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]) > 235) n++; }
      f.onWhite = n > 24;   /* of 124 */
    } catch (e) { f.onWhite = false; }
    return f.onWhite;
  };

  /* ================= Driving school signs =================
     Door magnets, a rear magnet and printed panels for the roof sign the instructor already
     has. One set per car. */
  var PARTS = ['Door magnets (pair)', 'Rear magnet', 'Roof sign panels'];
  var has = function (s, p) { return s.parts.indexOf(p) > -1; };
  /* one sign face, w x h in its own units: white, name in the main colour, phone on a colour bar */
  function dsFace(s, api, w, h, roof) {
    var main = api.colour(s.col, 'print').hex, acc = api.colour(s.acc, 'print').hex, f = api.file('logo'), o = '<rect width="' + w + '" height="' + h + '" fill="#FFFFFF"/>';
    var bar = h * .3, lx = h * .1, top = h - bar;
    if (roof && s.L === 'Yes') { var q = top * .86; o += '<rect x="' + h * .07 + '" y="' + (top - q) / 2 + '" width="' + q + '" height="' + q + '" fill="#FFFFFF" stroke="#C8102E" stroke-width="' + q * .03 + '"/><path d="M' + (h * .07 + q * .3) + ' ' + ((top - q) / 2 + q * .16) + 'h' + q * .17 + 'v' + q * .5 + 'h' + q * .28 + 'v' + q * .18 + 'h' + -q * .45 + 'z" fill="#C8102E"/>'; lx = q + h * .14; }
    else if (f && f.url) { var lh = top * .78; o += D.image(f, { x: h * .07, y: (top - lh) / 2, w: lh, h: lh }).replace('slice', 'meet'); lx = lh + h * .14; }
    var name = s.name || 'Your Driving School', tw = w - lx - h * .1;
    o += D.text(lx + tw / 2, top * .5 + Math.min(top * .38, D.fit(name, 'Barlow', tw, 200)) * .36, name, Math.min(top * .38, D.fit(name, 'Barlow', tw, 200)), main, 'Barlow');
    if (s.trans !== 'Don’t show') { var tt = s.trans.toUpperCase() + ' LESSONS', ts = Math.min(top * .16, D.fit(tt, 'Barlow', tw, 100)); o += D.text(lx + tw / 2, top * .86, tt, ts, '#4A4F54', 'Barlow'); }
    var ph = s.phone || '07700 900000', line = ph + (s.web && !roof ? '   ·   ' + s.web : '');
    o += '<rect y="' + top + '" width="' + w + '" height="' + bar + '" fill="' + main + '"/><rect y="' + top + '" width="' + w + '" height="' + bar * .12 + '" fill="' + acc + '"/>';
    return o + D.text(w / 2, top + bar * .74, line, Math.min(bar * .58, D.fit(line, 'Archivo Black', w * .9, 200)), inkOn(main), 'Archivo Black');
  }
  VED.register('driving-school', {
    name: 'Driving school car signs', group: GF, anchor: 'print', tiers: 'sign', minTotal: 15,
    facts: 'Door magnets, a rear magnet and printed panels for your roof sign · your school name, phone and colours · on and off in seconds',
    tile: 'Magnets and roof sign panels for driving instructors',
    steps: [
      { t: 'chips', id: 'parts', label: 'What you need', multi: true, v: ['Door magnets (pair)', 'Roof sign panels'], opts: PARTS, help: 'Roof sign panels are printed to fit the roof sign you already have, front and back.' },
      { t: 'text', id: 'name', label: 'School name', v: '', max: 40, ph: 'Pass First Driving School', req: true, reqName: 'your school name' },
      { t: 'text', id: 'phone', label: 'Phone number', v: '', max: 20, ph: '07700 900123', req: true, reqName: 'your phone number', rule: 'phone' },
      { t: 'text', id: 'web', label: 'Website', opt: true, v: '', max: 48, ph: 'passfirst.co.uk', rule: 'web', help: 'Shown on the magnets. Roof panels keep to name and phone so they read at a distance.' },
      { t: 'chips', id: 'trans', label: 'Lessons line', v: 'Manual & automatic', opts: ['Manual', 'Automatic', 'Manual & automatic', 'Don’t show'] },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 600 },
      { t: 'colour', id: 'col', label: 'Main colour', palette: 'print', v: 'Traffic Blue', custom: true },
      { t: 'colour', id: 'acc', label: 'Accent stripe', palette: 'print', v: 'Safety Yellow', custom: true },
      { t: 'size', id: 'dr', label: 'Door magnet size', presets: [[60, 30], [50, 25], [40, 20]], fields: [{ k: 'w', l: 'Width', v: 60, min: 20, max: 100, why: 'the widest door magnet we make online' }, { k: 'h', l: 'Height', v: 30, min: 10, max: 50, why: 'the tallest door magnet we make online' }], when: function (s) { return has(s, PARTS[0]); }, help: 'Magnets need a flat steel panel. Measure the flat part of the front door, clear of handles and body lines.' },
      { t: 'size', id: 'rr', label: 'Rear magnet size', presets: [[40, 20], [30, 15]], fields: [{ k: 'w', l: 'Width', v: 40, min: 20, max: 100, why: 'the widest rear magnet we make online' }, { k: 'h', l: 'Height', v: 20, min: 10, max: 50, why: 'the tallest rear magnet we make online' }], when: function (s) { return has(s, PARTS[1]); }, help: 'For a steel boot lid or tailgate, not the glass.' },
      { t: 'size', id: 'roof', label: 'Roof sign face', fields: [{ k: 'w', l: 'Width', v: 40, min: 20, max: 80, why: 'the widest roof sign face we print online' }, { k: 'h', l: 'Height', v: 15, min: 8, max: 30 }], when: function (s) { return has(s, PARTS[2]); }, help: 'Measure the flat face of your roof sign. We print two panels, front and back.' },
      { t: 'chips', id: 'L', label: 'Red L on the roof panels', v: 'Yes', opts: ['Yes', 'No'], when: function (s) { return has(s, PARTS[2]); }, help: 'For show only: your car still needs proper L plates front and back when a learner drives.' },
      { t: 'qty', v: 1, presets: [1, 2, 3, 5], help: 'One set per car.' },
      SPELL
    ],
    pieces: function (s) {
      var out = [];
      if (has(s, PARTS[0])) out.push(['Door magnet', s.dr_w, s.dr_h, 2, .014]);
      if (has(s, PARTS[1])) out.push(['Rear magnet', s.rr_w, s.rr_h, 1, .014]);
      if (has(s, PARTS[2])) out.push(['Roof panel', s.roof_w, s.roof_h, 2, .010]);
      return out;
    },
    face: dsFace,
    /* a pair of door magnets costs the same as on the magnetic signs page (VED.magnetPair, ve-designer-products-15.js) */
    unit: function (s) { return this.pieces(s).reduce(function (t, p) { return t + (p[0] === 'Door magnet' ? VED.magnetPair(p[1] * p[2]) / 2 : Math.max(p[4] === .010 ? 6 : 10, p[1] * p[2] * p[4])) * p[3]; }, 0); },
    check: function (s) { return s.parts.length ? [] : [{ level: 'error', msg: 'Pick at least one sign.' }]; },
    meta: function (s) { return this.pieces(s).map(function (p) { return p[3] + ' × ' + p[0].toLowerCase() + ' ' + p[1] + '×' + p[2]; }).join(' · '); },
    props: function (s, api) { return { 'Signs in each set': this.pieces(s).map(function (p) { return p[3] + ' x ' + p[0] + ' ' + p[1] * 10 + 'x' + p[2] * 10 + ' mm'; }).join(', '), School: s.name, Phone: s.phone, Website: s.web, Lessons: s.trans, 'Main colour': api.colour(s.col, 'print').name, Accent: api.colour(s.acc, 'print').name, 'Red L on roof panels': has(s, PARTS[2]) ? s.L : '', Magnets: has(s, PARTS[0]) || has(s, PARTS[1]) ? 'Printed, laminated, on 0.85 mm magnetic sheet' : '' }; },
    /* HOOK for the realistic car: add 'driving-school' to VED.SCENES (ve-designer-scenes.js) and the
       "On a car" view appears by itself. Plane 0 = the front door, plane 1 = the roof sign (optional). */
    photoLabel: 'On a car',
    photo: function (s, api) {
      var Z = VED.SCENES && VED.SCENES['driving-school']; if (!Z) return '';
      var P = this.pieces(s), get = function (n) { return P.filter(function (p) { return p[0] === n; })[0]; };
      var fit = function (p, Q, roof) { if (!p) return ''; var aw = Q.aw || 600, ah = Q.ah || 600, g = Math.min(1, p[1] / 60), r = D.box(p[1], p[2], aw * g, ah, aw / 2, ah / 2), pw = p[1] * 10, ph = p[2] * 10; return '<g transform="matrix(' + [r.w / pw, 0, 0, r.h / ph, r.x, r.y].join(' ') + ')">' + dsFace(s, api, pw, ph, roof) + '</g>'; };
      return D.scene('driving-school', Z.planes.map(function (Q, i) { return i ? fit(get('Roof panel'), Q, true) : fit(get('Door magnet'), Q); }));
    },
    draw: function (s, api) {
      var me = this, o = D.frame(false), car = '#D9DEE5', line = '#4B5563';
      /* schematic hatchback, side on, nose right; ground y = 214 */
      o += '<rect x="40" y="214" width="520" height="2" fill="rgba(234,240,251,.18)"/><path d="M118 200Q112 160 150 152L222 142Q262 100 304 96L414 94Q446 96 466 140L488 150Q506 160 504 200Z" fill="' + car + '" stroke="' + line + '" stroke-width="2"/>' +
        '<path d="M236 142Q268 108 304 106L356 105V142ZM364 105L412 104Q434 106 452 140H364Z" fill="#2A3442"/><path d="M360 104V198M246 146V198" stroke="' + line + '" stroke-width="1.2"/>' +
        [176, 446].map(function (x) { return '<circle cx="' + x + '" cy="196" r="26" fill="#1C2128" stroke="' + line + '" stroke-width="3"/><circle cx="' + x + '" cy="196" r="11" fill="#3A424E"/>'; }).join('');
      var face = function (p, x, y, w, h, roof) { var pw = p[1] * 10, ph = p[2] * 10; return '<g transform="matrix(' + [w / pw, 0, 0, h / ph, x, y].join(' ') + ')">' + dsFace(s, api, pw, ph, roof) + '</g>'; };
      var P = this.pieces(s), get = function (n) { return P.filter(function (p) { return p[0] === n; })[0]; };
      var dm = get('Door magnet'), rp = get('Roof panel'), rm = get('Rear magnet'), k = .9;   /* px per cm on the car */
      if (dm) { var dw = dm[1] * k * 1.1, dh = dm[2] * k * 1.1; o += face(dm, 300 - dw / 2, 172 - dh / 2, dw, dh); }
      if (rp) { var rw = Math.min(110, rp[1] * 1.6), rh = rw * rp[2] / rp[1]; o += '<path d="M' + (318 - rw / 2) + ' 96h' + rw + 'l-6 ' + -8 + 'h' + (-rw + 12) + 'z" fill="#B8C0CB"/>' + face(rp, 318 - rw / 2, 88 - rh, rw, rh, true); }
      if (rm) o += '<path d="M118 196V158Q120 150 132 150" fill="none" stroke="#E5E521" stroke-width="2" stroke-dasharray="4 3"/>' + D.text(130, 140, 'REAR', 10 * D.big, '#E5E521', 'Mono');
      /* every piece flat, to one scale: no taller than leaves room for the words under it, and no piece gets less width than its own
         caption, so no two captions touch */
      var says = function (p) { return p[3] + ' × ' + p[0].toUpperCase() + (D.big > 1.2 ? '' : ' ' + p[1] + '×' + p[2]); }, sum = function (f) { return P.reduce(function (t, p) { return t + f(p); }, (P.length - 1) * 20); };
      var sc = Math.min(3.4, (520 - (P.length - 1) * 20) / Math.max(1, P.reduce(function (t, p) { return t + p[1]; }, 0)), (136 - 24 * D.big) / Math.max.apply(null, P.map(function (p) { return p[2]; }).concat(1)));
      var room = function (p) { return Math.max(p[1] * sc, D.wide(says(p), D.px(10))); }, left;
      while (sum(room) > 520.5 && sc > .2) sc *= .97;
      left = 300 - sum(room) / 2;
      P.forEach(function (p) { var w = p[1] * sc, h = p[2] * sc, y = 246, x = left + (room(p) - w) / 2; o += face(p, x, y, w, h, p[0] === 'Roof panel') + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="rgba(234,240,251,.35)"/>' + D.word(x + w / 2, y + h + 5 + 10 * D.big, says(p), 10, '#E5E521'); left += room(p) + 20; });
      if (!P.length) o += D.text(300, 300, 'PICK THE SIGNS YOU NEED', 16 * D.big, 'rgba(234,240,251,.5)', 'Barlow');
      return o + D.note('CAR IS A SCHEMATIC · PANELS BELOW ARE TO SCALE', 392);
    }
  });

  /* ================= Club and event stickers =================
     One product since 2026-11-01: numbered club stickers and rally / event plates asked for the
     same things, a name, a numbered run or a list, a badge, a shape, colours. The first question
     sets sensible starting answers; every shape, size and material is open to both. */
  var UP = 'Upload a file', LIST = 'From my list', RUN = 'Numbered run', NONE = 'No numbers', CLUB = 'Club member stickers', EVENT = 'Event plates', VINYL = 'Vinyl sticker';
  var KINDS = {};
  KINDS[CLUB] = { shape: 'Circle', sz_w: 10, mat: VINYL, bg: 'Navy', ink: 'White', show: 'Number only', fit: 'Inside, reads from outside' };
  KINDS[EVENT] = { shape: 'Rounded', sz_w: 43, mat: 'Magnetic', bg: 'White', ink: 'Navy', show: 'Number and name', fit: 'Outside' };
  /* rate per cm2, first pass. Vinyl is 1.50 plus .005/cm2, which keeps the old 10 cm member sticker at £2 */
  var CMAT = {}; CMAT[VINYL] = [.005, 'For a window, bodywork or your own board']; CMAT.Magnetic = [.010, 'Sticks to steel bodywork, off after the event']; CMAT['Correx with tie holes'] = [.006, 'Fluted plastic, 4 holes for cable ties']; CMAT['Aluminium keepsake'] = [.016, '3 mm, built to keep on the garage wall'];
  var isEvent = function (s) { return s.kind === EVENT; }, vinyl = function (s) { return s.mat === VINYL; };
  var isList = function (s) { return s.nums === LIST || s.nums === UP; };
  var NUMRE = /^#?\d{1,4}[A-Za-z]?$/, SPLIT = /\s*[,;\t]\s*/;
  var COLS = { n: /^(no\.?|number|num|#|entry|member|id)$/, name: /^name$/, extra: /^(car|vehicle|extra|details)/, bg: /^(background|sticker colou?r|plate colou?r)/, ink: /^text colou?r/ };
  /* the file as rows of [number, name, extra, background, text], by column name if it has a header */
  var fileRows = function (s, api) {
    var f = api.file('listfile'), R = f && f.text ? VED.csvRows(f.text) : [], col = {}, head;
    (R[0] || []).forEach(function (h, i) { h = h.trim().toLowerCase(); Object.keys(COLS).forEach(function (k) { if (col[k] == null && COLS[k].test(h)) col[k] = i; }); });
    head = col.n != null; if (!head) col = { n: 0, name: 1, extra: 2 };
    return (head ? R.slice(1) : R).map(function (c, i) { var g = function (k) { return col[k] == null ? '' : String(c[col[k]] == null ? '' : c[col[k]]).trim(); }; return { p: [g('n'), g('name'), g('extra')], bg: g('bg'), ink: g('ink'), line: i + (head ? 2 : 1) }; });
  };
  /* entries [{n, name, extra, bg, ink, bad}] - a list line must start with its number: nothing is guessed */
  function entries(s, api) {
    if (isList(s)) {
      var L = s.nums === UP ? fileRows(s, api) : api.lines(s.list).map(function (l, i) { var p = l.split(SPLIT).map(function (x) { return x.replace(/^"|"$/g, '').trim(); }); return { p: [p[0], p[1] || '', p.slice(2).join(', ')], line: i + 1 }; });
      return L.slice(0, 1000).map(function (r) {
        var e = { n: '', name: r.p[1], extra: r.p[2], line: r.line, cbad: [] }, c = function (k, l) { if (!r[k]) return; var v = VED.printColour(r[k]); if (v) e[k] = v; else e.cbad.push(l + ' “' + r[k] + '”'); };
        if (NUMRE.test(r.p[0])) e.n = r.p[0].replace('#', ''); else e.bad = r.p[0] || '(blank)';
        c('bg', 'Background colour'); c('ink', 'Text colour');
        return e;
      });
    }
    if (s.nums === NONE) { var a = [], nn = Math.max(1, Math.min(1000, parseInt(s.nn, 10) || 1)); for (var i = 0; i < nn; i++) a.push({ n: '', name: '', extra: '' }); return a; }
    var r = VED.parseRun(s.from, s.to, 1000);
    return (r.list || []).map(function (n) { return { n: n, name: '', extra: '' }; });
  }
  var LIST_SAMPLE = ['Number,Name,Car,Background colour,Text colour', '1,Dave Smith,MG B GT,Navy,White', '2,Sue Brown,Jaguar E-Type,Navy,White', '7,Raj Patel,Triumph Spitfire,Signal Red,White', '12,"O\'Neill, Pat",Austin Healey 3000,Safety Yellow,Black', '101A,Ana Costa,Morris Minor,,'].join('\n') + '\n';
  var listSteps = [
    { t: 'chips', id: 'nums', free: true, label: 'Numbers', v: RUN, opts: [RUN, LIST, UP, NONE], help: 'Numbered run: every number from one to another, like 1 to 50. From my list: your own numbers, with names if you like.' },
    { t: 'text', id: 'from', label: 'From', v: '1', max: 12, code: true, when: function (s) { return s.nums === RUN; }, help: 'The first number, like `1`, `001` or `E301`.' },
    { t: 'text', id: 'to', label: 'To', v: '50', max: 12, code: true, when: function (s) { return s.nums === RUN; }, help: 'The last number, with the same letters around it, like `50`, `120` or `E504`.' },
    { t: 'text', id: 'nn', label: 'How many', v: '50', max: 4, rule: 'int', lo: 1, hi: 1000, when: function (s) { return s.nums === NONE; }, help: 'Up to 1,000 online.' },
    { t: 'area', id: 'list', label: 'Your list', v: '', ph: '1, Dave Smith, MG B GT\n2, Sue Brown, Jaguar E-Type\n7, Raj Patel, Triumph Spitfire', when: function (s) { return s.nums === LIST; }, help: 'One per line: the number first, then the name and car if you want them printed. Copy it straight from your spreadsheet.' },
    { t: 'upload', id: 'listfile', cap: 'Upload your list', prop: 'List file', accept: '.csv,.txt', types: '.CSV or .TXT · one row each', readText: true, when: function (s) { return s.nums === UP; }, sample: function () { return LIST_SAMPLE; } },
    { t: 'info', when: function (s) { return s.nums === UP; }, html: 'One row each. Only the number is needed. Name and car print if you choose them below. Background and text colour change that one piece: leave them blank to use the colours below. Size, shape and material are set here for the whole order.' },
    { t: 'info', html: function (s, api) { var E = entries(s, api); return E.length ? '<b>' + E.length + ' in this order</b>' + (E[0].n ? ': ' + api.esc(E[0].n) + (E.length > 1 ? ' to ' + api.esc(E[E.length - 1].n) : '') : '') + '. The price below is for all of them.' : 'Nothing in this order yet.'; } }
  ];
  var listCheck = function (s, api, E) {
    var out = [], seen = {}, d = [];
    if (s.nums === RUN) { var r = VED.parseRun(s.from, s.to, 1000); if (r.err) return [{ level: 'error', msg: r.err }]; }
    if (!E.length) return [{ level: 'error', msg: s.nums === UP ? 'Upload your list as a .csv or .txt file.' : isList(s) ? 'Paste your list, one line each.' : 'Enter how many you need.' }];
    var bad = E.filter(function (e) { return e.bad; }), col = E.filter(function (e) { return e.cbad && e.cbad.length; });
    if (bad.length) return [{ level: 'error', msg: 'Every line needs its number first, like “7, Dave Smith”. Check line' + (bad.length > 1 ? 's ' : ' ') + bad.slice(0, 4).map(function (e) { return e.line; }).join(', ') + '.' }];
    if (col.length) out.push({ level: 'error', msg: 'Your file has colours we can’t use. ' + col.slice(0, 3).map(function (e) { return 'Row ' + e.line + ': ' + api.esc(e.cbad.join(', ')); }).join('. ') + '. Use White, Black, Safety Yellow, Signal Red, Traffic Blue, Green, Orange, Navy, Grey or a #hex code.' });
    E.forEach(function (e) { if (e.n && seen[e.n]) d.push(e.n); seen[e.n] = 1; });
    if (d.length) out.push({ level: 'warn', msg: (d.length > 1 ? 'Numbers ' : 'Number ') + d.slice(0, 5).join(', ') + (d.length > 1 ? ' appear' : ' appears') + ' twice. We print the list exactly as given.' });
    if (E.some(function (e) { return e.name.length > 28 || e.extra.length > 32; })) out.push({ level: 'warn', msg: 'Some names are long and will print smaller. Keep names under 28 characters if you can.' });
    return out;
  };
  /* first and last only when the list goes as a file: next to a short list they say the same twice */
  var listProps = function (E) { var L = E.map(function (e) { return [e.n, e.name, e.extra, e.bg, e.ink].filter(Boolean).join(', '); }), all = L.join('\n'), long = all.length > 400; return { Count: E.length, First: long ? L[0] : '', Last: long ? L[L.length - 1] : '', 'Full list': all.length < 380 && all.indexOf(',') > -1 ? L.join(';\n') : all }; };
  /* the first one big, then the second and the last small, so the run can be checked */
  var showcase = function (E, one, w, h, light) {
    var o = '', big = Math.min(470 / w, 200 / h), bw = w * big, bh = h * big;
    o += one(E[0] || { n: '1', name: '', extra: '' }, 300 - bw / 2, 24, bw, bh);
    if (E.length > 1) {
      var sm = Math.min(190 / w, 80 / h), sw = w * sm, sh = h * sm, y = 24 + bh + 26, pair = E.length > 2 ? [E[1], E[E.length - 1]] : [E[1]];
      /* the big one made small, not drawn again: tiny type has a smallest size, and would run over the edge */
      pair.forEach(function (e, i) { var x = pair.length === 1 ? 300 - sw / 2 : (i ? 310 : 290 - sw); o += '<g transform="translate(' + x + ' ' + y + ') scale(' + sm / big + ')">' + one(e, 0, 0, bw, bh) + '</g>'; });
      if (E.length > 3) o += D.note('· ' + (E.length - 3) + ' MORE IN BETWEEN ·', y + sh + 5 + 11 * D.big, light);
    }
    return o;
  };
  var outlineOf = function (shape, x, y, w, h) {
    if (shape === 'Oval' || shape === 'Circle') return '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + w / 2 + '" ry="' + h / 2 + '"';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (shape === 'Rounded' ? h * .2 : h * .03) + '"';
  };
  /* the club's badge in a square of z on the colour bg */
  var badge = function (f, x, y, z, bg) {
    var a = f.w / f.h || 1, w = Math.min(z, z * a), h = Math.min(z, z / a), p = z * .07;
    return (D.lum(bg) < 250 && VED.onWhite(f) ? '<rect x="' + (x + (z - w) / 2 - p) + '" y="' + (y + (z - h) / 2 - p) + '" width="' + (w + 2 * p) + '" height="' + (h + 2 * p) + '" rx="' + p * 1.4 + '" fill="#FFFFFF"/>' : '') + D.image(f, { x: x, y: y, w: z, h: z }).replace('slice', 'meet');
  };
  VED.register('club-stickers', {
    name: 'Car club and event stickers', group: GC, anchor: 'print', minTotal: 15,
    tiers: function (s) { return vinyl(s) ? 'decal' : 'sign'; },
    facts: 'Numbered stickers for car, bike and owners’ clubs, and plates for rallies, ride-outs and shows · a numbered run, your own list, or no numbers · vinyl, magnetic, Correx or aluminium',
    tile: 'Numbered stickers and plates for clubs, rallies and shows',
    steps: [
      { t: 'cards', id: 'kind', label: 'What are they for', v: CLUB, opts: [[CLUB, 'A number for each member, a new colour each year'], [EVENT, 'For rallies, ride-outs, runs and shows']] },
      { t: 'text', id: 'title', label: 'Club or event name', v: '', demo: 'Ruislip Classics', ph: 'Ruislip Classics', max: 44, req: true, reqName: 'the club or event name' },
      { t: 'text', id: 'line2', label: 'Second line', opt: true, v: '', max: 32, ph: 'Member 2027' },
      { t: 'text', id: 'org', label: 'Organiser line', opt: true, v: '', max: 48, ph: 'Organised by Ruislip Classics', when: isEvent }
    ].concat(listSteps, [
      { t: 'chips', id: 'show', label: 'From the list, print', v: KINDS[CLUB].show, opts: ['Number only', 'Number and name', 'Number, name and car'], when: isList },
      { t: 'upload', id: 'logo', label: 'Club badge or logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 600 },
      { t: 'cards', id: 'shape', label: 'Shape', v: KINDS[CLUB].shape, opts: [['Circle'], ['Rounded', 'Rounded corners'], ['Oval'], ['Rectangle']] },
      { t: 'size', id: 'sz', label: 'Size', presets: [[7.5], [10], [12], [30], [43]], fields: [{ k: 'w', l: 'Width', v: KINDS[CLUB].sz_w, min: 5, max: CUT, step: .5, why: 'the widest we cut' }], help: 'The height follows the shape. 43 cm is the traditional rally plate.' },
      { t: 'colour', id: 'bg', label: 'Background colour', palette: 'print', v: KINDS[CLUB].bg, custom: true },
      { t: 'colour', id: 'ink', label: 'Text colour', palette: 'print', v: KINDS[CLUB].ink, custom: true },
      { t: 'cards', id: 'mat', label: 'Material', v: VINYL, opts: function () { return Object.keys(CMAT).map(function (k) { return [k, CMAT[k][1]]; }); } },
      { t: 'cards', id: 'fit', label: 'Fitted', v: KINDS[CLUB].fit, when: vinyl, opts: [['Inside, reads from outside', 'Printed in reverse, white-backed'], ['Outside', 'On the glass or bodywork']] },
      SPELL
    ]),
    /* a change of answer moves only what is still at the other kind's starting value */
    onSet: function (k, s) { if (k !== 'kind') return; var now = KINDS[s.kind], was = KINDS[s.kind === CLUB ? EVENT : CLUB]; Object.keys(now).forEach(function (x) { if (s[x] === was[x]) s[x] = now[x]; }); },
    list: function (s, api) { return entries(s, api); },
    qty: function (s, api) { return this.list(s, api).length || 1; },
    dims: function (s) { var w = s.sz_w; return [w, Math.round((s.shape === 'Circle' ? w : isEvent(s) ? w * .5 : s.shape === 'Oval' ? w * .66 : w * .62) * 10) / 10]; },
    unit: function (s) { var d = this.dims(s), a = d[0] * d[1]; return vinyl(s) ? Math.max(.6, 1.5 + a * CMAT[VINYL][0]) : Math.max(1.5, a * CMAT[s.mat][0]); },
    check: function (s, api) {
      var out = listCheck(s, api, this.list(s, api));
      if (s.mat === 'Magnetic') out.push({ level: 'info', msg: 'Magnets only hold on steel. Aluminium, fibreglass and carbon panels need Correx or vinyl.' });
      return out;
    },
    meta: function (s, api) { var n = this.list(s, api).length, d = this.dims(s); return n + (vinyl(s) ? ' sticker' : ' plate') + (n === 1 ? '' : 's') + ' · ' + d[0] + ' × ' + d[1] + ' cm · ' + s.mat.toLowerCase(); },
    props: function (s, api) { var c = function (k) { return api.colour(s[k], 'print').name; }; return Object.assign({ For: s.kind, Name: s.title, 'Second line': s.line2, Organiser: isEvent(s) ? s.org : '', Numbers: s.nums, 'Printed on each': isList(s) ? s.show : '', Shape: s.shape, 'Size (mm)': this.dims(s).map(function (n) { return Math.round(n * 10); }).join(' x '), 'Background colour': c('bg'), 'Text colour': c('ink'), Material: s.mat, Fitted: vinyl(s) ? s.fit : '' }, listProps(this.list(s, api))); },
    /* one piece for entry e, in a w x h box at x, y: the plate layout for events, the badge layout for clubs */
    piece: function (s, api, e, x, y, w, h) {
      var bg = api.colour(e.bg || s.bg, 'print').hex, ink = api.colour(e.ink || s.ink, 'print').hex, f = api.file('logo'), logo = f && f.url, name = (s.title || ' ').toUpperCase(), round = s.shape === 'Circle' || s.shape === 'Oval', o, cx, tw, sub, foot;
      if (isEvent(s)) {
        o = outlineOf(s.shape, x, y, w, h) + ' fill="' + bg + '"/>' + outlineOf(s.shape, x + h * .05, y + h * .05, w - h * .1, h - h * .1) + ' fill="none" stroke="' + ink + '" stroke-width="' + h * .025 + '"/>';
        var inX = x + (round ? w * .14 : h * .14), inW = w - (round ? w * .28 : h * .28), lw = logo ? h * .5 : 0;
        if (lw) o += badge(f, inX, y + h * .25, lw, bg);
        var tx = inX + lw + (lw ? h * .06 : 0);
        tw = inW - lw - (lw ? h * .06 : 0); cx = tx + tw / 2;
        o += D.text(cx, y + h * .27, name, Math.min(h * .15, D.fit(name, 'Barlow', tw * (round ? .8 : 1), 200)), ink, 'Barlow');
        sub = isList(s) && s.show !== 'Number only' ? [e.name, s.show === 'Number, name and car' ? e.extra : ''].filter(Boolean).join(' · ') : '';
        if (e.n) o += D.text(cx, y + h * (sub ? .6 : .66), e.n, Math.min(h * (sub ? .36 : .44), D.fit(e.n, 'Archivo Black', tw * .7, 400)), ink, 'Archivo Black');
        if (sub) o += D.text(cx, y + h * .73, sub, Math.min(h * .09, D.fit(sub, 'Barlow', tw * .9, 100)), ink, 'Barlow');
        foot = [s.line2, s.org].filter(Boolean).join('  ·  ');
        if (foot) o += D.text(cx, y + h * .86, foot, Math.min(h * .08, tw * (round ? .62 : .9) / D.measure(foot, 'Barlow', 100) * 100), ink, 'Barlow');   /* not D.fit: that stops at 6 px, and two long lines ran over the edge */
        return o;
      }
      o = outlineOf(s.shape, x, y, w, h) + ' fill="' + bg + '"/>'; cx = x + w / 2; tw = w * (round ? .7 : .86);
      var ls = logo ? h * .27 : 0;
      if (ls) o += badge(f, cx - ls / 2, y + h * .08, ls, bg);
      sub = isList(s) && s.show !== 'Number only' ? [e.name, s.show === 'Number, name and car' ? e.extra : ''].filter(Boolean).join(' · ') : '';
      foot = [sub, s.line2].filter(Boolean).join(' · ');
      var top = y + h * (ls ? .48 : foot ? .27 : .35);
      o += D.text(cx, top, name, Math.min(h * .12, D.fit(name, 'Barlow', tw, 200)), ink, 'Barlow');
      if (e.n) o += D.text(cx, top + h * (ls ? .27 : .32), e.n, Math.min(h * (ls ? .24 : .3), D.fit(e.n, 'Archivo Black', tw * .8, 300)), ink, 'Archivo Black');
      if (foot) o += D.text(cx, top + h * (ls ? .4 : .5), foot, Math.min(h * .09, D.fit(foot, 'Barlow', tw * .9, 100)), ink, 'Barlow');
      return o;
    },
    draw: function (s, api) {
      var me = this, d = this.dims(s), E = this.list(s, api), L = D.isLight(api.colour(s.bg, 'print').hex), one = function (e, x, y, w, h) { return me.piece(s, api, e, x, y, w, h); }, word = vinyl(s) ? 'STICKER' : 'PLATE';
      return D.frame(L) + showcase(E, one, d[0], d[1], L) + D.note(E.length + ' ' + word + (E.length === 1 ? '' : 'S') + ' · ' + d[0] + ' × ' + d[1] + ' CM · ' + s.mat.toUpperCase(), 390, L);
    }
  });
  ['driving-school', 'club-stickers'].forEach(VED.filled);
})(window.VED);
