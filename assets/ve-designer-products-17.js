/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 17: LABELS WITH A JOB
   Service labels: the engineer writes the date on them on site.
   Weight stack labels: ID labels with the typing done, for gyms.
   Parking permits: a numbered run for inside the windscreen, at the club stickers' price.
   Loads after products 1-14 and before the options and the core.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, G = 'Stickers and labels', BLACK = '#111418';
  /* mm wide at a capital height of cap mm, in the one font these labels use: narrow and bold, so it stays readable small */
  var FONT = 'Barlow', wide = function (t, cap) { return D.measure(t, FONT, 100) / 100 * cap / D.cap(FONT); };
  var near = function (id, level, msg) { return { id: id, near: true, level: level, msg: msg }; };
  var pick = function (id, v, words) { return '<button type="button" class="ved-chip" data-set="' + id + '" data-v="' + D.esc(v) + '">' + D.esc(words) + '</button>'; };

  /* ================= Service labels =================
     PRICE: the ID label rate and its steps (products 3: £.026 per cm2, at least 15p each), laminate +30% as on hard hat
     stickers. An ID label order also pays £15 once for setting up its list. These are all alike, so there is no list to set
     up: £15 is only the least an order comes to. */
  var RATE = .026, EACH = .15, LAM = 1.3, LEAST = 15, FEW = 25, FEWSUM = 9 + 15 * .68 + .5;   /* what the smallest order, 25, costs in single labels */
  var SIZES = { '60 × 40 mm': [60, 40], '75 × 50 mm': [75, 50], '100 × 70 mm': [100, 70] }, NAMES = Object.keys(SIZES);
  var ROW = 6, RUN = 22, DOT = .4;   /* mm: least height to write in, shortest line, smallest square of a QR code a phone still reads */
  var OWN = 'My own words', NOLOGO = 'No, print it beside the logo', PLAIN = 'White vinyl, plain', MATT = 'Matt laminate';
  var said = function (t, or) { return String(t || '').trim() || or; };
  var head = function (s) { return said(s.head === OWN ? s.own : s.head, 'YOUR WORDS').toUpperCase(); };
  /* printed without the https:// that comes along when an address is copied */
  var site = function (s) { return String(s.web || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, ''); };
  var link = function (s) { var t = String(s.qr || '').trim(); return !t || /^https?:\/\//i.test(t) ? t : 'https://' + t; };
  var isAddress = function (t) { return VED.ruleOk('web', t); };
  /* "+44 (0)20 7946 0000" is how many firms write it: the shop's rule doesn't know the (0) */
  var isPhone = function (t) { return VED.ruleOk('phone', String(t).trim().replace(/^(\+44)\s*\(0\)/, '$1')); };
  /* a long name in two lines, broken where they come out most alike */
  var halves = function (t) {
    var w = t.split(/\s+/), best = [t], top = wide(t, 1), i, a, b, m;
    for (i = 1; i < w.length; i++) { a = w.slice(0, i).join(' '); b = w.slice(i).join(' '); m = Math.max(wide(a, 1), wide(b, 1)); if (m < top) { top = m; best = [a, b]; } }
    return best;
  };
  /* The whole label in mm from its top left corner, as a list of parts. The preview, the basket picture and the print file are all
     drawn from this list, so they can't differ. The lines get what they need first (ROW high each, RUN long), the name and
     number share the rest. no = why this size can't hold it all: 'lines' or 'code'. */
  var plan = function (s, api) {
    var W = SIZES[s.size][0], H = SIZES[s.size][1], u = H / 50, m = H * .06, b = H * .18, P = { W: W, H: H, round: 2, no: '', parts: [], write: [] };
    var band = VED.colour(s.band, 'print').hex, dark = D.lum(band) < 150, strong = dark ? band : BLACK;
    var put = function (o) { P.parts.push(o); return o; }, words = function (t, x, y, cap, fill, at) { return put({ is: 'words', t: t, x: x, y: y, cap: cap, fill: fill, at: at || 'start' }); };
    put({ is: 'box', x: 0, y: 0, w: W, h: b, fill: band, edge: true });
    var t = head(s), cap = Math.min(b * .47, b * .47 * (W - 2.6 * m) / wide(t, b * .47));
    words(t, W / 2, (b + cap) / 2, cap, dark ? '#FFFFFF' : BLACK, 'middle');

    /* the business: logo on the left if there is one, then name, number and address under each other */
    var f = api.file('logo'), only = f && s.logoas !== NOLOGO, name = said(s.name, 'Your business name'), web = site(s), top = b + H * .055, end = H - m * .95;
    var full = (only ? 0 : 6.1 * u) + 3.4 * u + (web ? 3.8 * u : 0), aspect = f && f.w ? f.w / f.h : 1.6;
    var lh = f ? Math.max(full, 8.5 * u) : 0, lw = Math.min(W * (only ? .5 : aspect > 2.2 ? .34 : .26), lh * aspect), left = m + (f ? lw + 2.4 * u : 0), room = W - m - left;
    var L = [], add = function (t, cap, gap, fill) { var w = wide(t, cap); L.push({ t: t, cap: Math.min(cap, cap * room / w), gap: gap, fill: fill }); };
    if (!only) {
      cap = 4.4 * u;
      if (wide(name, cap) * .7 > room && /\s/.test(name)) halves(name).forEach(function (x, i, all) { add(x, cap * .8, i ? 1.5 * u : 0, strong); if (i) all.cap = 0; }); else add(name, cap, 0, strong);
      if (L[1]) L[0].cap = L[1].cap = Math.min(L[0].cap, L[1].cap);
    }
    add(said(s.phone, '07123 456 789'), 3.4 * u, L.length ? 1.7 * u : 0, BLACK);
    if (web) add(web, 2.3 * u, 1.5 * u, BLACK);
    var tall = Math.max(f ? 8.5 * u : 0, L.reduce(function (h, x) { return h + x.cap + x.gap; }, 0));
    var least = Math.max(only ? 0 : 2.6 / (4.4 * u), 2.2 / (3.4 * u), web ? 1.6 / (2.3 * u) : 0);   /* how far the block may shrink before it is hard to read */

    /* the lines: each on its own; else the first two (the dates are short) side by side; else all in twos */
    var ask = s.lines, small = Math.min(2.5, Math.max(1.6, 1.9 * u)), gap = 1.1 * u, air = 3 * u, one = ask.map(function (x) { return [x]; });
    var ways = [one]; if (ask.length > 2) ways.push([ask.slice(0, 2)].concat(one.slice(2))); if (ask.length > 1) ways.push(ask.reduce(function (r, x, i) { if (i % 2) r[r.length - 1].push(x); else r.push([x]); return r; }, []));
    var url = link(s), q = url && isAddress(url) ? VED.QR.make(url, 'M') : null, n = q ? q.getModuleCount() : 25, say = url && s.qrsay !== 'No words' ? s.qrsay.toUpperCase() : '', foot = say ? 2.9 * u : 0;
    var body = end - top, best = null;
    ways.forEach(function (rows, i) {
      var need = function (row) { return Math.max(rows.length * row, url ? 25 * DOT * 1.15 + foot : 0); }, k = Math.min(1, (body - gap - need(ROW)) / tall), easy = (body - gap - need(ROW * 1.1)) / tall >= .9;
      var h = body - gap - tall * Math.max(0, k), size = url ? Math.min(W * .27, (h + gap - foot) * n / (n + 4)) : 0, c = size / n,   /* four empty squares over the code, or a phone can miss it */
        x2 = W - m - (url ? size + Math.max(4 * c, 2 * u) : 0);
      var at = function (r, j) { var w = (x2 - m - (r.length - 1) * air) / r.length, x = m + j * (w + air); return { x: x, line: x + Math.max.apply(null, rows.map(function (z) { return z.length === r.length && z[j] ? wide(z[j].toUpperCase(), small) : 0; })) + 1.2 * u, end: x + w }; };
      var ok = k >= Math.min(1, least) && rows.every(function (r) { return r.every(function (x, j) { var a = at(r, j); return a.end - a.line >= RUN; }); });
      var W1 = { rows: rows, k: k, at: at, size: size, c: c, ok: ok, easy: easy && ok, x2: x2 };
      if (!best || (!best.easy && (W1.easy || (ok && (!best.ok || k > best.k + .05))))) best = W1;
    });
    if (!best.ok) P.no = 'lines'; else if (url && best.c < DOT) P.no = 'code';

    /* what is left over goes to the name and number first, then to the rows */
    var row = Math.min(11 * u, (body - gap - tall * best.k) / best.rows.length), spare = body - gap - row * best.rows.length - tall, k = best.k < 1 ? Math.max(.4, best.k) : Math.min(1.3, 1 + Math.max(0, spare) / tall), y = top;
    if (best.k >= 1) { L.forEach(function (x) { k = Math.min(k, Math.max(1, room / wide(x.t, x.cap))); }); y += Math.max(0, body - gap - row * best.rows.length - tall * k) * .4; }
    var h = L.reduce(function (h, x) { return h + (x.cap + x.gap) * k; }, 0), hc = Math.max(h, tall * k);
    if (f) put({ is: 'logo', f: f, x: m, y: y + (hc - Math.min(hc, lw / aspect)) / 2, w: Math.min(lw, hc * aspect), h: Math.min(hc, lw / aspect) });
    if (f) left = m + Math.min(lw, hc * aspect) + 2.4 * u;
    y += (hc - h) / 2;
    L.forEach(function (x) { y += (x.gap + x.cap) * k; words(x.t, left, y, x.cap * k, x.fill); });
    P.tiny = !only && L[0].cap * k < 1.9;

    best.rows.forEach(function (r, i) {
      var yy = end - row * (best.rows.length - 1 - i);
      r.forEach(function (x, j) { var a = best.at(r, j); words(x.toUpperCase(), a.x, yy, small, BLACK); put({ is: 'line', x: a.line, y: yy, w: a.end - a.line }); P.write.push({ what: x, x: a.line, y: yy, w: a.end - a.line, h: row }); });
    });
    if (url) {
      var z = Math.min(best.size, best.c * n), qx = W - m - z, qy = end - foot - z;
      put({ is: 'code', q: q, n: n, x: qx, y: qy, w: z });
      if (say) words(say, qx + z / 2, end, Math.min(1.7 * u, 1.7 * u * z / wide(say, 1.7 * u)), BLACK, 'middle');
    }
    return P;
  };
  var asSvg = function (P) {
    var box = function (p, more) { return '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" ' + more + '/>'; };
    var id = 'vedsl' + (P.W + 'x' + P.H).replace(/\./g, '_');   /* two sizes on one page must not share a cut-out */
    return '<clipPath id="' + id + '"><rect width="' + P.W + '" height="' + P.H + '" rx="' + P.round + '"/></clipPath><g clip-path="url(#' + id + ')"><rect width="' + P.W + '" height="' + P.H + '" fill="' + (P.base || '#FFFFFF') + '"/>' + P.parts.map(function (p) {
      if (p.is === 'box') return box(p, 'fill="' + p.fill + '"' + (p.r ? ' rx="' + p.r + '"' : ''));
      if (p.is === 'words') return D.text(p.x.toFixed(3), p.y.toFixed(3), p.t, (p.cap / D.cap(FONT)).toFixed(3), p.fill, FONT, p.at);
      if (p.is === 'line') return '<path d="M' + p.x.toFixed(3) + ' ' + p.y.toFixed(3) + 'h' + p.w.toFixed(3) + '" stroke="' + BLACK + '" stroke-width=".25"/>';
      /* a PDF or AI can't be shown: its place is, so the layout is still the real one */
      if (p.is === 'logo') return p.f.url ? D.image(p.f, p) : box(p, 'rx="1" fill="#EEF1F5" stroke="#75787B" stroke-width=".25" stroke-dasharray="1.2 1"') + D.text(p.x + p.w / 2, p.y + p.h / 2 + 1, 'YOUR LOGO', Math.min(3, p.w / 5.2), '#4A4F54', FONT);
      return p.q ? VED.QR.path(p.q, p.x, p.y, p.w / p.n, '#000000') : box({ x: p.x, y: p.y, w: p.w, h: p.w }, 'fill="none" stroke="#75787B" stroke-width=".25" stroke-dasharray="1.2 1"');
    }).join('') + '</g>';
  };

  /* A PNG that opens at its real size. Browsers leave the dots per inch out, so they are put in: a pHYs block after the header.
     Made in one go with toDataURL: toBlob waits for a quiet moment and can keep "Adding…" on the button for seconds */
  var DPI = 600, SPILL = 2;
  var pngFile = function (canvas, name, dpi) {
    var b = atob(canvas.toDataURL('image/png').split(',')[1]), a = new Uint8Array(b.length), c = new Uint8Array(21), v = new DataView(c.buffer), n = -1, i, j, per = Math.round(dpi / .0254);
    for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    v.setUint32(0, 9); c.set([112, 72, 89, 115], 4); v.setUint32(8, per); v.setUint32(12, per); c[16] = 1;
    for (i = 4; i < 17; i++) { n ^= c[i]; for (j = 0; j < 8; j++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; }
    v.setUint32(17, ~n >>> 0);
    return new File([a.subarray(0, 33), c, a.subarray(33)], name, { type: 'image/png' });
  };
  /* the same list of parts on a canvas, with 2 mm more all round so a cut a hair off still has colour under it */
  var asPrint = function (P, name) {
    var dpi = P.dpi || DPI, k = dpi / 25.4, c = document.createElement('canvas'), x = c.getContext('2d'), F = VED.FONTS[FONT], mm = function (v) { return (v + SPILL) * k; };
    c.width = Math.round((P.W + 2 * SPILL) * k); c.height = Math.round((P.H + 2 * SPILL) * k);
    x.fillStyle = P.base || '#FFFFFF'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    var soft = function (p) { var a = mm(p.x), b = mm(p.y), w = p.w * k, h = p.h * k, r = p.r * k; x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); x.fill(); };
    P.parts.forEach(function (p) {
      if (p.is === 'box') { x.fillStyle = p.fill; if (p.edge) x.fillRect(0, 0, c.width, mm(p.h)); else if (p.r) soft(p); else x.fillRect(mm(p.x), mm(p.y), p.w * k, p.h * k); }
      if (p.is === 'words') { x.fillStyle = p.fill; x.textAlign = { middle: 'center', end: 'right' }[p.at] || 'left'; x.font = F.w + ' ' + (p.cap / D.cap(FONT) * k) + 'px ' + F.css; x.fillText(p.t, mm(p.x), mm(p.y)); }
      if (p.is === 'line') { x.fillStyle = BLACK; x.fillRect(mm(p.x), mm(p.y) - 3, p.w * k, 6); }
      if (p.is === 'logo') x.drawImage(p.f.img, mm(p.x), mm(p.y), p.w * k, p.h * k);
      if (p.is === 'code') for (var r = 0, z = p.w / p.n, i; r < p.n; r++) for (i = 0; i < p.n; i++) if (p.q.isDark(r, i)) { var X = Math.round(mm(p.x + i * z)), Y = Math.round(mm(p.y + r * z)); x.fillStyle = '#000000'; x.fillRect(X, Y, Math.round(mm(p.x + (i + 1) * z)) - X, Math.round(mm(p.y + (r + 1) * z)) - Y); }
    });
    return pngFile(c, name, dpi);
  };

  /* On a boiler, close up: the front panel with the edge of its controls, all at the label's own scale, and a pen's writing on the lines */
  var PEN = { Date: '14 / 3 / 27', 'Next due': '14 / 3 / 28', Engineer: 'Sam', 'Job no.': '20431' };
  var onBoiler = function (P) {
    var k = Math.min(4.7, 296 / P.H), x = 300 - P.W * k / 2, y = 166 - P.H * k / 2;
    return '<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Your label on a boiler, filled in with a pen"><defs><linearGradient id="vedsc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBFCFD"/><stop offset=".6" stop-color="#E6EAEF"/><stop offset="1" stop-color="#CDD4DD"/></linearGradient><linearGradient id="vedsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3444"/><stop offset="1" stop-color="#171E2A"/></linearGradient><filter id="vedsh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#0E1826" flood-opacity=".34"/></filter></defs>' +
      '<rect width="600" height="400" fill="url(#vedsc)"/><path d="M-60 0L190 0L20 400L-60 400Z" fill="#FFFFFF" opacity=".5"/><path d="M0 330H600" stroke="#9AA6B5" stroke-width="3"/><rect y="332" width="600" height="68" fill="url(#vedsp)"/>' +
      '<circle cx="66" cy="372" r="26" fill="#0E141E" stroke="#4B5A70" stroke-width="2.5"/><path d="M66 372L52 356" stroke="#F5F7FA" stroke-width="4" stroke-linecap="round"/><circle cx="534" cy="372" r="26" fill="#0E141E" stroke="#4B5A70" stroke-width="2.5"/><path d="M534 372L546 354" stroke="#F5F7FA" stroke-width="4" stroke-linecap="round"/>' +
      '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect width="' + P.W + '" height="' + P.H + '" rx="' + P.round + '" fill="#fff" filter="url(#vedsh)"/>' + asSvg(P) +
      P.write.map(function (w, i) { var t = PEN[w.what] || '', px = Math.min(6.4, w.h * .78); px = Math.min(px, px * (w.w - 2) / D.measure(t, 'Marker', px)); return '<g transform="rotate(' + (i % 2 ? .8 : -1.2) + ' ' + w.x + ' ' + w.y + ')">' + D.text(w.x + 1.6, w.y - .9, t, px.toFixed(2), '#1B2A6B', 'Marker', 'start') + '</g>'; }).join('') + '</g>' +
      D.note('PEN SHOWN AS AN EXAMPLE', 368) + D.note('YOUR LABELS COME WITH THE LINES EMPTY', 384) + '</svg>';
  };

  var unit = 0, isOwn = function (s) { return s.head === OWN; }, hasLogo = function (s, api) { return !!api.file('logo'); };
  var tooSmall = function (s, api, z) { return plan(Object.assign({}, s, { size: z }), api).no; };
  /* the first bigger size that holds it all */
  var bigger = function (s, api) { return NAMES.slice(NAMES.indexOf(s.size) + 1).filter(function (z) { return !tooSmall(s, api, z); })[0]; };
  var matt = function (s) { return s.mat === MATT; };
  VED.register('service-labels', {
    name: 'Service labels', group: G, anchor: 'print', tiers: 'decal',
    /* read straight after unit(): what is missing to the least order rides on the first label, so each extra one still adds its own price */
    get minTotal() { return unit + Math.max(0, LEAST - unit * FEWSUM); },
    facts: 'Serviced by, tested by, next due · your name and number printed, the dates left for your pen · from 25', tile: 'Serviced by, next due: your number, your pen',
    photoLabel: 'In use',
    steps: [
      { t: 'chips', id: 'head', label: 'Heading', ask: 'What is it for', v: 'Serviced by', opts: ['Serviced by', 'Installed by', 'Tested by', 'Repaired by', OWN], free: true },
      { t: 'text', id: 'own', label: 'Your own heading', v: '', max: 32, ph: 'Next filter change', demo: 'Next filter change', req: true, reqName: 'the words for the top of the label', when: isOwn },
      { t: 'text', id: 'name', label: 'Business name', v: '', max: 60, ph: 'KERVO Heating', demo: 'KERVO Heating', req: true, reqName: 'your business name' },
      { t: 'text', id: 'phone', label: 'Phone number', v: '', max: 22, ph: '07123 456 789', demo: '07123 456 789', req: true, reqName: 'the number customers should call' },
      { t: 'text', id: 'web', label: 'Website or email', opt: true, v: '', max: 45, ph: 'www.kervo.co.uk' },
      { t: 'chips', id: 'lines', label: 'Lines to write on', multi: true, free: true, v: ['Date', 'Next due', 'Engineer'], opts: ['Date', 'Next due', 'Engineer', 'Job no.'], help: 'Tap to add or take off. Write with a permanent marker, and try one first: pens differ.' },
      { t: 'cards', id: 'size', label: 'Size', v: '75 × 50 mm', opts: function (s) {
        return [['60 × 40 mm', 'Small covers and panels'], ['75 × 50 mm', 'Boilers, alarm panels'], ['100 × 70 mm', 'Plant, lifts, big units']].map(function (o) {
          var no = o[0] !== s.size && tooSmall(s, VED.api, o[0]);   /* the chosen one stays open: its own note says what to do */
          return no ? [o[0], o[1], '', o[0] + ' is too small for ' + (no === 'code' ? 'a code with an address this long' : 'all the lines you want to write on')] : o;
        });
      } },
      { t: 'colour', id: 'band', label: 'Colour', v: 'Traffic Blue', palette: 'print', custom: true, only: function () { return VED.PALETTES.print.map(function (c) { return c.name; }).filter(function (n) { return n !== 'White'; }); }, help: 'For the strip at the top. The part you write on stays white.' },
      { t: 'upload', id: 'logo', label: 'Your logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 300, help: 'Your own business label. A scheme’s own labels and stickers (Gas Safe, NICEIC) come from the scheme.' },
      { t: 'chips', id: 'logoas', label: 'Name beside the logo', ask: 'Does your logo already say your name', v: NOLOGO, opts: [NOLOGO, 'Yes, just the logo'], free: true, when: hasLogo },
      { t: 'text', id: 'qr', label: 'QR code', ask: 'QR code to a web page', opt: true, v: '', max: 120, ph: 'www.kervo.co.uk/book', help: function (s) { var u = link(s); return u && isAddress(u) ? 'It opens ' + u + '. Tap “What you get” and scan it with another phone to check.' : 'Type a web address and we add the code, at no extra cost. People scan it to book the next visit.'; } },
      { t: 'chips', id: 'qrsay', label: 'Words under the code', v: 'Scan to book', opts: ['Scan to book', 'Scan for help', 'No words'], free: true, when: function (s) { return !!link(s); } },
      { t: 'cards', id: 'mat', label: 'Material', v: PLAIN, opts: [[PLAIN, 'Best to write on. For indoors'], [MATT, 'Clear matt layer on top. For outdoors and hard use']], help: 'For smooth, clean, cool surfaces like painted metal, not for flues, hot pipes or rough plastic. Powder-coated? Ask us for one label to try first.' },
      { t: 'qty', min: FEW, v: 50, presets: [25, 50, 100, 250, 500] },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the name, the number and the spelling.' }
    ],
    unit: function (s) { var z = SIZES[s.size]; return unit = Math.max(EACH, z[0] * z[1] / 100 * RATE) * (matt(s) ? LAM : 1); },
    check: function (s, api) {
      var out = [], P = plan(s, api), up = P.no && bigger(s, api), web = site(s), u = link(s);
      if (String(s.phone).trim() && !isPhone(s.phone)) out.push(near('phone', 'error', 'That isn’t a whole UK phone number yet. It looks like 07123 456 789 or 020 7946 0000.'));
      if (P.tiny && !P.no) out.push(near('name', 'warn', 'Your name is long, so it comes out small on this size. ' + (bigger(s, api) ? pick('size', bigger(s, api), 'Make it ' + bigger(s, api)) + ' or shorten the name.' : 'A shorter name reads better.')));
      if (web && !isAddress(web) && !VED.ruleOk('email', web)) out.push(near('web', 'error', 'That isn’t a web address or an email address yet. It looks like www.kervo.co.uk or office@kervo.co.uk. Leave it empty if you don’t want one.'));
      if (u && !isAddress(u)) out.push(near('qr', 'error', 'That isn’t a web address yet. It looks like www.kervo.co.uk/book. Leave it empty for no code.'));
      if (P.no === 'lines') out.push(near('lines', 'error', (s.lines.length > 1 ? s.lines.length + ' lines don’t' : 'This doesn’t') + ' fit on ' + s.size + (u ? ' with the QR code' : '') + ': each needs ' + ROW + ' mm of room for a pen. ' + (up ? pick('size', up, 'Make it ' + up) + ' or take a line off.' : 'Take a line off.')));
      if (P.no === 'code') out.push(near('qr', 'error', 'This address is long, so its code would be too fine to scan on ' + s.size + '. ' + (up ? pick('size', up, 'Make it ' + up) + ' or use a shorter address.' : 'Use a shorter address.')));
      return out;
    },
    meta: function (s) { return (s.qty || 50) + ' labels · ' + s.size + ' · ' + (matt(s) ? 'matt laminate' : 'plain, to write on'); },
    props: function (s, api) {
      var f = api.file('logo'), only = f && s.logoas !== NOLOGO, r = { Heading: head(s), 'Business name': String(s.name).trim() + (only ? ' (in the logo, not printed again)' : ''), Phone: String(s.phone).trim(), 'Website or email': site(s), 'Lines to write on': s.lines.join(', ').toUpperCase(), 'QR code opens': link(s), 'Words under the code': link(s) ? s.qrsay : '',
        Size: s.size + ', corners rounded 2 mm', Material: matt(s) ? 'White vinyl with clear matt laminate' : 'White vinyl, no laminate', Colour: api.colour(s.band, 'print').name + ' strip at the top, the rest white' };
      if (f && !f.img) r['Logo place'] = 'We couldn’t show this file: put it on the left, beside the name and number';
      return r;
    },
    /* the owner prints from this. Not made when the logo is a file the browser can't draw: a print file without the logo would be wrong */
    printFiles: function (s, api) {
      var f = api.file('logo'), F = VED.FONTS[FONT]; if (f && !f.img) return [];
      return Promise.resolve(document.fonts && document.fonts.load(F.w + ' 100px ' + F.css)).catch(function () {}).then(function () { return asPrint(plan(s, api), 'service-label-' + SIZES[s.size].join('x') + 'mm-plus-2mm-all-round.png'); }).then(function (file) { return [{ label: 'Print file', file: file }]; });
    },
    photo: function (s, api) { return onBoiler(plan(s, api)); },
    draw: function (s, api) {
      var P = plan(s, api), k = Math.min(400 / P.W, 276 / P.H, 5.4), x = 40 + (400 - P.W * k) / 2, y = 176 - P.H * k / 2, w = P.W * k, h = P.H * k;
      return D.frame(false) + '<rect x="' + (x + 2) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="' + P.round * k + '" fill="rgba(0,0,0,.35)"/><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + asSvg(P) + '</g>' +
        D.dimH(x, x + w, y + h + 16, P.W + ' MM') + D.dimV(x + w + 14, y, y + h, P.H + ' MM') + D.known(462, 128, y + h, k * 10, ['card', 'coin']);
    }
  });

  /* ================= Weight stack labels =================
     ID labels with the typing done: a first number, a step and a count make the list. The price is asked of the ID labels
     themselves (products 3) with the same list, so the two can't drift apart. */
  var UNEVEN = 'Uneven steps', OTHER = 'Another number', NOUNIT = 'Just the number', MORE = 'More', IDS = VED.products['id-labels'], stepWas = '5', setsWas = 1, PLATES = 40, MOST = 1000;
  /* weights are counted in hundredths, so 2.5 + 2.5 can't come out as 4.99 */
  var hundredths = function (t) { t = String(t == null ? '' : t).trim(); return /^\d{1,4}([.,]\d{1,2})?$/.test(t) ? Math.round(parseFloat(t.replace(',', '.')) * 100) : NaN; };
  var unitOf = function (s) { return s.kind === NOUNIT ? '' : s.kind.toUpperCase(); }, uneven = function (s) { return s.step === UNEVEN; };
  /* one on each line is what we ask for. "5, 10, 15" on one line is understood too, and "7,5" is seven and a half */
  var splitUp = function (t) {
    return String(t || '').split(/[\n;\t]+/).reduce(function (all, l) { return all.concat(/,/.test(l) && !/^\s*(\d+\s*[x×*]\s*)?\d+,(5|25|75)\s*(\D*|\D*[x×*]\s*\d+\s*)$/i.test(l) ? l.split(/,\s*/) : [l]); }, []).map(function (x) { return x.trim(); }).filter(Boolean);
  };
  /* what stands on each line of their list: { n: number, u: unit, times: how many labels of it, raw: as typed }. "60 x2", "60 ×2" and "2 x 60" are
     two labels of 60: the weight is the one with a unit or a decimal, or else the bigger one. Not a number, like TOP or BAR: it prints as it is */
  var WEIGHT = '(\\d{1,4}(?:[.,]\\d{1,2})?)\\s*(kgs?|kilos?|lbs?|pounds?)?', ONE = new RegExp('^' + WEIGHT + '$', 'i'), SOME = new RegExp('^' + WEIGHT + '\\s*[x×*]\\s*' + WEIGHT + '$', 'i');
  var listOf = function (s) {
    var unit = function (t) { return t ? (/^k/i.test(t) ? 'KG' : 'LB') : unitOf(s); }, num = function (t) { return String(hundredths(t) / 100); };
    return splitUp(s.list).map(function (x) {
      var m = x.match(ONE), k = !m && x.replace(/[()]/g, ' ').trim().match(SOME), last, times;
      if (m) return { n: num(m[1]), u: unit(m[2]), times: 1, raw: x };
      if (k) {
        last = k[2] || /\D/.test(k[1]) ? true : k[4] || /\D/.test(k[3]) ? false : +k[3] <= +k[1];   /* does the count stand last */
        times = last ? k[3] : k[1];
        if (/^\d{1,3}$/.test(times) && +times) return { n: num(last ? k[1] : k[3]), u: unit(k[2] || k[4]), times: +times, raw: x };
      }
      return { n: x.toUpperCase(), u: '', times: 1, raw: x, word: true };
    });
  };
  /* what each label of one set says: { n: number, u: unit } */
  var stack = function (s) {
    var u = unitOf(s), a = hundredths(s.first), d = hundredths(s.step === OTHER ? s.stepx : s.step), n = hundredths(s.plates) / 100, out = [], i;
    if (uneven(s)) { listOf(s).forEach(function (e) { for (i = 0; i < e.times && out.length < 1500; i++) out.push({ n: e.n, u: e.u }); }); return out; }
    if (isNaN(a)) a = 500; if (!d) d = 500; if (!(n >= 1 && n <= PLATES && n % 1 === 0)) n = 16;   /* a box left empty or half typed: the picture carries on with the usual numbers, the order waits */
    for (i = 0; i < n; i++) out.push({ n: String((a + i * d) / 100), u: u });
    return out;
  };
  var says = function (e) { return e.n + (e.u ? ' ' + e.u : ''); }, gym = function (s) { return String(s.gym || '').trim(); };
  var fromTo = function (R) { return R.length > 1 ? says(R[0]) + (R.length > 2 ? ' to ' : ' and ') + says(R[R.length - 1]) : R.length ? says(R[0]) : ''; };
  /* one of these as an ID label, which is what sets its price: all of an order are alike in size and material */
  var asId = function (s) { return { src: 'Paste a list', list: '1', word: '', extra: gym(s), code: 'None', font: FONT, lb_w: s.lb_w, lb_h: s.lb_h, mat: 'White vinyl', lam: s.lam, ink: 'White', bg: s.bg }; };
  /* one label in mm from its own corner, as a list of parts like the service label. Every number of a set comes out the same size,
     set by the widest; the unit is half as high beside it, the gym's name small underneath */
  var faces = function (s) {
    var W = s.lb_w, H = s.lb_h, R = stack(s), bg = VED.colour(s.bg, 'print').hex, ink = D.lum(bg) < 150 ? '#FFFFFF' : BLACK, name = gym(s), room = W - 2 * Math.max(2, W * .06), cap = H * (name ? .47 : .56);
    var long = function (e, c) { return wide(e.n, c) + (e.u ? c * .24 + wide(e.u, c * .5) : 0); };
    cap *= Math.min(1, room / Math.max.apply(null, R.map(function (e) { return long(e, cap); }).concat(1)));
    var small = name ? Math.min(H * .13, H * .13 * room / wide(name, H * .13)) : 0, gap = name ? H * .1 : 0, y = (H - cap - gap - small) / 2 + cap;
    return { W: W, H: H, bg: bg, small: small, all: R.map(function (e) {
      var x = (W - long(e, cap)) / 2, P = [{ is: 'words', t: e.n, x: x, y: y, cap: cap, fill: ink, at: 'start' }];
      if (e.u) P.push({ is: 'words', t: e.u, x: x + wide(e.n, cap) + cap * .24, y: y, cap: cap * .5, fill: ink, at: 'start' });
      if (name) P.push({ is: 'words', t: name, x: W / 2, y: y + gap + small, cap: small, fill: ink, at: 'middle' });
      return P;
    }) };
  };
  var words = function (p) { return D.text(p.x.toFixed(3), p.y.toFixed(3), p.t, (p.cap / D.cap(FONT)).toFixed(3), p.fill, FONT, p.at); };
  var ROUND = 1.5;
  var face = function (F, i, x, y, k) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + k.toFixed(4) + ')"><rect width="' + F.W + '" height="' + F.H + '" rx="' + ROUND + '" fill="' + F.bg + '"/>' + F.all[i].map(words).join('') + '</g>'; };
  /* On the machine: steel plates with the selector pin, all at the label's own scale. The label sits beside the hole, never over it */
  var onStack = function (F) {
    var n = F.all.length, ph = F.H + 8, pw = Math.max(2 * (F.W + 22), 130), full = Math.max(4, Math.floor(306 / ((ph + 1.6) * 520 / pw))), k = Math.min(520 / pw, 306 / (full * (ph + 1.6))), w = pw * k, h = ph * k, x = 300 - w / 2, o = '', y = 54, i, r = 5.4 * k;   /* whole plates only, so no label is half hidden */
    var rod = function (cx) { return '<rect x="' + (cx - 6) + '" y="-4" width="12" height="62" fill="url(#vedwr)"/>'; };
    for (i = 0; i < full; i++, y += (ph + 1.6) * k) {
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + 1.6 * k + '" fill="url(#vedwp)"/><path d="M' + (x + 4) + ' ' + (y + 1.2) + 'H' + (x + w - 4) + '" stroke="#DDE3EA" stroke-width="1.6" opacity=".75"/><path d="M' + x + ' ' + (y + h + .8 * k) + 'H' + (x + w) + '" stroke="#05080D" stroke-width="' + 1.6 * k + '"/>' +
        '<circle cx="300" cy="' + (y + h / 2) + '" r="' + r + '" fill="#0B0F16" stroke="#59636F" stroke-width="1.4"/>';
      if (i < n) o += face(F, i, x + (w / 2 - r - F.W * k) / 2, y + 4 * k, k);
      if (i === 2) o += '<g filter="url(#vedws)"><rect x="' + (300 - 2.6 * k) + '" y="' + (y + h / 2 - 2.6 * k) + '" width="' + 9 * k + '" height="' + 5.2 * k + '" fill="#C6CDD6"/><circle cx="' + (300 + 5 * k) + '" cy="' + (y + h / 2) + '" r="' + 9.5 * k + '" fill="url(#vedwk)"/></g>';
    }
    return '<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Your labels on the plates of a gym machine"><defs><linearGradient id="vedwp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9B2BD"/><stop offset=".12" stop-color="#8B95A2"/><stop offset="1" stop-color="#66707D"/></linearGradient><linearGradient id="vedwr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6C7682"/><stop offset=".4" stop-color="#F4F7FA"/><stop offset="1" stop-color="#5B6470"/></linearGradient><radialGradient id="vedwk" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#F2566C"/><stop offset="1" stop-color="#9C0F26"/></radialGradient><radialGradient id="vedwb" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#2C3748"/><stop offset="1" stop-color="#0D121A"/></radialGradient><filter id="vedws" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#05080D" flood-opacity=".6"/></filter></defs>' +
      '<rect width="600" height="400" fill="url(#vedwb)"/>' + rod(x + w * .1) + rod(x + w * .9) + rod(300) + '<rect x="' + (x - 14) + '" y="' + (y - .8 * k) + '" width="' + (w + 28) + '" height="60" fill="#1C2430"/><path d="M' + (x - 14) + ' ' + y + 'h' + (w + 28) + '" stroke="#4A5666" stroke-width="1.5"/>' + o + D.note(n > full ? 'THE FIRST ' + full + ' OF ' + n + ', BESIDE THE PIN HOLE, TO SCALE' : 'THE LABEL GOES BESIDE THE PIN HOLE, TO SCALE', 386) + '</svg>';
  };
  /* one set on one sheet, 2 mm more colour round each label, with a corner mark where each cut goes */
  var asSheet = function (F, name) {
    var n = F.all.length, g = 2 * SPILL + 3, cols = Math.max(1, Math.min(n, Math.floor((500 + g) / (F.W + g)))), rows = Math.ceil(n / cols), P = { W: cols * (F.W + g) - g, H: rows * (F.H + g) - g, parts: [] };
    P.dpi = Math.max(150, Math.min(DPI, Math.floor(Math.sqrt(8e6 * 645.16 / ((P.W + 4) * (P.H + 4))) / 50) * 50));   /* about 8 million dots at most: more is slow on a phone */
    F.all.forEach(function (L, i) {
      var x = i % cols * (F.W + g), y = Math.floor(i / cols) * (F.H + g), tick = function (tx, ty, tw, th) { P.parts.push({ is: 'box', x: tx, y: ty, w: tw, h: th, fill: '#75787B' }); };
      P.parts.push({ is: 'box', x: x - SPILL, y: y - SPILL, w: F.W + 2 * SPILL, h: F.H + 2 * SPILL, fill: F.bg });
      if (i % cols < cols - 1) [y, y + F.H].forEach(function (ty) { tick(x + F.W + SPILL + .3, ty - .06, 2.4, .12); });
      if (i + cols < n) [x, x + F.W].forEach(function (tx) { tick(tx - .06, y + F.H + SPILL + .3, .12, 2.4); });
      L.forEach(function (p) { P.parts.push(Object.assign({}, p, { x: x + p.x, y: y + p.y })); });
    });
    return asPrint(P, name);
  };
  var setOf = function (s) { return stack(s).length; };
  /* how many machines get the same set. "More" with nothing typed yet: as many as before, so the price doesn't jump */
  var sets = function (s) { var t = String(s.sets === MORE ? s.setsx : s.sets).trim(); return /^\d{1,3}$/.test(t) && +t > 0 ? +t : setsWas; };
  VED.register('weight-stack-labels', {
    name: 'Weight stack labels', group: G, anchor: 'print', tiers: IDS.tiers, minTotal: IDS.minTotal,
    facts: 'New numbers for worn gym machines · kg or lb, any steps · one set, or one for every machine', tile: 'New numbers for worn gym machines, kg or lb',
    photoLabel: 'On the machine', flatLabel: 'What you get',
    steps: [
      { t: 'chips', id: 'kind', label: 'Unit', ask: 'Kilos or pounds', v: 'kg', opts: ['kg', 'lb', NOUNIT], free: true },
      { t: 'text', id: 'first', label: 'First plate', v: '5', max: 7, ph: '5', req: true, reqName: 'the number on the first plate', when: function (s) { return !uneven(s); }, help: 'The top plate. Copy what your machine says now: some show the weight you feel, not what the plate weighs.' },
      { t: 'chips', id: 'step', label: 'Each plate adds', v: '5', opts: ['2.5', '5', '7', '10', '15', '20', OTHER, UNEVEN], free: true },
      { t: 'text', id: 'stepx', label: 'How much each plate adds', v: '', max: 7, ph: '12.5', demo: '12.5', req: true, reqName: 'how much each plate adds', when: function (s) { return s.step === OTHER; } },
      { t: 'text', id: 'plates', label: 'How many plates', v: '16', max: 2, ph: '16', req: true, reqName: 'how many plates the machine has', when: function (s) { return !uneven(s); }, help: function (s) { return 'Your set: ' + fromTo(stack(s)) + '.'; } },
      { t: 'area', id: 'list', label: 'Your numbers', v: '', ph: '5\n10\n15\n20\n30\n40', demo: '5\n10\n15\n20\n30\n40', req: true, reqName: 'your numbers, one on each line', when: uneven, help: 'One on each line. Two the same? Write 60 x2. Only a few worn out? Type just those.' },
      { t: 'size', id: 'lb', label: 'Label size', unit: 'mm', presets: [[38, 19], [50, 25], [75, 25]], fields: [{ k: 'w', l: 'Width', v: 50, min: 25, max: 150, why: 'the widest we make online' }, { k: 'h', l: 'Height', v: 25, min: 12, max: 60, why: 'the tallest we make online' }], help: 'Measure the flat front of a plate first, beside the pin hole. We don’t cut a hole in the label.' },
      { t: 'colour', id: 'bg', label: 'Label colour', v: 'Black', palette: 'print', help: 'The numbers are white or black, whichever reads best on it.' },
      { t: 'text', id: 'gym', label: 'Your gym’s name under the number', opt: true, v: '', max: 40, ph: 'KERVO GYM' },
      { t: 'cards', id: 'lam', label: 'Laminate', ask: 'Clear laminate over the print?', v: 'No', opts: [['No', 'For home gyms and light use'], ['Yes', 'A clear film on top, for busy gyms']], help: 'They go on clean, smooth metal: wipe off oil and dust first. Powder-coated? Ask us for one label to try first.' },
      { t: 'chips', id: 'sets', label: 'Machines with these numbers', ask: 'How many machines have these numbers', v: '1', opts: ['1', '2', '3', '4', '5', '6', '8', '10', MORE], help: function (s) { return 'One set of ' + setOf(s) + ' labels for each. Other machines? Use “Add this and do another” below.'; } },
      { t: 'text', id: 'setsx', label: 'How many machines', v: '', max: 3, ph: '12', req: true, reqName: 'how many machines', when: function (s) { return s.sets === MORE; } },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the numbers and measured a plate.' }
    ],
    /* the first plate mostly weighs what each one adds, so it follows until they type their own. "Uneven" starts from the even list, to change a few */
    onSet: function (k, s) {
      if (k === 'kind' && s.first === s.step && s.step === (s.kind === 'lb' ? '5' : '10')) s.first = s.step = stepWas = s.kind === 'lb' ? '10' : '5';
      if (k !== 'step') return;
      if (uneven(s) && !String(s.list).trim()) s.list = stack(Object.assign({}, s, { step: hundredths(stepWas) ? stepWas : '5' })).map(function (e) { return e.n; }).join('\n');
      if (hundredths(s.step) && s.first === stepWas) s.first = s.step;
    },
    qty: function (s) { return Math.max(1, setOf(s)) * sets(s); },
    unit: function (s, api) { return IDS.unit(asId(s), api); },
    check: function (s, api) {
      var out = [], R = stack(s), F = faces(s), n = setOf(s) * sets(s), typed = function (k) { return String(s[k] || '').trim(); }, last = R.length && R[R.length - 1], top = s.kind === 'lb' ? 660 : 300;
      stepWas = s.step; setsWas = sets(s);
      if (!uneven(s)) {
        if (typed('first') && isNaN(hundredths(s.first))) out.push(near('first', 'error', 'Type only the number, like 5 or 2.5.'));
        if (s.step === OTHER && typed('stepx') && !hundredths(s.stepx)) out.push(near('stepx', 'error', 'Type only the number, like 7.5 or 12.5.'));
        if (typed('plates') && !(/^\d+$/.test(typed('plates')) && +typed('plates') >= 1 && +typed('plates') <= PLATES)) out.push(near('plates', 'error', 'Type a whole number from 1 to ' + PLATES + '.'));
        else if (last && +last.n > top) out.push(near('plates', 'warn', 'The last plate says ' + says(last) + '. Check the first number and what each plate adds.'));
      } else if (typed('list')) {
        var T = listOf(s), L = T.map(says), twice = L.filter(function (x, i) { return L.indexOf(x) !== i && L.indexOf(x, i + 1) < 0; }), bad = T.filter(function (e) { return says(e).length > 14 || !/^[A-Z0-9 .,\/+-]+$/.test(e.n); });
        var more = T.filter(function (e) { return e.times > 1; }), odd = T.filter(function (e) { return e.word && bad.indexOf(e) < 0; }).map(function (e) { return e.n; });
        if (!R.length) out.push(near('list', 'error', 'Type at least one number.'));
        if (bad.length) out.push(near('list', 'error', 'We can’t print this as it is: ' + D.esc(bad.slice(0, 3).map(says).join(', ').slice(0, 60)) + '. Use numbers and plain letters, up to 14 on a label.'));
        if (R.length > 100) out.push(near('list', 'error', 'That’s ' + (R.length < 1500 ? R.length : 'over 1,000') + ' labels in one set, and it holds up to 100. Several machines alike? List one, then say how many machines below.'));
        if (twice.length) out.push(near('list', 'warn', D.esc(twice.slice(0, 4).join(', ')) + (twice.length > 1 ? ' are' : ' is') + ' in your list more than once. We print every line. ' + pick('list', T.filter(function (e, i) { return L.indexOf(L[i]) === i; }).map(function (e) { return e.raw; }).join('\n'), 'Take the repeats out')));
        if (more.length) out.push(near('list', 'info', 'That makes ' + D.esc(more.slice(0, 4).map(function (e) { return e.times + ' of ' + says(e); }).join(', ')) + (more.length > 4 ? ' and so on' : '') + '. Not what you meant? Give each label a line of its own.'));
        if (odd.length) out.push(near('list', /\d/.test(odd.join('')) ? 'warn' : 'info', '“' + D.esc(odd.slice(0, 4).join('”, “')) + '”' + (odd.length > 4 ? ' and ' + (odd.length - 4) + ' more' : '') + (odd.length > 1 ? ' aren’t plain numbers, so they print' : ' isn’t a plain number, so it prints') + ' just as typed. For a weight write one number on a line, like 60, or 60 x2 for two the same.'));
      }
      if (gym(s) && F.small < 1.4) out.push(near('gym', 'warn', 'The name comes out only ' + F.small.toFixed(1) + ' mm high on this size. A shorter name or a wider label reads better.'));
      if (s.sets === MORE && typed('setsx') && !(/^\d+$/.test(typed('setsx')) && +typed('setsx') > 0)) out.push(near('setsx', 'error', 'Type a whole number, like 12.'));
      else if (n > MOST) out.push(near(s.sets === MORE ? 'setsx' : 'sets', 'error', 'That’s ' + n.toLocaleString('en-GB') + ' labels, and we sell up to 1,000 online in one go. ' + api.quoteLink('Get a price for all of them') + '.'));
      return out;
    },
    meta: function (s) { return setOf(s) + ' labels' + (sets(s) > 1 ? ' × ' + sets(s) + ' machines' : '') + ' · ' + fromTo(stack(s)) + ' · ' + s.lb_w + ' × ' + s.lb_h + ' mm'; },
    props: function (s, api) {
      var R = stack(s), c = api.colour(s.bg, 'print');
      return { 'Numbers on one set': R.map(says).join(', '), 'Labels in a set': R.length, Sets: sets(s) + (sets(s) > 1 ? ' the same, ' + R.length * sets(s) + ' labels in all' : ''), 'Under the number': gym(s), 'Label size': s.lb_w + ' x ' + s.lb_h + ' mm, corners rounded ' + ROUND + ' mm', Material: 'White vinyl', Lamination: s.lam === 'Yes' ? 'Clear, over the print' : '', 'Label colour': c.name + ', ' + (D.lum(c.hex) < 150 ? 'white' : 'black') + ' numbers', Font: FONT };
    },
    printFiles: function (s) {
      var F = VED.FONTS[FONT];
      return Promise.resolve(document.fonts && document.fonts.load(F.w + ' 100px ' + F.css)).catch(function () {}).then(function () { return [{ label: 'Print file, one set', file: asSheet(faces(s), 'weight-stack-' + setOf(s) + '-labels-' + s.lb_w + 'x' + s.lb_h + 'mm-plus-2mm-all-round.png') }]; });
    },
    photo: function (s) { return onStack(faces(s)); },
    /* the whole set to scale, in as many columns as shows it biggest */
    draw: function (s) {
      var F = faces(s), n = F.all.length, g = 5, best = { k: 0 }, c, r, k, o = D.frame(false);
      for (c = 1; c <= n; c++) { r = Math.ceil(n / c); k = Math.min(424 / (c * (F.W + g) - g), 286 / (r * (F.H + g) - g), 5); if (k > best.k + .001) best = { k: k, c: c, r: r }; }
      if (!n) return o;
      k = best.k; var w = (best.c * (F.W + g) - g) * k, h = (best.r * (F.H + g) - g) * k, x = 28 + (424 - w) / 2, y = 182 - h / 2;
      F.all.forEach(function (L, i) { var fx = x + i % best.c * (F.W + g) * k, fy = y + Math.floor(i / best.c) * (F.H + g) * k; o += '<rect x="' + (fx + 1.5).toFixed(2) + '" y="' + (fy + 2.5).toFixed(2) + '" width="' + (F.W * k).toFixed(2) + '" height="' + (F.H * k).toFixed(2) + '" rx="' + (ROUND * k).toFixed(2) + '" fill="rgba(0,0,0,.35)"/>' + face(F, i, fx, fy, k); });
      return o + D.dimH(x, x + F.W * k, y + h + 14, F.W + ' MM') + D.dimV(x + w + 12, y + h - F.H * k, y + h, F.H + ' MM') + D.known(474, 118, y + h, k * 10, ['card', 'coin']) + (sets(s) > 1 ? D.note(sets(s) + ' SETS LIKE THIS', 384) : '');
    }
  });

  /* ================= Numbered parking permits =================
     Club stickers with a job: a site, a year and a run of numbers, made for the inside of the windscreen. The price is asked of
     the club stickers (products 8, vinyl) for the same number of square centimetres.
     Made like every sticker that goes inside the glass: printed in reverse on clear film, white film behind it. */
  var CLUB = VED.products['club-stickers'], STICKER = { mat: 'Vinyl sticker' }, clubUnit = CLUB.unit;
  var PSIZE = { '80 × 56 mm': [80, 56], '100 × 70 mm': [100, 70], '120 × 84 mm': [120, 84] };
  var INRUN = 'Numbered in order', INLIST = 'From my list', AYEAR = 'A year', ADATE = 'An end date', NODATE = 'No date', FROM = '001', LONG = 12;
  var thisYear = new Date().getFullYear(), nextYear = String(thisYear + (new Date().getMonth() > 7 ? 1 : 0));   /* only an example: from September on people order for next year */
  var inRun = function (s) { return s.nums === INRUN; };
  /* "001" and 50 make 001 to 050, "R1" and 3 make R1, R2, R3. Nothing when there is no number to count from */
  var runFrom = function (first, n) {
    var m = String(first || '').trim().match(/^([A-Za-z .\/#-]*)(\d+)([A-Za-z .\/#-]*)$/), out = [], i, d; if (!m) return out;
    for (i = 0; i < Math.min(n, 9999); i++) { d = String(+m[2] + i); while (d.length < m[2].length && m[2][0] === '0') d = '0' + d; out.push({ n: (m[1] + d + m[3]).toUpperCase(), sub: '', line: i + 1 }); }
    return out;
  };
  /* a line of the list: the number, then a flat or a registration. A heading that came along from a spreadsheet is the one line without any digit */
  var listed = function (s) {
    var L = String(s.list || '').split(/\r?\n/).map(function (l, i) { var c = l.split(/\s*[\t;,]\s*/).map(function (x) { return x.replace(/^"|"$/g, '').trim(); }); return { n: (c[0] || '').toUpperCase(), sub: c.slice(1).filter(Boolean).join(', '), line: i + 1, raw: l.trim() }; }).filter(function (e) { return e.raw; });
    if (L.length > 2 && !/\d/.test(L[0].raw) && L.slice(1).every(function (e) { return /\d/.test(e.raw); })) L.head = L.shift().raw;
    return L;
  };
  var permits = function (s) { var R = inRun(s) ? runFrom(s.from, Math.max(1, Math.round(+s.qty) || 1)) : listed(s); return R.length ? R : inRun(s) ? runFrom(FROM, Math.max(1, Math.round(+s.qty) || 1)) : R; };
  var untilWords = function (s) { var t = String(s.date || '').trim().replace(/^(valid\s+)?(to|until|till|expires?)\s*:?\s+/i, ''); return s.until === ADATE && t ? 'VALID TO ' + t.toUpperCase() : ''; };
  var forWhat = function (s) { return said(s.head === OWN ? s.own : s.head, 'YOUR WORDS').toUpperCase(); };
  /* the widest number and the widest second line of the run: all permits carry the same size of letters */
  var widest = function (R) { return R.filter(function (e) { return e.n.length <= LONG; }).reduce(function (b, e) { return { n: Math.max(b.n, wide(e.n, 1)), sub: Math.max(b.sub, e.sub ? wide(e.sub.toUpperCase(), 1) : 0) }; }, { n: .1, sub: 0 }); };
  /* one permit in mm: the site and what it is for on the colour, the year beside them, the number on white. e = whose; none for the print file */
  var permit = function (s, api, e, big) {
    var z = PSIZE[s.size], W = z[0], H = z[1], u = H / 70, m = 5.5 * u, c = VED.colour(s.band, 'print').hex, ink = D.lum(c) < 150 ? '#FFFFFF' : BLACK, P = { W: W, H: H, round: 5 * u, base: c, parts: [] };
    var put = function (t, x, y, cap, fill, at) { P.parts.push({ is: 'words', t: t, x: x, y: y, cap: cap, fill: fill, at: at || 'start' }); };
    var year = s.until === AYEAR ? String(s.year || '').trim() : '', till = untilWords(s), yc = year ? Math.min(11.5 * u, 34 * u / wide(year, 1)) : 0, room = W - 2 * m - (year ? wide(year, yc) + 5 * u : 0);
    var t = said(s.site, 'Your site').toUpperCase(), one = Math.min(6.6 * u, room / wide(t, 1)), L = one < 5.2 * u && /\s/.test(t) ? halves(t) : [t], cap = Math.min(L[1] ? 5 * u : 6.6 * u, room / Math.max.apply(null, L.map(function (x) { return wide(x, 1); })));
    var what = forWhat(s), wc = Math.min(4.3 * u, room / wide(what, 1)), h = L.length * cap + (L.length - 1) * cap * .36 + 2.7 * u + wc, top = 6 * u, tall = Math.max(h, yc), y = top + (tall - h) / 2;
    L.forEach(function (x, i) { y += cap + (i ? cap * .36 : 0); put(x, m, y, cap, ink); });
    put(what, m, y + 2.7 * u + wc, wc, ink);
    if (year) put(year, W - m, top + (tall + yc) / 2, yc, ink, 'end');
    P.small = Math.min(cap, wc);
    var foot = till ? Math.min(4.8 * u, (W - 2 * m) / wide(till, 1)) : 0, box = { is: 'box', x: m, y: top + tall + 3.8 * u, w: W - 2 * m, fill: '#FFFFFF', r: 2.6 * u };
    box.h = H - m - (till ? foot + 3.6 * u : 0) - box.y; P.parts.push(box);
    if (till) put(till, W / 2, H - m, foot, ink, 'middle');
    /* on the white: the logo on the left if there is one, the number in the middle of what is left */
    var f = api.file('logo'), pad = 4 * u, bh = box.h - 2 * pad, x0 = box.x + pad, r = f && f.w ? f.w / f.h : 1.3, lw = f ? Math.min(26 * u, bh * r) : 0;
    if (f) { P.parts.push({ is: 'logo', f: f, x: x0, y: box.y + (box.h - lw / r) / 2, w: lw, h: lw / r }); x0 += lw + 4 * u; }
    var aw = box.x + box.w - pad - x0, sc = big.sub ? Math.min(5 * u, aw / big.sub) : 0, nc = Math.min(21 * u, (bh - (big.sub ? sc + 3 * u : 0)) * (big.sub ? 1 : .8), aw / big.n);
    P.number = nc; P.sub = sc;
    if (e) { var sub = e.sub ? sc + 3 * u : 0, ny = box.y + (box.h - nc - sub) / 2 + nc; put(e.n, x0 + aw / 2, ny, nc, BLACK, 'middle'); if (e.sub) put(e.sub.toUpperCase(), x0 + aw / 2, ny + 3 * u + sc, sc, BLACK, 'middle'); }
    return P;
  };
  /* Behind the glass of a car, seen from the front: the passenger's corner, close up. The reflections run over the permit because it is inside */
  var onCar = function (P) {
    var k = 2.55, w = P.W * k, h = P.H * k, x = 436 - w, y = 268 - h, dots = '', i, edge = 'M-10 346Q270 326 552 296L458 -10';
    for (i = 0; i < 54; i++) { var q = i / 53, dx = -10 + 520 * q, dy = 318 - 14 * q - 27 * q * q; dots += '<circle cx="' + dx.toFixed(1) + '" cy="' + (dy - 5).toFixed(1) + '" r="2.6"/><circle cx="' + (dx + 5).toFixed(1) + '" cy="' + (dy - 13).toFixed(1) + '" r="1.5"/>'; }
    return '<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Your permit inside a windscreen, read from outside"><defs><linearGradient id="vedpg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#9CB1C4"/><stop offset=".5" stop-color="#4D6175"/><stop offset="1" stop-color="#222E3B"/></linearGradient><linearGradient id="vedpb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF1F5"/><stop offset="1" stop-color="#9BA7B5"/></linearGradient><linearGradient id="vedpp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8794A3"/><stop offset=".6" stop-color="#E8ECF1"/><stop offset="1" stop-color="#C3CBD5"/></linearGradient><clipPath id="vedpc"><path d="' + edge + 'H-10Z"/></clipPath><filter id="vedps" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#05080D" flood-opacity=".5"/></filter></defs>' +
      '<rect width="600" height="400" fill="url(#vedpb)"/><g clip-path="url(#vedpc)"><rect width="600" height="400" fill="url(#vedpg)"/><path d="M-10 262Q300 226 600 214V400H-10Z" fill="#18212C"/>' +
      '<g transform="rotate(-3 ' + (x + w / 2) + ' ' + (y + h) + ') translate(' + x + ' ' + y + ') scale(' + k + ')"><rect width="' + P.W + '" height="' + P.H + '" rx="' + P.round + '" filter="url(#vedps)"/>' + asSvg(P) + '</g>' +
      '<g fill="#090C11">' + dots + '</g><path d="' + edge + '" fill="none" stroke="#090C11" stroke-width="56"/>' +
      '<path d="M84 -10H196L46 400H-66Z" fill="#fff" opacity=".13"/><path d="M318 -10H438L288 400H168Z" fill="#fff" opacity=".1"/><path d="M462 -10H484L334 400H312Z" fill="#fff" opacity=".1"/></g>' +
      '<path d="M464 -10L560 302H610V-10Z" fill="url(#vedpp)"/><path d="M464 -10L560 302" stroke="#05070A" stroke-width="5"/><path d="M-10 348Q270 328 610 292V318Q290 350 -10 372Z" fill="#10151C"/>' +
      '<path d="M-10 336L372 302" stroke="#06080B" stroke-width="16" stroke-linecap="round"/><path d="M-10 330L368 297" stroke="#4A5563" stroke-width="2.4"/><path d="M168 320L64 412" stroke="#06080B" stroke-width="21" stroke-linecap="round"/><path d="M162 322L62 410" stroke="#3B4553" stroke-width="3"/>' +
      '<text x="360" y="388" text-anchor="middle" fill="#2A3442" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1.4" font-size="11">INSIDE THE GLASS, READ FROM OUTSIDE</text></svg>';
  };
  VED.register('parking-permits', {
    name: 'Numbered parking permits', group: G, anchor: 'print', tiers: CLUB.tiers(STICKER), minTotal: CLUB.minTotal,
    facts: 'Your site, the year and a number on each · in order or from your list · for inside the windscreen, read from outside', tile: 'Your site and a number on each, for inside the windscreen',
    photoLabel: 'On a car',
    steps: [
      { t: 'text', id: 'site', label: 'Site or club name', v: '', max: 48, ph: 'KERVO Court', demo: 'KERVO Court', req: true, reqName: 'the name of the site or club' },
      { t: 'chips', id: 'head', label: 'What it says', v: 'Parking permit', opts: ['Parking permit', 'Resident permit', 'Visitor permit', 'Staff permit', 'Member permit', OWN], free: true },
      { t: 'text', id: 'own', label: 'Your own words', v: '', max: 36, ph: 'Contractor permit', demo: 'Contractor permit', req: true, reqName: 'the words under the name', when: isOwn },
      { t: 'chips', id: 'until', label: 'Valid for', ask: 'How long is it valid', v: AYEAR, opts: [AYEAR, ADATE, NODATE], free: true },
      { t: 'text', id: 'year', label: 'Year', v: '', max: 9, ph: nextYear, demo: nextYear, req: true, reqName: 'the year', when: function (s) { return s.until === AYEAR; } },
      { t: 'text', id: 'date', label: 'End date', v: '', max: 40, ph: '31 December ' + nextYear, demo: '31 December ' + nextYear, req: true, reqName: 'the end date', when: function (s) { return s.until === ADATE; }, help: function (s) { return 'It prints as: ' + (untilWords(s) || 'VALID TO 31 DECEMBER ' + nextYear) + '.'; } },
      { t: 'chips', id: 'nums', label: 'Numbers', v: INRUN, opts: [INRUN, INLIST], free: true },
      { t: 'text', id: 'from', code: true, label: 'First number', v: FROM, max: LONG, ph: FROM, demo: FROM, req: true, reqName: 'the first number, like 1, 001 or R1', when: inRun, help: function (s) { var R = permits(s); return 'You get ' + R[0].n + (R[1] ? ' to ' + R[R.length - 1].n : '') + '.'; } },
      { t: 'area', id: 'list', code: true, label: 'Your list', v: '', ph: '001, Flat 1\n002, Flat 2\n014, AB12 CDE', demo: '001, Flat 1\n002, Flat 2\n014, AB12 CDE', req: true, reqName: 'your list, one permit on each line', when: function (s) { return !inRun(s); }, help: function (s) { var L = listed(s); return (L.length ? L.length + (L.length > 1 ? ' permits' : ' permit') + (L.head ? ', without your heading “' + L.head + '”' : '') + '. ' : '') + 'One on each line: the number, then a comma and a flat or registration if you want that printed too. You can paste it from a spreadsheet.'; } },
      { t: 'qty', id: 'qty', v: 50, presets: [25, 50, 100, 250, 500], when: inRun, help: 'Add a few spares: once on the glass, a permit isn’t made to be moved to another car.' },
      { t: 'colour', id: 'band', label: 'Colour', v: 'Traffic Blue', palette: 'print', custom: true, only: function () { return VED.PALETTES.print.map(function (c) { return c.name; }).filter(function (n) { return n !== 'White'; }); }, help: 'A new colour each year shows at a glance which permits are out of date.' },
      { t: 'upload', id: 'logo', label: 'Your logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 300, help: 'It goes on the white part, beside the number.' },
      { t: 'cards', id: 'size', label: 'Size', v: '100 × 70 mm', opts: [['80 × 56 mm', 'About as big as a bank card'], ['100 × 70 mm', 'The usual size'], ['120 × 84 mm', 'Easier to read from further away']] },
      { t: 'info', html: '<b>For the inside of the glass.</b> The print faces out, so it reads from outside. Put it on clean, dry glass, low down on the passenger side. It is a label, not a parking scheme: keep your own list of who has which number.' },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the name, the date and the numbers.' }
    ],
    qty: function (s) { return inRun(s) ? Math.max(1, Math.round(+s.qty) || 1) : Math.max(1, listed(s).length); },
    unit: function (s, api) { var z = PSIZE[s.size]; return clubUnit.call({ dims: function () { return [z[0] / 10, z[1] / 10]; } }, STICKER, api); },
    check: function (s, api) {
      var out = [], typed = function (k) { return String(s[k] || '').trim(); }, R = permits(s), P = permit(s, api, null, widest(R)), n = inRun(s) ? +s.qty : R.length, old = function (id, t) { var y = (t.match(/20\d\d/g) || []).map(Number); if (y.length && Math.max.apply(null, y) < thisYear) out.push(near(id, 'warn', 'That year has already gone. Is it a typing mistake?')); };
      if (s.until === AYEAR && typed('year')) { if (!/^20\d\d(\s*[\/–-]\s*(20)?\d\d)?$/.test(typed('year'))) out.push(near('year', 'error', 'Type a year like ' + nextYear + ' or ' + nextYear + '/' + String(+nextYear + 1).slice(2) + '. For a day, tap “An end date” above.')); else if (!/[\/–-]/.test(typed('year'))) old('year', typed('year')); }
      if (s.until === ADATE && typed('date')) { if (/\d/.test(typed('date')) && !/\d{4}|\d[\/.-]\d+[\/.-]\d\d/.test(typed('date'))) out.push(near('date', 'warn', 'There’s no year in this date. Add it if you want it printed.')); old('date', typed('date')); }
      if (inRun(s) && typed('from') && !runFrom(s.from, 1).length) out.push(near('from', 'error', /\d/.test(typed('from')) ? 'Use one number, with letters before or after it if you like: 1, 001 or R1.' : 'There has to be a number in it to count on from, like 1, 001 or R1.'));
      if (!inRun(s) && typed('list')) {
        var bad = R.filter(function (e) { return !/^[A-Z0-9][A-Z0-9 .\/#-]*$/.test(e.n) || e.n.length > LONG; }), seen = {}, twice = R.filter(function (e) { var t = seen[e.n]; seen[e.n] = 1; return t; });
        if (!R.length) out.push(near('list', 'error', 'Type at least one number.'));
        if (bad.length) out.push(near('list', 'error', 'Start every line with its number, up to ' + LONG + ' letters and digits, then a comma. Look at line ' + bad.slice(0, 4).map(function (e) { return e.line; }).join(', ') + (bad.length > 4 ? ' and ' + (bad.length - 4) + ' more' : '') + ': ' + D.esc(bad[0].raw.slice(0, 40)) + '.'));
        else if (twice.length) out.push(near('list', 'warn', D.esc(twice.slice(0, 4).map(function (e) { return e.n; }).join(', ')) + (twice.length > 1 ? ' are' : ' is') + ' in your list more than once. We print every line, so check that two cars don’t get the same number.'));
        if (R.some(function (e) { return e.sub.length > 28; })) out.push(near('list', 'warn', 'Some of the second parts are long, so they all come out small. Up to 28 letters reads better.'));
      }
      if (n > MOST) out.push(near(inRun(s) ? 'qty' : 'list', 'error', 'That’s ' + n.toLocaleString('en-GB') + ' permits, and we sell up to 1,000 online in one go. ' + api.quoteLink('Get a price for all of them') + '.'));
      if (P.small < 2.2) out.push(near(typed('own') && s.head === OWN && typed('own').length > typed('site').length ? 'own' : 'site', 'warn', 'That is a long line for this size, so it comes out small. A shorter one reads better through glass.'));
      return out;
    },
    meta: function (s) { var R = permits(s); return this.qty(s) + (this.qty(s) > 1 ? ' permits' : ' permit') + (inRun(s) ? ' · ' + R[0].n + (R[1] ? ' to ' + R[R.length - 1].n : '') : ' · from your list') + ' · ' + s.size; },
    props: function (s, api) {
      var R = permits(s), P = permit(s, api, null, widest(R)), f = api.file('logo'), mm = function (v) { return (Math.round(v * 10) / 10) + ' mm'; };
      var r = { 'Site or club': String(s.site).trim(), 'Under the name': forWhat(s), 'Year or end date': s.until === AYEAR ? String(s.year).trim() : untilWords(s) || 'None printed', 'First number': R[0] ? R[0].n : '', 'Last number': R[1] ? R[R.length - 1].n : '', Count: R.length, 'Full list': inRun(s) ? '' : R.map(function (e) { return e.n + (e.sub ? ', ' + e.sub : ''); }).join('\n'),
        Size: s.size + ', corners rounded ' + mm(P.round), Colour: api.colour(s.band, 'print').name + ', the number black on white', 'Goes on': 'Inside the glass, reads from outside', Print: 'In reverse, with white behind it', Font: FONT, Layout: 'Number ' + mm(P.number) + ' high' + (P.sub ? ', the line under it ' + mm(P.sub) : '') + (f ? ', logo at the left of the white part, number in the middle of the rest' : ', in the middle of the white part') + (f && !f.img ? '. The customer saw a grey box: we couldn’t show this file' : '') };
      return r;
    },
    /* the permit without its number, for the numbers to be merged onto. The right way round: it is turned over when it is printed */
    printFiles: function (s, api) {
      var f = api.file('logo'), F = VED.FONTS[FONT]; if (f && !f.img) return [];
      return Promise.resolve(document.fonts && document.fonts.load(F.w + ' 100px ' + F.css)).catch(function () {}).then(function () { return [{ label: 'Print file, without the numbers', file: asPrint(permit(s, api, null, widest(permits(s))), 'parking-permit-' + PSIZE[s.size].join('x') + 'mm-no-numbers-plus-2mm-all-round.png') }]; });
    },
    photo: function (s, api) { var R = permits(s); return onCar(permit(s, api, R[0], widest(R))); },
    /* the first one big, then the second and the last small, so the run can be checked */
    draw: function (s, api) {
      var R = permits(s), big = widest(R), z = PSIZE[s.size], k = Math.min(330 / z[0], 226 / z[1]), w = z[0] * k, h = z[1] * k, x = 56 + (330 - w) / 2, y = 26, o = D.frame(false), round = 5 * z[1] / 70;
      var one = function (e, px, py, q) { return '<rect x="' + (px + 2) + '" y="' + (py + 4) + '" width="' + z[0] * q + '" height="' + z[1] * q + '" rx="' + round * q + '" fill="rgba(0,0,0,.35)"/><g transform="translate(' + px.toFixed(2) + ' ' + py.toFixed(2) + ') scale(' + q.toFixed(4) + ')">' + asSvg(permit(s, api, e, big)) + '</g>'; };
      o += one(R[0], x, y, k) + D.dimH(x, x + w, y + h + 14, z[0] + ' MM') + D.dimV(x + w + 13, y, y + h, z[1] + ' MM') + D.known(466, 96, y + h, k * 10, ['card', 'coin']);
      if (R[1]) { var q = 96 / z[0], n = R.length, py = 300; o += one(R[1], x, py, q); if (n > 2) o += one(R[n - 1], x + w - 96, py, q); if (n > 3) o += '<text x="' + (x + w / 2) + '" y="' + (py + 38) + '" text-anchor="middle" fill="rgba(234,240,251,.7)" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1" font-size="12">' + (n - 3) + ' MORE</text>'; }
      return o;
    }
  });
  ['service-labels', 'weight-stack-labels', 'parking-permits'].forEach(VED.filled);
})(window.VED);
