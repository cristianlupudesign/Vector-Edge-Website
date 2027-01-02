/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 3/4: STICKERS, LABELS, NFC
   Rules: docs/ve-product-rules.md. No white ink: nothing clear.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, G = 'Stickers and labels', ARTOK = VED.steps.ARTOK, SPELL = VED.steps.SPELL;
  var inkOn = function (hex) { return D.lum(hex) > 150 ? '#111418' : '#FFFFFF'; };

  /* ---------- Two-sided stickers ---------- */
  VED.register('two-sided-stickers', {
    name: 'Double-sided window stickers', group: G, anchor: 'print', tiers: 'decal', minTotal: 10,
    facts: 'Goes inside the glass and reads from both sides · two prints mounted back to back', tile: 'Inside the window, readable from both sides',
    steps: [
      { t: 'upload', id: 'front', label: 'Front artwork', req: true, reqName: 'the front artwork', cap: 'Upload front', prop: 'Front artwork' },
      { t: 'chips', id: 'back', label: 'Back', v: 'Same as the front', opts: ['Same as the front', 'Different artwork'] },
      { t: 'upload', id: 'backart', label: 'Back artwork', req: true, reqName: 'the back artwork', cap: 'Upload back', prop: 'Back artwork', when: function (s) { return s.back !== 'Same as the front'; } },
      { t: 'chips', id: 'shape', label: 'Shape', v: 'Circle', opts: ['Circle', 'Square', 'Rectangle', 'Rounded'], help: 'Simple shapes only. The two faces are mounted by hand, so a cut-to-outline edge can’t be lined up reliably.' },
      { t: 'size', id: 'one', label: 'Size', fields: [{ k: 'd', l: 'Across', v: 10, min: 5, max: 30 }], when: function (s) { return s.shape === 'Circle' || s.shape === 'Square'; } },
      { t: 'size', id: 'two', label: 'Size', fields: [{ k: 'w', l: 'Width', v: 15, min: 5, max: 30 }, { k: 'h', l: 'Height', v: 10, min: 5, max: 30 }], when: function (s) { return s.shape === 'Rectangle' || s.shape === 'Rounded'; } },
      { t: 'qty', v: 10 }, ARTOK
    ],
    fills: ['front', 'backart'],
    dims: function (s) { return s.shape === 'Circle' || s.shape === 'Square' ? [s.one_d, s.one_d] : [s.two_w, s.two_h]; },
    check: function (s) { return VED.soft(this, 'front', s, 100) || (s.back !== 'Same as the front' && VED.soft(this, 'backart', s, 100)) ? [VED.SOFT] : []; },
    unit: function (s) { var d = this.dims(s); return Math.max(.6, d[0] * d[1] * .026 * 2.4); },
    meta: function (s) { var d = this.dims(s); return s.shape + ' · ' + d[0] + ' × ' + d[1] + ' cm · printed both sides'; },
    props: function (s) { var d = this.dims(s); return { Shape: s.shape, 'Size (mm)': d[0] * 10 + ' x ' + d[1] * 10, Back: s.back, Build: 'Two prints back to back, 3 mm safe margin' }; },
    draw: function (s, api) {
      var d = this.dims(s), o = D.frame(false), kind = s.shape === 'Square' ? 'Rect' : s.shape === 'Rectangle' ? 'Rect' : s.shape, f = api.file('front'), b = s.back === 'Same as the front' ? f : api.file('backart');
      [[136, 'FRONT', f], [370, 'BACK', b]].forEach(function (p, i) {
        var r = D.box(d[0], d[1], 204, 204, p[0], 186), id = 'veds2' + i;
        o += '<defs><clipPath id="' + id + '">' + D.shape(kind, r, '') + '</clipPath></defs>' + D.shape(kind, r, 'fill="#FFFFFF"') + (p[2] && p[2].url ? D.image(p[2], r, id) : D.text(p[0], 188, p[2] ? 'PDF' : 'ARTWORK', 20, 'rgba(14,24,38,.35)', 'Barlow')) + D.note(p[1], r.y - 16, false, p[0]);
        if (!i) o += D.dimH(r.x, r.x + r.w, r.y + r.h + 18, d[0] + ' CM'); else o += D.known(484, 106, r.y + r.h, r.k);
      });
      return o;
    }
  });

  /* ---------- Hard hat stickers: logo only, shown on a hat ---------- */
  /* height as a share of the width, then how it is drawn. A die-cut follows the logo instead.
     PRICES ARE A FIRST PASS: .026/cm2 print, lamination +30%, die-cut +15%, reflective x2. */
  var HSHAPE = { 'Rectangle': [2 / 3, 'Rounded'], 'Circle': [1, 'Circle'], 'Band': [.3, 'Rounded'], 'Die-cut': [0, 'Die'] };
  var HLAM = 1.3, HDIE = 1.15;
  var HATS = { White: '#F2F4F7', Yellow: '#FFD500', Blue: '#1E63C4', Red: '#C8102E', Green: '#1F8A4C', Orange: '#F58220', Black: '#20252C' };
  var shade = function (hex, k) { var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; };
  /* A name on each: the same sticker, a list of names. A list typed on one line is split at its commas */
  var NAMES = 'A name on each', hatNames = function (s) { return s.what === NAMES; }, hatRole = function (s) { return s.what === 'Words only'; }, hatWords = function (s) { return hatRole(s) || hatNames(s); };
  var hatList = function (s) { var t = String(s.names || '').trim(); return t.split(/\n/.test(t) ? /\r?\n/ : /[,;]/).map(function (x) { return x.replace(/\s+/g, ' ').trim().toUpperCase(); }).filter(function (x, i) { return x && (i || !/^NAMES?$/.test(x)); }); };
  var hatCount = function (s) { var n = hatList(s).length, t = n * s.each; return t + (t === 1 ? ' sticker' : ' stickers') + ': ' + n + (n === 1 ? ' name' : ' names') + ', ' + s.each + ' of each'; };
  /* the longest name sets the letter height for all of them, so they match */
  var hatLong = function (s) { var w = function (x) { return D.measure(x, 'Barlow', 100); }; return hatList(s).reduce(function (a, x) { return w(x) > w(a) ? x : a; }, ''); };
  /* the words on their own colour: one line on a band, two on the squarer shapes when there is more than one word */
  var hatRoom = function (s) { return s.shape === 'Circle' ? .74 : .84; };
  var hatRows = function (s) { var t = String(s.words || '').trim().toUpperCase(), W = t.split(/\s+/), n = Math.ceil(W.length / 2); return s.shape === 'Band' || W.length < 2 ? [t] : [W.slice(0, n).join(' '), W.slice(n).join(' ')]; };
  /* mm: how high the letters of the names, or of the words, come out */
  var hatCap = function (s, api) { var d = hatDims(s, api), L = hatNames(s) ? [hatLong(s)] : hatRows(s); return Math.min.apply(null, L.map(function (l) { return D.fit(l, 'Barlow', d[0] * 100 * hatRoom(s), d[1] * 80 / L.length); })) * D.cap('Barlow') / 10; };
  var hatText = function (s, api, cx, cy, w, h, name) {
    var all = hatNames(s), L = all ? [name || hatList(s)[0] || 'NAME'] : hatRows(s);
    var z = Math.min.apply(null, L.map(function (l) { return D.fit(all ? hatLong(s) || l : l, 'Barlow', w * hatRoom(s), h * .8 / L.length); }));
    return L.map(function (l, i) { return D.text(cx, cy + z * .35 + (i - (L.length - 1) / 2) * z * 1.05, l, z, api.colour(s.ink, 'print').hex, 'Barlow'); }).join('');
  };
  /* [width, height] in cm */
  var hatDims = function (s, api) { var w = s.sz_w / 10, r = HSHAPE[s.shape][0], f = api.file('logo'); if (!r) r = f && f.w ? Math.max(.25, Math.min(1.5, f.h / f.w)) : 1; return [w, Math.round(w * r * 100) / 100]; };
  /* one sticker at K px per cm, centred on cx, cy. A die-cut has no plate: the logo, a white edge round it, a thin shadow. */
  var hatSticker = function (s, api, cx, cy, K, id, small, name) {
    var d = hatDims(s, api), f = hatWords(s) ? null : api.file('logo'), w = d[0] * K, h = d[1] * K, r = { x: cx - w / 2, y: cy - h / 2, w: w, h: h }, kind = HSHAPE[s.shape][1], o = '';
    var sheen = '<path d="M' + r.x + ' ' + (r.y + h) + 'L' + (r.x + w * .4) + ' ' + r.y + 'h' + w * .14 + 'L' + (r.x + w * .14) + ' ' + (r.y + h) + 'z" fill="#fff" opacity=".45"/>';
    if (kind === 'Die') {
      if (!f || !f.url) return D.shape('Rounded', r, 'fill="#FFFFFF" stroke="rgba(0,0,0,.35)" stroke-dasharray="5 4"') + D.text(cx, cy + 6, 'YOUR LOGO', Math.min(small, w / 6), 'rgba(14,24,38,.4)', 'Barlow');
      var e = Math.max(1.5, K * .2);   /* 2 mm white edge */
      return '<filter id="' + id + 'd" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="' + e + '" result="c"/><feGaussianBlur in="c" stdDeviation="' + e * .5 + '" result="b"/><feOffset in="b" dy="' + e * .5 + '" result="o"/><feFlood flood-color="#000" flood-opacity=".32"/><feComposite in2="o" operator="in" result="sh"/><feFlood flood-color="#fff"/><feComposite in2="c" operator="in" result="w"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        D.image(f, r).replace('slice', 'meet').replace('/>', ' filter="url(#' + id + 'd)"/>');
    }
    o += '<defs><clipPath id="' + id + '">' + D.shape(kind, r, '') + '</clipPath></defs>' + D.shape(kind, r, 'fill="' + (hatWords(s) ? api.colour(s.bg, 'print').hex : '#FFFFFF') + '" stroke="rgba(0,0,0,.25)"');
    o += hatWords(s) ? hatText(s, api, cx, cy, w, h, name) : f && f.url ? D.image(f, { x: r.x + w * .08, y: r.y + h * .1, w: w * .84, h: h * .8 }, id).replace('slice', 'meet') : D.text(cx, cy + 6, f ? 'LOGO' : 'YOUR LOGO', Math.min(small, w / 6), 'rgba(14,24,38,.4)', 'Barlow');
    if (s.refl === 'Reflective') o += '<g clip-path="url(#' + id + ')">' + sheen + '</g>';
    return o;
  };
  /* the names side by side, to scale with each other: the first twelve, as many in a row as it takes to fit them in */
  var hatSheet = function (s, api) {
    var L = hatList(s), n = Math.min(12, L.length) || 1, d = hatDims(s, api), gap = 14, c = 0, o = D.frame(false), w, h, rows, x, y;
    do { c++; w = Math.min(300, (540 - (c - 1) * gap) / c); h = w * d[1] / d[0]; rows = Math.ceil(n / c); } while (rows * (h + gap) - gap > 284 && c < 6);
    x = 300 - (c * (w + gap) - gap) / 2; y = 178 - (rows * (h + gap) - gap) / 2;
    for (var i = 0; i < n; i++) o += hatSticker(s, api, x + w / 2 + i % c * (w + gap), y + h / 2 + Math.floor(i / c) * (h + gap), w / d[0], 'vedhn' + i, 18, L[i]);
    return o + D.dimH(x, x + w, y + rows * (h + gap) - gap + 14, s.sz_w + ' MM') + D.note((L.length > n ? 'THE FIRST ' + n + ' OF ' + L.length + ' NAMES' : n + (n > 1 ? ' NAMES' : ' NAME')) + ' · ' + s.each + ' OF EACH', 388);
  };
  VED.register('hard-hat-stickers', {
    name: 'Hard hat stickers', group: G, anchor: 'print', tiers: 'decal', minTotal: 10,
    facts: 'Your logo, a role like FIRST AIDER or a name on each, on tough vinyl for the smooth parts of the shell · cut to a shape or round your logo · check your hat maker allows stickers first', tile: 'Your logo, a role or a name on every hard hat',
    steps: [
      { t: 'chips', id: 'what', free: true, label: 'What goes on it', v: 'My logo', opts: ['My logo', 'Words only', NAMES], help: 'Words only is for roles, like FIRST AIDER or FIRE MARSHAL. A name on each is for your crew: type or paste the list.' },
      { t: 'upload', id: 'logo', label: 'Your logo', req: true, reqName: 'your logo', cap: 'Upload logo', prop: 'Logo', when: function (s) { return !hatWords(s); }, help: 'A picture or a PDF. We print it on white and cut it to the shape below.' },
      { t: 'text', id: 'words', label: 'Your words', req: true, reqName: 'the words', v: '', demo: 'FIRST AIDER', ph: 'FIRST AIDER', max: 24, when: hatRole, help: 'The same words on every sticker in this line. For another role, use “Add This and Do Another”.' },
      { t: 'area', id: 'names', label: 'The names', v: '', demo: 'DAVE\nPRIYA\nSAM K', ph: 'DAVE\nPRIYA\nSAM K', req: true, reqName: 'the names', when: hatNames, help: 'One name on each line, up to 18 letters and 200 names. You can paste them from a list. They are printed in capitals, all the same height.' },
      { t: 'chips', id: 'each', label: 'How many of each name', v: '2', opts: ['1', '2', '4'], when: hatNames, help: function (s) { return 'Two is one for each side of the hat.' + (hatList(s).length ? ' You get ' + hatCount(s) + '.' : ''); } },
      { t: 'colour', id: 'ink', label: 'Colour of the words', palette: 'print', v: 'White', when: hatWords },
      { t: 'colour', id: 'bg', label: 'Background', palette: 'print', v: 'Green', when: hatWords },
      { t: 'cards', id: 'shape', label: 'Shape', v: 'Rectangle', opts: function (s) { return [['Rectangle', 'Rounded corners'], ['Circle'], ['Band', 'Long and slim, for the side']].concat(hatWords(s) ? [] : [['Die-cut', 'Cut to the shape of your logo']]); } },
      { t: 'size', id: 'sz', label: 'Size', unit: 'mm', presets: [[50], [75], [100]], fields: [{ k: 'w', l: 'Width', v: 75, min: 30, max: 120, step: 5, why: 'the widest that sits flat on a hard hat' }], help: function (s) { return s.shape === 'Die-cut' ? 'The height follows your logo.' : 'The height follows the shape.'; } },
      { t: 'chips', id: 'lam', label: 'Lamination', v: 'Yes', opts: ['Yes', 'No'], help: 'A clear layer over the print that stands up to scratches, rain and cleaning.' },
      { t: 'chips', id: 'hat', label: 'Hat colour, for the preview', v: 'White', opts: Object.keys(HATS), help: 'Only so you can see it against your hats. We supply the stickers, not the hats.' },
      { t: 'chips', id: 'refl', label: 'Film', v: 'Standard', opts: ['Standard', 'Reflective'], help: 'Reflective shows up in headlights and torchlight.' },
      { t: 'qty', v: 10, presets: [1, 5, 10, 25, 50, 100], when: function (s) { return !hatNames(s); } },
      Object.assign({}, ARTOK, { when: function (s) { return !hatNames(s); } }), { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling of every name.', when: hatNames }
    ],
    qty: function (s) { return hatNames(s) ? hatList(s).length * s.each || 1 : s.qty || 1; },
    check: function (s, api) {
      var L = hatNames(s) ? hatList(s) : [], out = [], cap = L.length && hatCap(s, api), long = L.filter(function (x) { return x.length > 18; }), once = L.filter(function (x, i) { return L.indexOf(x) === i; }), twice = once.filter(function (x) { return L.indexOf(x) !== L.lastIndexOf(x); });
      /* under 40 dots per cm a picture prints soft, as in the sticker editor */
      var f = hatWords(s) ? null : api.file('logo'), d = hatDims(s, api);
      if (f && f.w && !f.vec && f.w / (s.shape === 'Die-cut' ? d[0] : Math.min(d[0] * .84, d[1] * .8 * f.w / f.h)) < 40) out.push({ id: 'sz', near: true, level: 'warn', msg: 'This picture is too small for ' + s.sz_w + ' mm and will print blurry. Upload a bigger one, or an SVG or PDF.' });
      var say = function (level, msg) { out.push({ id: 'names', near: true, level: level, msg: msg }); }, list = function (a) { return a.slice(0, 3).map(function (x) { return '“' + api.esc(x) + '”'; }).join(', ') + (a.length > 3 ? ' and ' + (a.length - 3) + ' more' : ''); };
      if (hatNames(s) && !L.length && String(s.names).trim()) say('error', 'Type at least one name.');
      if (L.length > 200) say('error', 'Your list has ' + L.length + ' names, and one order takes 200. Keep the first 200 here, then order the rest with “Add This and Do Another”.');
      if (long.length) say('error', list(long) + (long.length > 1 ? ' are' : ' is') + ' over 18 letters, the most you can still read on a hat. Shorten ' + (long.length > 1 ? 'them' : 'it') + ', and put each name on its own line.');
      else if (L.length && cap < 5) say('warn', 'All the letters come out ' + cap.toFixed(1) + ' mm high, because ' + list([hatLong(s)]) + ' has to fit. Make the stickers wider, or shorten that name.');
      if (twice.length) say('warn', list(twice) + (twice.length > 1 ? ' are' : ' is') + ' in your list more than once, and we print every line. Fine if two people share the name. <button type="button" class="ved-chip" data-set="names" data-v="' + api.esc(once.join('\n')) + '">Take the repeats out</button>');
      return out;
    },
    /* a name reads best long and slim, black on white; a logo or a role goes back to what the page opens with. What they picked themselves stays */
    onSet: function (k, s) {
      if (k !== 'what') return;
      if (hatWords(s) && s.shape === 'Die-cut') s.shape = 'Rectangle';
      var on = hatNames(s) ? 1 : 0, swap = function (a, av, b, bv) { if (s[a] === av[1 - on] && s[b] === bv[1 - on]) { s[a] = av[on]; s[b] = bv[on]; } };
      if (on !== (s.named || 0)) { swap('shape', ['Rectangle', 'Band'], 'sz_w', [75, 100]); swap('ink', ['White', 'Black'], 'bg', ['Green', 'White']); s.ok = false; }   /* another tick to put */
      s.named = on;
    },
    unit: function (s, api) { var d = hatDims(s, api); return Math.max(.8, d[0] * d[1] * .026 * (s.lam === 'Yes' ? HLAM : 1) * (s.shape === 'Die-cut' ? HDIE : 1) * (s.refl === 'Reflective' ? 2 : 1)); },
    meta: function (s, api) { var d = hatDims(s, api); return (hatNames(s) ? hatCount(s) + ' · ' : '') + s.shape + ' · ' + Math.round(d[0] * 10) + ' × ' + Math.round(d[1] * 10) + ' mm · ' + (s.lam === 'Yes' ? 'laminated' : 'not laminated') + ' · ' + s.refl.toLowerCase(); },
    props: function (s, api) { var d = hatDims(s, api), all = hatNames(s), rows = hatRole(s) && String(s.words).trim() ? hatRows(s) : []; return { 'How many': all ? hatCount(s) : '', Names: all ? hatList(s).join('\n') : '', 'Letter height': all ? hatCap(s, api).toFixed(1) + ' mm, the same on all of them' : rows.length ? hatCap(s, api).toFixed(1) + ' mm' + (rows.length > 1 ? ', on two rows: ' + rows.join(' / ') : '') : '', Font: hatWords(s) ? 'Barlow' : '', Words: hatRole(s) ? String(s.words).trim().toUpperCase() : '', Colours: hatWords(s) ? api.colour(s.ink, 'print').name + ' on ' + api.colour(s.bg, 'print').name : '', Sticker: s.shape, 'Size (mm)': Math.round(d[0] * 10) + ' x ' + Math.round(d[1] * 10), Cut: s.shape === 'Die-cut' ? 'Die-cut to the logo outline' : 'Cut to shape', Lamination: s.lam, Film: s.refl, 'Hat colour (preview only)': s.hat }; },
    draw: function (s, api) {
      if (hatNames(s)) return hatSheet(s, api);
      var d = hatDims(s, api), hat = HATS[s.hat], dark = shade(hat, .72), lite = shade(hat, 1.12), o = D.frame(false);
      var K = 15.5;   /* px per cm: the shell is drawn 22 cm across */
      /* shell, centre ridges, brim with peak */
      o += '<ellipse cx="300" cy="318" rx="210" ry="16" fill="rgba(0,0,0,.35)"/>';
      o += '<path d="M130 268Q126 96 300 86Q474 96 470 268Z" fill="' + hat + '"/><path d="M130 268Q126 96 300 86Q260 120 246 268Z" fill="' + lite + '" opacity=".55"/><path d="M470 268Q474 96 300 86Q356 126 372 268Z" fill="' + dark + '" opacity=".35"/>';
      o += '<path d="M268 92Q258 170 262 262M332 92Q342 170 338 262" fill="none" stroke="' + dark + '" stroke-width="5" opacity=".7"/><path d="M286 88h28v14h-28z" fill="' + dark + '" opacity=".6"/>';
      o += '<path d="M96 266Q300 232 504 266L494 292Q300 336 106 292Z" fill="' + hat + '" stroke="' + dark + '" stroke-width="2"/><path d="M106 290Q300 334 494 290" fill="none" stroke="' + dark + '" stroke-width="5" opacity=".6"/>';
      o += hatSticker(s, api, 300, 196, K, 'vedhh', 18);
      var w = d[0] * K, h = d[1] * K;
      return o + D.dimH(300 - w / 2, 300 + w / 2, 196 + h / 2 + 16, s.sz_w + ' MM', D.lum(hat) > 120) + D.note('HAT NOT INCLUDED', 372);
    },
    /* the hat photo is a front view; the hat recolours to the pick */
    photoLabel: 'On a hard hat',
    photo: function (s, api) { return D.scene('hat-1', hatSticker(s, api, 300, 300, 64, 'vedhhp', 56), { tint: s.hat === 'White' ? '' : HATS[s.hat] }); }
  });

  /* ---------- real codes, drawn as vectors ----------
     What the preview shows is what prints, so these are the actual symbols from the actual data.
     QR: qrcode-generator, which the section loads after this file, so only call it at draw time.
     Its default encoder keeps the low byte of each character, so the text goes in as UTF-8 bytes. */
  var qrMade = {}, qrCount = 0;
  var QR = VED.QR = {
    ok: function () { return typeof window.qrcode === 'function'; },
    /* the code for data, or null: library not here yet, or too much data for one code */
    make: function (data, ecc) {
      var key = ecc + '|' + data, q = null;
      if (key in qrMade) return qrMade[key];
      if (!QR.ok()) return null;
      try { q = window.qrcode(0, ecc); q.addData(unescape(encodeURIComponent(data))); q.make(); } catch (e) { q = null; }
      if (++qrCount > 400) { qrMade = {}; qrCount = 0; }
      return (qrMade[key] = q);
    },
    /* dark modules as one path, c units a module, with the first module's corner at x, y */
    path: function (q, x, y, c, ink) {
      var n = q.getModuleCount(), d = '', r, k, run;
      for (r = 0; r < n; r++) for (k = 0; k < n; k += run || 1) {
        run = 0; while (k + run < n && q.isDark(r, k + run)) run++;
        if (run) d += 'M' + (x + k * c).toFixed(3) + ' ' + (y + r * c).toFixed(3) + 'h' + (run * c).toFixed(3) + 'v' + c.toFixed(3) + 'h' + (-run * c).toFixed(3) + 'z';
      }
      return '<path d="' + d + '" fill="' + ink + '" shape-rendering="crispEdges"/>';
    }
  };
  /* Code 128: the 107 symbols as bar and space widths, 103-105 are the starts, 106 the stop */
  var C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').split(' ');
  var digitRun = function (t, i) { var n = 0; while (i + n < t.length && t.charCodeAt(i + n) >= 48 && t.charCodeAt(i + n) <= 57) n++; return n; };
  /* { mods: width in modules without the quiet zones, bars: [[x, w], ...] }, null if it isn't plain ASCII.
     Set B, dropping into set C for runs of digits, which halves their width. */
  VED.code128 = function (data) {
    var t = String(data), i = 0, codes, set, run, x = 0, bars = [], sum;
    if (!t || /[^\x20-\x7E]/.test(t)) return null;
    run = digitRun(t, 0); set = run >= 4 && !(run % 2) ? 'C' : 'B'; codes = [set === 'C' ? 105 : 104];
    while (i < t.length) {
      if (set === 'C') {
        if (digitRun(t, i) >= 2) { codes.push(+t.substr(i, 2)); i += 2; } else { codes.push(100); set = 'B'; }
        continue;
      }
      run = digitRun(t, i);
      if ((run >= 6 || (run >= 4 && i + run === t.length)) && !(run % 2)) { codes.push(99); set = 'C'; continue; }
      codes.push(t.charCodeAt(i) - 32); i++;
    }
    sum = codes[0]; codes.forEach(function (c, p) { sum += c * p; }); codes.push(sum % 103); codes.push(106);
    codes.forEach(function (c) { C128[c].split('').forEach(function (w, p) { if (!(p % 2)) bars.push([x, +w]); x += +w; }); });
    return { mods: x, bars: bars };
  };

  /* ---------- ID label layout planner ----------
     Every element gets its own rectangle, in mm, and nothing is drawn outside its rectangle, so
     nothing can overlap on any size. The code's rectangle includes its quiet zone. The label edge
     may count as quiet zone, but dark modules stay inside the safe margin.
     QR: beside the text; on a label too square for that (under 3:2) it sits above the text.
     Barcode: in the middle, text above and below.
     o.air: a QR code on a white square of its own, and how far in mm the words stay away from it. */
  var labelMargin = function (W, H) { return Math.max(.8, Math.min(W, H) * .06); };
  var stackRows = function (a, names, gap) {
    var wt = function (k) { return k === 'id' && names.length > 1 ? 1.5 : 1; }, tot = names.reduce(function (t, k) { return t + wt(k); }, 0), h = a.h - gap * (names.length - 1), y = a.y, out = {};
    names.forEach(function (k) { out[k] = { x: a.x, y: y, w: a.w, h: h * wt(k) / tot }; y += out[k].h + gap; });
    return out;
  };
  var labelPlan = VED.labelPlan = function (W, H, o) {
    var m = labelMargin(W, H), names = (o.top ? ['top'] : []).concat(['id'], o.extra ? ['extra'] : []), n = o.mods, P = { W: W, H: H, m: m }, area, c, S, air = o.air || 0, gap = Math.max(.2, (H - 2 * m) * .03);
    var fit = function (a, q) { return Math.max(.001, Math.min(a / (n + q), (a - 2 * m) / n)); };   /* module size: quiet zone in a, dark modules inside the margin */
    if (o.kind === 'QR code') {
      if (W >= H * 1.5) {
        c = Math.min(fit(H, 8), W * .6 / (n + 8)); S = (n + 8) * c;
        P.code = { x: Math.max(0, m - 4 * c), y: (H - S) / 2, w: S, h: S, mod: c, quiet: 4 * c };
        area = { x: P.code.x + S + air, y: m, w: W - m - P.code.x - S - air, h: H - 2 * m };
      } else {
        var avail = H - m - (H - 2 * m) * (.24 + .12 * (names.length - 1));
        c = fit(Math.min(W, avail - air), 8); if (c < QR_MIN) c = fit(Math.min(W, avail), 8);   /* the code makes room for the air when it can spare it, else the words do */
        S = (n + 8) * c;
        P.code = { x: (W - S) / 2, y: Math.max(0, m - 4 * c), w: S, h: S, mod: c, quiet: 4 * c };
        area = { x: m, y: P.code.y + S + air, w: W - 2 * m, h: H - m - P.code.y - S - air };
      }
      P.lines = stackRows(area, names, gap);
    } else if (o.kind === 'Barcode') {
      var above = o.top ? ['top'] : o.extra ? ['id'] : [], below = o.top ? ['id'].concat(o.extra ? ['extra'] : []) : o.extra ? ['extra'] : ['id'], use = H - 2 * m, y = m;
      var rowH = function (k) { return use * (k === 'id' ? .2 : .14); };
      var row = function (k) { P.lines[k] = { x: m, y: y, w: W - 2 * m, h: rowH(k) }; y += rowH(k) + gap; };
      var barH = use - above.concat(below).reduce(function (t, k) { return t + rowH(k) + gap; }, 0);
      P.lines = {}; above.forEach(row);
      c = fit(W, 20); S = (n + 20) * c;
      P.code = { x: (W - S) / 2, y: y, w: S, h: barH, mod: c, quiet: 10 * c };
      y += barH + gap; below.forEach(row);
    } else if (names.length === 1) P.lines = { id: { x: W * .08, y: H * .1, w: W * .84, h: H * .8, alone: true } };   /* just the number: air round it, and in the middle */
    else P.lines = stackRows({ x: m, y: m, w: W - 2 * m, h: H - 2 * m }, names, gap);
    return P;
  };
  /* Text is fitted to its real ink, not its advance width or cap height: script fonts reach well past
     both. Height comes from the run's longest ID plus 'Hg', so every label in a run sits on the same line. */
  var inkCv = document.createElement('canvas').getContext('2d');
  var inkOf = function (t, font) {
    var f = VED.FONTS[font] || VED.FONTS.Barlow, m, h, L, R;
    inkCv.font = f.w + ' 100px ' + f.css; m = inkCv.measureText(t || ' '); h = inkCv.measureText((t || '') + 'Hg');
    L = m.actualBoundingBoxLeft || 0; R = m.actualBoundingBoxRight || m.width;
    return { w: (L + R) / 100, mid: ((R - L) - m.width) / 200, up: (h.actualBoundingBoxAscent || 72) / 100, down: (h.actualBoundingBoxDescent || 22) / 100 };
  };
  var linePx = function (t, font, r) { var k = inkOf(t, font); return Math.floor(Math.min(r.h * .98 / (k.up + k.down), r.w * .98 / k.w) * 1000) / 1000; };
  /* fitTo sets the size so a run matches, but the line never goes bigger than its own text allows */
  var labelLine = function (t, font, r, fill, fitTo) { var k = inkOf(t, font), v = inkOf(fitTo || t, font), px = Math.min(linePx(fitTo || t, font, r), linePx(t, font, r)); return D.text(+(r.x + r.w / 2 - k.mid * px).toFixed(3), +(r.y + (r.h - (v.up + v.down) * px) / 2 + v.up * px + (r.alone && !/[gjpqyQ,;_]/.test(t) ? v.down * px / 2 : 0)).toFixed(3), t, px, fill, font); };

  /* ---------- ID and sequential labels ---------- */
  var isGen = function (s) { return s.src === 'Generate'; }, isPaste = function (s) { return s.src === 'Paste a list'; }, isFile = function (s) { return s.src === 'Upload a CSV'; };
  /* PRICE IS A FIRST PASS: £.026/cm2 x material, at least 15p a label */
  var LMAT = { 'White vinyl': 1, 'Silver polyester': 1.25, 'Tamper-evident': 1.6 };
  /* a clear layer over the print, on white vinyl only: it would hold a tamper-evident label together. +30% as on hard hat stickers */
  var LLAM = 1.3, lamAsked = function (s) { return s.mat === 'White vinyl'; }, laminated = function (e) { return e.lam && lamAsked(e); };
  var SILVER = '#C9CED4', LW = [15, 300], LH = [8, 200];
  var QR_MIN = .4, BAR_MIN = .25, CAP_MIN = 1.2;   /* mm: smallest QR square, barcode bar and letter height we'd trust */
  /* a spreadsheet export: quoted cells, commas or semicolons or tabs, a byte-order mark */
  var csvRows = VED.csvRows = function (text) {
    var t = String(text).replace(/^﻿/, ''), R = [], row = [], cell = '', q = false, i, c;
    for (i = 0; i < t.length; i++) {
      c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell); cell = ''; R.push(row); row = []; }
      else cell += c;
    }
    row.push(cell); R.push(row);
    return R.filter(function (r) { return r.join('').trim(); });
  };
  var CELL = { id: /^(ids?|code|number|asset( id)?|serial( number)?|name)$/, word: /^(line above|top line|above)/, extra: /^(extra( line)?|line under|line below|under)/, code: /^(code type|scannable code|type)$/, data: /^(code data|qr (data|link|code link)|barcode data|link|url|(asset )?page|web ?(site|page|address|link))$/, ink: /^(text colou?r|ink)$/, bg: /^(background( colou?r)?|label colou?r)$/, font: /^font$/, size: /^(label )?size/, mat: /^material$/ };
  /* the file's rows by column name. No header we recognise: the IDs are the first column. Kept on the file. */
  var readCsv = function (f) {
    if (f.csv && f.csv.src === f.text) return f.csv;
    var R = csvRows(f.text), col = {}, top = 0, named = function (r) { return r.some(function (h) { return Object.keys(CELL).some(function (k) { return CELL[k].test(h.trim().toLowerCase()); }); }); };
    if (R.length > 2 && !named(R[0]) && named(R[1]) && R[0].filter(function (c) { return c.trim(); }).length === 1) top = R.splice(0, 1).length;   /* a title above the column names is not a label */
    (R[0] || []).forEach(function (h, i) { h = h.trim().toLowerCase(); Object.keys(CELL).forEach(function (k) { if (col[k] == null && CELL[k].test(h)) col[k] = i; }); });
    var head = Object.keys(col).length > 0; if (col.id == null) col.id = 0;
    var left = head ? R[0].filter(function (h, i) { return h.trim() && !Object.keys(col).some(function (k) { return col[k] === i; }); }) : [];
    f.csv = { src: f.text, left: left, rows: (head ? R.slice(1) : R).map(function (c, i) { var e = { line: i + top + (head ? 2 : 1) }; Object.keys(col).forEach(function (k) { e[k] = String(c[col[k]] == null ? '' : c[col[k]]).trim(); }); return e; }).filter(function (e) { return e.id; }) };
    return f.csv;
  };
  var same = function (v, list) { v = v.toLowerCase(); return list.filter(function (x) { return x.toLowerCase() === v; })[0] || ''; };
  var printColour = VED.printColour = function (v) { return /^#[0-9a-f]{6}$/i.test(v) ? v : same(v, VED.PALETTES.print.map(function (c) { return c.name; })); };
  var codeType = function (v) { return /^(qr|qr ?code)$/i.test(v) ? 'QR code' : /^(bar ?code|code ?128)$/i.test(v) ? 'Barcode' : /^(none|no)$/i.test(v) ? 'None' : ''; };
  /* the choices on the page, which every label starts from */
  var labelBase = function (s) { return { word: s.word, extra: s.extra, code: s.code, data: '', ink: s.ink, bg: s.bg, font: s.font, w: s.lb_w, h: s.lb_h, mat: s.mat, lam: lamAsked(s) && s.lam === 'Yes' }; };
  /* a filled cell replaces the page's choice for that one label */
  var labelRow = function (c, b) {
    var e = Object.assign({}, b, { id: c.id, line: c.line, bad: [] }), put = function (key, name, v) { if (v) e[key] = v; else e.bad.push(name + ' “' + c[key] + '”'); };
    if (c.word) e.word = c.word; if (c.extra) e.extra = c.extra; if (c.data) e.data = c.data;
    if (c.code) put('code', 'Code type', codeType(c.code));
    if (c.ink) put('ink', 'Text colour', printColour(c.ink));
    if (c.bg) put('bg', 'Background colour', printColour(c.bg));
    if (c.font) put('font', 'Font', same(c.font, Object.keys(VED.FONTS)));
    if (c.mat) put('mat', 'Material', same(c.mat, Object.keys(LMAT)));
    if (c.size) { var m = c.size.match(/^(\d+(?:\.\d+)?)\s*(?:mm)?\s*[x×*]\s*(\d+(?:\.\d+)?)/i), w = m ? +m[1] : 0, h = m ? +m[2] : 0; if (w >= LW[0] && w <= LW[1] && h >= LH[0] && h <= LH[1]) { e.w = w; e.h = h; } else e.bad.push('Size “' + c.size + '”'); }
    return e;
  };
  /* a column copied from a spreadsheet brings its heading along: the one line with no number in it, above lines that all have one */
  var tabs = function (s) { return /\t/.test(s.list); };
  var pasted = function (s, api) { var L = api.lines(s.list), h = L.length > 2 && !/\d/.test(L[0]) && L.slice(1).every(function (x) { return /\d/.test(x); }) ? L.shift() : ''; return { head: h, rows: L }; };
  /* the web page a QR code opens: the start of the address, then the ID */
  var webStart = function (s) { var t = String(s.link || '').trim(); return !t ? '' : /^https?:\/\//i.test(t) ? t : 'https://' + t; };
  /* every label in the order, each with all its own settings */
  var idRows = VED.idRows = function (s, api) { var R = idList(s, api), w = webStart(s); if (w) R.forEach(function (e) { if (e.code === 'QR code' && !e.data) e.data = w + encodeURIComponent(e.id); }); return R; };
  /* a numbered run: how many they typed, and the ID at each place */
  var genMany = function (s) { return Math.max(1, Math.floor(+s.gen_n) || 1); };
  var genId = function (s, i) { var p = Math.max(1, Math.min(8, +s.gen_pad || 4)), num = String((+s.gen_s || 0) + i); while (num.length < p) num = '0' + num; return s.gen_p + num + s.gen_x; };
  var idList = function (s, api) {
    var b = labelBase(s), one = function (id) { return Object.assign({}, b, { id: id, bad: [] }); };
    /* never more than 1,000 rows. A longer run can't be ordered, but its last row is still its real last ID, for the picture and the quote */
    if (isGen(s)) { var a = [], n = genMany(s); for (var i = 0; i < Math.min(1000, n); i++) a.push(one(genId(s, i === 999 ? n - 1 : i))); return a; }
    if (isPaste(s)) return tabs(s) ? readCsv({ text: s.list }).rows.map(function (c) { return labelRow(c, b); }) : pasted(s, api).rows.map(one);
    var f = api.file('idfile');
    return f && f.text ? readCsv(f).rows.map(function (c) { return labelRow(c, b); }) : [];
  };
  var idCount = function (s, api) { if (isGen(s)) return genMany(s); var L = idRows(s, api); return L.length || (isFile(s) ? Math.max(0, parseInt(s.fcount, 10) || 0) : 0); };
  var labels = function (n) { return n.toLocaleString('en-GB') + (n === 1 ? ' label' : ' labels'); };
  /* the list gives this label a link (or a text) of its own for its code */
  var ownLink = function (e, web) { return e.code !== 'None' && !!e.data && e.data !== web + encodeURIComponent(e.id); };
  /* one label of a list in words, for the order: its ID, then only what the list sets differently from the page */
  var labelSays = function (e, b, web) {
    var own = function (k) { return e[k] !== b[k]; }, t = [];
    if (own('word')) t.push('above it “' + e.word + '”');
    if (own('extra')) t.push('under it “' + e.extra + '”');
    if (own('code')) t.push(e.code === 'None' ? 'no code' : e.code);
    if (ownLink(e, web)) t.push('the code ' + (/^https?:/i.test(e.data) ? 'opens ' : 'holds ') + e.data);
    if (own('ink')) t.push(e.ink + ' text');
    if (own('bg') && e.mat !== 'Silver polyester') t.push(e.bg + ' background');
    if (own('font')) t.push(e.font + ' font');
    if (own('w') || own('h')) t.push(e.w + ' x ' + e.h + ' mm');
    if (own('mat')) t.push(e.mat);
    return e.id + (t.length ? ': ' + t.join(', ') : '');
  };
  var labelUnit = function (e) { return Math.max(.15, e.w * e.h / 100 * .026 * LMAT[e.mat]) * (laminated(e) ? LLAM : 1); };
  /* no white ink: on silver the code goes straight on the metal, on a colour it gets unprinted white behind it */
  var onWhite = function (e) { return e.mat !== 'Silver polyester' && VED.colour(e.bg, 'print').hex !== '#FFFFFF'; };
  /* the symbol and the plan for one label */
  var planFor = function (e, fitId) {
    var data = e.data || e.id, air = e.code === 'QR code' && onWhite(e) ? Math.max(1, Math.min(e.w, e.h) * .04) : 0, sym = e.code === 'QR code' ? QR.make(data, 'M') : e.code === 'Barcode' ? VED.code128(data) : null;
    var plan = function (a) { return labelPlan(e.w, e.h, { kind: e.code, mods: sym ? (e.code === 'QR code' ? sym.getModuleCount() : sym.mods) : (e.code === 'QR code' ? 25 : 120), top: !!e.word, extra: !!e.extra, air: a }); };
    var least = function (P) { return Math.min.apply(null, [[fitId || e.id, e.font, P.lines.id], [e.word, 'Barlow', P.lines.top], [e.extra, 'Barlow', P.lines.extra]].map(function (l) { return l[2] ? linePx(l[0], l[1], l[2]) * D.cap(l[1]) : 99; })); };
    /* 1 mm or more between the white square and the words. On the smallest labels less, if that keeps letters we can read readable */
    var P = plan(air); if (air && least(P) < CAP_MIN && least(plan(0)) >= CAP_MIN) while (least(P) < CAP_MIN) P = plan(air = air > .1 ? air / 2 : 0);
    P.sym = sym; return P;
  };
  /* one label, drawn in mm from 0, 0. fitId = the longest ID in the run, so every label's text matches. */
  var labelArt = VED.labelArt = function (e, fitId) {
    var W = e.w, H = e.h, P = planFor(e, fitId), L = P.lines, c = P.code, silver = e.mat === 'Silver polyester', bg = silver ? SILVER : VED.colour(e.bg, 'print').hex, ink = VED.colour(e.ink, 'print').hex, ok = '#000000';
    var o = '<rect width="' + W + '" height="' + H + '" rx="' + Math.min(W, H) * .05 + '" fill="' + bg + '"/>';
    if (c && onWhite(e)) o += '<rect x="' + c.x + '" y="' + c.y + '" width="' + c.w + '" height="' + c.h + '" fill="#FFFFFF"/>';
    if (c && !P.sym) o += '<rect x="' + (c.x + c.quiet) + '" y="' + (c.y + c.h * .1) + '" width="' + (c.w - c.quiet * 2) + '" height="' + c.h * .8 + '" fill="none" stroke="rgba(14,24,38,.35)" stroke-width="' + Math.min(W, H) * .01 + '" stroke-dasharray="1 1"/>';
    else if (c && e.code === 'QR code') o += QR.path(P.sym, c.x + c.quiet, c.y + c.quiet, c.mod, ok);
    else if (c) o += '<path d="' + P.sym.bars.map(function (b) { return 'M' + (c.x + c.quiet + b[0] * c.mod).toFixed(3) + ' ' + c.y.toFixed(3) + 'h' + (b[1] * c.mod).toFixed(3) + 'v' + c.h.toFixed(3) + 'h' + (-b[1] * c.mod).toFixed(3) + 'z'; }).join('') + '" fill="' + ok + '"/>';
    if (L.top) o += labelLine(e.word, 'Barlow', L.top, ink);
    o += labelLine(e.id, e.font, L.id, ink, fitId);
    if (L.extra) o += labelLine(e.extra, 'Barlow', L.extra, ink);
    return o;
  };
  /* the widest ID, as measured: 8 Ws are wider than 12 Is */
  var longestId = function (R) { var w = 0, id = ''; R.forEach(function (e) { var m = D.measure(e.id, e.font, 100); if (m > w) { w = m; id = e.id; } }); return id; };
  /* the size warnings: a code or lettering too small to work, worst label of each kind */
  var sizeChecks = function (R) {
    var seen = {}, out = [], fitId = longestId(R), said = {};
    R.forEach(function (e) { var k = [e.w, e.h, e.code, !!e.word, !!e.extra, e.font].join('|'), d = (e.data || e.id).length; if (!seen[k] || d > seen[k].d) seen[k] = { e: e, d: d }; });
    Object.keys(seen).slice(0, 12).forEach(function (k) {
      var e = seen[k].e, P = planFor(e, fitId), c = P.code, tag = e.w + ' × ' + e.h + ' mm', cap = linePx(fitId, e.font, P.lines.id) * D.cap(e.font), say = function (key, level, msg) { if (!said[key]) { said[key] = 1; out.push({ level: level, msg: msg }); } };
      if (c && !P.sym && e.code === 'Barcode') say('badbar', 'error', '“' + VED.esc(e.data || e.id) + '” can’t go in a barcode. Use plain letters, numbers and punctuation.');
      if (c && !P.sym && e.code === 'QR code' && QR.ok()) say('badqr', 'error', 'That is too much for one QR code on a label: “' + VED.esc((e.data || e.id).slice(0, 40)) + '…”.');
      if (c && P.sym && e.code === 'QR code' && c.mod < QR_MIN) say('qr' + tag, 'warn', 'At ' + tag + ' each square of the QR code is ' + c.mod.toFixed(2) + ' mm. Phones need ' + QR_MIN + ' mm to read it reliably. Pick a bigger label or shorter IDs.');
      if (c && P.sym && e.code === 'Barcode' && (c.mod < BAR_MIN || c.h < 4)) say('bar' + tag, 'warn', c.mod < BAR_MIN ? 'At ' + tag + ' the thinnest barcode bar is ' + c.mod.toFixed(2) + ' mm. Scanners need ' + BAR_MIN + ' mm. Pick a wider label or shorter IDs.' : 'At ' + tag + ' the barcode is only ' + c.h.toFixed(1) + ' mm tall. Scanners need about 4 mm. Pick a taller label or drop a line of text.');
      if (cap < CAP_MIN) say('cap' + tag, 'warn', 'At ' + tag + ' the ID comes out ' + cap.toFixed(1) + ' mm tall, which is hard to read. Pick a bigger label or shorter IDs.');
    });
    return out;
  };
  var idCheck = function (s, api) {
    var R = idRows(s, api), n = idCount(s, api), out = [], seen = {}, dupes = [], L = R.map(function (e) { return e.id; });
    if (!n) return [{ level: 'error', msg: isFile(s) ? 'Upload the file with your IDs' + (api.file('idfile') ? ', then tell us how many there are.' : '.') : 'Add at least one ID.' }];
    var at = isPaste(s) ? 'list' : isFile(s) ? 'idfile' : 'gen';   /* what is wrong with the list is said under the list */
    /* at the button first, because that is where Add to Cart jumps to: under the list or the run it can be off a phone's screen */
    if (n > 1000) [{}, { id: at, near: true }].forEach(function (m) { out.push(Object.assign(m, { level: 'error', msg: n.toLocaleString('en-GB') + ' is more than the 1,000 we sell online in one go. ' + api.quoteLink('Get a price for the full run') + '.' })); });
    L.forEach(function (id) { if (seen[id]) { if (dupes.indexOf(id) < 0) dupes.push(id); } seen[id] = 1; });
    if (dupes.length) out.push({ id: at, near: true, level: 'warn', msg: dupes.length + (dupes.length > 1 ? ' IDs are' : ' ID is') + ' in your list more than once: ' + dupes.slice(0, 5).map(api.esc).join(', ') + (dupes.length > 5 ? '…' : '') + '. We print every line. ' + (at === 'list' && !tabs(s) ? '<button type="button" class="ved-chip" data-set="list" data-v="' + api.esc(L.filter(function (x, i) { return L.indexOf(x) === i; }).join('\n')) + '">Take the repeats out</button>' : 'Take them out if that’s a mistake.') });
    var long = L.filter(function (id) { return id.length > 20 || /[^A-Za-z0-9 .\/\-_]/.test(id); });
    if (long.length) out.push({ id: at, near: true, level: 'error', msg: 'These IDs are over 20 characters or use symbols we can’t print cleanly: ' + long.slice(0, 3).map(api.esc).join(', ') + '.' + (at === 'list' ? ' Copied more than one column? Paste only the IDs, one on each line.' : '') });
    var bad = R.filter(function (e) { return e.bad.length; });
    if (bad.length) out.push({ level: 'error', msg: 'Your file has values we can’t use. ' + bad.slice(0, 3).map(function (e) { return 'Row ' + e.line + ': ' + api.esc(e.bad.join(', ')); }).join('. ') + (bad.length > 3 ? '. And ' + (bad.length - 3) + ' more rows' : '') + '. The filled-in example shows what each column takes.' });
    var pairs = {}; R.forEach(function (e) { var b = e.mat === 'Silver polyester' ? SILVER : VED.colour(e.bg, 'print').hex, i = VED.colour(e.ink, 'print').hex; if (Math.abs(D.lum(b) - D.lum(i)) < 60) pairs[i + b] = 1; });
    if (Object.keys(pairs).length) out.push({ level: 'warn', msg: 'The text and background colours are too close to read easily. Pick a lighter or darker text colour.' });
    if (s.font !== 'Mono' && L.some(function (id) { return /[O0Il1]/.test(id) && /[A-Za-z]/.test(id) && /\d/.test(id); })) out.push({ level: 'info', msg: 'Your IDs mix letters and numbers. In this font 0 / O and 1 / I can look alike. Mono keeps them apart.' });
    return out.concat(sizeChecks(R));
  };
  /* the filled-in example behind "Download a filled-in example": every column the labels take */
  var ID_SAMPLE = [
    'ID,Line above,Extra line,Code type,Code data,Text colour,Background colour,Font,Size (mm),Material',
    'PLANT-0041,Property of Bright Build,Return to Yard 2,QR code,https://brightbuild.co.uk/plant/0041,Black,White,Mono,50 x 25,White vinyl',
    'PLANT-0042,Property of Bright Build,Return to Yard 2,QR code,https://brightbuild.co.uk/plant/0042,Black,White,Mono,50 x 25,White vinyl',
    'LADDER-007,Inspect before use,Next check March 2027,Barcode,,Navy,White,Oswald,75 x 25,Silver polyester',
    'LADDER-008,Inspect before use,Next check March 2027,Barcode,,Navy,White,Oswald,75 x 25,Silver polyester',
    'EXT-12/A,Fire extinguisher,"Reception, ground floor",QR code,,White,Signal Red,Barlow,75 x 25,Tamper-evident',
    'LAPTOP-0312,,IT department,Barcode,,Black,Safety Yellow,Mono,75 x 25,White vinyl',
    'VAN-07,,,None,,White,Traffic Blue,Archivo Black,100 x 50,White vinyl',
    'BIN-A14,,,,,,,,,'
  ].join('\n') + '\n';
  VED.register('id-labels', {
    name: 'Asset and ID labels', group: G, anchor: 'print', tiers: 'decal', minTotal: 15,
    facts: 'Asset tags and serial numbers · numbered in order, or from your own list · with a QR code or barcode if you want one', tile: 'Asset tags and serial numbers from your own list',
    steps: [
      { t: 'chips', id: 'src', free: true, label: 'Your IDs', v: 'Generate', opts: ['Generate', 'Paste a list', 'Upload a CSV'], help: 'Make a numbered run here, paste your own list, or upload a CSV exported from your spreadsheet or stock system.' },
      { t: 'gen', id: 'gen', when: isGen },
      { t: 'area', id: 'list', code: true, v: '', ph: 'PLANT-0041\nPLANT-0042\nPLANT-0107', help: 'One ID per line. Letters, numbers, dash, slash, dot. Up to 20 characters each.', when: isPaste },
      { t: 'upload', id: 'idfile', cap: 'Upload CSV of IDs', prop: 'ID file', accept: '.csv,.txt,.xlsx', types: '.CSV · also .TXT or .XLSX · one label per row', readText: true, when: isFile, sample: function () { return ID_SAMPLE; } },
      { t: 'info', when: isFile, html: function (s, api) { var f = api.file('idfile'); return (f && f.text ? '<b>' + labels(idRows(s, api).length) + ' read from ' + api.esc(f.name) + '.</b> ' + (readCsv(f).left.length ? '<b>Not used: ' + readCsv(f).left.map(api.esc).join(', ') + '.</b> ' : '') : '') + 'One row per label. Only the ID is needed. Fill in any other column and it replaces the choice below for that label: line above, extra line, code type, code data, text colour, background colour, font, size and material. Leave a cell blank to use the choice below.'; } },
      { t: 'text', id: 'fcount', label: 'How many IDs are in the file', v: '', max: 4, ph: '250', when: function (s, api) { var f = api.file('idfile'); return isFile(s) && f && !f.text; }, help: 'We can’t read an Excel file here, so tell us how many and we check it against the file. For a preview and every column on this page, save it as a CSV.' },
      { t: 'text', id: 'word', label: 'Line above the ID', opt: true, v: '', max: 30, ph: 'Property of Bright Build' },
      { t: 'text', id: 'extra', label: 'Extra line under the ID', opt: true, v: '', max: 30, ph: 'Return to Yard 2' },
      { t: 'font', id: 'font', label: 'Font', v: 'Mono' },
      { t: 'chips', id: 'code', label: 'Scannable code', v: 'None', opts: ['None', 'QR code', 'Barcode'], help: 'Each label gets its own working code, made from its ID. The preview shows the final code, and nothing sits on top of it.' },
      { t: 'text', id: 'link', label: 'Should it open a web page?', opt: true, v: '', max: 100, ph: 'https://yourfirm.co.uk/assets/', when: function (s) { return s.code === 'QR code'; }, help: function (s) { var w = webStart(s); return w ? 'Each code opens its own page: the label LAP-0007 opens ' + w + 'LAP-0007.' : 'Type the start of the web address and we add each ID to the end. Left empty, a phone shows only the ID as text and opens nothing.'; } },
      { t: 'size', id: 'lb', label: 'Label size', unit: 'mm', presets: [[38, 19], [50, 25], [75, 25], [100, 50]], fields: [{ k: 'w', l: 'Width', v: 50, min: LW[0], max: LW[1], why: 'the widest label we make online' }, { k: 'h', l: 'Height', v: 25, min: LH[0], max: LH[1], why: 'the tallest label we make online' }] },
      { t: 'cards', id: 'mat', label: 'Material', v: 'White vinyl', opts: [['White vinyl', 'Everyday, for indoors. Add laminate for outdoors'], ['Silver polyester', 'Tough, heat and chemicals'], ['Tamper-evident', 'Breaks up if peeled']] },
      { t: 'cards', id: 'lam', label: 'Laminate', ask: 'Clear laminate over the print?', v: 'No', opts: [['No', 'For indoors'], ['Yes', 'For plant, tools and outdoor use']], when: lamAsked },
      { t: 'colour', id: 'ink', label: 'Text colour', v: 'Black', palette: 'print' },
      { t: 'colour', id: 'bg', label: 'Background colour', v: 'White', palette: 'print', when: function (s) { return s.mat !== 'Silver polyester'; }, help: 'A code always sits on white, so it still scans on a coloured label.' },
      { t: 'info', html: function (s, api) { var R = idRows(s, api), h = isPaste(s) && !tabs(s) && pasted(s, api).head; return !idCount(s, api) ? 'Your list is empty. Until it is in, the price below is for one label.' : '<b>' + labels(idCount(s, api)) + '</b>, one per ID.' + (h ? ' Your heading “' + api.esc(h) + '” is left out.' : '') + (R.length > 3 && R.length === idCount(s, api) ? '<details class="ved-all"><summary>Read the whole list</summary><p class="ved-code">' + R.map(function (e) { return api.esc(e.id); }).join('<br>') + '</p></details>' : ''); } },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the first and last ID in the preview.' }
    ],
    qty: function (s, api) { return idCount(s, api) || 1; },
    /* rows of a CSV can differ, so a piece is priced at the average of the run */
    unit: function (s, api) { var R = idRows(s, api); return R.length ? R.reduce(function (t, e) { return t + labelUnit(e); }, 0) / R.length : labelUnit(labelBase(s)); },
    check: function (s, api) { return idCheck(s, api); },
    meta: function (s, api) { var R = idRows(s, api), mixed = function (f) { return R.some(function (e) { return f(e) !== f(R[0]); }); }; return labels(idCount(s, api) || 1) + ' · ' + (R.length && mixed(function (e) { return e.w + 'x' + e.h; }) ? 'mixed sizes' : (R[0] ? R[0].w + ' × ' + R[0].h : s.lb_w + ' × ' + s.lb_h) + ' mm') + ' · ' + (R.length && mixed(function (e) { return e.mat; }) ? 'mixed materials' : (R[0] || s).mat) + (!R.some(laminated) ? '' : R.every(laminated) ? ', laminated' : ' (white vinyl laminated)'); },
    props: function (s, api) {
      var R = idRows(s, api), L = R.map(function (e) { return e.id; }), c = function (k) { return api.colour(s[k], 'print').name; }, b = labelBase(s), web = webStart(s), says = R.map(function (e) { return labelSays(e, b, web); }), all = says.join('\n'), own = says.some(function (t, i) { return t !== L[i]; }), qr = R.filter(function (e) { return e.code === 'QR code'; }), rest = qr.filter(function (e) { return !ownLink(e, web); });
      return { 'IDs supplied as': s.src + (own ? ', the list says where a label is different' : ''), 'First ID': L[0] || '', 'Last ID': L[L.length - 1] || '', Count: idCount(s, api), 'Line above': s.word, 'Extra line': s.extra, Font: s.font, Code: s.code, 'QR code opens': !qr.length ? '' : rest.length < qr.length ? 'As in the list' + (!rest.length ? '' : web ? ', the others ' + web + ' and then their ID' : ', the others hold their ID as text') : web ? rest[0].data + (rest.length > 1 ? ' and so on, one page per label' : '') : 'No web page, it holds the ID as text', 'Label size': s.lb_w + ' x ' + s.lb_h + ' mm', Material: s.mat, Lamination: R.some(laminated) ? 'Clear, over the print' + (R.every(laminated) ? '' : ', on the white vinyl labels only') : '', 'Text colour': c('ink'), Background: s.mat === 'Silver polyester' ? '' : c('bg'),
        'ID list': R.length < idCount(s, api) ? '' : all.length < 380 && own ? says.join(';\n') : all };   /* longer goes along as a file, where every label has its own line */
    },
    draw: function (s, api) {
      var R = idRows(s, api), n = idCount(s, api), show = R.length > 3 ? [R[0], R[1], R[R.length - 1]] : (R.length ? R : [Object.assign(labelBase(s), { id: 'YOUR-ID', bad: [] })]), fitId = longestId(R.length ? R : show), more = (n - 3).toLocaleString('en-GB'), o = D.frame(false);
      var W = Math.max.apply(null, show.map(function (e) { return e.w; })), H = Math.max.apply(null, show.map(function (e) { return e.h; })), c = show.length, across = H > W, gap = across ? 24 : 26;
      var k = across ? Math.min((540 - (c - 1) * gap) / (c * W), 310 / H) : Math.min(500 / W, (316 - (c - 1) * gap) / (c * H)), x = across ? 300 - (c * W * k + (c - 1) * gap) / 2 : 0, y = across ? 182 - H * k / 2 : 182 - (c * H * k + (c - 1) * gap) / 2;
      show.forEach(function (e, i) {
        var w = e.w * k, h = e.h * k, lx = across ? x : 300 - w / 2;
        o += '<rect x="' + (lx + 2) + '" y="' + (y + 3) + '" width="' + w + '" height="' + h + '" rx="' + Math.min(w, h) * .05 + '" fill="rgba(0,0,0,.35)"/><g transform="translate(' + lx.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + k.toFixed(4) + ')">' + labelArt(e, fitId) + '</g>';
        if (i === 1 && n > 3 && !across) o += D.note('· · ·  ' + more + ' MORE  · · ·', y + h + 13 + 4 * D.big);
        if (across) x += w + gap; else y += h + gap;
      });
      if (across) { y = 182 + H * k / 2 + gap; if (n > 3) o += D.note('· · ·  ' + more + ' MORE  · · ·', 382); }
      var last = show[c - 1];
      return o + D.dimH(300 - last.w * k / 2, 300 + last.w * k / 2, y - gap + 12, last.w + ' MM');
    }
  });

  /* ---------- Smart NFC stickers ----------
     Rethought 2026-11-01 around small round NFC labels, only those: a 25 or 30 mm sticker with a
     chip, programmed with the customer's link, printed design optional. The copy promises no lead
     time until it is known. NFC_MAX assumes NTAG213 (144 bytes), the usual chip: check what
     actually arrives, and that these read on the phones we test with. Not for metal.
     Prices: see the comment at the top of sections/ve-designer.liquid. */
  var NSIZE = { 'Round 25 mm': [25, 1.1], 'Round 30 mm': [30, 1.3] }, NFC_PRINT = .4, NFC_MAX = 130;
  VED.TIERS = VED.TIERS || {};
  VED.TIERS.nfc = [{ min: 1, mult: 1 }, { min: 10, mult: .85 }, { min: 25, mult: .75 }, { min: 50, mult: .65 }, { min: 100, mult: .55 }];
  var nfcPrinted = function (s) { return s.look === 'Printed'; };
  var nfcLinkOk = function (u) { return /^https:\/\//i.test(u) && (!VED.ruleOk || VED.ruleOk('url', u)); };
  VED.register('nfc-tags', {
    name: 'NFC tags and stickers', group: G, anchor: 'print', tiers: 'nfc', minTotal: 12,
    facts: 'A small round sticker with an NFC chip inside · tap it with a phone and your link opens, no app needed · programmed and tested before it leaves', tile: 'Small round stickers that open your link with a tap',
    steps: [
      { t: 'text', id: 'url', label: 'Link a tap opens', v: '', max: NFC_MAX, ph: 'https://yourbusiness.co.uk/page', req: true, reqName: 'the link a tap should open', help: 'A website, booking page, review page or form. It must start with https://' },
      { t: 'chips', id: 'size', label: 'Size', v: 'Round 30 mm', opts: Object.keys(NSIZE), help: 'They come in these two sizes only. Works on plastic, wood, card and glass. Not on metal, the chip can’t be read there.' },
      { t: 'cards', id: 'look', label: 'Look', v: 'Plain white', opts: [['Plain white', 'Just the chip, programmed'], ['Printed', 'Your logo or words on top']] },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 300, when: nfcPrinted },
      { t: 'text', id: 'cta', label: 'Words on the sticker', opt: true, v: 'TAP ME', max: 16, when: nfcPrinted },
      { t: 'colour', id: 'bg', label: 'Background', v: 'White', palette: 'print', when: nfcPrinted },
      { t: 'chips', id: 'lock', label: 'After programming', v: 'Locked', opts: ['Locked', 'Rewritable'], help: 'Locked means nobody can point your sticker somewhere else with a phone app. Choose rewritable only if you plan to change the link yourself.' },
      { t: 'qty', v: 10, min: 1, presets: [10, 25, 50, 100] },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the link. Every sticker is programmed with exactly this.' }
    ],
    unit: function (s) { return NSIZE[s.size][1] + (nfcPrinted(s) ? NFC_PRINT : 0); },
    check: function (s, api) {
      var out = [], u = String(s.url || '').trim();
      if (u && !nfcLinkOk(u)) out.push({ level: 'error', msg: 'Enter the full link, starting https://, like https://yourbusiness.co.uk/page' });
      if (nfcPrinted(s) && !api.file('logo') && !String(s.cta).trim()) out.push({ level: 'error', msg: 'Add a logo or some words to print, or choose plain white.' });
      return out;
    },
    meta: function (s) { return s.qty + (s.qty === 1 ? ' sticker · ' : ' stickers · ') + s.size + ' · ' + s.look.toLowerCase() + ' · ' + s.lock.toLowerCase(); },
    props: function (s, api) { return { Link: String(s.url || '').trim(), Size: s.size, Look: s.look, 'Words on sticker': nfcPrinted(s) ? s.cta : '', Background: nfcPrinted(s) ? api.colour(s.bg, 'print').name : '', 'After programming': s.lock }; },
    draw: function (s, api) {
      var mm = NSIZE[s.size][0], R = mm * 4.3, cx = 196, cy = 186, up = nfcPrinted(s), bg = up ? api.colour(s.bg, 'print').hex : '#FFFFFF', ink = inkOn(bg), f = up && api.file('logo'), logo = f && f.url, cta = up ? String(s.cta || '').trim() : '', o = D.frame(false), i;
      var host = String(s.url || '').trim().replace(/^https?:\/\//i, '').slice(0, 26) || 'your link';
      o += '<defs><clipPath id="vednfc"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/></clipPath></defs><circle cx="' + (cx + 3) + '" cy="' + (cy + 5) + '" r="' + R + '" fill="rgba(0,0,0,.4)"/><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + bg + '"/>';
      /* the coil and chip show faintly through a plain sticker */
      if (!up) { for (i = 0; i < 5; i++) o += '<rect x="' + (cx - R * .62 + i * 5) + '" y="' + (cy - R * .62 + i * 5) + '" width="' + (R * 1.24 - i * 10) + '" height="' + (R * 1.24 - i * 10) + '" rx="' + (16 - i) + '" fill="none" stroke="#C9A36A" stroke-opacity=".38" stroke-width="1.6"/>'; o += '<rect x="' + (cx - 9) + '" y="' + (cy + R * .3) + '" width="18" height="12" rx="2" fill="#B8BEC6" fill-opacity=".7"/>'; }
      if (logo) o += D.image(f, { x: cx - R * .6, y: cy - R * (cta ? .66 : .6), w: R * 1.2, h: R * (cta ? .9 : 1.2) }, 'vednfc').replace('slice', 'meet');
      if (cta) { var px = D.fit(cta, 'Barlow', R * 1.5, R * (logo ? .3 : .44)); o += D.text(cx, logo ? cy + R * .58 : cy + px * .34, cta, px, ink, 'Barlow'); }
      /* a phone beside it, opening the link */
      o += '<g fill="none" stroke="#E5E521" stroke-width="3.4" stroke-linecap="round"><path d="M' + (cx + R + 22) + ' 172a20 20 0 0 1 0 28"/><path d="M' + (cx + R + 32) + ' 162a34 34 0 0 1 0 48"/></g>';
      o += '<rect x="432" y="84" width="118" height="214" rx="17" fill="#0C1320" stroke="#0A48B8" stroke-width="2"/><rect x="439" y="98" width="104" height="186" rx="6" fill="#F7F7F5"/><rect x="446" y="108" width="90" height="20" rx="10" fill="#E3E8EF"/>' + D.text(491, 118 + 4 * D.big, host, D.fit(host, 'Barlow', 80, 12 * D.big), '#00205C', 'Barlow') + '<rect x="450" y="144" width="82" height="9" rx="3" fill="#CBD3DE"/><rect x="450" y="160" width="64" height="9" rx="3" fill="#CBD3DE"/><rect x="450" y="192" width="82" height="48" rx="5" fill="#DDE3EB"/>';
      return o + D.dimH(cx - R, cx + R, cy + R + 16, mm + ' MM') + D.note('ROUND STICKER · SHOWN LARGER THAN LIFE', 386);
    }
  });
})(window.VED);
