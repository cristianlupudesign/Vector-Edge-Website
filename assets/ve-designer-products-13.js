/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 13: ACRYLIC PLAQUES
   Acrylic plaques on stand-offs; we design, proof and send.
   PRICING: where these numbers come from and how to change them is in
   the comment at the top of sections/ve-designer.liquid. This file
   reaches every visitor's browser, so nothing about cost goes in it.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, SPELL = VED.steps.SPELL;
  var G = 'Signs and boards';
  /* what one plaque sells for: P_ONE, P_OFF for each stand-off, PRATE for each m², and SEND by its longest side in cm */
  var P_ONE = 27.374, P_OFF = 1.629;
  var SEND = function (cm) { return cm <= 60 ? 6 : cm <= 120 ? 10 : cm <= 200 ? 18 : 25; };
  var WALLS = { 'White wall': '#ECEEF1', 'Grey wall': '#9BA3AD', 'Dark wall': '#262C33', 'Brick': '#8E4B32', 'Wood cladding': '#A9784A' };
  var wallBg = function (s) {
    var c = WALLS[s.wall] || WALLS['White wall'];
    var tex = s.wall === 'Brick' ? '<pattern id="vedbr" width="44" height="18" patternUnits="userSpaceOnUse"><path d="M0 0H44M0 9H44M22 0V9M0 9V18M44 9V18" stroke="rgba(0,0,0,.22)" stroke-width="1.4"/></pattern><rect width="600" height="400" fill="url(#vedbr)"/>' :
      s.wall === 'Wood cladding' ? '<pattern id="vedwd" width="600" height="26" patternUnits="userSpaceOnUse"><path d="M0 25.5H600" stroke="rgba(0,0,0,.25)"/></pattern><rect width="600" height="400" fill="url(#vedwd)"/>' : '';
    return '<rect width="600" height="400" fill="' + c + '"/>' + tex + '<rect width="600" height="400" fill="url(#vedlite)"/>';
  };
  var LITE = '<radialGradient id="vedlite" cx=".5" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>';
  /* ================================================================
     ACRYLIC PLAQUES ON STAND-OFFS
     Our print or cut vinyl goes on the back face, read through the
     acrylic (clear) or on the front (white, black, frosted).
     ================================================================ */
  var PSIZE = { '20 × 10 cm': [20, 10], '30 × 10 cm': [30, 10], 'A5': [21, 14.8], 'A4': [29.7, 21], 'A3': [42, 29.7], 'A2': [59.4, 42], 'Custom size': null };
  var PRATE = { '5 mm': 150.84, '10 mm': 277.2 };
  var PACR = { 'Clear': ['#DDEEF4', .28], 'Frosted': ['#EEF3F5', .82], 'White': ['#F7F8FA', 1], 'Black': ['#121417', 1] };
  var SOFF = { 'Chrome': '#D7DBE0', 'Satin silver': '#B5BAC0', 'Gold': '#D4AF37', 'Black': '#1C1F23' };
  var pdims = function (s) { var d = PSIZE[s.size] ? PSIZE[s.size].slice() : [s.ps_w, s.ps_h]; if (s.size !== 'Custom size' && s.orient === 'Portrait') d.reverse(); return d; };
  var nOff = function (d) { return d[0] >= 60 || d[1] >= 60 ? 6 : 4; };
  /* the customer's own design is shown whole, with EDGE of the shorter side left as bare acrylic all round. When its shape isn't
     the plaque's, two of those edges come out deeper: say so, and offer the plaque turned round, or the nearest one we make (whole cm)
     that has them even */
  var EDGE = .048, like = function (a, b) { return Math.min(a / b, b / a); };
  var inside = function (w, h) { var m = 2 * EDGE * Math.min(w, h); return (w - m) / (h - m); };
  var odd = function (s, api) {
    var f = s.des === 'My own artwork' && api.file('art'), d = pdims(s), a, p, r, b = d, best = null, gap = 99, w, h, far, turn;
    if (!f || !f.w || !f.h) return null;
    a = f.w / f.h; p = d[0] / d[1]; r = inside(d[0], d[1]); if (like(a, p) > .97) return null;
    turn = (a - 1) * (p - 1) < 0; if (turn && d[0] <= 60) b = [d[1], d[0]];
    for (w = 10; w <= 120; w++) for (h = 10; h <= 60; h++) {
      far = Math.abs(w - b[0]) + Math.abs(h - b[1]);
      if (far < gap && like(a, inside(w, h)) > .985 && Math.max(w / b[0], h / b[1]) < 1.5 && Math.min(w / b[0], h / b[1]) > .6) { best = [w, h]; gap = far; }
    }
    return { wide: a > p, even: like(a, r) > .97 || (a > p) !== (a > r), fit: best, turn: turn && s.size !== 'Custom size' && like(a, 1 / p) > .97 && (a > 1 ? 'Landscape' : 'Portrait') };
  };
  /* ---------- a set: a different name on each ----------
     One plaque for every line of the list, typed, pasted or from a CSV. What stands before the first comma is the main line, the rest
     goes under it. Size, acrylic, letters and fixings are the same on all of them, and there are as many as there are lines */
  var LIST = 'Different on each, from a list', isSet = function (s) { return s.each === LIST && s.des !== 'My own artwork'; }, isOne = function (s) { return !isSet(s) && s.des !== 'My own artwork'; };
  var ROOMS = 'Meeting room 1, First floor\nMeeting room 2, First floor\nTraining room, Second floor\nReception, Ground floor', MOST = [34, 44], SHOWN = 40;
  /* a row of column names on top of a spreadsheet is not a plaque */
  var COLUMN = /^((room|person|door|first|last|full)? ?names?|rooms?|people|persons?|doors?|floors?|departments?|(job )?titles?|positions?|roles?|(main|first|second) line|line [12]|words|text)$/i;
  /* the parts of one line: commas, semicolons or tabs. A part that starts with a " runs to the next one, as spreadsheets write it */
  var split = function (l) {
    var out = [], cur = '', q = false, i, c;
    for (i = 0; i < l.length; i++) {
      c = l[i];
      if (c === '"' && (q || !cur.trim())) { if (q && l[i + 1] === '"') { cur += c; i++; } else q = !q; }
      else if (!q && /[,;\t]/.test(c)) { out.push(cur); cur = ''; }
      else cur += c;
    }
    return out.concat(cur).map(function (x) { return x.replace(/\s+/g, ' ').trim(); });
  };
  /* [{ n: its line in the list, a: main line, b: the line under it }], and in memo.head the column names that were left out */
  var memo = {}, rows = function (s, api) {
    var f = api.file('namesfile'), t = String(f ? f.text || '' : s.names || ''); if (memo.text === t) return memo.rows;
    var R = []; t.split(/\r?\n/).forEach(function (l, i) { var c = split(l); if (c.some(Boolean)) R.push({ n: i + 1, a: c[0], b: c.slice(1).filter(Boolean).join(', '), cells: c.filter(Boolean) }); });
    memo = { text: t, head: R.length > 1 && R[0].cells.every(function (c) { return COLUMN.test(c); }) ? R.shift().cells.join(', ') : '', rows: R };
    return R;
  };
  /* The letters are one height on the whole set, or the doors of a corridor don't match: the longest name sets it. The lines under it
     are smaller, and each plaque's words sit together in its middle. In cm, from the top of the plaque: px = letter size of [name, line
     under it, line on all of them], who = the row that sets it, on = [which of the three, words, middle] for each plaque */
  var clear = function (d) { return Math.max(Math.min(d[0], d[1]) * .12, nOff(d) === 6 ? 3.4 : 0); };   /* the middle fixings of a long plaque hang over its words */
  var layout = function (s, R) {
    var d = pdims(s), pad = Math.min(d[0], d[1]) * .12, off = Math.max(pad, 3.4), cap = D.cap(s.font), last = String(s.l3 || '').trim(), lh = s.des === 'Logo and text' ? d[1] * .38 : 0, high = clear(d), room = d[1] - high * 2 - lh;
    var side = [pad, pad, pad], again = 4, px, who, on, tight, T = R.map(function (r) { return [[0, r.a || ' '], [1, r.b], [2, last]].filter(function (l) { return l[1]; }).map(function (l) { return l.concat(Math.max(.01, D.measure(l[1], s.font, 100) / 100)); }); });
    do {
      px = [room * .55 / cap, 1e3, 1e3]; who = []; tight = false;
      T.forEach(function (L, i) { L.forEach(function (l) { var p = (d[0] - side[l[0]] * 2) / l[2]; if (p < px[l[0]]) { px[l[0]] = p; who[l[0]] = R[i]; } }); });
      px[1] = Math.min(px[1], px[0] * .6); px[2] = Math.min(px[2], px[0] * .6);
      var gap = px[0] * cap * .75, tall = function (L) { return L.reduce(function (h, l) { return h + px[l[0]] * cap + gap; }, -gap); }, f = Math.min(1, room / Math.max.apply(null, T.map(tall)));
      px = px.map(function (p) { return p * f; }); gap *= f;
      on = T.map(function (L) {
        var y = high + lh + (room - tall(L)) / 2;
        return L.map(function (l) { var h = px[l[0]] * cap, m = y + h / 2; if (side[l[0]] < off && (y < off || y + h > d[1] - off)) { side[l[0]] = off; tight = true; } y += h + gap; return [l[0], l[1], m]; });   /* level with a fixing: keep between them */
      });
    } while (tight && again--);
    return { px: px, on: on, who: who, cap: cap, mm: [0, 1, 2].map(function (i) { return T.some(function (L) { return L.some(function (l) { return l[0] === i; }); }) ? Math.round(px[i] * cap * 10) : 0; }) };
  };
  var letters = function (m) { return m.mm[0] + ' mm high' + (m.mm[1] ? ', ' + m.mm[1] + ' mm on the line under it' : '') + (m.mm[2] ? ', ' + m.mm[2] + ' mm on the last line' : ''); };
  /* "Line 3" or "Lines 1, 2 and 5": they look it up in their own list */
  var lines = function (N) { var n = N.length > 9 ? N.slice(0, 8).concat((N.length - 8) + ' more') : N.slice(), last = n.pop(); return n.length ? n.join(', ') + ' and ' + last : String(last); };
  var setCheck = function (s, api) {
    var f = api.file('namesfile'), R = rows(s, api), out = [], at = {}, m, k, L, q = function (t) { return '“' + api.esc(t.length > 26 ? t.slice(0, 25).trim() + '…' : t) + '”'; };
    var say = function (level, msg) { out.push({ id: f ? 'namesfile' : 'names', near: true, level: level, msg: msg }); };
    /* one note for each kind of slip: just = what to say when it is one line only */
    var slip = function (bad, just, many) { var B = R.filter(bad); if (B.length) say('error', B.length === 1 ? 'Line ' + B[0].n + just(B[0]) : 'Lines ' + lines(B.map(function (r) { return r.n; })) + many); return B.length; };
    if (!R.length) { if (f && f.text != null) say('error', 'We found no names in this file. Put one plaque on each row, or press Remove and type them.'); return out; }
    if (slip(function (r) { return !r.a; }, function () { return ' starts with a comma. The name comes first, then the comma.'; }, ' start with a comma. The name comes first, then the comma.') +
      slip(function (r) { return r.a.length > MOST[0]; }, function (r) { return ', ' + q(r.a) + ', is too long: ' + r.a.length + ' letters, and a plaque takes ' + MOST[0] + '. Shorten it, or put a comma in it: the words after the comma go on a second line.'; }, ' are too long: a plaque takes ' + MOST[0] + ' letters on its main line. Shorten them, or put a comma in: the words after the comma go on a second line.') +
      slip(function (r) { return r.b.length > MOST[1]; }, function (r) { return ' has ' + r.b.length + ' letters after the comma, and there is room for ' + MOST[1] + '. Shorten it.'; }, ' have more than ' + MOST[1] + ' letters after the comma. Shorten them.')) return out;
    R.forEach(function (r) { k = (r.a + '|' + r.b).toLowerCase(); (at[k] = at[k] || []).push(r); });
    L = Object.keys(at).filter(function (x) { return at[x].length > 1; }).slice(0, 3).map(function (x) { return q(at[x][0].a) + ' (lines ' + lines(at[x].map(function (r) { return r.n; })) + ')'; });
    if (L.length) say('info', 'In the list more than once: ' + L.join(', ') + '. We make every line, so take out what you don’t need.');
    if (memo.head) say('info', 'We left out the top line, “' + api.esc(memo.head) + '”: those look like the names of your columns.');
    m = layout(s, R); k = m.mm[0] >= 7 && m.who[1] || m.who[0];
    if (m.mm[0] < 7 || (m.mm[1] && m.mm[1] < 4)) say('warn', (k ? 'Line ' + k.n + ', ' + q(k === m.who[0] ? k.a : k.b) + ', is a long one, so' : 'There is a lot on a plaque this size, so') + ' the letters come out only ' + letters(m) + (R.length > 1 ? ', on every plaque' : '') + '. ' + (k ? 'Shorten it, or pick' : 'Pick') + ' a bigger plaque.');
    return out;
  };
  /* n plaques of d cm at one scale, in rows, as big as fits the space: { k: px to the cm, at: [the middle of each] } */
  var grid = function (d, n, x, y, w, h, gx, gy, kmax) {
    var c, r, k, b = { k: 0 }, out = [], i, row, m;
    for (c = 1; c <= n; c++) { r = Math.ceil(n / c); k = Math.min(kmax, (w - (c - 1) * gx) / c / d[0], (h - (r - 1) * gy) / r / d[1]); if (k > b.k * 1.001) b = { k: k, c: c, r: r }; }
    for (i = 0; i < n; i++) { row = Math.floor(i / b.c); m = Math.min(b.c, n - row * b.c); out.push([x + w / 2 + (i % b.c - (m - 1) / 2) * (d[0] * b.k + gx), y + h / 2 + (row - (b.r - 1) / 2) * (d[1] * b.k + gy)]); }
    return { k: b.k, at: out };
  };
  /* ---------- the drawing ----------
     A plaque with its middle at cx, cy and k px to the cm, in two layers: the words and the logo go between them. z = how deep its shadow falls */
  var DEFS = '<defs>' + LITE + '<filter id="vedps" x="-10%" y="-10%" width="130%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><linearGradient id="vedgl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs>';
  var under = function (s, cx, cy, k, z) {
    var d = pdims(s), w = d[0] * k, h = d[1] * k, x = cx - w / 2, y = cy - h / 2, A = PACR[s.acr], r = Math.min(w, h) * .015, box = '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="';
    return '<rect x="' + (x + 8 * z) + '" y="' + (y + 12 * z) + box + '#000" opacity=".3" filter="url(#vedps' + (z < 1 ? 's' : '') + ')"/><rect x="' + x + '" y="' + y + box + (s.acr === 'Clear' ? WALLS[s.wall] || '#9BA3AD' : A[0]) + '"/>' +
      (s.acr === 'Clear' ? '<rect x="' + x + '" y="' + y + box + A[0] + '" opacity="' + A[1] + '"/>' : '');
  };
  var over = function (s, cx, cy, k, z) {
    var d = pdims(s), w = d[0] * k, h = d[1] * k, x = cx - w / 2, y = cy - h / 2, r = Math.min(w, h) * .015;
    var o = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#vedgl)"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="' + (s.th === '10 mm' ? 2.4 : 1.4) * (z < 1 ? .5 : 1) + '"/>';
    /* stand-offs 2 cm in from each corner (and mid-way on long plaques) */
    var inset = 2 * k, cr = Math.max(z < 1 ? 1 : 4, 1 * k), pts = [[x + inset, y + inset], [x + w - inset, y + inset], [x + inset, y + h - inset], [x + w - inset, y + h - inset]], so = SOFF[s.off];
    if (nOff(d) === 6) pts.push([cx, y + inset], [cx, y + h - inset]);
    pts.forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + cr + '" fill="' + so + '" stroke="rgba(0,0,0,.35)"' + (z < 1 ? ' stroke-width=".5"' : '') + '/><circle cx="' + (p[0] - cr * .3) + '" cy="' + (p[1] - cr * .3) + '" r="' + cr * .35 + '" fill="#fff" opacity=".6"/>'; });
    return o;
  };
  var logoOn = function (fl, x, cx, top, w, lh, ink) { return fl.url ? D.image(fl, { x: x, y: top, w: w, h: lh * .9 }).replace('slice', 'meet') : '<rect x="' + (cx - lh * .45) + '" y="' + top + '" width="' + lh * .9 + '" height="' + lh * .9 + '" rx="6" fill="none" stroke="' + ink + '" stroke-dasharray="5 4" opacity=".6"/>' + D.text(cx, top + lh * .5, 'LOGO', lh * .22, ink, 'Barlow'); };
  /* "90 x 41 mm": a picture shown whole in w x h cm of plaque */
  var picMm = function (f, w, h) { var a = f.w / f.h, W = Math.min(w, h * a); return a ? Math.round(W * 10) + ' x ' + Math.round(W / a * 10) + ' mm' : ''; };
  /* the plaques of a set at the places in G, all at one scale. What they share is drawn once and used again: a logo is a big thing to repeat */
  var several = function (s, api, R, G, id, z) {
    var k = G.k, d = pdims(s), m = layout(s, R), ink = api.colour(s.ink, 'print').hex, fl = s.des === 'Logo and text' ? api.file('logo') : null, top = -d[1] * k / 2, off = Math.max(clear(d), 3.4);
    return '<defs><filter id="vedpss" x="-10%" y="-10%" width="130%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter><g id="' + id + 'a">' + under(s, 0, 0, k, z) + (fl ? logoOn(fl, (off - d[0] / 2) * k, 0, top + clear(d) * k, (d[0] - off * 2) * k, d[1] * .38 * k, ink) : '') + '</g><g id="' + id + 'b">' + over(s, 0, 0, k, z) + '</g></defs>' +
      G.at.map(function (c, i) { var u = function (n) { return '<use href="#' + id + n + '" transform="translate(' + c[0].toFixed(2) + ' ' + c[1].toFixed(2) + ')"/>'; }; return u('a') + m.on[i].map(function (l) { return D.text(+c[0].toFixed(2), +(c[1] + top + (l[2] + m.cap * m.px[l[0]] / 2) * k).toFixed(2), l[1], +(m.px[l[0]] * k).toFixed(3), ink, s.font); }).join('') + u('b'); }).join('');
  };
  /* which one is shown large: the last one they pressed */
  var nowOn = function (s, R) { return Math.max(0, Math.min(R.length, +s.show || 1) - 1); };
  var light = function (s) { return D.lum(WALLS[s.wall] || '#9BA3AD') > 140; };
  /* the whole set on one wall, numbered as in the list */
  var together = function (s, api, R) {
    var d = pdims(s), n = Math.min(SHOWN, R.length), few = n < 16, G = grid(d, n, 16, 14, 568, 346, few ? 20 : 10, few ? 26 : 10, Math.min(400 / d[0], 240 / d[1])), L = light(s);
    return DEFS + wallBg(s) + several(s, api, R.slice(0, n), G, 'vedpl', G.k * d[0] > 250 ? .7 : .35) + (few ? G.at.map(function (c, i) { return D.note(String(i + 1), c[1] + d[1] * G.k / 2 + 16, L).replace('x="300"', 'x="' + c[0].toFixed(2) + '"'); }).join('') : '') +
      D.note((n < R.length ? 'THE FIRST ' + n + ' OF ' + R.length : R.length) + ' PLAQUES, EACH ' + d[0] * 10 + ' × ' + d[1] * 10 + ' MM', 390, L);
  };
  /* one of them large, with the whole set small underneath */
  var oneOf = function (s, api, R) {
    var d = pdims(s), i = nowOn(s, R), many = R.length > 1, k = Math.min(400 / d[0], (many ? 200 : 240) / d[1]), cy = many ? 146 : 180, w = d[0] * k, h = d[1] * k, L = light(s), n = Math.min(SHOWN, R.length), G, o;
    /* laid out with the others, so its letters are the size they will be */
    o = DEFS + wallBg(s) + several(s, api, R.slice(i, i + 1).concat(R.slice(0, i), R.slice(i + 1)), { k: k, at: [[300, cy]] }, 'vedpl', 1);
    if (many) {
      G = grid(d, n, 16, 292, 568, 96, 8, 8, 400);
      o += D.note('PLAQUE ' + (i + 1) + ' OF ' + R.length, 26, L) + several(s, api, R.slice(0, n), G, 'vedpm', .2);
      if (G.at[i]) o += '<rect x="' + (G.at[i][0] - d[0] * G.k / 2 - 2.5) + '" y="' + (G.at[i][1] - d[1] * G.k / 2 - 2.5) + '" width="' + (d[0] * G.k + 5) + '" height="' + (d[1] * G.k + 5) + '" fill="none" stroke="' + D.ink(L) + '" stroke-width="2"/>';
    }
    return o + D.dimH(300 - w / 2, 300 + w / 2, cy + h / 2 + 22, d[0] * 10 + ' MM', L) + D.dimV(Math.min(585, 300 + w / 2 + 18), cy - h / 2, cy + h / 2, d[1] * 10 + ' MM', L);
  };
  /* ---------- one plaque: its place on the stage, and what is printed on it ----------
     svg = the logo and the words, or their own design. says = the same in mm, for the order: measured where it is drawn, so they can't differ */
  var spot = function (s) { var d = pdims(s), k = Math.min(400 / d[0], 240 / d[1]), w = d[0] * k, h = d[1] * k; return { d: d, k: k, w: w, h: h, x: 300 - w / 2, y: 180 - h / 2 }; };
  var front = function (s, api) {
    var P = spot(s), k = P.k, w = P.w, h = P.h, x = P.x, y = P.y, pad = Math.min(w, h) * .12, edge = Math.min(w, h) * EDGE, o = '', says = [];
    /* a stand-off reaches 3 cm in: a line level with one stays between them */
    var off = Math.max(pad, 3.4 * k), room = function (a, b) { return w - 2 * (a < y + off || b > y + h - off ? off : pad); };
    if (s.des === 'My own artwork') { var fa = api.file('art'); return { svg: fa && fa.url ? D.image(fa, { x: x + edge, y: y + edge, w: w - edge * 2, h: h - edge * 2 }).replace('slice', 'meet') : D.text(300, y + h / 2 + 6, 'YOUR ARTWORK', Math.min(18, w / 10), 'rgba(14,24,38,.4)', 'Barlow'), says: fa ? picMm(fa, (w - edge * 2) / k, (h - edge * 2) / k) : '' }; }
    var ink = api.colour(s.ink, 'print').hex, fl = s.des === 'Logo and text' ? api.file('logo') : null, lines = [[s.l1 || ' ', 'main'], [s.l2, 'second'], [s.l3, 'third']].filter(function (l) { return l[0]; }), lh = (fl ? h * .38 : 0), top = y + pad, avail = h - pad * 2 - lh;
    if (fl) o += logoOn(fl, x + off, 300, top, w - off * 2, lh, ink);
    var shares = lines.map(function (l, i) { return i ? .55 : 1; }), tot = shares.reduce(function (a, b) { return a + b; }, 0), yy = top + lh;
    lines.forEach(function (l, i) {
      var bh = avail * shares[i] / tot, px = Math.min(bh * .62 / D.cap(s.font), room(yy + bh * .19, yy + bh * .81) / Math.max(1, D.measure(l[0], s.font, 1)));
      o += D.text(300, yy + bh / 2 + D.cap(s.font) * px / 2, l[0], px, ink, s.font); yy += bh;
      if (l[0].trim()) says.push(l[1] + ' line ' + Math.round(D.cap(s.font) * px / k * 10) + ' mm');
    });
    return { svg: o, says: says.join(', ') + (fl && fl.w ? '; logo ' + picMm(fl, (w - off * 2) / k, lh * .9 / k) : '') };
  };
  /* on clear acrylic the design is behind it, as the page says */
  var BEHIND = 'On the back, reads through the front';
  /* what the order says: every plaque with its number, and one line for what they share */
  var setProps = function (s, api) {
    var d = pdims(s), R = rows(s, api), m = layout(s, R.length ? R : [{ a: ' ', b: '' }]), T = R.map(function (r, i) { return (i + 1) + '. ' + r.a + (r.b ? ' | ' + r.b : ''); }), all = T.join(';\n'), two = R.some(function (r) { return r.b; }), fl = s.des === 'Logo and text' && api.file('logo');
    var p = { Size: d[0] * 10 + ' x ' + d[1] * 10 + ' mm', Acrylic: s.acr + ' ' + s.th, Printed: s.acr === 'Clear' ? BEHIND : '', Design: s.des, Count: R.length + (R.length === 1 ? ' plaque' : ' plaques, one for each line of the list') };
    if (all.length > 400) { p.First = T[0]; p.Last = T[T.length - 1]; }
    p['Full list' + (two ? ', name | line under it' : '')] = all; p['Last line, on all of them'] = String(s.l3 || '').trim(); p.Font = s.font; p['Letter height'] = letters(m) + ', the same on all' + (fl && fl.w ? '; logo ' + picMm(fl, d[0] - Math.max(clear(d), 3.4) * 2, d[1] * .38 * .9) + ' on each' : '');
    p['Text colour'] = api.colour(s.ink, 'print').name; p['Stand-offs'] = nOff(d) + ' x ' + s.off + (R.length > 1 ? ' on each' : '');
    return p;
  };
  VED.register('acrylic-plaques', {
    name: 'Acrylic plaques', group: G, anchor: 'board', tiers: 'sign', minTotal: 40,
    facts: 'Gloss acrylic plaques on metal stand-offs · your name, logo or full design, or a different name on each · clear, frosted, white or black · 20 × 10 cm to A2, or made to size · from £41.50 for one 10 × 10 cm plaque',
    tile: 'Gloss acrylic plaques on stand-offs: one, or a set of door names',
    steps: [
      { t: 'cards', id: 'size', label: 'Size', v: 'A4', opts: [['20 × 10 cm', 'For door names'], ['30 × 10 cm', 'For longer names'], ['A5', '21 × 14.8 cm'], ['A4', '29.7 × 21 cm'], ['A3', '42 × 29.7 cm'], ['A2', '59.4 × 42 cm'], ['Custom size', 'Up to 120 × 60 cm']] },
      { t: 'size', id: 'ps', label: 'Your size', fields: [{ k: 'w', l: 'Width', v: 50, min: 10, max: 120, why: 'the widest plaque we make online' }, { k: 'h', l: 'Height', v: 30, min: 10, max: 60, why: 'the tallest plaque we make online' }], when: function (s) { return s.size === 'Custom size'; } },
      { t: 'chips', id: 'orient', label: 'Way round', v: 'Landscape', opts: ['Landscape', 'Portrait'], when: function (s) { return s.size !== 'Custom size'; } },
      { t: 'cards', id: 'acr', label: 'Acrylic', v: 'Clear', opts: [['Clear', 'Glass look — the design sits behind the acrylic'], ['Frosted', 'Etched-glass look'], ['White', 'Gloss white'], ['Black', 'Gloss black']] },
      { t: 'chips', id: 'th', label: 'Thickness', v: '5 mm', opts: ['5 mm', '10 mm'], help: '10 mm looks heavier and more expensive — it is.' },
      { t: 'cards', id: 'des', free: true, label: 'Design', v: 'Logo and text', opts: [['Text only'], ['Logo and text'], ['My own artwork', 'Upload the whole design, printed to size']] },
      { t: 'upload', id: 'logo', label: 'Logo', req: true, reqName: 'your logo', cap: 'Upload logo', prop: 'Logo', minpx: 600, when: function (s) { return s.des === 'Logo and text'; } },
      { t: 'upload', id: 'art', label: 'Your artwork', req: true, reqName: 'your artwork', cap: 'Upload artwork', prop: 'Artwork', minpx: 1000, when: function (s) { return s.des === 'My own artwork'; }, help: 'PDF or a large image, the same shape as the plaque. Keep words 2 cm in from the edge, clear of the stand-offs.' },
      { t: 'cards', id: 'each', free: true, label: 'Words', ask: 'Same words on each?', v: 'Same on every plaque', opts: [['Same on every plaque', 'One wording, any number of them'], [LIST, 'Door names, rooms or people, one order']], when: function (s) { return s.des !== 'My own artwork'; } },
      { t: 'text', id: 'l1', label: 'Main line', v: '', demo: 'Bright Build Ltd', ph: 'Bright Build Ltd', max: 34, req: true, reqName: 'the main line', when: isOne },
      { t: 'text', id: 'l2', label: 'Second line', opt: true, v: '', ph: 'Building contractors', max: 44, when: isOne },
      { t: 'text', id: 'l3', label: 'Third line', opt: true, v: '', max: 44, ph: 'Unit 4, Ruislip HA4 0EY', when: isOne },
      { t: 'area', id: 'names', label: 'Names', ask: 'Your list, one plaque per line', v: '', demo: ROOMS, ph: ROOMS, req: true, reqName: 'the names, one plaque on each line', when: function (s, api) { return isSet(s) && !api.file('namesfile'); },
        help: function (s, api) { var n = rows(s, api).length; return 'A comma starts the line under the name. To keep a comma in a name, put the name in "quotes". You can paste straight from a spreadsheet.' + (n ? ' ' + n + (n === 1 ? ' plaque' : ' plaques') + ' so far.' : ''); } },
      { t: 'upload', id: 'namesfile', label: 'Or upload the list', opt: true, cap: 'Upload a list', prop: 'List file', accept: '.csv,.txt', types: '.CSV or .TXT, one plaque on each row', readText: true, when: isSet, sample: 'Name,Second line\r\n' + ROOMS.replace(/, /g, ',').replace(/\n/g, '\r\n'),
        help: function (s, api) { return api.file('namesfile') ? 'The plaques come from this file now. Press Remove to type them instead.' : 'The name in the first column, the line under it in the second.'; } },
      { t: 'text', id: 'l3', label: 'Last line', ask: 'A line on all of them', opt: true, v: '', max: 44, ph: 'Bright Build Ltd', when: isSet, help: 'The same words at the bottom of every plaque.' },
      { t: 'font', id: 'font', label: 'Font', v: 'Montserrat', when: function (s) { return s.des !== 'My own artwork'; } },
      { t: 'colour', id: 'ink', label: 'Text colour', palette: 'print', v: 'Navy', custom: true, when: function (s) { return s.des !== 'My own artwork'; } },
      { t: 'chips', id: 'off', label: 'Stand-offs', v: 'Chrome', opts: Object.keys(SOFF), help: 'Polished metal fixings that hold the plaque 19 mm off the wall. Screws and wall plugs included.' },
      { t: 'chips', id: 'wall', label: 'Preview on', v: 'Grey wall', opts: Object.keys(WALLS), help: 'Only changes the preview.' },
      { t: 'qty', v: 1, presets: [1, 2, 5, 10], when: function (s) { return !isSet(s); } },
      /* every plaque as it will read, numbered as on the order. A press shows it large */
      { t: 'info', id: 'show', v: '1', label: 'Every plaque', ask: 'Check every plaque', when: isSet, html: function (s, api) {
        var R = rows(s, api), now = nowOn(s, R); if (!R.length) return 'Your plaques show here, numbered, as soon as you have typed the names.';
        return '<b>' + R.length + (R.length === 1 ? ' plaque.</b> Letters ' : ' plaques, one for each line.</b> Press one to see it large. Letters the same on all: ') + letters(layout(s, R)) + '.<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;margin-top:10px' + (R.length > 24 ? ';max-height:460px;overflow:auto' : '') + '">' +
          R.map(function (r, i) { return '<button type="button" class="ved-tier" data-set="show" data-v="' + (i + 1) + '" aria-pressed="' + (i === now) + '" style="overflow-wrap:anywhere"><b>' + (i + 1) + '. ' + api.esc(r.a) + '</b>' + (r.b ? '<span>' + api.esc(r.b) + '</span>' : '') + '</button>'; }).join('') + '</div>'; } },
      Object.assign({}, SPELL, { when: function (s) { return !isSet(s); } }),
      { t: 'confirm', id: 'okset', text: 'I’ve checked every name and number, plaque by plaque. That is what gets made, and a plaque can’t be changed once it is.', when: isSet }
    ],
    qty: function (s, api) { return isSet(s) ? rows(s, api).length || 1 : s.qty || 1; },
    onSet: function (k, s, api, notes) { if (k === 'show') s._view = 'flat'; if (k !== 'fit') return; var v = s.fit.split(','); s.size = 'Custom size'; s.ps_w = +v[0]; s.ps_h = +v[1]; notes.ps = ''; delete s.fit; },
    check: function (s, api) {
      if (isSet(s)) return setCheck(s, api);
      var o = odd(s, api); if (!o || o.even) return [];
      return [{ id: 'art', near: true, level: 'info', msg: 'Your design is ' + (o.wide ? 'wider' : 'taller') + ' than this plaque, so more ' + s.acr.toLowerCase() + ' acrylic shows ' + (o.wide ? 'above and below it' : 'at the sides') + '. Nothing is cut off.' +
        (o.turn ? ' <button type="button" class="ved-link" data-set="orient" data-v="' + o.turn + '">Turn the plaque to ' + o.turn.toLowerCase() + '</button> and it fits.' : o.fit ? ' For an even edge all round, <button type="button" class="ved-link" data-set="fit" data-v="' + o.fit + '">make the plaque ' + o.fit.join(' × ') + ' cm</button>.' : '') }];
    },
    /* what the words sit on: clear acrylic shows whatever wall is behind it */
    behind: function (s) { return s.des === 'My own artwork' || s.acr === 'Clear' ? '' : PACR[s.acr][0]; },
    unit: function (s) { var d = pdims(s); return P_ONE + P_OFF * nOff(d) + PRATE[s.th] * d[0] * d[1] / 10000 + SEND(Math.max(d[0], d[1])); },
    meta: function (s, api) { var d = pdims(s), n = isSet(s) ? rows(s, api).length : 0; return (n > 1 ? n + ' plaques · ' : '') + d[0] + ' × ' + d[1] + ' cm · ' + s.th + ' ' + s.acr.toLowerCase() + ' acrylic · ' + nOff(d) + ' ' + s.off.toLowerCase() + ' stand-offs' + (n > 1 ? ' on each' : ''); },
    props: function (s, api) { var d = pdims(s), says; if (isSet(s)) return setProps(s, api); says = front(s, api).says; return { Size: d[0] * 10 + ' x ' + d[1] * 10 + ' mm', Acrylic: s.acr + ' ' + s.th, Printed: s.acr === 'Clear' ? BEHIND : '', Design: s.des, 'Artwork size': s.des === 'My own artwork' ? says : '', Picture: odd(s, api) ? 'Show all of it, ' + s.acr.toLowerCase() + ' acrylic round it' : '', 'Main line': s.des === 'My own artwork' ? '' : s.l1, 'Second line': s.des === 'My own artwork' ? '' : s.l2, 'Third line': s.des === 'My own artwork' ? '' : s.l3, Letters: s.des === 'My own artwork' ? '' : says, Font: s.des === 'My own artwork' ? '' : s.font, 'Text colour': s.des === 'My own artwork' ? '' : api.colour(s.ink, 'print').name, 'Stand-offs': nOff(d) + ' x ' + s.off }; },
    /* a set: every plaque on one wall, or one at a time */
    photoLabel: 'All of them', flatLabel: 'One at a time',
    photo: function (s, api) { var R = isSet(s) ? rows(s, api) : []; return R.length > 1 ? '<svg viewBox="0 0 600 400" role="img" aria-label="Every plaque of the set">' + together(s, api, R) + '</svg>' : ''; },
    draw: function (s, api) {
      var R = isSet(s) ? rows(s, api) : []; if (isSet(s)) return R.length > 1 && s._view !== 'flat' ? together(s, api, R) : oneOf(s, api, R.length ? R : [{ a: ' ', b: '' }]);
      var P = spot(s), d = P.d, k = P.k, w = P.w, h = P.h, x = P.x, y = P.y, wall = WALLS[s.wall] || '#9BA3AD', o = DEFS + wallBg(s) + under(s, 300, 180, k, 1) + front(s, api).svg;
      o += over(s, 300, 180, k, 1);
      var L = D.lum(wall) > 140;
      return o + D.known(10, x - 26, y + h, k, ['plug', 'coin'], L) + D.dimH(x, x + w, Math.min(384, y + h + 22), d[0] * 10 + ' MM', L) + D.dimV(Math.min(585, x + w + 18), y, y + h, d[1] * 10 + ' MM', L);
    }
  });
})(window.VED);
