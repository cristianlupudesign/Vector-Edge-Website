/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 8: DRIVING SCHOOLS, CLUBS AND EVENTS
   Driving school roof sign panels, and one designer for numbered club stickers
   and event plates. Printed on white, so no white ink is needed;
   cut to shape, so every piece stays inside the 58 cm cut limit.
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

  /* ================= Driving school roof sign panels =================
     Two printed panels, front and back, for the roof sign the instructor already has. One set per car.
     No magnets for driving schools since 31 December 2026. */
  /* the name stands on the white panel: a light main colour would not show there, so the name is black then, like the number on the bar */
  var dsInk = function (hex) { return D.lum(hex) > 150 ? '#111418' : hex; };
  /* one face, w x h in its own units: white, name in the main colour, phone on a colour bar */
  function dsFace(s, api, w, h) {
    var main = api.colour(s.col, 'print').hex, acc = api.colour(s.acc, 'print').hex, f = api.file('logo'), o = '<rect width="' + w + '" height="' + h + '" fill="#FFFFFF"/>';
    var bar = h * .3, top = h - bar, L = s.L === 'Yes', q = Math.min(top * .86, w * .28), lh = Math.min(top * .78, w * .25), left = h * .1, right = h * .1;
    if (L) { o += '<rect x="' + h * .07 + '" y="' + (top - q) / 2 + '" width="' + q + '" height="' + q + '" fill="#FFFFFF" stroke="#C8102E" stroke-width="' + q * .03 + '"/><path d="M' + (h * .07 + q * .3) + ' ' + ((top - q) / 2 + q * .16) + 'h' + q * .17 + 'v' + q * .5 + 'h' + q * .28 + 'v' + q * .18 + 'h' + -q * .45 + 'z" fill="#C8102E"/>'; left = q + h * .14; }
    if (f && f.url) { o += D.image(f, { x: L ? w - h * .07 - lh : h * .07, y: (top - lh) / 2, w: lh, h: lh }).replace('slice', 'meet'); if (L) right = lh + h * .14; else left = lh + h * .14; }
    var name = s.name || 'Your Driving School', tw = w - left - right, px = Math.min(top * .38, D.fit(name, 'Barlow', tw, 200)), mid = left + tw / 2;
    o += D.text(mid, top * .5 + px * .36, name, px, dsInk(main), 'Barlow');
    if (s.trans !== 'Don’t show') { var tt = s.trans.toUpperCase() + ' LESSONS'; o += D.text(mid, top * .86, tt, Math.min(top * .16, D.fit(tt, 'Barlow', tw, 100)), '#4A4F54', 'Barlow'); }
    var ph = s.phone || '07700 900000';
    o += '<rect y="' + top + '" width="' + w + '" height="' + bar + '" fill="' + main + '"/><rect y="' + top + '" width="' + w + '" height="' + bar * .12 + '" fill="' + acc + '"/>';
    return o + D.text(w / 2, top + bar * .74, ph, Math.min(bar * .58, D.fit(ph, 'Archivo Black', w * .9, 200)), inkOn(main), 'Archivo Black');
  }
  VED.register('driving-school', {
    name: 'Driving school roof sign panels', group: GF, anchor: 'print', tiers: 'sign', minTotal: 15,
    facts: 'Two printed panels, front and back, for the roof sign you already have · your school name, phone and colours',
    tile: 'Your name and number, front and back',
    steps: [
      { t: 'text', id: 'name', label: 'School name', v: '', max: 40, ph: 'Pass First Driving School', req: true, reqName: 'your school name' },
      { t: 'text', id: 'phone', label: 'Phone number', v: '', max: 20, ph: '07700 900123', req: true, reqName: 'your phone number', rule: 'phone' },
      { t: 'size', id: 'roof', label: 'Roof sign face', fields: [{ k: 'w', l: 'Width', v: 40, min: 20, max: 80, why: 'the widest roof sign face we print online' }, { k: 'h', l: 'Height', v: 15, min: 8, max: 30 }], help: 'Measure the flat face of your roof sign. We print two panels, front and back.' },
      { t: 'chips', id: 'trans', label: 'Lessons line', v: 'Manual & automatic', opts: ['Manual', 'Automatic', 'Manual & automatic', 'Don’t show'] },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 600 },
      { t: 'colour', id: 'col', label: 'Main colour', palette: 'print', v: 'Traffic Blue', custom: true },
      { t: 'colour', id: 'acc', label: 'Accent stripe', palette: 'print', v: 'Safety Yellow', custom: true },
      { t: 'chips', id: 'L', label: 'Red L on the panels', v: 'Yes', opts: ['Yes', 'No'], help: 'For show only: your car still needs proper L plates front and back when a learner drives.' },
      { t: 'qty', v: 1, presets: [1, 2, 3, 5], help: 'One set of two panels per car.' },
      SPELL
    ],
    face: dsFace,
    check: function (s, api) { var c = api.colour(s.col, 'print').hex; return dsInk(c) === c ? [] : [{ id: 'col', near: true, level: 'info', msg: 'This colour is too light to read on the white panel, so we print the school name in black. The bar keeps your colour.' }]; },
    unit: function (s) { return 2 * Math.max(6, s.roof_w * s.roof_h * .010); },
    meta: function (s) { return '2 panels ' + s.roof_w + ' × ' + s.roof_h + ' cm'; },
    props: function (s, api) { return { 'Panels in each set': '2 roof sign panels ' + s.roof_w * 10 + ' x ' + s.roof_h * 10 + ' mm, front and back', School: s.name, Phone: s.phone, Lessons: s.trans, 'Main colour': api.colour(s.col, 'print').name, 'School name colour': dsInk(api.colour(s.col, 'print').hex) === api.colour(s.col, 'print').hex ? '' : 'Black', Accent: api.colour(s.acc, 'print').name, 'Red L': s.L }; },
    photoLabel: 'On a car',
    /* the photo, and where its roof sign is: VED.SCENES['driving-school'], ve-designer-scenes.js */
    photo: function (s, api) {
      var Z = VED.SCENES && VED.SCENES['driving-school']; if (!Z) return '';
      var Q = Z.planes[0], pw = s.roof_w * 10, ph = s.roof_h * 10, r = D.box(pw, ph, Q.aw, Q.ah, Q.aw / 2, Q.ah / 2);
      return D.scene('driving-school', '<g transform="translate(' + r.x.toFixed(1) + ' ' + r.y.toFixed(1) + ') scale(' + r.k.toFixed(5) + ')">' + dsFace(s, api, pw, ph) + '</g>');
    },
    draw: function (s, api) {
      var r = D.box(s.roof_w, s.roof_h, 430, 250, 292, 172);
      return D.frame(false) + '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(0,0,0,.4)"/><g transform="translate(' + r.x + ' ' + r.y + ') scale(' + r.k / 10 + ')">' + dsFace(s, api, s.roof_w * 10, s.roof_h * 10) + '</g>' +
        D.known(4, r.x - 20, r.y + r.h, r.k) + D.dimH(r.x, r.x + r.w, r.y + r.h + 20, s.roof_w + ' CM') + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, s.roof_h + ' CM') + D.note('TWO PANELS IN EACH SET, FRONT AND BACK', 388);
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
  /* rate per cm2. Vinyl is 1.50 plus .005/cm2, which keeps the old 10 cm member sticker at £2 */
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
    /* a list is seldom a run, so it shows the numbers themselves */
    { t: 'info', html: function (s, api) {
      var E = entries(s, api), N = E.map(function (e) { return e.n; }).filter(Boolean), run = s.nums === RUN;
      if (!E.length) return run ? (String(s.from + s.to).trim() ? 'Check the first and the last number.' : 'Nothing in this order yet. The price below is for the example in the picture.') : 'Your list is empty. Until it is in, the price below is for one.';
      return '<b>' + E.length + ' in this order</b>' + (N.length ? ': ' + api.esc(run && N.length > 1 ? N[0] + ' to ' + N[N.length - 1] : N.slice(0, 24).join(', ')) + (!run && N.length > 24 ? ' and ' + (N.length - 24) + ' more' : '') : '') + (E.length > 1 ? '. The price below is for all of them.' : '.');
    } }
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
    meta: function (s, api) { var n = this.list(s, api).length || 1, d = this.dims(s); return n + (vinyl(s) ? ' sticker' : ' plate') + (n === 1 ? '' : 's') + ' · ' + d[0] + ' × ' + d[1] + ' cm · ' + s.mat.toLowerCase(); },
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
      return D.frame(L) + showcase(E, one, d[0], d[1], L) + D.note((E.length || 1) + ' ' + word + (E.length < 2 ? '' : 'S') + ' · ' + d[0] + ' × ' + d[1] + ' CM · ' + s.mat.toUpperCase(), 390, L);
    }
  });
  ['driving-school', 'club-stickers'].forEach(VED.filled);
})(window.VED);
