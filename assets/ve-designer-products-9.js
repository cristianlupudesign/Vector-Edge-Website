/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 9: NUMBERED SETS + FLEET
   VED.SET.register builds a "one piece per entry" designer from a
   short spec: the customer gives a numbered run or pastes a list,
   and every piece is drawn from its own entry. Products 10-12 use
   it too. Fleet and vehicle products are registered here.
   Rules: docs/ve-product-rules.md - cut <= 58 cm, print <= 130 cm,
   no white ink on vinyl.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, SPELL = VED.steps.SPELL, CUT = VED.LIMITS.cut;
  var F = VED.SET = { PHOTOS: {} }, ruler = document.createElement('canvas').getContext('2d');
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var RUN = F.RUN = 'Numbered run', LIST = F.LIST = 'From my list', SAME = F.SAME = 'All the same';
  F.inkOn = function (hex) { return D.lum(hex) > 150 ? '#111418' : '#FFFFFF'; };
  F.group = function (g, after) { if (!VED.GROUPS || VED.GROUPS.indexOf(g) > -1) return; var i = after ? VED.GROUPS.indexOf(after) : -1; VED.GROUPS.splice(i < 0 ? VED.GROUPS.length : i + 1, 0, g); };

  /* text centred on (x, y), as big as fits a w wide box with a cap height of h */
  F.T = function (x, y, t, w, h, fill, font, anchor) {
    t = String(t == null ? '' : t); if (!t.trim()) return '';
    font = font || 'Barlow';
    var cap = D.cap(font), px = h / cap, tw = D.measure(t, font, 100) / 100;
    if (tw * px > w) px = w / tw;
    F.tall = Math.max(F.tall || 0, cap * px);
    if (F.box) {   /* F.inked is measuring: how far these letters reach, tails and accents too */
      var f = VED.FONTS[font] || VED.FONTS.Barlow, k = px / 100, base = y + cap * px / 2, m; ruler.font = f.w + ' 100px ' + f.css; ruler.textAlign = { start: 'left', end: 'right' }[anchor] || 'center'; m = ruler.measureText(t);
      F.box = [Math.min(F.box[0], x - m.actualBoundingBoxLeft * k), Math.min(F.box[1], base - m.actualBoundingBoxAscent * k), Math.max(F.box[2], x + m.actualBoundingBoxRight * k), Math.max(F.box[3], base + m.actualBoundingBoxDescent * k)];
    }
    return D.text(x, +(y + cap * px / 2).toFixed(2), t, +px.toFixed(3), fill, font, anchor);
  };
  /* the width and height of all the words in a face, in its own units */
  F.inked = function (face) { F.box = [1e9, 1e9, -1e9, -1e9]; try { face(); } catch (e) {} var B = F.box; F.box = null; return B[2] > B[0] ? [B[2] - B[0], B[3] - B[1]] : [0, 0]; };
  /* lines of words down the middle of a sticker: [[middle, capital height, words, font, colour], ...] in shares of H.
     A line left blank leaves no hole: the others move to the middle */
  F.rows = function (rows, x, w, y, H, ink) {
    var ends = function (r) { return r.length ? r[0][0] - r[0][1] / 2 + r[r.length - 1][0] + r[r.length - 1][1] / 2 : 0; }, on = rows.filter(function (r) { return String(r[2] || '').trim(); }), dy = (ends(rows) - ends(on)) / 2;
    return on.map(function (r) { return F.T(x, y + H * (r[0] + dy), r[2], w, H * r[1], r[4] || ink, r[3]); }).join('');
  };
  /* a real QR code when qrcode-generator is loaded (the section loads it), else a placeholder */
  var qcache = {};
  F.qr = function (x, y, size, data, fill) {
    fill = fill || '#111418';
    var bg = '<rect x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" fill="#FFFFFF"/>';
    if (typeof window.qrcode === 'function' && data) {
      try {
        var q = qcache[data]; if (!q) { q = window.qrcode(0, 'M'); q.addData(String(data)); q.make(); qcache[data] = q; }
        var n = q.getModuleCount(), pad = size * .06, m = (size - pad * 2) / n, d = '', r, c;
        for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (x + pad + c * m).toFixed(2) + ' ' + (y + pad + r * m).toFixed(2) + 'h' + m.toFixed(3) + 'v' + m.toFixed(3) + 'h' + (-m).toFixed(3) + 'z';
        return bg + '<path d="' + d + '" fill="' + fill + '"/>';
      } catch (e) { /* data too long: fall through to the placeholder */ }
    }
    var u = size / 7, o = bg;
    [[.5, .5], [4.5, .5], [.5, 4.5]].forEach(function (p) { o += '<rect x="' + (x + p[0] * u) + '" y="' + (y + p[1] * u) + '" width="' + u * 2 + '" height="' + u * 2 + '" fill="none" stroke="' + fill + '" stroke-width="' + u * .5 + '"/>'; });
    return o + '<rect x="' + (x + 3.2 * u) + '" y="' + (y + 3.2 * u) + '" width="' + u * 3 + '" height="' + u * 3 + '" fill="' + fill + '" opacity=".35"/>';
  };
  F.link = function (url, id) { url = String(url || '').trim(); if (!url) return ''; return id ? url + (url.indexOf('?') > -1 ? '&' : '?') + 'id=' + encodeURIComponent(id) : url; };
  /* "A-D", "1-12", "001-120", "A,B,F" -> list */
  F.range = function (str, cap) {
    var out = [];
    String(str || '').split(',').forEach(function (part) {
      part = part.trim(); if (!part) return;
      var m = part.match(/^(\d+)\s*[-–]\s*(\d+)$/), a;
      if (m) { var w = m[1].length > 1 && m[1][0] === '0' ? m[1].length : 0; for (a = +m[1]; a <= +m[2] && out.length < (cap || 5000); a++) { var t = String(a); while (t.length < w) t = '0' + t; out.push(t); } return; }
      m = part.match(/^([A-Za-z])\s*[-–]\s*([A-Za-z])$/);
      if (m) { for (a = m[1].toUpperCase().charCodeAt(0); a <= m[2].toUpperCase().charCodeAt(0); a++) out.push(String.fromCharCode(a)); return; }
      out.push(part);
    });
    return out;
  };
  F.shape = function (kind, W, H, fill) {
    if (kind === 'none') return '';
    var line = ' stroke="rgba(0,0,0,.2)" stroke-width="' + Math.min(W, H) * .012 + '"';
    if (kind === 'circle') return '<ellipse cx="' + W / 2 + '" cy="' + H / 2 + '" rx="' + W / 2 + '" ry="' + H / 2 + '" fill="' + fill + '"' + line + '/>';
    return '<rect width="' + W + '" height="' + H + '" rx="' + (kind === 'round' ? Math.min(W, H) * .1 : kind === 'soft' ? Math.min(W, H) * .04 : 0) + '" fill="' + fill + '"' + line + '/>';
  };

  /* the colour band a heading stands on, h tall: round at the top like the piece itself, and gone when the heading is left empty */
  F.band = function (words, W, h, H, fill) {
    var r = Math.min(W, H) * .04; if (!String(words || '').trim()) return '';
    return '<path d="M0 ' + h + 'V' + r + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + -r + 'H' + (W - r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'V' + h + 'z" fill="' + fill + '"/>';
  };

  /* ---------- the list: a numbered run, a pasted list, an uploaded file, or N the same ----------
     A run is From / To with the same letters around the number (E301 to E504, 37T to 78T, 001 to
     120). A list line is checked column by column against list.rules - nothing is guessed. With a
     header row, a column named after a step sets that step for that one piece (see rowSteps). */
  var UP = F.UP = 'Upload a file', NONE = F.NONE = 'No numbers';
  var HEAD = /^(no\.?|#|id|number|name|reg|registration|table|desk|room|floor|stand|line|pen|horse|child|flat|seat|code|location|machine|door|fleet number|bay|player|boat|sail number)$/i;
  var modesOf = function (o) { var M = (o.list.modes || [RUN, LIST]).slice(), i = M.indexOf(LIST); if (i > -1 && !o.list.noUpload) M.splice(i + 1, 0, UP); return M; };
  var modeOf = function (o, s) { var M = modesOf(o); return M.length === 1 ? M[0] : (M.indexOf(s.nums) > -1 ? s.nums : M[0]); };
  var blank = function (m) { return m === SAME || m === NONE; };   /* every piece alike, nothing from a list */
  var pad = function (n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; };
  var norm = function (t) { return String(t == null ? '' : t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  /* one line of a list: commas, semicolons or tabs, and a "quoted, cell" stays whole */
  var cells = F.cells = function (l) {
    var out = [], cur = '', q = false, i, c;
    for (i = 0; i < l.length; i++) {
      c = l[i];
      if (c === '"') { if (q && l[i + 1] === '"') { cur += c; i++; } else q = !q; }
      else if (!q && (c === ',' || c === ';' || c === '\t')) { out.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    out.push(cur.trim());
    while (out.length > 1 && !out[out.length - 1]) out.pop();
    return out;
  };
  /* No comma typed: "1 SMITH", "7 - Nowak", "101 3.60" (an iPhone keeps the comma on another page of its keyboard). The line is split
     after its number when what follows can be the next part. Next to lines that do have commas, only a line that can't stand as it is */
  var GAP = /^((?:[a-z]+ )?[a-z-]*\d[\w\/-]*)[.:)]?\s+(?:[-–]\s+)?(\S.+)$/i;
  var spaced = function (o, R) {
    var r = o.list.rules || [], commas = R.some(function (c) { return c.length > 1; });
    return (o.list.cols || []).length < 2 ? R : R.map(function (c) {
      var m = c.length < 2 && c[0].match(GAP);
      return m && VED.ruleOk(r[0], m[1]) && VED.ruleOk(r[1], m[2]) && !(commas && VED.ruleOk(r[0], c[0])) ? [m[1], m[2]] : c;
    });
  };
  var optsOf = function (st, s, api) { var O = typeof st.opts === 'function' ? st.opts(s, api) : st.opts || []; return O.map(function (x) { return Array.isArray(x) ? x[0] : x; }); };
  var fontsOf = function (st) { return st.fonts || Object.keys(VED.FONTS).filter(function (k) { return !VED.FONTS[k].only; }); };
  var valOf = function (v, s, api) { return typeof v === 'function' ? v(s, api) : v; };
  /* what a row can set for its own piece: not the list, not the background (that picks the billing
     anchor) and not the page-wide extras the core adds. st.row === false keeps a step off the file. */
  var ROWT = { text: 1, chips: 1, cards: 1, picker: 1, font: 1, colour: 1, size: 1 };
  var NOROW = /^(style|nums|from|to|nn|list|listfile|air|fitting|fitpc|notes)$/;
  var rowSteps = function (o) { return (o.allSteps || []).filter(function (st) { return st.id && ROWT[st.t] && st.row !== false && !NOROW.test(st.id) && (typeof st.opts === 'function' || !st.opts || st.opts.length > 1); }); };
  var colName = function (st) { return st.t === 'size' ? st.label + ' (' + (st.unit || 'cm') + ')' : st.label; };
  var known = function (o) {
    var K = {};
    (o.list.cols || []).forEach(function (c, i) { K[norm(c)] = { col: i }; });
    rowSteps(o).forEach(function (st) { [colName(st), st.label].forEach(function (n) { if (!K[norm(n)]) K[norm(n)] = { st: st }; }); });
    return K;
  };
  /* one cell against its step: { k, v } to set, or { err }; range = fine to draw but not to order */
  var cell = function (st, v, s, api) {
    var no = function (m) { return { err: '“' + esc(v) + '” isn’t ' + m + ' for ' + esc(colName(st)) }; }, O, hit;
    if (st.t === 'colour') {
      var w = norm((st.also || {})[norm(v)] || v);
      hit = VED.PALETTES[st.palette || 'oracal'].filter(function (c) { return norm(c.name) === w || (c.code && c.code === v); })[0];
      return hit ? { k: st.id, v: hit.name } : no('a colour we have (use the name shown under the swatches)');
    }
    if (st.t === 'font') { hit = fontsOf(st).filter(function (f) { return norm(f) === norm(v); })[0]; return hit ? { k: st.id, v: hit } : no('one of our fonts'); }
    if (st.t === 'text') { if (st.max && v.length > st.max) return no('short enough (' + st.max + ' characters at most)'); return st.rule && !VED.ruleOk(st.rule, v, st) ? no(VED.ruleMsg(st.rule)) : { k: st.id, v: v }; }
    if (st.t === 'size') {
      var f = st.fields[0], u = st.unit || 'cm', m = String(v).match(/^(\d+(?:\.\d+)?)\s*(mm|cm)?$/i), mn = valOf(f.min, s, api), mx = valOf(f.max, s, api), n;
      if (!m) return no('a size in ' + u);
      n = +m[1]; if (m[2] && m[2].toLowerCase() !== u) n = u === 'mm' ? n * 10 : n / 10;
      return { k: st.id + '_' + f.k, v: n, range: n < mn || n > mx ? esc(colName(st)) + ' has to be ' + mn + ' to ' + mx + ' ' + u : '' };
    }
    O = optsOf(st, s, api);
    if (st.multi) {
      var P = v.split(/\s*[+|\/]\s*/).map(function (p) { return O.filter(function (x) { return norm(x) === norm(p); })[0]; });
      return P.every(Boolean) ? { k: st.id, v: P } : no('made from ' + O.join(', ') + ' (joined with a +)');
    }
    hit = O.filter(function (x) { return norm(x) === norm(v); })[0];
    return hit ? { k: st.id, v: hit } : no('one of ' + O.join(', '));
  };
  /* the list as entries. The first row counts as a header when it names our columns, and a header
     maps columns by name, so they can come in any order. Kept per product: a paint reads it often. */
  var rowsOf = function (o, raw, s, api) {
    if (o.memoRaw === raw) return o.memoRows;
    var R = spaced(o, api.lines(raw).map(cells).filter(function (c) { return c.some(Boolean); })), K = known(o), c0 = R[0], head = null, cols = o.list.cols || [];
    /* named: a row of column names. The names we use can stand anywhere in it. top: a title above them, like "Squad 2026", which isn't a line of the list */
    var named = function (r) { return HEAD.test(r[0]) || K[norm(r[0])] || r.filter(function (c) { return K[norm(c)]; }).length > 1; }, top = R.length > 2 && R[0].filter(Boolean).length === 1 && !named(R[0]) && named(R[1]) ? 1 : 0;
    if (top) { R = R.slice(1); c0 = R[0]; }
    /* a column copied with its heading, whatever it says: words above lines that all start with a number */
    var lone = c0 && R.length > 2 && !c0.some(function (c) { return K[norm(c)] || /\d/.test(c); }) && R.slice(1).every(function (r) { return /\d/.test(r[0]); }) ? 1 : 0;
    if (lone) { R = R.slice(1); c0 = null; }
    if (c0 && R.length > 1 && named(c0)) { head = c0.map(function (c) { return K[norm(c)] || { other: c }; }); R = R.slice(1); }
    o.memoRaw = raw; o.memoOther = head ? head.filter(function (h) { return h.other; }).map(function (h) { return h.other; }) : [];
    return (o.memoRows = R.map(function (row, i) {
      var e = { line: i + 1 + top + (head || lone ? 1 : 0), c: head ? cols.map(function () { return ''; }) : row };
      if (!head) { e.extra = row.length > Math.max(cols.length, 1); return e; }
      head.forEach(function (h, j) {
        var v = row[j] || ''; if (h.col != null) e.c[h.col] = v;
        if (h.st && v) { (e.raw = e.raw || []).push([h.st, v]); var r = cell(h.st, v, s, api); if (!r.err) (e.over = e.over || {})[r.k] = r.v; }
      });
      return e;
    }));
  };
  var listRows = function (o, s, api) {
    if (modeOf(o, s) === UP) { var f = api.file('listfile'); return rowsOf(o, f && f.text || '', s, api); }
    return rowsOf(o, s.list, s, api);
  };
  /* a piece's own answers: the page's, with its row's columns on top */
  var at = F.at = function (s, e) { return e && e.over ? Object.assign({}, s, e.over) : s; };
  /* the filled-in example behind the upload: the list columns, then a column for every step a row can
     set, three rows with real values. Steps that hang on an empty text box still get their column. */
  var eg = function (st, i, s, api, n) {
    var v = s[st.id], O;
    if (st.t === 'colour') { var pick = (st.eg || (n % 2 ? ['', 'White', 'White'] : ['', 'Black', 'Traffic Blue']))[i]; return VED.PALETTES[st.palette || 'oracal'].some(function (c) { return c.name === pick; }) ? pick : v; }
    if (st.t === 'font') { O = fontsOf(st); return i ? O[(O.indexOf(v) + i * 3) % O.length] : v; }
    if (st.t === 'size') { var f = st.fields[0], a = s[st.id + '_' + f.k]; return i ? Math.max(valOf(f.min, s, api), Math.min(valOf(f.max, s, api), Math.round(a * (i === 1 ? 1.25 : .8)))) : a; }
    if (st.t === 'text') { var t = String(st.eg || st.ph || st.v || ''); return st.rule && t && !VED.ruleOk(st.rule, t, st) ? '' : t; }
    O = optsOf(st, s, api);
    if (st.multi) return i === 0 ? v.join(' + ') : i === 1 ? O[0] : O.slice(0, 2).join(' + ');
    return O[(Math.max(0, O.indexOf(v)) + i) % O.length];
  };
  F.sample = function (o, s, api) {
    var cols = o.list.cols || ['Item'], R = o.list.sample || String(o.list.ph || '').split('\n').map(cells), all = rowSteps(o), CO = all.filter(function (st) { return st.t === 'colour'; }), ex = [0, 1, 2].map(function (i) { return all.map(function (st) { return eg(st, i, s, api, CO.indexOf(st)); }); });
    /* the answers of one example row, so a step that only shows after some answer still gets a column */
    var states = ex.map(function (row) { var o2 = Object.assign({}, s); all.forEach(function (st, j) { var r = cell(st, String(row[j]), s, api); if (r.k && row[j] !== '') o2[r.k] = r.v; }); return o2; });
    var ST = all.filter(function (st) { return !st.when || st.when(s, api) || states.some(function (x) { return st.when(x, api); }); });
    var line = function (c) { return c.map(function (t) { t = String(t == null ? '' : t); return /[",;\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }).join(','); };
    var out = [line(cols.concat(ST.map(colName)))], i;
    for (i = 0; i < 3; i++) { var b = (R[i] || R[0] || []).slice(0, cols.length); while (b.length < cols.length) b.push(''); out.push(line(b.concat(ST.map(function (st) { return ex[i][all.indexOf(st)]; })))); }
    return out.join('\r\n');
  };
  F.listSteps = function (o) {
    var L = o.list, M = modesOf(o), st = [], on = function (m) { return function (s) { return modeOf(o, s) === m; }; }, same = M.indexOf(NONE) > -1 ? NONE : SAME;
    var n0 = L.n0 || '1', w = /^0\d/.test(n0) ? n0.length : 0, code = /^(code|num)$/.test((L.rules || [])[0]), from = L.from || (L.pre || '') + n0, to = L.to || (L.pre || '') + pad((parseInt(n0, 10) || 0) + (parseInt(L.nn, 10) || 10) - 1, w);
    if (M.length > 1) st.push({ t: 'chips', id: 'nums', free: true, label: L.label || 'Numbers', v: M[0], opts: M, help: L.help || (M.indexOf(RUN) > -1 ? 'Numbered run: every number from one to another, like 1 to 12. From my list: any numbers you like, one per line.' : '') });
    if (M.indexOf(RUN) > -1) st.push(
      { t: 'text', id: 'from', label: 'From', v: from, max: 14, code: code, when: on(RUN), help: 'The first one, like `' + from + '`. Letters before or after the number are kept: `E301`, `37T`, `' + (L.prePh || 'VAN ') + '01`.' },
      { t: 'text', id: 'to', label: 'To', v: to, max: 14, code: code, when: on(RUN), help: 'The last one, with the same letters around the number. Just one? Make it the same as From. Leading zeros in From are kept on every number.' });
    if (M.indexOf(same) > -1) st.push({ t: 'text', id: 'nn', label: 'How many', v: L.nn || '10', max: 4, rule: 'int', lo: 1, hi: L.max || 1000, when: on(same), help: 'Up to ' + (L.max || 1000) + ' online.' });
    if (M.indexOf(LIST) > -1) st.push(
      { t: 'area', id: 'list', code: code, label: L.listLabel || 'Your list', v: L.v || '', demo: M[0] === LIST ? L.ph : '', ph: L.ph || '', when: on(LIST), help: (L.listHelp || ('One per line' + (L.cols && L.cols.length > 1 ? ': ' + L.cols.join(', ') + ', separated by commas' : '') + '. Copy it straight from your spreadsheet.')) + ' Want a different colour, font or size on some of them? Paste the header row too, like the example in Upload a file.' },
      { t: 'upload', id: 'listfile', cap: 'Upload your list', prop: 'List file', accept: '.csv,.txt', types: '.CSV or .TXT · ' + (L.cols || ['one per row']).join(', ') + ' on each row', readText: true, when: on(UP), sample: function (s, api) { return F.sample(o, s, api); }, help: 'Save your spreadsheet as CSV and keep the first row as the column names. The example shows every column we read: fill one in and it sets that piece, leave it blank and that piece follows what you picked on this page. The whole file comes to us with your order.' });
    /* a list is seldom a run, so it shows the numbers themselves. demo = the page has an example in the picture, and the price is for that */
    st.push({ t: 'info', html: function (s, api) {
      var E = F.entries(o, s, api), N = E.map(function (e) { return e.c[0]; }).filter(Boolean), m = modeOf(o, s), run = m === RUN, id = run ? 'from' : 'list', eg = m !== UP && st.some(function (x) { return x.id === id && x.demo; });
      if (!E.length) return run && String(s.from + s.to).trim() ? 'Check the first and the last number.' : 'Nothing in this order yet. The price below is for ' + (eg ? 'the example in the picture.' : 'one ' + o.word + '.');
      return '<b>' + E.length + ' ' + (E.length === 1 ? o.word : o.words || o.word + 's') + ' in this order</b>' + (N.length ? ': <span' + (code ? ' class="ved-code"' : '') + '>' + api.esc(run && N.length > 1 ? N[0] + ' to ' + N[N.length - 1] : N.slice(0, 24).join(', ')) + '</span>' + (!run && N.length > 24 ? ' and ' + (N.length - 24) + ' more' : '') : '') + (E.length > 1 ? '. The price below is for all of them.' : '.');
    } });
    return st;
  };
  F.entries = function (o, s, api) {
    if (!o.list) return [{ c: [] }];
    var L = o.list, cap = L.max || 1000, m = modeOf(o, s), i;
    if (L.gen) return L.gen(s, api).slice(0, cap).map(function (c) { return { c: [].concat(c) }; });
    if (m === LIST || m === UP) return listRows(o, s, api).slice(0, cap);
    if (blank(m)) { var out = [], nn = Math.max(1, Math.min(cap, parseInt(s.nn, 10) || 1)); for (i = 0; i < nn; i++) out.push({ c: [] }); return out; }
    return (VED.parseRun(s.from, s.to, cap).list || []).map(function (t) { return { c: [t] }; });
  };
  /* every list line against the column rules; the first few problems by line number */
  F.listCheck = function (o, s, api, E) {
    var L = o.list, m = modeOf(o, s), out = [];
    if (L.gen) { (L.check ? L.check(s, api) : []).forEach(function (x) { out.push(x); }); if (!out.length && !E.length) out.push({ level: 'error', msg: 'Nothing to make yet. Check the ranges.' }); return out; }
    if (m === RUN) { var r = VED.parseRun(s.from, s.to, L.max || 1000); if (r.err) return [{ level: 'error', msg: r.err }]; }
    if (!E.length) return [{ id: m === UP ? 'listfile' : m === LIST ? 'list' : 'nn', level: 'error', msg: m === UP ? 'Upload your list as a .csv or .txt file.' : m === LIST ? 'Add your list, one line per ' + o.word + '.' : 'Enter how many you need.' }];
    if (m !== LIST && m !== UP) {
      if (m === RUN && L.rules && L.rules[0]) { var badRun = E.filter(function (e) { return !VED.ruleOk(L.rules[0], e.c[0]); })[0]; if (badRun) out.push({ level: 'error', msg: '“' + esc(badRun.c[0]) + '” isn’t ' + VED.ruleMsg(L.rules[0]) + '.' }); }
      return out;
    }
    var rules = L.rules || [], need = L.need || [true], cols = L.cols || [], bad = [];
    E.forEach(function (e) {
      if (bad.length >= 3) return;
      var C = cols.length > 1 ? cols.slice(0, -1).join(', ') + ' and ' + cols[cols.length - 1] : cols[0];
      if (e.extra) return bad.length || bad.push('line ' + e.line + (C ? ' has more in it than ' + C + '. Write those names above your columns, in the first row, and we leave the rest out' : ' has more than one thing in it. Put one on each line'));
      for (var i = 0; i < Math.max(cols.length, 1); i++) {
        var v = e.c[i] || '';
        if (!v && need[i]) return bad.push('line ' + e.line + ' is missing the ' + String(cols[i] || 'value').toLowerCase());
        if (v && rules[i] && !VED.ruleOk(rules[i], v)) return bad.push('line ' + e.line + ': “' + esc(v) + '” isn’t ' + VED.ruleMsg(rules[i]));
      }
      (e.raw || []).forEach(function (p) { var c = cell(p[0], p[1], s, api); if (c.err || c.range) bad.push('line ' + e.line + ': ' + (c.err || c.range)); });
    });
    if (bad.length) out.push({ id: m === UP ? 'listfile' : 'list', near: true, level: 'error', msg: 'Please fix your list: ' + bad.slice(0, 3).join('; ') + '.' + (m === LIST && cols.length > 1 && L.ph ? ' Write each line like this: ' + esc(L.ph.split('\n')[0]) + '.' : '') });
    if ((o.memoOther || []).length) out.push({ level: 'warn', msg: 'We don’t use the column' + (o.memoOther.length > 1 ? 's ' : ' ') + o.memoOther.map(function (c) { return '“' + esc(c) + '”'; }).join(', ') + (m === UP ? ' in the preview. It still comes to us with your file.' : '. Put it in the notes if we need it.') });
    return out;
  };

  /* ---------- no background: cut vinyl letters, no shape, one vinyl colour ----------
     A spec opts in with cut: { cut: start with no background, col: vinyl colour, rate / min: cut
     pricing, names / subs / tags: other words for the two choices, help, and
     for the colour step only / ask / as / also / when / eg }. The letters sit straight
     on the normal stage with a thin soft shadow, so they read as a separate die-cut piece. */
  var CUTV = F.CUTV = 'No background', PRINTED = F.PRINTED = 'With background', CUTS = {}, CUTUP = F.CUTUP = 1.25;   /* cut vinyl is at least 25% dearer than the printed version */
  CUTS[CUTV] = 1;
  var low = function (t) { return t.replace(/^./, function (c) { return c.toLowerCase(); }); };
  /* picker pictures, 100 x 60: 12 knocked out of a panel / 12 alone inside a dashed outline */
  var ICON_BG = '<mask id="vedbgm"><rect width="100" height="60" fill="#fff"/><text x="50" y="42" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="30" fill="#000">12</text></mask><rect x="14" y="6" width="72" height="48" rx="7" fill="currentColor" mask="url(#vedbgm)"/>';
  var ICON_NOBG = '<rect x="14" y="6" width="72" height="48" rx="7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4" opacity=".45"/><text x="50" y="42" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="30" fill="currentColor">12</text>';
  var DIE = '<defs><filter id="veddie" filterUnits="userSpaceOnUse" x="0" y="0" width="600" height="400" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1"/><feOffset dy="1.2" result="o"/><feFlood flood-color="#000" flood-opacity=".42"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  F.isCut = function (s) { return !!CUTS[s.style]; };
  /* the colour a face should draw its text in: the vinyl colour when cut, else the print colour k */
  F.ink = function (s, api, k) { return F.isCut(s) ? api.colour(s.cutcol, 'oracal').hex : api.colour(s[k], 'print').hex; };

  /* ---------- the designer ----------
     Sizes: o.sizes = { shape: [w, h, fixed] } in mm. Width is a slider that keeps the shape's
     proportions; more than one shape adds a Shape chip (s.size), and a fixed shape is a true standard
     with no slider. o.widths = { min, max, cm, step }: cm for pieces sold in cm, mm otherwise.
     o.ratio(s, api) = height per unit of width when the proportions come from somewhere else.
     o.scene(E, s, api, ctx) replaces the layout of the pieces on the stage; null = not this time. */
  F.register = function (key, o) {
    var cut = o.cut, isCut = function (s) { return !!cut && F.isCut(s); }, notCut = function (s) { return !isCut(s); };
    var CN = cut && cut.names || [PRINTED, CUTV], subs = cut && cut.subs || ['Printed on a sticker or panel', 'Just the letters, cut from vinyl'], tags = cut && cut.tags || ['WITH BACKGROUND', 'NO BACKGROUND · JUST THE LETTERS'];
    if (cut) CUTS[CN[1]] = 1;
    var Z = o.sizes, ZK = Z ? Object.keys(Z) : [], z0 = Z ? Z[ZK[0]] : null, W8 = o.widths || {}, zu = W8.cm ? 10 : 1;
    var zone = function (s) { return Z[s.size] || z0; };
    var zr = function (s, api) { return (o.ratio && o.ratio(s, api)) || zone(s)[1] / zone(s)[0]; };
    /* the most the slider gives: a cut piece stays within 58 cm on its short side */
    var zmax = function (s, api) { return isCut(s) ? Math.min(W8.max, Math.floor(CUT * 10 / Math.min(1, zr(s, api)) / zu)) : W8.max; };
    var dims = function (s, api) { if (o.dims) return o.dims(s, api); var z = zone(s); if (z[2]) return [z[0], z[1]]; var w = Math.min(+s.sz_w || z0[0] / zu, zmax(s, api)) * zu; return [w, Math.round(w * zr(s, api))]; };   /* mm */
    var mat = function (s) { return o.mats ? o.mats[s.mat] || [1] : [1]; };
    var dearest = o.mats ? Object.keys(o.mats).sort(function (a, b) { return o.mats[b][0] - o.mats[a][0]; })[0] : '';
    var per = function (s) { return o.per ? Math.max(1, o.per(s)) : 1; };
    var pal = o.anchor === 'cut' ? 'oracal' : 'print';
    var both = function (f, g) { return function (s, api) { return (!f || f(s, api)) && (!g || g(s, api)); }; };
    var list = function (s, api) { return F.entries(o, s, api); };
    var bgOf = function (s, api) { return o.bg ? o.bg(s, api) : api.colour(s.bg, (o.colours && o.colours[0] && o.colours[0][3]) || pal).hex; };
    /* the background choice comes first, as two pictures: the number on a panel, or the number alone */
    var steps = cut ? [{ t: 'picker', id: 'style', label: 'Background', v: cut.cut ? CN[1] : CN[0], opts: [[CN[0], subs[0], '', '', ICON_BG], [CN[1], subs[1], '', '', ICON_NOBG]],
      help: cut.help || 'No background: ' + low(cut.noText || 'Just the letters and numbers, cut from one colour of vinyl, nothing around them') + '. With background: ' + low(cut.withText || 'Printed in full colour' + (o.shapeWord ? ', ' + o.shapeWord : '')) + '.' }] : [];
    steps = (o.first || []).concat(steps, o.top || []);
    steps = steps.concat(o.list ? (o.list.steps || F.listSteps(o)) : [], o.mid || []);
    if (Z) {
      if (ZK.length > 1) steps.push({ t: 'chips', id: 'size', label: o.sizeLabel || 'Shape', v: o.size || ZK[0], opts: ZK, when: o.sizeWhen, help: o.sizeHelp });
      steps.push({ t: 'size', id: 'sz', label: 'Width', unit: W8.cm ? 'cm' : 'mm', when: function (s) { return !zone(s)[2]; }, fields: [{ k: 'w', l: 'Width', v: z0[0] / zu, min: W8.min, max: zmax, step: W8.step || 1 }], help: function (s, api) { var z = o.sayInk && isCut(s) && inked(s, api, list(s, api).slice(0, 1)); return z ? 'Words: about ' + Math.round(z[1] / 10) + ' × ' + Math.round(z[2] / 10) + ' cm. They sit inside the width you set, from ' + W8.min + ' to ' + zmax(s, api) + ' ' + (W8.cm ? 'cm' : 'mm') + '.' : 'Any width from ' + W8.min + ' to ' + zmax(s, api) + ' ' + (W8.cm ? 'cm' : 'mm') + '. The height follows, so the proportions stay the same.'; } });
    }
    if (o.mats) steps.push({ t: 'cards', id: 'mat', label: o.matLabel || 'Material', v: o.mat || Object.keys(o.mats)[0], when: cut ? notCut : null, opts: Object.keys(o.mats).map(function (k) { var m = o.mats[k]; return [k, m[1] || '']; }) });
    (o.colours || []).forEach(function (c) { steps.push({ t: 'colour', id: c[0], label: c[1], v: c[2], palette: c[3] || pal, when: cut ? both(notCut, c[4]) : c[4], eg: c[5] }); });
    if (cut) steps.push({ t: 'colour', id: 'cutcol', label: 'Vinyl colour', ask: cut.ask, v: cut.col || 'Black', palette: 'oracal', only: cut.only, as: cut.as, also: cut.also, when: cut.when || isCut, eg: cut.eg });
    steps = steps.concat(o.end || []);
    if (!o.list) steps.push({ t: 'qty', v: o.qty || 1, min: o.qtyMin, presets: o.presets, help: o.qtyHelp });
    steps.push(o.confirm || SPELL);
    o.allSteps = steps;
    var words = function (n) { return n + ' ' + (n === 1 ? o.word : o.words || o.word + 's'); };
    /* no background: the width and height are an empty frame, so say how tall the biggest letters or numbers in it come out */
    var tall = function (E, s, api) { if (!isCut(s) || o.sizeText) return ''; var e = E[0] || { c: [] }, st = at(s, e), d = dims(st, api); F.tall = 0; o.face(e, st, api, d[0], d[1]); return ', biggest letters or numbers ' + Math.round(F.tall) + ' mm high'; };
    /* o.sayInk: the size is a space with words in it, and without a background only the words are made. So say how big those are:
       [narrowest, widest, height] in mm, over the pieces of the list */
    var inked = function (s, api, E) {
      var Z = (E.length ? E : [{ c: [] }]).map(function (e) { var st = at(s, e), d = dims(st, api); return F.inked(function () { o.face(e, st, api, d[0], d[1]); }); }), big = function (i) { return Math.max.apply(null, Z.map(function (z) { return z[i]; })); };
      return [Math.min.apply(null, Z.map(function (z) { return z[0]; })), big(0), big(1)].map(Math.round);
    };
    var varied = function (E) { return E.some(function (e) { return e.over && ('sz_w' in e.over || 'size' in e.over); }); };
    var lastS = null;
    var base = function (s, api) {
      if (o.unit) return o.unit(s, api);
      var d = dims(s, api), a = d[0] * d[1] / 100;
      return isCut(s) ? Math.max(cut.min || o.minEach || .3, a * (cut.rate || .008)) * (api.colour(s.cutcol, 'oracal').premium ? 1.5 : 1) : Math.max(o.minEach || .3, a * (o.rate || .02) * mat(s)[0]);
    };
    /* cut vinyl never undercuts print: at least CUTUP times the dearest printed version of the same piece */
    var each = function (s, api) { var u = base(s, api); return isCut(s) ? Math.max(u, base(Object.assign({}, s, { style: CN[0], mat: dearest }), api) * CUTUP) : u; };
    /* rows that change a piece's size or material: the unit is the average of the pieces */
    var price = function (s, api) {
      lastS = s;
      var E = o.list ? list(s, api) : [];
      if (!E.some(function (e) { return e.over; })) return each(s, api);
      return E.reduce(function (t, e) { return t + each(at(s, e), api); }, 0) / E.length;
    };
    var cfg = {
      name: o.name, group: o.group, tiers: o.tiers || 'decal',
      facts: o.facts, tile: o.tile, steps: steps,
      /* a style or shape change can leave a size over its new limit: the core only re-clamps on typing */
      onSet: function (k, s, api, notes) {
        if (o.onSet) o.onSet(k, s, api, notes);
        steps.forEach(function (st) { if (st.t !== 'size' || (st.when && !st.when(s, api))) return; st.fields.forEach(function (f) { var id = st.id + '_' + f.k, m = valOf(f.max, s, api); if (s[id] > m) s[id] = m; }); });
      },
      list: list,
      qty: function (s, api) { return Math.max(1, (o.list ? list(s, api).length : (s.qty || 1)) * per(s)); },
      unit: price,
      check: function (s, api) {
        var E = list(s, api), out = o.list ? F.listCheck(o, s, api, E) : [];
        if (o.list && !blank(modeOf(o, s)) && !out.some(function (x) { return x.level === 'error'; })) {
          var seen = {}, d = []; E.forEach(function (e) { var k = e.c[0]; if (k && seen[k] && d.indexOf(k) < 0) d.push(k); seen[k] = 1; });
          if (d.length) out.push({ level: 'warn', msg: (d.length > 1 ? 'These appear twice: ' : 'This appears twice: ') + d.slice(0, 5).map(esc).join(', ') + '. We make the list exactly as given.' });
        }
        /* set-up rides on the first piece only while a piece costs less than the minimum */
        if (price(s, api) < cfg.minTotal) out.push({ level: 'info', msg: 'The price includes set-up on the first piece, so each extra piece adds less.' });
        return out.concat(o.check ? o.check(s, api, E) || [] : []);
      },
      meta: function (s, api) { var E = list(s, api), n = Math.max(1, E.length) * per(s), d = dims(s, api); return words(o.list ? n : (s.qty || 1) * per(s)) + ' · ' + (varied(E) ? 'sizes as listed' : o.sizeText ? o.sizeText(s, api) : Math.round(d[0]) + ' × ' + Math.round(d[1]) + ' mm' + tall(E, s, api)) + (isCut(s) ? ' · ' + CN[1].toLowerCase() + ', cut vinyl' : o.mats ? ' · ' + s.mat.toLowerCase() : ''); },
      props: function (s, api) {
        var E = list(s, api), d = dims(s, api), p = o.props ? o.props(s, api, E) : {};
        /* TOPQS: an editor with no props of its own sends its top questions as they are (2026-11-27: cab height, fault QR, fire door tags and others were losing them) */
        /* 2026-12-23: the questions after the list (o.mid: scannable code, arrow, font, corners, the line under every number) were being lost the same way */
        if (!o.props) (o.top || []).concat(o.mid || []).forEach(function (q) { var v = q && q.id ? s[q.id] : null; if (q && q.label && /^(text|textarea|chips|cards|font)$/.test(q.t) && (!q.when || q.when(s, api)) && v != null && String(v).trim() !== "" && p[q.label] === undefined) p[q.label] = Array.isArray(v) ? v.join(", ") : String(v); });
        if (cut) p.Style = s.style;
        if (ZK.length > 1 && !isCut(s) && !(o.sizeWhen && !o.sizeWhen(s, api))) p.Shape = s.size;
        p.Size = varied(E) ? 'As listed, line by line' : o.sizeText ? o.sizeText(s, api) : Math.round(d[0]) + ' x ' + Math.round(d[1]) + ' mm' + tall(E, s, api);
        if (o.sayInk && isCut(s) && !varied(E)) { var ink = inked(s, api, E.slice(0, 200)); p.Size += '. Words: about ' + (ink[1] - ink[0] > 2 ? ink[0] + ' to ' : '') + ink[1] + ' x ' + ink[2] + ' mm'; }
        if (isCut(s)) { var cc = api.colour(s.cutcol, 'oracal'); p['Vinyl colour'] = p['Vinyl colour'] || cc.name + (cc.code ? ' ' + cc.code : ''); }
        else {
          if (o.mats) p.Material = s.mat;
          (o.colours || []).forEach(function (c) { if (!c[4] || c[4](s)) { var k = api.colour(s[c[0]], c[3] || pal); p[c[1]] = k.name + (k.code ? ' ' + k.code : ''); } });
        }
        if (o.list) {
          /* list.say puts an entry into words when its own columns don't say it all. A comma list ends each line with ";", so it still reads when a screen runs the lines together */
          var txt = E.map(function (e) { return (o.list.say ? o.list.say(e, at(s, e)) : o.list.gen ? [e.c[0]] : e.c).concat((e.raw || []).map(function (r) { return colName(r[0]) + ': ' + r[1]; })).join(', '); }), all = txt.join('\n');
          p.Count = E.length + (per(s) > 1 ? ', with ' + per(s) + ' ' + (o.words || o.word + 's') + ' for each: ' + E.length * per(s) + ' in all' : '');
          if (txt.some(Boolean)) { if (all.length > 400) { p.First = txt[0]; p.Last = txt[txt.length - 1]; } p['Full list'] = all.length < 380 && all.indexOf(',') > -1 ? txt.join(';\n') : all; }
          var first = at(s, E[0]), url = o.codes ? o.codes(first) : '', id = E[0] && E[0].c[0];
          if (url && p['QR link']) p['QR link'] = url;
          if (url) p['QR codes'] = (!id ? 'The same on every one. It opens ' : E.length > 1 ? 'Each one is different: the link and then its own number. The first opens ' : 'Opens ') + F.link(url, id);
        }
        return p;
      },
      /* the first piece on a photo of where it goes: F.PHOTOS[key] (ve-designer-photos.js) = scene key,
         or { scene, fill: the piece is the whole surface, fit: share of the plane, at: [x, y] centre as
         shares of the plane, bare: no background shape (prints straight onto the item), bg and face:
         stand-ins for the designer's own, fx } */
      photo: function (s, api) {
        var p = o.photo || F.PHOTOS[key]; if (typeof p === 'function') p = p(s, api); if (typeof p === 'string') p = { scene: p };
        if (p && p.html) return p.html; var Z2 = p && VED.SCENES && VED.SCENES[p.scene]; if (!Z2 || !D.scene) return '';
        var d = dims(s, api), W = d[0], H = d[1], c = isCut(s), fill = p.fill && !c, E = list(s, api);
        var bg = p.bg ? p.bg(s, api) : bgOf(s, api), f = p.fit || (fill ? 1 : .86), a0 = p.at || [.5, .5], face = p.face || o.face;
        /* a scene with more than one plane shows the next entries on the others */
        var arts = Z2.planes.map(function (P, i) {
          var aw = P.aw || 600, ah = P.ah || 600, k = Math.min(aw * f / W, ah * f / H), e = E[i] || (i ? null : { c: [] }); if (!e) return '';
          return (fill ? '<rect width="' + aw + '" height="' + ah + '" fill="' + bg + '"/>' : '') + '<g transform="translate(' + (aw * a0[0] - W * k / 2).toFixed(1) + ' ' + (ah * a0[1] - H * k / 2).toFixed(1) + ') scale(' + k.toFixed(5) + ')">' + (c || fill || p.bare ? '' : F.shape(o.shape ? o.shape(s) : 'soft', W, H, bg)) + face(e, at(s, e), api, W, H, i) + '</g>';
        });
        return D.scene(p.scene, arts, { fx: c ? 'vinyl' : p.fx, tint: p.tint ? p.tint(s, api) : '' });
      },
      /* the first piece big, the second and the last small, so the run can be checked. A row's own
         columns reach its piece here: each one takes its own size, shape and colours. */
      draw: function (s, api) {
        var E = list(s, api), first = dims(at(s, E[0]), api), W = first[0], H = first[1], bg0 = bgOf(at(s, E[0]), api), light = false;
        var lit = o.light ? o.light(s, api) : null;   /* null, here and from o.scene: as usual */
        if (lit != null) light = lit;
        /* the stage only flips when the vinyl is too dark to see on the navy */
        else if (isCut(s)) light = D.isLight(api.colour(s.cutcol, 'oracal').hex);
        /* a dark plate would sink into the navy ground */
        else if (/^#/.test(bg0) && D.isLight(bg0)) light = true;
        var die = isCut(s) || o.shadow;
        var one = function (e, x, y, w, i) {
          var st = at(s, e), d = dims(st, api);
          return '<g' + (die ? ' filter="url(#veddie)"' : '') + '><g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (w / d[0]).toFixed(5) + ')">' + F.shape(isCut(s) ? 'none' : o.shape ? o.shape(st) : 'soft', d[0], d[1], bgOf(st, api)) + o.face(e || { c: [] }, st, api, d[0], d[1], i) + '</g></g>';
        };
        var out = D.frame(light) + (die ? DIE : ''), top = cut ? 40 : 20, n = (o.list ? Math.max(1, E.length) : (s.qty || 1)) * per(s);
        var own = o.scene ? o.scene(E, s, api, { one: one, dims: function (e) { return dims(at(s, e), api); }, light: light }) : null;
        if (own != null) out += own;
        else {
          var big = Math.min(460 / W, (E.length > 1 ? 225 - top : 300) / H), bw = W * big, bh = H * big;
          out += one(E[0], 300 - bw / 2, E.length > 1 ? top : Math.max(top, 190 - bh / 2), bw, 0);
          if (E.length > 1) {
            var y = top + bh + 22, pair = E.length > 2 ? [E[1], E[E.length - 1]] : [E[1]], sh = 0;
            pair.forEach(function (e, i) { var d = dims(at(s, e), api), sm = Math.min(190 / d[0], 82 / d[1]), sw = d[0] * sm; sh = Math.max(sh, d[1] * sm); out += one(e, pair.length === 1 ? 300 - sw / 2 : i ? 310 : 290 - sw, y, sw, i ? E.length - 1 : 1); });
            if (E.length > 3) out += D.note('· ' + (E.length - 3) + ' MORE IN BETWEEN ·', y + sh + 5 + 11 * D.big, light);
          }
        }
        var tag = !cut ? '' : isCut(s) ? tags[1] : tags[0], phone = D.big > 1.2;
        out += D.note(words(n).toUpperCase() + (isCut(s) ? ' · CUT VINYL, NO BACKGROUND' : o.note ? ' · ' + o.note(s, api) : phone && tag ? ' · ' + tag : ''), 390, light);
        /* which background is picked, in the corner where it can't be missed. A phone's picture has no room for a second line: the one below says it */
        if (cut && !phone) { var tw = tag.length * 6.7 + 22; out += '<rect x="10" y="10" width="' + tw + '" height="22" rx="11" fill="' + (isCut(s) ? '#E5E521' : 'rgba(0,16,46,.72)') + '"/><text x="' + (10 + tw / 2) + '" y="25" text-anchor="middle" fill="' + (isCut(s) ? '#0E1826' : '#EAF0FB') + '" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1" font-size="11">' + tag + '</text>'; }
        return out;
      }
    };
    /* cut-letter orders bill through the cut vinyl anchor, and the minimum (set-up on the first piece)
       goes up with them so a cut total never catches a printed one. The core reads both after unit(). */
    Object.defineProperty(cfg, 'anchor', { enumerable: true, get: function () { return lastS && isCut(lastS) ? 'cut' : o.anchor || 'print'; } });
    Object.defineProperty(cfg, 'minTotal', { enumerable: true, get: function () { return (o.minTotal || 15) * (lastS && isCut(lastS) ? CUTUP : 1); } });
    VED.register(key, cfg);
  };

  /* ================================================================
     FLEET AND VEHICLES
     ================================================================ */
  var GF = 'Delivery and fleet', T = F.T;
  F.group(GF);
  var FLEET = { modes: [RUN, LIST], cols: ['Fleet number', 'Registration'], rules: ['num', 'reg'], need: [true, false], pre: '', prePh: 'VAN ', n0: '101', nn: '3', ph: '101, AB12 CDE\n102, AB12 CDF\n115, KX70 HJU' };

  /* a form or page can have a link for each vehicle: the third column, or straight after the number */
  VED.RULES.reglink = [function (v) { return VED.RULES.reg[0](v) || VED.RULES.url[0](v); }, VED.RULES.reg[1]];
  var OWNLINK = { cols: ['Fleet number', 'Registration', 'Link'], rules: ['num', 'reglink', 'url'], need: [true, false, false], listHelp: 'One vehicle per line: its fleet number, then the registration and a QR link of its own if it has them, with commas between.',
    sample: [['101', 'AB12 CDE', 'https://brightbuild.co.uk/van-101'], ['102', 'AB12 CDF', ''], ['115', 'KX70 HJU', '']] };

  /* ---------- 1. Fleet numbers: cut vinyl numbers, or on a printed panel ---------- */
  var longest = function (E, i) { return E.reduce(function (a, e) { var t = e.c[i || 0] || ''; return t.length > a.length ? t : a; }, '') || '101'; };
  var fleetLine = function (s) { return String(s.line || '').trim(); };
  /* The tallest digits that still make one piece. Cut vinyl is 58 cm wide, with an extra line under the number it stops at 40. A panel is
     1.6 times as tall as its digits, 2.05 times with the extra line (dims below), and is laminated, so it stays within 74 cm */
  var PANEL = [1.6, 2.05], tallest = function (s) { var L = fleetLine(s) ? 1 : 0; return F.isCut(s) ? (L ? 40 : CUT) : Math.floor(VED.LIMITS.laminate / PANEL[L]); };
  var roofs = function (s) { var t = tallest(s); return ['30 cm', Math.min(45, t) + ' cm'].concat(t > 57 ? '58 cm' : []); }, roofH = function (s) { return Math.min(parseInt(s.rh, 10), tallest(s)); };
  /* Reflective comes in six colours, and where it goes decides which of them: only red on the back, all but red on the front, any of the
     six on the doors and the roof. DOORS: the doors in reflective, every other place in standard vinyl.
     vinyl() = one place of one vehicle: [its colour, does it reflect] */
  var REFL = ['White', 'Yellow', 'Orange', 'Red', 'Green', 'Traffic Blue'], PLAIN = 'Standard vinyl', SHINE = 'Reflective', DOORS = 'Reflective on the doors only', REAR = 'Red, reflective', SAMEBACK = 'Same colour, standard vinyl';
  var RULE = VED.REFLECT = 'On the back a reflective marking may only be red. On the front it must never be red: use white.';
  var isDoor = function (p) { return / door$/.test(p); }, has = function (s, p) { return s.pos.indexOf(p) > -1; }, sidesOf = function (P) { return P.filter(function (p) { return isDoor(p) || p === 'Roof'; }); };
  var vinyl = function (s, p) { return s.film !== SHINE ? [s.cutcol, s.film === DOORS && isDoor(p)] : p !== 'Back' ? [p === 'Bonnet' ? s.front : s.cutcol, true] : s.rear === SAMEBACK && sidesOf(s.pos).length ? [s.cutcol, false] : ['Red', true]; };
  /* the answers for one vehicle: a colour in its own line of the list is for the bonnet too, unless it is red */
  var mine = function (s, e) { var c = e && e.over && e.over.cutcol; return c && c !== 'Red' ? Object.assign({}, s, e.over, { front: c }) : F.at(s, e); };
  /* its places by colour: [[colour, [places]]], and places in words: "doors and bonnet" */
  var SPOTS = ['Driver door', 'Passenger door', 'Back', 'Bonnet', 'Roof'], byColour = function (s) { return SPOTS.filter(function (p) { return has(s, p); }).reduce(function (G, p) { var v = vinyl(s, p)[0], g = G.filter(function (x) { return x[0] === v; })[0]; if (g) g[1].push(p); else G.push([v, [p]]); return G; }, []); };
  var spots = function (P) { var n = P.filter(isDoor).length; return (n ? [n > 1 ? 'doors' : 'door'] : []).concat(P.filter(function (p) { return !isDoor(p); }).map(function (p) { return p.toLowerCase(); })).join(', ').replace(/, ([^,]*)$/, ' and $1'); };
  /* what a line of their list (o = its own columns) asks for and can't be made: a colour reflective doesn't come in, or one that may not reflect on the only place in that line */
  var wrong = function (s, o) {
    var R = s.pos.filter(function (p) { return vinyl(s, p)[1]; }), none = R.map(function (p) { return vinyl(s, p)[0]; }).filter(function (c) { return REFL.indexOf(c) < 0; })[0];
    return none ? 'reflective doesn’t come in ' + none + '. Write ' + sixOf() + ' in that line.' : o.cutcol === 'Red' && s.pos.length === 1 && R[0] === 'Bonnet' ? 'on the front a reflective marking must never be red. Write White or Standard vinyl in that line.' :
      o.cutcol && o.cutcol !== 'Red' && s.pos.length === 1 && R[0] === 'Back' ? 'on the back a reflective marking may only be red. Write Red or Standard vinyl in that line.' : '';
  };
  /* reflective has names of its own, and no numbers: those are the standard vinyl's */
  var called = function (c) { return c === 'Traffic Blue' ? 'Blue' : c; }, asShine = function (c, s) { return s.film === PLAIN ? null : { name: called(c.name), hex: c.hex }; };
  var sixOf = function () { return REFL.map(called).join(', ').replace(/, ([^,]*)$/, ' or $1'); };
  /* a step that shows when the page, or a line of their list, asks for it */
  var asked = function (test) { return function (s, api) { return F.isCut(s) && (test(s.film, s.pos) || (s.nums !== RUN && fleetOf(s, api).some(function (e) { var o = e.over; return !!o && test(o.film || s.film, o.pos || s.pos); }))); }; };
  var onBack = asked(function (f, P) { return f === SHINE && P.indexOf('Back') > -1; });
  /* a button in a message. In a box of its own, or the page puts the picture of the vinyl choice in it; the comma stays with it */
  var tap = function (id, v, t, end) { return '<span style="white-space:nowrap"><button type="button" class="ved-link" data-set="' + id + '" data-v="' + v + '">' + t + '</button>' + end + '</span>'; };
  /* their list can have the regs in it already */
  var fleetOf = function (s, api) { return VED.products['fleet-numbers'].list(s, api); };
  var fleetRegs = function (s, api) { var E = fleetOf(s, api), n = E.filter(function (e) { return String(e.c[1] || '').trim(); }).length; return !n ? '' : n < E.length ? 'We have ' + n + ' of the ' + E.length + ' regs from your list. Add the others there if you can.' : 'We have ' + (n > 1 ? 'every reg' : 'the reg') + ' from your list.'; };
  F.register('fleet-numbers', {
    name: 'Fleet number stickers', group: GF, anchor: 'print', word: 'vehicle',
    facts: 'Fleet numbers for the whole fleet in one order · cut vinyl with no background, or on a printed panel · doors, back, bonnet and roof · numbered in order or from your fleet list · from £15 for one vehicle, one place, on a printed panel',
    tile: 'Numbers for vans, trucks, trailers and plant, on every side',
    list: FLEET,
    /* reflective comes in six colours: change one it doesn't come in, to a dark one for a dark one, and say so */
    onSet: function (k, s, api, notes) {
      if (roofs(s).indexOf(s.rh) < 0) s.rh = roofs(s)[1];
      notes.cutcol = ''; if (s.film === PLAIN || REFL.indexOf(s.cutcol) > -1) return;
      var was = s.cutcol; s.cutcol = D.lum(api.colour(was, 'oracal').hex) < 110 ? 'Traffic Blue' : 'White';
      notes.cutcol = 'Reflective doesn’t come in ' + was + ', so this is now ' + called(s.cutcol) + '. Pick another if you like.';
    },
    cut: { cut: true, col: 'Black', only: function (s) { return s.film === PLAIN ? null : REFL; }, as: asShine, also: { blue: 'Traffic Blue' }, eg: ['', 'White', 'Traffic Blue'], when: asked(function (f, P) { return f !== SHINE || sidesOf(P).length > 0; }),
      ask: function (s) { var P = sidesOf(s.pos); return s.film === SHINE && P.length && P.length < s.pos.length ? 'Colour on the ' + spots(P) : ''; }, withText: 'The number printed on a panel in your colours, rounded corners', noText: 'Just the number, cut from one colour of vinyl, so the vehicle shows around it' },
    mid: [
      { t: 'chips', id: 'pos', label: 'Where on each vehicle', multi: true, v: ['Driver door', 'Passenger door'], opts: SPOTS, help: 'One number is made for every place you pick, and each place adds to the price. Roof numbers are read from CCTV and the air, so they are made bigger.' },
      { t: 'size', id: 'h', label: 'Number height', fields: [{ k: 'h', l: 'Height', v: 15, min: 3, max: tallest, why: function (s) { return F.isCut(s) ? 'the tallest we cut' + (fleetLine(s) ? ' with an extra line under it' : '') : 'the tallest that fits on one of our panels'; } }], help: function (s) { return 'Height of the digits on the doors, back and bonnet. ' + (F.isCut(s) ? 'Up to 58 cm, or 40 cm with an extra line.' : 'On a panel up to ' + tallest({ style: s.style }) + ' cm, or ' + tallest({ style: s.style, line: 'x' }) + ' cm with an extra line.'); } },
      { t: 'chips', id: 'rh', label: 'Roof number height', v: '45 cm', opts: roofs, when: function (s) { return s.pos.indexOf('Roof') > -1; } },
      { t: 'font', id: 'font', label: 'Font', v: 'Archivo Black' },
      { t: 'text', id: 'line', label: 'Extra line', opt: true, v: '', max: 30, ph: 'BRIGHT BUILD LTD', help: 'Under every number, a third of its height: a company name, depot or “FLEET NO.”. Leave blank for the number only.' },
      { t: 'chips', id: 'film', label: 'Vinyl', v: PLAIN, opts: function (s) { return [PLAIN, SHINE].concat(s.film === DOORS || (s.pos.some(isDoor) && !s.pos.every(isDoor)) ? DOORS : []); }, when: function (s) { return F.isCut(s); }, help: 'Reflective lights up in headlights and torchlight, easy to read at night and on CCTV. White, yellow, orange, red, green or blue.' },
      { t: 'info', when: asked(function (f) { return f !== PLAIN; }), html: RULE }
    ],
    colours: [['bg', 'Panel colour', 'White'], ['ink', 'Number colour', 'Black']],
    /* the back on its own is always red, so there is one choice and no state that can go stale */
    end: [
      { t: 'chips', id: 'rear', label: 'Colour on the back', v: REAR, row: false, opts: [REAR, SAMEBACK], when: function (s, api) { return sidesOf(s.pos).length > 0 && onBack(s, api); } },
      { t: 'chips', id: 'rear1', label: 'Colour on the back', v: REAR, row: false, opts: [REAR], when: function (s, api) { return !sidesOf(s.pos).length && onBack(s, api); }, help: 'Another colour on the back? Pick standard vinyl above.' },
      { t: 'colour', id: 'front', label: 'Colour on the bonnet', v: 'White', row: false, as: asShine, only: function () { return REFL.filter(function (c) { return c !== 'Red'; }); }, when: asked(function (f, P) { return f === SHINE && P.indexOf('Bonnet') > -1; }) },
      { t: 'vehicle', id: 'veh', many: function (s, api) { return fleetOf(s, api).length; }, got: fleetRegs }],
    /* mm: the number, the extra line under it, and a margin all round */
    dims: function (s, api) {
      var h = s.h_h, t = longest(F.entries(this, s, api)), L = fleetLine(s), w = Math.max(D.runCm(t, s.font, h), L ? D.runCm(L, 'Barlow', h * .3) : 0);
      return [Math.max(w * 10 + h * 6, h * 14), h * 10 * PANEL[L ? 1 : 0]];
    },
    shape: function () { return 'soft'; },
    unit: function (s, api) {
      var t = longest(F.entries(this, s, api)), L = fleetLine(s), cut = F.isCut(s), self = this, rh = roofH(s);
      var one = function (h) {
        if (!cut) { var d = self.dims(s, api), k = h / s.h_h; return Math.max(4, d[0] * d[1] * k * k / 100 * .007); }
        return Math.max(2, (D.runCm(t, s.font, h) * h + (L ? D.runCm(L, 'Barlow', h * .3) * h * .3 : 0)) * .012);
      };
      return Math.max(4, s.pos.reduce(function (a, p) { return a + one(p === 'Roof' ? rh : s.h_h) * (cut && vinyl(s, p)[1] ? 1.35 : 1); }, 0) * (cut && s.film !== SHINE && api.colour(s.cutcol, 'oracal').premium ? 1.5 : 1));
    },
    check: function (s, api, E) {
      var out = s.pos.length ? [] : [{ level: 'error', msg: 'Pick at least one place for the number.' }];
      var d = this.dims(s, api), wide = (F.isCut(s) ? d[0] - s.h_h * 6 : d[0]) / 10, doors = s.pos.some(isDoor);
      if (!E.length) wide = 0;
      if (!F.isCut(s) && wide > 300) out.push({ id: 'h', near: true, level: 'error', msg: 'This panel comes out ' + Math.round(wide) + ' cm wide. We make them up to 300 cm online. Make the digits smaller, or the line shorter.' });
      else if (doors && wide > 100) out.push({ id: 'h', near: true, level: 'info', msg: (F.isCut(s) ? 'The longest number comes out ' : 'Each panel comes out ') + Math.round(wide) + ' cm wide, more than most van doors. Measure the door first.' });
      /* a line of their list can have its own places, vinyl and colour */
      var no, row = F.isCut(s) && E.filter(function (e) { var w = !no && e.over && wrong(mine(s, e), e.over); if (w) no = w; return w; })[0];
      if (row) out.push({ id: s.nums === F.UP ? 'listfile' : 'list', near: true, level: 'error', msg: 'Line ' + row.line + ' of your list: ' + no });
      if (F.isCut(s) && s.film === SHINE && (has(s, 'Roof') || has(s, 'Bonnet'))) out.push({ id: 'film', near: true, level: 'info', msg: 'Reflective is made for upright panels, so on a roof or bonnet it won’t last as long. Better: ' + (s.pos.some(isDoor) ? tap('film', DOORS, 'reflective on the doors only', ',') + ' the rest in standard vinyl.' : tap('film', PLAIN, 'standard vinyl', '.')) });
      if (F.isCut(s) && s.pos.some(function (p) { var v = vinyl(s, p); return v[1] && REFL.indexOf(v[0]) < 0; })) out.push({ level: 'error', msg: 'Reflective vinyl comes in ' + sixOf() + '. Pick one of those for the vinyl colour.' });
      return out;
    },
    sizeText: function (s, api) { var d = F.isCut(s) ? null : this.dims(s, api); return s.h_h * 10 + ' mm digits' + (d ? ' on a panel ' + Math.round(d[0]) + ' × ' + Math.round(d[1]) + ' mm' : '') + (s.pos.indexOf('Roof') > -1 ? ', roof ' + roofH(s) * 10 + ' mm' : ''); },
    note: function (s) { return s.pos.length + ' NUMBER' + (s.pos.length === 1 ? '' : 'S') + ' PER VEHICLE'; },
    /* how tall the letters of the extra line are drawn, in mm */
    lineCap: function (s, api) { var L = fleetLine(s); return L ? Math.min(s.h_h * 3, this.dims(s, api)[0] * .86 / (D.measure(L, 'Barlow', 100) / 100) * D.cap('Barlow')) : 0; },
    props: function (s, api, E) {
      var n = E.length * s.pos.length, self = this, roofed = function (st) { return roofH(st) / st.h_h; }, sides = function (st) { return st.pos.some(function (p) { return p !== 'Roof'; }); };
      /* every number the same? Then once. A line of their list can have its own height, font, places or background: then each size and the numbers it is for */
      var by = function (f) {
        var K = [], G = {}, A = E.length ? E : [{ c: [] }]; A.forEach(function (e) { var v = f(mine(s, e)); if (!v) return; if (!G[v]) { G[v] = []; K.push(v); } G[v].push(e.c[0]); });
        return K.length === 1 && G[K[0]].length === A.length ? K[0] + (A.length > 1 ? ', the same for every number' : '') : K.map(function (v) { return v + ' for ' + G[v].join(', '); }).join('; ');
      };
      /* the colour, place by place where they differ. Reflective has no code: the code is the standard vinyl's */
      var tint = function (st) {
        var G = byColour(st), R = st.pos.filter(function (p) { return vinyl(st, p)[1]; }).length, n = st.cutcol, code = (R && called(n) !== n ? n + ' ' : '') + api.colour(n, 'oracal').code;
        return G.map(function (g) { return (R ? called(g[0]) : g[0]) + (G.length > 1 ? ' on the ' + spots(g[1]) : ''); }).join(', ') + (!R ? ' ' + code : R < st.pos.length ? ' (the standard one is ' + code + ')' : '');
      };
      var shiny = F.isCut(s) && (E.length ? E : [{}]).some(function (e) { var o = e.over || {}; return (o.film || s.film) !== PLAIN; });
      var panel = function (st, k) { var d = self.dims(st, api); return d.map(function (v) { return Math.round(+(v * k).toFixed(2)); }).join(' x '); }, size = by(function (st) { return !F.isCut(st) && sides(st) ? panel(st, 1) : ''; }), roof = by(function (st) { return !F.isCut(st) && has(st, 'Roof') ? panel(st, roofed(st)) : ''; });
      return { Positions: s.pos.join(', ') + (n > 1 ? ' (' + n + ' numbers in all)' : ''), 'Digit height (mm)': s.h_h * 10, 'Roof digit height (mm)': s.pos.indexOf('Roof') > -1 ? roofH(s) * 10 : '', Font: s.font, 'Panel size (mm)': size, 'Roof panel size (mm)': roof, Material: size || roof ? 'Printed vinyl, rounded corners' : '', 'Extra line': fleetLine(s),
        'Extra line letter height (mm)': by(function (st) { var h = self.lineCap(st, api); return h ? (sides(st) ? Math.round(h) : '') + (has(st, 'Roof') ? (sides(st) ? ', on the roof ' : 'on the roof ') + Math.round(h * roofed(st)) : '') : ''; }), Vinyl: !F.isCut(s) ? '' : s.film === DOORS ? 'Reflective on the doors, standard vinyl on every other place' : s.film === SHINE && has(s, 'Back') && !vinyl(s, 'Back')[1] ? 'Reflective, standard vinyl on the back' : s.film,
        'Vinyl colour': !shiny ? '' : E.some(function (e) { return e.over; }) ? by(tint) : tint(s) };
    },
    light: function (s, api) { return F.isCut(s) && s.film === SHINE ? byColour(s).length < 2 && D.isLight(api.colour(vinyl(s, s.pos[0])[0], 'oracal').hex) : null; },
    /* reflective in two or three colours: the first vehicle's number in each, on a ground it shows on, with where it goes */
    scene: function (E, s, api, c) {
      var e = E[0], G = F.isCut(s) && s.film === SHINE ? byColour(mine(s, e)) : [], n = G.length, d = c.dims(e), w = (568 - 12 * (n - 1)) / n, pw = Math.min(w - 32, 130 * d[0] / d[1]);
      var say = G.map(function (g) { return [spots(g[1]).toUpperCase(), called(g[0]).toUpperCase()]; }), px = Math.min.apply(null, [].concat.apply([], say).map(function (t) { return 15 * (w - 28) / D.wide(t, 15 * D.big); }).concat(15));
      return n < 2 ? null : G.map(function (g, i) {
        var x = 16 + i * (w + 12), lit = D.isLight(api.colour(g[0], 'oracal').hex), y = 250;
        return '<rect x="' + x + '" y="52" width="' + w + '" height="270" rx="10" fill="' + (lit ? '#EEF2FA' : '#001B4E') + '"/>' + c.one(e, x + (w - pw) / 2, 148 - pw * d[1] / d[0] / 2, pw, g[1][0]) + D.note(say[i][0], y, lit, x + w / 2, px) + D.note(say[i][1], y + 21 * D.big, lit, x + w / 2, px);
      }).join('');
    },
    /* p = the place it is drawn for, else its first */
    face: function (e, s, api, W, H, p) {
      var nh = s.h_h * 10, L = fleetLine(s), ink = F.isCut(s) ? api.colour(vinyl(mine(s, e), typeof p === 'string' ? p : s.pos[0])[0], 'oracal').hex : F.ink(s, api, 'ink'), cy = L ? H / 2 - nh * .32 : H / 2;
      return T(W / 2, cy, e.c[0] || '101', W * .86, nh, ink, s.font) + (L ? T(W / 2, cy + nh * .5 + nh * .42, L, W * .86, nh * .3, ink, 'Barlow') : '');
    }
  });

  /* ---------- 2. How's my driving?, a ready notice, or the customer's own words ---------- */
  var driveQR = function (s) { return s.qr !== 'No QR' && !F.isCut(s); };
  var DRIVE = 'How’s my driving?', OWN = 'My own words', SPEED = 'Speed limited to …', BLACK = 'Archivo Black', NOTICES = {}, drive = { say: DRIVE, nums: RUN };
  NOTICES['Blind spot, take care'] = ['BLIND SPOT', 'TAKE CARE']; NOTICES['No tools left in this vehicle overnight'] = ['NO TOOLS LEFT', 'IN THIS VEHICLE', 'OVERNIGHT']; NOTICES['Dash cam recording'] = ['DASH CAM', 'RECORDING'];
  NOTICES[SPEED] = []; NOTICES['Tail lift, keep clear'] = ['TAIL LIFT', 'KEEP CLEAR']; NOTICES['Frequent stops'] = ['FREQUENT', 'STOPS']; NOTICES[OWN] = [];
  var saying = function (k) { return function (s) { return s.say === k; }; }, isNotice = function (s) { return !!NOTICES[s.say]; };
  /* words on n rows, as even as they go: the narrowest width that still gives n rows */
  var evenly = function (t, n) {
    var W = String(t || '').trim().split(/\s+/), len = function (x) { return D.measure(x, BLACK, 100); }, lo = 0, hi = len(W.join(' ')), i, m;
    var fill = function (lim) { return W.reduce(function (a, w) { var l = a.length - 1; if (l < 0 || len(a[l] + ' ' + w) > lim) a.push(w); else a[l] += ' ' + w; return a; }, []); };
    lo = Math.max.apply(null, W.map(len)); for (i = 0; i < 14; i++) { m = (lo + hi) / 2; if (fill(m).length > n) lo = m; else hi = m; }
    return fill(hi);
  };
  /* a notice as big as it goes in w x h: { rows, size of each row against the first, cap: height of a capital in mm } */
  var notice = function (s, w, h) {
    var c = D.cap(BLACK), sized = function (R, k) {
      var low = R.some(function (r) { return /[^A-Z0-9 .&’'-]/.test(r); }), gap = low ? .65 : .5, sum = R.reduce(function (t, r, i) { return t + (k[i] || 1); }, low ? .25 : 0) + gap * (R.length - 1);   /* small letters and accents need more air, and room for a tail under the last row */
      return { rows: R, k: k, gap: gap, sum: sum, cap: Math.min(h / sum, Math.min.apply(null, R.map(function (r, i) { return c * w / ((k[i] || 1) * D.measure(r, BLACK, 100) / 100); }))) };
    };
    if (s.say === SPEED) return sized(['SPEED LIMITED TO', String(s.mph || '62').trim() + ' MPH'], [1, 2.4]);
    if (s.say !== OWN) return sized(NOTICES[s.say], []);
    return [1, 2, 3, 4].map(function (n) { return sized(evenly(s.own || 'YOUR WORDS', n), []); }).reduce(function (a, b) { return b.cap > a.cap * 1.02 ? b : a; });
  };
  /* where the words go: all of the sticker, or what the QR code leaves */
  var driveBox = function (s, W, H) { var q = driveQR(s), qs = Math.min(H * .72, W * .3), qx = W - qs - H * .1, tw = q ? qx - W * .08 : W * .92; return { q: q, qs: qs, qx: qx, tw: tw, cx: q ? W * .04 + tw / 2 : W / 2 }; };
  var underIt = function (e, s) { return [s.small, e.c[0]].filter(function (t) { return String(t || '').trim(); }).join(' · '); };
  F.register('drive-stickers', {
    name: 'How’s my driving? stickers', group: GF, word: 'sticker',
    facts: 'Rear stickers with your phone number and each vehicle’s own fleet number, a ready notice, or your own words · printed, or cut vinyl letters with no background · QR code optional',
    tile: 'With each van’s own number, or a notice in your words',
    /* row: false = one choice for the whole order, not a column of their list */
    first: [{ t: 'chips', id: 'say', ask: 'What should it say?', label: 'Message', free: true, row: false, v: DRIVE, opts: [DRIVE].concat(Object.keys(NOTICES)), help: function (s) { return 'A notice, not an approval: it doesn’t show that a vehicle meets any scheme.' + (isNotice(s) ? ' If a contract asks for a certain sign, check its size and wording first.' : ''); } }],
    top: [
      { t: 'text', id: 'head', label: 'Heading', v: 'HOW’S MY DRIVING?', max: 24, when: saying(DRIVE) },
      { t: 'text', id: 'phone', label: 'Phone number', v: '', max: 20, ph: '0800 123 4567', req: true, reqName: 'the phone number', rule: 'phone', when: saying(DRIVE) },
      { t: 'text', id: 'web', label: 'Website', opt: true, v: '', max: 30, ph: 'brightbuild.co.uk', rule: 'web', when: saying(DRIVE) },
      { t: 'text', id: 'mph', label: 'Speed in mph', v: '', demo: '62', ph: '62', max: 2, req: true, reqName: 'the speed', row: false, when: saying(SPEED), help: 'From 20 to 70.' },
      { t: 'text', id: 'own', label: 'Your words', v: '', demo: 'DRIVER CARRIES NO CASH', ph: 'DRIVER CARRIES NO CASH', max: 60, req: true, reqName: 'your words', row: false, when: saying(OWN), help: 'We print it exactly as you type it, on up to four rows.' },
      { t: 'text', id: 'small', label: 'Small line under it', opt: true, v: '', ph: 'KERVO · 07123 456 789', max: 40, row: false, when: isNotice, help: 'Your name, phone number or website.' }
    ],
    /* a notice is the same on every vehicle, so it starts without fleet numbers, as many as there were. Back to How’s my driving?: the numbers come back */
    onSet: function (k, s, api) {
      if (k !== 'say' || s.say === drive.say) return;
      if (!isNotice(s)) s.nums = drive.nums;
      else if (drive.say === DRIVE) { drive.nums = s.nums; s.nn = String(F.entries(this, s, api).length || 3); s.nums = NONE; }
      drive.say = s.say;
    },
    cut: { col: 'Black', rate: .01, min: 3, noText: 'Just the words and numbers, cut from one colour of vinyl, no QR code' },
    mid: [
      { t: 'chips', id: 'qr', label: 'QR code', v: 'No QR', opts: ['No QR', 'Add a QR code'], when: function (s) { return !F.isCut(s); }, help: 'Optional. Printed stickers only.' },
      { t: 'text', id: 'url', label: 'QR link', v: '', max: 200, ph: 'https://brightbuild.co.uk/feedback', rule: 'url', when: driveQR, help: function (s) { return s.nums === NONE ? 'Every code opens this link.' : 'The fleet number is printed on every sticker. The code also adds it to the link (…`?id=VAN 12`), which only helps if your page reads it. Does each vehicle have its own link? Put those in your list.'; } }
    ],
    list: Object.assign({}, FLEET, OWNLINK, { modes: [RUN, LIST, NONE], label: 'Fleet numbers', help: function (s) { return isNotice(s) ? 'No numbers: every sticker is the same. With numbers, each vehicle’s own one stands small under the words.' : 'No numbers: every sticker is the same, without the “Quote 101” line.'; } }),
    sizes: { 'Standard': [300, 150] }, widths: { min: 15, max: 58, cm: true }, sayInk: true,
    mats: { 'Outdoor vinyl, laminated': [1, 'Made for outdoors'], 'Magnetic': [1.6, 'Moves between vehicles'] },
    colours: [['bg', 'Background', 'Safety Yellow'], ['ink', 'Text', 'Black']],
    rate: .012, minEach: 3,
    check: function (s, api, E) {
      var out = E.some(function (e) { var st = F.at(s, e); return driveQR(st) && !String(st.url).trim() && !F.own(e); }) ? [{ level: 'error', msg: 'Add the link for the QR code, or pick No QR.' }] : [];
      if (!isNotice(s)) return out;
      if (s.say === SPEED && String(s.mph).trim() && !(/^\d+$/.test(String(s.mph).trim()) && +s.mph >= 20 && +s.mph <= 70)) out.push({ id: 'mph', near: true, level: 'error', msg: 'Enter a whole number from 20 to 70.' });
      var W = s.sz_w * 10, H = W / 2, b = driveBox(s, W, H), t = underIt(E[0] || { c: [] }, s), cap = notice(s, b.tw, H * (t ? .62 : .78)).cap, low = Math.min(H * .085, D.cap('Barlow') * b.tw / (D.measure(t, 'Barlow', 100) / 100));
      if (cap < 10) out.push({ id: s.say === OWN ? 'own' : 'sz', near: true, level: 'warn', msg: 'Your words come out about ' + Math.max(1, Math.round(cap)) + ' mm tall, too small to read from the vehicle behind. Use fewer words or a wider sticker.' });
      else if (t && low < (F.isCut(s) ? 8 : 4)) out.push({ id: 'small', near: true, level: 'warn', msg: 'The small line comes out about ' + Math.max(1, Math.round(low)) + ' mm tall' + (F.isCut(s) ? ', and loose letters that small are hard to put on. Pick With background, a wider sticker, or leave it out.' : ', too small to read. Use fewer words or a wider sticker.') });
      return out;
    },
    codes: function (s) { return driveQR(s) ? s.url : ''; },
    props: function (s) {
      var n = isNotice(s), b = n && driveBox(s, 200, 100), R = n && notice(s, b.tw, String(s.small || '').trim() || s.nums !== NONE ? 62 : 78).rows;
      var thin = n ? (underIt({ c: [s.nums === NONE ? '' : '1'] }, s) ? ['the small line'] : []) : (s.nums === NONE ? [] : ['the Quote line']).concat(String(s.web || '').trim() ? 'the website' : []);
      return { Words: n ? R.join(' ') : '', 'On rows': n && R.length > 1 ? R.join(' / ') : '', 'Small line under it': n ? String(s.small || '').trim() : '', Heading: n ? '' : s.head, Phone: n ? '' : s.phone, Website: n ? '' : s.web, 'QR link': driveQR(s) && String(s.url).trim() ? s.url + (s.nums === NONE ? '' : ' (+ ?id=fleet number)') : '', Font: F.isCut(s) ? BLACK + (thin.length ? ', ' + thin.join(' and ') + ' in Barlow Condensed Bold' : '') : '' };
    },
    face: function (e, s, api, W, H) {
      var ink = F.ink(s, api, 'ink'), b = driveBox(s, W, H), q = b.q, qs = b.qs, qx = b.qx, tw = b.tw, cx = b.cx;
      drive.say = s.say;
      if (isNotice(s)) {
        var t = underIt(e, s), N = notice(s, tw, H * (t ? .62 : .78)), y = H * (t ? .42 : .5) - N.cap * N.sum / 2;
        return N.rows.map(function (r, i) { var h = N.cap * (N.k[i] || 1), o = F.T(cx, y + h / 2, r, tw * 1.01, h, ink, BLACK); y += h + N.cap * N.gap; return o; }).join('') + F.T(cx, H * .86, t, tw, H * .085, ink) + (q ? F.qr(qx, (H - qs) / 2, qs, F.codeOf(e, s.url), '#111418') : '');
      }
      return F.rows([[.18, .13, s.head, 'Archivo Black'], [.44, .17, 'CALL ' + (s.phone || '0800 123 4567'), 'Archivo Black'], [.7, .15, s.nums === NONE ? '' : 'QUOTE ' + (e.c[0] || 'VAN 101')], [.88, .08, s.web]], cx, tw, 0, H, ink) + (q ? F.qr(qx, (H - qs) / 2, qs, F.codeOf(e, s.url), '#111418') : '');
    }
  });

  /* ---------- 3. Vehicle check QR tags ---------- */
  F.register('vehicle-check-qr', {
    name: 'Vehicle check QR stickers', group: GF, word: 'sticker',
    facts: 'A QR sticker in every cab that opens your daily walkaround or defect form · the fleet number on every sticker, or leave the numbers off',
    tile: 'Daily check QR codes, one per vehicle',
    top: [
      { t: 'text', id: 'url', label: 'Your check form link', v: '', max: 200, ph: 'https://forms.office.com/…', req: function (s, api) { var E = VED.products['vehicle-check-qr'].list(s, api); return !E.length || !E.every(F.own); }, reqName: 'the link to your check form', rule: 'url', help: function (s) { return s.nums === F.NONE ? 'Every sticker opens this link.' : 'The fleet number is printed on every sticker. The code also adds it to the link (…`?id=VAN 12`), which only helps if your form reads it. Google Forms doesn’t, so ask for the vehicle in your form. Does each vehicle have its own link? Put those in your list.'; } },
      { t: 'text', id: 'cta', label: 'Heading', v: 'DAILY WALKAROUND CHECK', max: 28 },
      { t: 'text', id: 'biz', label: 'Company name', opt: true, v: '', max: 30, ph: 'Bright Build Ltd' }
    ],
    list: Object.assign({}, FLEET, OWNLINK, { modes: [RUN, LIST, F.NONE], label: 'Fleet numbers', help: 'No numbers: every sticker is the same, with no number printed on it.' }),
    sizes: { 'Standard': [70, 100] }, widths: { min: 50, max: 150 },
    mats: { 'Laminated vinyl': [1, 'Dashboard or door frame'] },
    colours: [['bg', 'Heading band', 'Navy', 'print', function (s) { return !!String(s.cta).trim(); }]],
    bg: function () { return '#FFFFFF'; }, rate: .04, minEach: .8, codes: function (s) { return s.url; },
    face: function (e, s, api, W, H) {
      /* without a heading there is no band, and the code moves up into its place */
      var acc = api.colour(s.bg, 'print').hex, n = e.c[0] || '', q = W * (n ? .7 : .78), o = F.band(s.cta, W, H * .18, H, acc), y = o ? H * .22 : H * .12;
      o += T(W / 2, H * .09, s.cta, W * .88, H * .06, F.inkOn(acc), 'Barlow') + F.qr((W - q) / 2, y, q, F.codeOf(e, s.url));
      return o + (n ? T(W / 2, y + q + H * .07, n, W * .8, H * .07, '#111418', 'Archivo Black') : '') + T(W / 2, H * .93, [F.word(e, 1), s.biz].filter(Boolean).join(' · '), W * .86, H * .035, '#4A4F54', 'Barlow');
    }
  });

  /* ---------- 4. Cab height notices ---------- */
  var feet = function (m) { var i = Math.ceil(m / .0254 - .01);   /* up to the next inch, never down: the notice must not say lower than the vehicle is */ return Math.floor(i / 12) + ' ft ' + (i % 12) + ' in'; };
  var height = function (e, s) { var v = parseFloat(String(e.c[1] || s.m).replace(',', '.')); return v > 0 && v < 10 ? v : 0; };
  /* "11 ft 10 in" on one line, the figures h tall, ft and in half of that. Construction and Use Regulations 1986, regulation 10:
     over 3 m the notice is in feet and inches, or feet and inches and metres, and the feet and inches figures are 40 mm tall or more */
  var tallFeet = function (x, y, m, w, h, ink) {
    var P = feet(m).split(' '), Q = [1, .5, 1, .5], G = [.1, .28, .1, 0], cap = D.cap('Anton'), wide = function (i) { return D.measure(P[i], 'Anton', 100) / 100 * h * Q[i] / cap + G[i] * h; },
      k = Math.min(1, w / (wide(0) + wide(1) + wide(2) + wide(3))), at; h *= k; at = x - (wide(0) + wide(1) + wide(2) + wide(3)) / 2;
    return P.map(function (t, i) { var o = T(at, y + h * (1 - Q[i]) / 2, t, w, h * Q[i], ink, 'Anton', 'start'); at += wide(i); return o; }).join('');
  };
  F.register('cab-height', {
    name: 'Vehicle height stickers', group: GF, word: 'sticker',
    facts: 'The height notice for the cab, in feet and inches with metres · figures over 40 mm tall, as the rule for vehicles over 3 m asks · one height, or each vehicle’s own from your list',
    tile: 'Height notices for the cab, in feet and inches with metres',
    top: [
      { t: 'info', html: 'Most vehicles over 3 m tall need their travelling height shown in the cab in feet and inches, in figures at least 40 mm tall. Measure with the body, load and any roof kit fitted, and never round down.' },
      { t: 'text', id: 'm', label: 'Travelling height in metres', v: '', demo: '3.60', ph: '3.60', max: 5, rule: 'metres', reqName: 'the travelling height', help: 'Used for every sticker, unless your list gives each vehicle its own height.',
        req: function (s, api) { return VED.products['cab-height'].list(s, api).some(function (e) { return !e.c[1]; }); } }   /* not asked for when every line has its own */
    ],
    list: { modes: [SAME, LIST], label: 'Heights', cols: ['Fleet number', 'Height in metres'], rules: ['num', 'metres'], need: [true, false], say: function (e, s) { var m = height(e, s); return e.c[0] ? [e.c[0], feet(m), m.toFixed(2) + ' m'] : []; }, ph: '101, 3.60\n102, 3.85\n115, 4.10', nn: '5', help: 'One height for all, or a list with each vehicle’s own.' },
    sizes: { 'Standard': [180, 120] }, widths: { min: 18, max: 40, cm: true },   /* any narrower and the figures are under 40 mm */
    mats: { 'Laminated vinyl': [1, 'For the dashboard or the cab header'] },
    colours: [['bg', 'Background', 'Safety Yellow'], ['ink', 'Text', 'Black']],
    cut: { col: 'Black', rate: .012, min: 2, withText: 'Printed on a yellow or coloured notice', noText: 'Just the words and figures, cut from one colour of vinyl, straight onto the cab header' },
    rate: .015, minEach: 2,
    props: function (s, api, E) { var m = height(E[0] || { c: [] }, s), one = E.every(function (e) { return height(e, s) === m; }); return { "Travelling height": !one ? 'Each vehicle’s own, see the list' : m ? m.toFixed(2) + " m" : String(s.m || ""), "Feet and inches": one && m ? feet(m) : "" }; },  /* the height itself was missing from orders (2026-11-27) */
    check: function (s, api, E) { return E.some(function (e) { return !height(e, s); }) ? [{ level: 'error', quiet: true, msg: 'Every height must be a number in metres, like 3.60.' }] : []; },
    face: function (e, s, api, W, H) {
      var ink = F.ink(s, api, 'ink'), m = height(e, s), at = e.c[0] ? [.115, .375, .698] : [.17, .44, .773];   /* no fleet number: the rest sits in the middle */
      return T(W / 2, H * at[0], 'MAXIMUM TRAVELLING HEIGHT', W * .9, H * .06, ink, 'Barlow') + (m ? tallFeet(W / 2, H * at[1], m, W * .92, H * .36, ink) : T(W / 2, H * at[1], '? ft ? in', W * .92, H * .36, ink, 'Anton')) +
        T(W / 2, H * at[2], m ? m.toFixed(2) + ' m' : '? m', W * .9, H * .165, ink, 'Anton') + (e.c[0] ? T(W / 2, H * .885, e.c[0], W * .5, H * .055, ink, 'Barlow') : '');
    }
  });
})(window.VED);
