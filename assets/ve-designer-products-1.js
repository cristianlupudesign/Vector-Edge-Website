/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 1/3: WINDOWS AND SHOPFRONT
   Rules: docs/ve-product-rules.md. Cut work <= 58 cm, print <= 132 cm.
   PRICING in each `unit` is a first pass - review before go-live.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, CUT = VED.LIMITS.cut, PRINT = VED.LIMITS.print, G = 'Windows and shopfront';
  var GLASS = { t: 'chips', id: 'glass', label: 'Which side of the glass', v: 'Outside the glass', opts: ['Outside the glass', 'Inside, reads from outside'], help: 'Not sure? Inside is the usual choice: it’s out of the weather and lasts longer. We cut it mirrored, so it reads the right way from the street.' };
  var SPELL = { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling. What I see in the preview is what gets cut.' };
  var ARTOK = { t: 'confirm', id: 'ok', text: 'I own this artwork or have permission to use it.' };
  var prem = function (c) { return c.premium ? 1.5 : 1; };
  var tails = function (t) { return /[gjpqy,;]/.test(t || ''); };
  VED.steps = { GLASS: GLASS, SPELL: SPELL, ARTOK: ARTOK };
  /* the order's line about it. Everything we draw is the right way round, so what goes inside has to be turned over before it is cut */
  VED.fitted = function (side) { return side === GLASS.v ? side : side + '. MIRRORED: the drawing is the right way round, mirror it before cutting'; };

  /* ---------- Lettering shared by window lettering and frosted decals ----------
     Up to 3 lines of text, or 2 lines and a logo. Each line has its own height and is cut as its
     own piece, so WL_MAX holds each line (and the logo) to the cutter on one side; the other side
     is unlimited. Line 1 is required on text-only jobs; with a logo every line can be blank. */
  var WL_MAX = CUT, TAIL_MAX = 45, LOGO = '2 lines and a logo', MODES = ['3 lines of text', LOGO];
  var hasLogo = function (s) { return s.mode === LOGO; };
  var noLogo = function (s) { return !hasLogo(s); };
  /* Line 1 on an arch: three fixed curves, of a third, two thirds and the whole of 120 degrees of a circle (less for a short name, or its letters fan out).
     Every letter stands square on the circle at its own middle, which is what a cutting program does with words on that radius: so the curve in
     the picture is the curve that is cut. The whole curve has to fit the cutter, not just the letters. ARCH_ADD on top of today's price, for the
     setting out. PRICE FROM THE JOB SHEET */
  var ARCS = ['Straight', 'Slight arch', 'Medium arch', 'High arch'], ARCH_ADD = 5;
  var tidy = function (t) { t = String(t || '').trim().replace(/\s+/g, ' '); return t.normalize ? t.normalize('NFC') : t; };
  var arched = function (s) { return noLogo(s) && ARCS.indexOf(s.arc) > 0 && tidy(s.l1).length > 2; };
  /* in cm: R = radius at the foot of the letters, a = the angle they take, d = how far tails hang inside it, u = accents on top of capitals, W x H = all of it */
  var arch = function (t, font, h, n) {
    t = tidy(t); var w = D.runCm(t, font, h), a = Math.min(Math.PI * 2 / 3, w / (1.6 * h)) * n / 3, R = w / a, d = tails(t) ? h * .32 : 0, u = /[\u00C0-\u00D6\u00D8-\u00DD]/.test(t) ? h * .28 : 0;
    return { t: t, h: h, R: R, a: a, d: d, u: u, W: 2 * (R + h) * Math.sin(a / 2), H: R + h + u - (R - d) * Math.cos(a / 2) };
  };
  var archOf = function (s, h) { return arch(s.l1, s.font, h || s.ln1_h, ARCS.indexOf(s.arc)); };
  var archMax = function (s) { var A = archOf(s, 1); return Math.max(2, Math.floor(CUT / Math.min(A.W, A.H))); };
  /* each letter and the angle it stands at */
  var archSet = function (A, font) {
    var run = function (t) { return D.measure(t, font, 100); }, all = run(A.t), r = A.R / A.h * D.cap(font) * 100, L = [], done = '';
    Array.from(A.t).forEach(function (c) { done += c; if (c !== ' ') L.push([c, (run(done) - run(c) / 2 - all / 2) / r]); });
    return L;
  };
  /* drawn at k units a cm, its middle at x and its top at y */
  var archSvg = function (A, font, fill, x, y, k) {
    var px = A.h * k / D.cap(font), cy = y + (A.R + A.h + A.u) * k;
    return archSet(A, font).map(function (l) { return D.text(x, cy - A.R * k, l[0], px, fill, font, 'middle', 'transform="rotate(' + (l[1] * 180 / Math.PI).toFixed(3) + ' ' + x + ' ' + cy + ')"'); }).join('');
  };
  /* The same letters as outlines, in mm, so the cutting program needs no font. They are drawn big on a canvas, in tiles a phone can hold, and
     their edge is followed to a fraction of a dot, about 0.05 mm. Letters that touch come out joined. Gives the path, or '' when the canvas
     can't be trusted (some browsers scramble it), and then the words stay text. */
  var EDGES = ['', 'BL', 'RB', 'RL', 'TR', 'TRBL', 'TB', 'TL', 'LT', 'BT', 'LTRB', 'RT', 'LR', 'BR', 'LB'];   /* from and to, by which of the four dots are ink */
  var archPath = function (A, font) {
    var f = VED.FONTS[font], e = A.h * 5, W = A.W * 10 + 2 * e, H = A.H * 10 + 2 * e, k = Math.min(20, 90 / A.h, Math.sqrt(12e6 / W / H)), w = Math.ceil(W * k), h = Math.ceil(H * k), B = 1024;
    var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), G = new Uint8Array(w * h), L = archSet(A, font), next = new Map(), lo = 1e9, hi = -1e9, o = '', tx, ty, i, j, n, p, d, q;
    c.width = c.height = B; x.font = f.w + ' ' + A.h * 10 * k / D.cap(font) + 'px ' + f.css; x.textAlign = 'center'; x.letterSpacing = '.01px';   /* a hair of spacing: joined-up fonts keep the letter shapes the page shows */
    for (ty = 0; ty < h; ty += B) for (tx = 0; tx < w; tx += B) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, B, B);
      L.forEach(function (l) { x.setTransform(1, 0, 0, 1, (e + A.W * 5) * k - tx, (e + (A.R + A.h + A.u) * 10) * k - ty); x.rotate(l[1]); x.fillText(l[0], 0, -A.R * 10 * k); });
      for (d = x.getImageData(0, 0, B, B).data, j = Math.min(B, h - ty); j--;) for (i = Math.min(B, w - tx); i--;) G[(ty + j) * w + tx + i] = d[(j * B + i) * 4 + 3];
    }
    for (i = 0; i < w; i++) if (G[i] || G[(h - 1) * w + i]) return '';
    for (j = 0; j < h; j++) if (G[j * w] || G[j * w + w - 1]) return '';
    for (j = 0; j < h - 1; j++) for (i = 0, n = j * w; i < w - 1; i++, n++) {
      p = EDGES[(G[n] > 127 ? 8 : 0) + (G[n + 1] > 127 ? 4 : 0) + (G[n + w + 1] > 127 ? 2 : 0) + (G[n + w] > 127 ? 1 : 0)]; if (!p) continue;
      q = { T: 2 * n, R: 2 * n + 3, B: 2 * (n + w), L: 2 * n + 1 }; next.set(q[p[0]], q[p[1]]); if (p[2]) next.set(q[p[2]], q[p[3]]);
    }
    next.forEach(function (to, from) {
      var P = [], q = from, a, s, t;
      do { a = q >> 1; s = q & 1 ? w : 1; t = (127.5 - G[a]) / (G[a + s] - G[a]); P.push([(a % w + (s === 1 ? t : 0) + .5) / k - e, (Math.floor(a / w) + (s === 1 ? 0 : t) + .5) / k - e]); a = next.get(q); next.delete(q); q = a; } while (q !== from && q !== undefined);
      P = thin(P, Math.max(.02, .15 / k)); if (P.length < 3) return;
      o += 'M' + P.map(function (v) { lo = Math.min(lo, v[0]); hi = Math.max(hi, v[0]); return v[0].toFixed(2) + ' ' + v[1].toFixed(2); }).join('L') + 'Z';
    });
    return hi - lo > A.W * 5 ? o : '';
  };
  /* a closed line with only the points it needs to stay within `off` of where it was */
  var thin = function (P, off) {
    var n = P.length, on = {}, S = [[0, n]], a, i, far = function (a, b) {
      var A = P[a], x = P[b % n][0] - A[0], y = P[b % n][1] - A[1], l = x * x + y * y, best = off * off, at = 0, i, u, v, t;
      for (i = a + 1; i < b; i++) { u = P[i][0] - A[0]; v = P[i][1] - A[1]; t = l ? Math.max(0, Math.min(1, (u * x + v * y) / l)) : 0; u -= t * x; v -= t * y; t = u * u + v * v; if (t > best) { best = t; at = i; } }
      return at;
    };
    while (S.length) { a = S.pop(); on[a[0]] = 1; i = far(a[0], a[1]); if (i) S.push([a[0], i], [i, a[1]]); }
    return P.filter(function (p, i) { return on[i]; });
  };
  /* A list of services: up to MOST short lines in one height, under each other or run together with dots. The same price for its size as a line. */
  var LISTS = ['No list', 'Under each other', 'In rows, with dots'], MOST = 8, DOT = ' • ';
  var listed = function (s) { return LISTS.indexOf(s.list) > 0; };
  var reach = function (t) { return /(\d[\s()-]*){7}|@|\w\.[a-z]{2}/i.test(t); };   /* a phone number, a web or mail address */
  /* the rows of the list, in cm. With dots: as few rows as fit in `wide`, broken so that the longest is as short as it can be */
  var listRows = function (s, wide) {
    var h = s.svh_h, T = VED.api.lines(s.svc).slice(0, MOST).map(tidy), run = function (t) { return D.runCm(t, s.font, h); }, w = T.map(run), best, dot, n, m;
    if (!T.length) return null;
    if (s.list === LISTS[1]) best = T.map(function (t, i) { return { t: t, h: h, w: w[i] }; });
    else {
      dot = run('n' + DOT + 'n') - run('nn'); wide = Math.max(wide, 2 * Math.max.apply(null, w) + dot);
      for (n = T.length - 1, m = 0; m < 1 << n; m++) {
        var R = [{ T: [T[0]], w: w[0] }];
        for (var j = 0; j < n; j++) { if (m >> j & 1) R.push({ T: [T[j + 1]], w: w[j + 1] }); else { var r = R[R.length - 1]; r.T.push(T[j + 1]); r.w += dot + w[j + 1]; } }
        R.top = Math.max.apply(null, R.map(function (r) { return r.w; }));
        if (R.top <= wide && (!best || R.length < best.length || (R.length === best.length && R.top < best.top))) best = R;
      }
      best = best.map(function (r) { var t = r.T.join(DOT); return { t: t, h: h, w: run(t) }; });
    }
    best.forEach(function (r, i) { r.o = i * h * 1.6; });
    return { rows: best, n: T.length, h: h, W: Math.max.apply(null, best.map(function (r) { return r.w; })), H: h * (1.6 * best.length - .6) };
  };
  /* one line's text box and its height slider */
  var lineSteps = function (n, def, ph, h) {
    var id = 'l' + n, on = n === 3 ? noLogo : null, base = { t: 'text', id: id, label: 'Line ' + n, v: '', max: 40, ph: ph || def }, out = [];
    var filled = function (s) { return (!on || on(s)) && !!String(s[id] || '').trim(); };
    var lim = function (s) { return tails(s[id]) ? TAIL_MAX : WL_MAX; };
    if (n === 1) out.push(Object.assign({}, base, { demo: def, req: true, reqName: 'the text you want cut', when: noLogo, help: 'Exactly as you want it cut, capitals and punctuation included.' }));
    out.push(Object.assign({}, base, { opt: true, when: n === 1 ? hasLogo : on }));
    out.push({ t: 'size', id: 'ln' + n, label: 'Line ' + n + ' height', when: filled, fields: [{ k: 'h', l: 'Capital letter height', v: h, min: 2, max: lim, why: 'the tallest we can cut this line' }], help: function (s) { var h = s['ln' + n + '_h'], A = n === 1 && arched(s) && archOf(s); if (A) return 'With capitals ' + h + ' cm tall, the whole arch is about ' + Math.round(A.W) + ' cm wide and ' + Math.round(A.H) + ' cm high. Measure your glass, then slide until it fits. Tallest on this curve: ' + Math.min(lim(s), archMax(s)) + ' cm, because all of it has to fit our cutter.'; return 'With capitals ' + h + ' cm tall, this line is about ' + Math.round(D.runCm(s[id], s.font, h)) + ' cm wide. Measure your glass, then slide until it fits. Tallest: ' + lim(s) + ' cm. As a guide, 10 cm reads from across a road, 5 cm from the pavement.'; } });
    return out;
  };
  /* logo as a white-on-transparent mask, cached on the file record; tinted per colour by a filter. one = it is made in one
     colour, so words and pictures inside a coloured shape are left open */
  var knockout = VED.knockout = function (f, one) {
    var key = one ? 'mono' : 'cut';
    if (!f || !f.img) return '';
    if (f[key]) return f[key];
    try {
      var im = f.img, k = Math.min(1, 1000 / Math.max(im.naturalWidth || 1000, im.naturalHeight || 1000)), w = Math.round((im.naturalWidth || 1000) * k), h = Math.round((im.naturalHeight || 1000) * k);
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, w, h);
      var d = cx.getImageData(0, 0, w, h), p = d.data, i, c = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4];
      var clear = c.some(function (o) { return p[o + 3] < 250; }), bg = [0, 1, 2].map(function (j) { return c.reduce(function (t, o) { return t + p[o + j]; }, 0) / 4; });
      for (i = 0; i < p.length; i += 4) {
        var a = clear ? p[i + 3] : Math.max(0, Math.min(255, (Math.sqrt(Math.pow(p[i] - bg[0], 2) + Math.pow(p[i + 1] - bg[1], 2) + Math.pow(p[i + 2] - bg[2], 2)) - 30) * 6.4)) * p[i + 3] / 255;
        p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = a;
      }
      cx.putImageData(d, 0, 0);
      if (one) VEFiles.insides(im, cv);
      return (f[key] = cv.toDataURL('image/png'));
    } catch (e) { return f.url; }
  };
  /* the box follows the artwork: the shorter side is held to lim, the other runs on, up to the longest we make (300 cm unless long says less) */
  var fitCut = VED.fitCut = function (s, id, f, lim, long) {
    if (!f || !f.w || !f.h) return;
    var a = f.w / f.h, W = id + '_w', H = id + '_h', k; s[H] = Math.max(1, Math.round(s[W] / a));
    if (Math.min(s[W], s[H]) > lim) { if (a >= 1) { s[H] = lim; s[W] = Math.round(lim * a); } else { s[W] = lim; s[H] = Math.round(lim / a); } }
    k = (long || 300) / Math.max(s[W], s[H]); if (k < 1) { s[W] = Math.max(1, Math.round(s[W] * k)); s[H] = Math.max(1, Math.round(s[H] * k)); }
  };
  /* ---------- Words only: set by us, for people with no artwork ----------
     Small signs, posters and floor pieces share this. fold = a long line in even pieces, so no last word stands on its own.
     lay = lines as big as they fit a space bw x bh (any unit); a line is folded when that makes the letters bigger. L = [[words, size
     against the first line], …]. Back come the rows [words, size, baseline] for letters of size 1, px = that size, w and h of the lot.
     o.top = boxes above the words, [[wide, high], …] in letters of size 1 (z.top = where each starts); o.round = the space is a circle
     bw across; o.own = our own drawing: the small lines are folded by themselves, only as often as they need, and there is room for the
     tails under the last line and the accents over the first */
  VED.fold = function (l, n) { n = Math.min(n, l.length); var k = D.wrap(l, n).length; while (n > 4 && D.wrap(l, n - 1).length === k) n--; return D.wrap(l, n); };
  VED.lay = function (L, bw, bh, font, o) {
    o = o || {}; var cap = D.cap(font), top = o.top || [], z = { px: 0 }, n, up = o.own && L[0] && /[A-Z][\u0300-\u030c]/.test(L[0][0].normalize('NFD')) ? .2 * L[0][1] : 0, seen = {};
    var long = function (t) { return seen[t] || (seen[t] = D.measure(t, font, 100) / 100); }, few = o.own && L.some(function (l) { return l[1] < 1; }) ? [99, 60, 48, 40, 34, 29, 25, 21, 18, 15, 12, 9, 6] : [0];
    for (n = 6; n < 60; n += 2) few.forEach(function (m) {
      var rows = [], wide = 0, y = 0, at = [];
      top.forEach(function (b, i) { at.push(y); y += b[1] + (i < top.length - 1 || L.length ? .32 : 0); wide = Math.max(wide, b[0]); });
      L.forEach(function (l) { var k = l[1]; VED.fold(l[0], k < 1 && m || n / k).forEach(function (t) { var was = rows[rows.length - 1]; y += was ? k * 1.1 + (was[1] === k ? 0 : o.own ? (tails(was[0]) ? .32 : .2) : .15) : k * cap + up; rows.push([t, k, y]); wide = Math.max(wide, long(t) * k); }); });
      if (o.own && rows.length && tails(rows[rows.length - 1][0])) y += rows[rows.length - 1][1] * .22;
      var px = o.round ? 1e9 : Math.min(bh / y, bw / wide), far = function (a, b, w) { a = Math.max(Math.abs(a - y / 2), Math.abs(b - y / 2)); px = Math.min(px, bw / 2 / Math.sqrt(a * a + w * w / 4)); };
      if (o.round) { top.forEach(function (b, i) { far(at[i], at[i] + b[1], b[0]); }); rows.forEach(function (r) { far(r[2] - r[1] * cap, r[2] + (tails(r[0]) ? r[1] * .22 : 0), long(r[0]) * r[1]); }); }
      if (px > z.px + 1e-6) z = { px: px, rows: rows, w: wide * px, h: y * px, top: at };
    });
    return z;
  };
  /* an arrow and a pair of footprints: [wide, high, path, the same path mirrored beside it] */
  var SYM = { Arrow: [100, 70, 'M0 21H56V0L100 35L56 70V49H0Z'], Footprints: [92, 104, 'M20 0C33 0 40 13 38 31C37 43 33 51 32 62L11 62C9 50 1 42 1 28C1 12 9 0 20 0ZM11 69L32 69C33 79 33 89 31 95C29 102 25 104 21 104C16 104 13 102 12 95C10 87 10 78 11 69Z', 1] };
  var web = function (t) { return String(t || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, ''); };   /* nobody types https:// from a poster */
  /* one poster or floor piece as plain shapes, w x h cm: the preview and the file we print from are both drawn from these.
     o = { words, small, link, logo (file), sym, dir, look, font, ink, bg (hex), shape, safe (cm at the edge that a frame may hide) } */
  VED.words = function (o, w, h) {
    var F = o.font, cap = D.cap(F), s = Math.min(w, h), u = Math.sqrt(w * h), round = o.shape === 'Circle', safe = o.safe || 0, m = Math.max(s * .07, safe), I = [], low = 99, T = [], what = [], B, z, k, t, x, y;
    var L = VED.api.lines(o.words), S = VED.api.lines(o.small), link = web(o.link), f = o.logo, a = f && f.w && f.h ? f.w / f.h : 2.4, as = function (k) { return function (t) { return [t, k]; }; };
    var sym = SYM[o.sym], up = o.sym === 'Arrow' && o.dir === 'Straight on', sa = sym ? (up ? sym[1] / sym[0] : sym[0] / sym[1]) : 1;   /* sa, a = wide against high */
    var put = function (z, x, y, c) { z.rows.forEach(function (r) { I.push(['text', x, y + z.px * r[2], z.px * r[1], r[0], c]); low = Math.min(low, z.px * r[1] * cap); }); };
    var pic = function (x, y, w, h) { I.push(['pic', x, y, w, h, f]); };
    var draw = function (x, y, w, h) {   /* the arrow, or both feet, in a box */
      var k = h / (up ? sym[0] : sym[1]), p = function (m) { I.push(['path', sym[2], m, o.ink]); };
      if (up) return p([0, -k, k, 0, x, y + h]);
      if (o.dir !== 'Left' || sym[3]) p([k, 0, 0, k, x, y]);
      if (o.dir === 'Left' || sym[3]) p([-k, 0, 0, k, x + w, y]);
    };
    if (!L.length) { L = S; S = []; }
    if (o.look === 'Frame') { t = Math.max(s * .012, .15); k = Math.max(s * .04, safe * .75); I.push(['ring', k + t / 2, k + t / 2, w - 2 * k - t, h - 2 * k - t, o.ink, t, o.shape]); m = k + t + s * .045; }
    B = [m, m, w - 2 * m, h - 2 * m];   /* the space that is left: x, y, wide, high */
    if (round) {
      if (f) { k = Math.min(2.2, .8 * a); T.push([k, k / a]); what.push(pic); }
      if (link) S = S.concat(link);
    } else {
      if (o.look === 'Colour band' && (link || S.length)) {   /* a strip along the bottom in the colour of the words */
        t = h * (w / h > 2 ? .26 : link ? .15 : .2); I.push(['rect', 0, h - t - safe / 2, w, t + safe / 2, o.ink]);
        z = VED.lay(link ? [[link, 1]] : S.map(as(1)), B[2], t * (link ? .4 : .62), F, { own: true }); put(z, w / 2, h - safe / 2 - (t + z.h) / 2, o.bg);
        B[3] = h - t - safe / 2 - s * .05 - B[1]; if (link) link = ''; else S = [];
      }
      if (f && w / h > 2) { k = Math.min(B[2] * .26, B[3] * a); pic(B[0], B[1] + (B[3] - k / a) / 2, k, k / a); t = k + m + s * .08; B[0] += t; B[2] -= t; }
      else if (f) { k = Math.min(B[2] * .6, h * .15 * a); pic(B[0] + (B[2] - k) / 2, B[1], k, k / a); t = k / a + u * .06; B[1] += t; B[3] -= t; }
      if (link) { z = VED.lay([[link, 1]], B[2], u * .045, F, { own: true }); put(z, B[0] + B[2] / 2, B[1] + B[3] - z.h, o.ink); B[3] -= z.h + u * .05; }
      if (sym && L.length && B[2] / B[3] > 1.45) { k = Math.min(B[3] * .86, B[2] * .34 / sa); draw(B[0], B[1] + (B[3] - k) / 2, k * sa, k); t = k * sa + s * .08; B[0] += t; B[2] -= t; sym = null; }
    }
    if (sym) { T.push([1.5 * sa, 1.5]); what.push(draw); }
    for (k = .3; k < .65; k += .1) { z = VED.lay(L.map(as(1)).concat(S.map(as(k))), B[2], B[3] * (round ? 1 : .94), F, { top: T, round: round, own: true }); if (!S.length || z.px * k * cap >= .028 * u) break; }   /* small lines never too small to read */
    x = B[0] + B[2] / 2; y = B[1] + (B[3] - z.h) * (round ? .5 : .48);
    T.forEach(function (b, i) { what[i](x - b[0] * z.px / 2, y + z.top[i] * z.px, b[0] * z.px, b[1] * z.px); });
    put(z, x, y, o.ink);
    return { w: w, h: h, bg: o.bg, ink: o.ink, font: F, items: I, low: low, big: L.length ? z.px * cap : 0, rows: z.rows.filter(function (r) { return r[1] === 1; }).map(function (r) { return r[0]; }) };
  };
  /* the same from the answers. No words yet = the ready ones, so the preview never stands empty */
  VED.wordArt = function (starts, s, api, d, more) {
    var pal = function (n) { return api.colour(n, 'print').hex; };
    return VED.words(Object.assign({ words: String(s.words).trim() || (s.sym && s.sym !== 'None') ? s.words : starts[s.start][0], small: s.small, link: s.link, logo: api.file('logo'), sym: s.sym, dir: s.dir, look: s.look, font: s.font, ink: pal(s.ink), bg: pal(s.bg) }, more), d[0], d[1]);
  };
  VED.wordsSvg = function (P, r, shape) {
    var k = r.w / P.w, X = function (n) { return +(r.x + n * k).toFixed(2); }, Y = function (n) { return +(r.y + n * k).toFixed(2); }, box = function (i) { return { x: X(i[1]), y: Y(i[2]), w: +(i[3] * k).toFixed(2), h: +(i[4] * k).toFixed(2) }; };
    return D.shape(shape || 'Rect', r, 'fill="' + P.bg + '"') + P.items.map(function (i) {
      var b = box(i), f = i[5], t = i[0];
      if (t === 'text') return D.text(X(i[1]), Y(i[2]), i[4], +(i[3] * k).toFixed(2), i[5], P.font);
      if (t === 'path') return '<path d="' + i[1] + '" fill="' + i[3] + '" transform="matrix(' + i[2].slice(0, 4).map(function (n) { return +(n * k).toFixed(4); }).concat(X(i[2][4]), Y(i[2][5])).join(' ') + ')"/>';
      if (t === 'rect') return D.shape('Rect', b, 'fill="' + i[5] + '"');
      if (t === 'ring') return D.shape(i[7], b, 'fill="none" stroke="' + i[5] + '" stroke-width="' + (i[6] * k).toFixed(2) + '"');
      return f.url ? '<image href="' + D.esc(f.url) + '" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" preserveAspectRatio="xMidYMid meet"/>' :
        '<g opacity=".75">' + D.shape('Rect', b, 'fill="none" stroke="' + P.ink + '" stroke-dasharray="4 3"') + D.text(b.x + b.w / 2, b.y + b.h / 2 + 4, 'YOUR LOGO', Math.min(13, b.w / 5), P.ink, 'Barlow') + '</g>';
    }).join('');
  };
  /* the file we print from: the same drawing at true size, with 3 mm more colour all round to trim off. A phone draws 16 million dots at
     most: that is 200 to the inch on A2 and 100 on A0. A JPG says its own size in its first bytes, so it opens at the right one */
  VED.wordsFile = function (P, name) {
    var f = VED.FONTS[P.font], e = .3, W = P.w + 2 * e, H = P.h + 2 * e, dpi = Math.min(300, Math.floor(2.54 * Math.sqrt(16e6 / W / H))), k = dpi / 2.54, c = document.createElement('canvas'), x = c.getContext('2d'), n = function (v) { return (v + e) * k; };
    return document.fonts.load(f.w + ' 40px ' + f.css).then(function () {
      c.width = Math.round(W * k); c.height = Math.round(H * k); x.fillStyle = P.bg; x.fillRect(0, 0, c.width, c.height); x.textAlign = 'center';
      P.items.forEach(function (i) {
        var t = i[0];
        if (t === 'rect') { x.fillStyle = i[5]; x.fillRect(0, n(i[2]), c.width, c.height); }   /* the band runs off three sides */
        if (t === 'text') { x.font = f.w + ' ' + i[3] * k + 'px ' + f.css; x.fillStyle = i[5]; x.fillText(i[4], n(i[1]), n(i[2])); }
        if (t === 'pic' && i[5].img) x.drawImage(i[5].img, n(i[1]), n(i[2]), i[3] * k, i[4] * k);
        if (t === 'path') { x.save(); x.setTransform(i[2][0] * k, i[2][1] * k, i[2][2] * k, i[2][3] * k, n(i[2][4]), n(i[2][5])); x.fillStyle = i[3]; x.fill(new Path2D(i[1])); x.restore(); }
        if (t === 'ring') {
          x.strokeStyle = i[5]; x.lineWidth = i[6] * k; x.beginPath(); var a = n(i[1]), b = n(i[2]), w = i[3] * k, h = i[4] * k, r = i[7] === 'Rounded' ? Math.min(w, h) * .14 : 0;
          if (i[7] === 'Circle') x.ellipse(a + w / 2, b + h / 2, w / 2, h / 2, 0, 0, 7); else { x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
          x.stroke();
        }
      });
      return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', .95); });
    }).then(function (b) { if (!b) throw 0; return new Response(b).arrayBuffer(); }).then(function (b) {
      var u = new Uint8Array(b); if (u[6] === 74 && u[7] === 70) { u[13] = 1; u[14] = u[16] = dpi >> 8; u[15] = u[17] = dpi & 255; }
      return [{ label: 'Print file', file: new File([u], name + '-' + Math.round(P.w * 10) + 'x' + Math.round(P.h * 10) + 'mm-plus-3mm-to-trim.jpg', { type: 'image/jpeg' }) }];
    });
  };
  /* The questions that come with "Words only". starts = { name: [words, background, words' colour, layout, picture, grey example for the small
     lines] }, o = { it: what they are making, looks, sym: ask for an arrow or footprints, art(s, api): the shapes of answers s } */
  var typed = VED.typed = function (s) { return s.what === 'Words only'; };
  VED.wordSteps = function (starts, o) {
    var first = Object.keys(starts)[0], t = starts[first], sure = function (s) { return typed(s) && (!o.sym || s.sym === 'None'); };
    return [
      { t: 'cards', id: 'what', label: 'What goes on it', ask: 'What goes on it?', v: 'My own picture', opts: [['My own picture', 'A photo, a design or a PDF'], ['Words only', 'No artwork? Type it here. Same price']] },
      { t: 'picker', id: 'start', label: 'Start from', v: first, when: typed, help: 'Pick the nearest one, then change the words and colours below.', opts: function (s, api) { return Object.keys(starts).map(function (k) { return [k, '', '', '', o.mini(k, api)]; }); } },
      { t: 'area', id: 'words', label: 'Big words', v: t[0], ph: t[0], eg: function (s) { return starts[s.start][0]; }, req: sure, opt: function (s) { return !sure(s); }, reqName: 'the words for your ' + o.it, when: typed, help: function (s, api) {
        var P = o.art(s, api); return 'We set them as big as they fit, and fold a line when that makes them bigger.' + (String(s.words).trim() ? ' At this size they are about ' + cmOf(P.big) + ' tall' + (P.low < P.big - .05 ? ', the smallest letters ' + cmOf(P.low) : '') + '.' : ''); } },
      { t: 'area', id: 'small', label: 'Small lines', opt: true, v: '', ph: t[5], eg: function (s) { return starts[s.start][5] || ' '; }, when: typed },
      { t: 'text', id: 'link', label: 'Phone or web address', opt: true, v: '', max: 60, ph: 'www.kervo.co.uk', when: typed }
    ].concat(o.sym ? [
      { t: 'chips', id: 'sym', label: 'Picture with it', v: t[4], opts: ['None', 'Arrow', 'Footprints'], when: typed },
      { t: 'chips', id: 'dir', label: 'The arrow points', v: 'Right', opts: ['Left', 'Right', 'Straight on'], when: function (s) { return typed(s) && s.sym === 'Arrow'; } }
    ] : [], [
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 600, when: typed, help: 'Goes at the top, in its own colours. A PNG or an SVG with no background looks best.' },
      { t: 'chips', id: 'look', label: 'Layout', v: t[3], opts: o.looks, when: typed, help: function (s) { return s.look === 'Colour band' && !web(s.link) && !String(s.small).trim() ? 'The band shows when you add a small line, a phone number or a web address.' : ''; } },
      { t: 'colour', id: 'bg', label: 'Background colour', palette: 'print', custom: true, v: t[1], when: typed },
      { t: 'colour', id: 'ink', label: 'Colour of the words', palette: 'print', custom: true, v: t[2], when: typed, help: 'The last one is any colour you like. Print can come out a little different from your screen.' },
      { t: 'font', id: 'font', label: 'Lettering', v: 'Barlow', fonts: ['Barlow', 'Anton', 'Archivo Black', 'Montserrat', 'Playfair', 'Pacifico'], when: typed }
    ]);
  };
  VED.wordMini = function (t, api, w, h, shape) {
    var k = 56 / h, r = { x: 50 - w * k / 2, y: 2, w: w * k, h: 56 };
    return VED.wordsSvg(VED.words({ words: t[0], small: '', link: t[3] === 'Colour band' ? 'www.kervo.co.uk' : '', sym: t[4], dir: 'Right', look: t[3], font: 'Barlow', bg: api.colour(t[1], 'print').hex, ink: api.colour(t[2], 'print').hex, shape: shape }, w, h), r, shape);
  };
  var cmOf = function (n) { return Math.max(.1, Math.round(n * 10) / 10) + ' cm'; };
  /* a ready start brings its words, colours and layout. Words they typed themselves are not lost: one press puts them back */
  VED.wordStart = function (starts, k, s, notes) {
    if (k === 'words' || k === 'start') notes.words = '';
    if (k !== 'start') return;
    var t = starts[s.start], was = String(s.words).trim();
    if (was && !Object.keys(starts).some(function (n) { return starts[n][0] === was; })) notes.words = 'This took the place of “' + D.esc(was) + '”. <button type="button" class="ved-link" data-set="words" data-v="' + D.esc(was) + '">Put my words back</button>';
    s.words = t[0]; s.bg = t[1]; s.ink = t[2]; s.look = t[3]; if ('sym' in s) s.sym = t[4];
  };
  VED.wordCheck = function (s, api, P, it) {
    var out = [], f = api.file('logo'), any = String(s.words).trim();
    if (any && P.low < 1) out.push({ id: 'words', near: true, level: 'warn', msg: 'The smallest letters are about ' + cmOf(P.low) + ' tall, so people have to stand close to read them. Use fewer words or a bigger ' + it + '.' });
    if (/book\s+(online|now)/i.test(any) && !web(s.link)) out.push({ id: 'link', near: true, level: 'info', msg: 'Add your web address or phone number, so people know where to book.' });
    if (f && f.url && !f.vec && f.flat == null && D.lum(api.colour(s.bg, 'print').hex) < 235) out.push({ id: 'logo', near: true, level: 'info', msg: 'This logo has a background of its own, so it shows as a box. Upload one with no background, or <button type="button" class="ved-link" data-set="bg" data-v="White">make the ' + it + ' white</button>.' });
    return out;
  };
  VED.wordProps = function (s, api, P) {
    var none = function (t) { return VED.api.lines(t).join(' / '); };
    return { Words: P.rows.join(' / '), 'Small lines': String(s.words).trim() ? none(s.small) : '', 'Phone or web': web(s.link), 'Picture with it': s.sym && s.sym !== 'None' ? s.sym + (s.sym === 'Arrow' ? ', ' + s.dir.toLowerCase() : '') : '', 'Logo place': api.file('logo') && !api.file('logo').url ? 'Not in the print file: put it at the top' : '', Layout: s.look, Colours: api.colour(s.ink, 'print').name + ' on ' + api.colour(s.bg, 'print').name, 'Letter height (mm)': P.big ? Math.round(P.big * 10) : '', Font: s.font };
  };
  VED.wordOk = function (s) { return typed(s) ? 'I’ve checked the spelling. What I see in the preview is what gets printed.' + (VED.api.file('logo') ? ' I own this logo or have permission to use it.' : '') : ARTOK.text; };

  /* the logo keeps its proportions inside the width x height box the customer sets */
  var logoDims = function (s, f) {
    var a = f && f.w && f.h ? f.w / f.h : s.lg_w / s.lg_h;
    return s.lg_w / s.lg_h > a ? [Math.round(s.lg_h * a), s.lg_h] : [s.lg_w, Math.round(s.lg_w / a)];
  };
  /* what is being cut, in cm: the logo on top, then the filled-in lines at their own heights */
  var stack = function (s, f) {
    var ld = hasLogo(s) ? logoDims(s, f) : null, W = ld ? ld[0] : 0, H = ld ? ld[1] : 0, tail = 0;
    var L = [[s.l1, s.ln1_h], [s.l2, s.ln2_h], [s.l3, s.ln3_h]].slice(0, hasLogo(s) ? 2 : 3).filter(function (l) { return String(l[0] || '').trim(); }).map(function (l) {
      /* the gap clears the tails of the line above, however small this line is */
      var w = D.runCm(l[0], s.font, l[1]), g = H ? Math.max(l[1] * .4, tail) : 0; W = Math.max(W, w); H += g + l[1]; tail = tails(l[0]) ? l[1] * .32 : 0;
      return { t: l[0], h: l[1], w: w, g: g };
    });
    return arched(s) || listed(s) ? setOut({ ld: ld, L: L, W: W, H: H }, s) : { ld: ld, L: L, W: W, H: H };
  };
  /* With an arch or a list every row gets a place of its own: R = the rows, y = their top in cm from the top. Under an arch the next row goes up
     into the hollow as far as it fits there. The list stands above a phone number or web address in the last line. A = the arch, S = the list */
  var setOut = function (z, s) {
    var A = arched(s) ? archOf(s) : null, W = z.ld ? z.ld[0] : 0, H = z.ld ? z.ld[1] : 0, low = H, tail = 0, R = [], Q = z.L.slice(A ? 1 : 0), S = null;
    var put = function (B, g) {
      var y = low ? low + g : 0, e = B[B.length - 1];
      if (A) B.forEach(function (b) { var r = A.R - A.d - Math.max(g, A.h * .3), x = b.w / 2, at = A.H + g; if (x < r) at = Math.min(at, A.R + A.h + A.u - Math.sqrt(r * r - x * x)); y = Math.max(y, at - (b.o || 0)); });
      B.forEach(function (b, i) { R.push({ t: b.t, h: b.h, w: b.w, y: y + (b.o || 0), more: i > 0 }); W = Math.max(W, b.w); });
      low = y + (e.o || 0) + e.h; H = Math.max(H, low); tail = tails(e.t) ? e.h * .32 : 0;
    };
    if (A) { R.push({ A: A, t: A.t, h: A.h, y: 0 }); W = A.W; H = A.H; low = A.h + A.u; tail = A.d; }
    if (listed(s)) S = listRows(s, Q.reduce(function (m, l) { return Math.max(m, l.w); }, W));
    var at = Q.length && reach(Q[Q.length - 1].t) ? Q.length - 1 : Q.length, after = 0;
    Q.concat(null).forEach(function (l, i) {
      if (S && i === at) { put(S.rows, Math.max(S.h * .9, tail)); after = S.h * .9; }
      if (l) { put([l], Math.max(l.h * .4, tail, after)); after = 0; }
    });
    return { ld: z.ld, L: z.L, W: W, H: H, A: A, S: S, R: R };
  };
  var stackArea = function (z, line, logo) { return z.L.concat(z.S ? z.S.rows : []).reduce(function (t, l) { return t + l.w * l.h * line; }, z.ld ? z.ld[0] * z.ld[1] * logo : 0); };
  /* the stack at one scale, fitted into box [w, h, cx, cy], so every line shows its real size */
  var stackArt = function (z, font, fill, box, logo, capMax) {
    var tall = z.L.concat(z.S ? z.S.rows : []).reduce(function (m, l) { return Math.max(m, l.h); }, 1), k = Math.min(box[0] / Math.max(z.W, 1), box[1] / Math.max(z.H, 1), z.ld ? Infinity : capMax / tall);
    var y = box[3] - z.H * k / 2, o = '', rows = [];
    if (z.ld) { var r = { x: box[2] - z.ld[0] * k / 2, y: y, w: z.ld[0] * k, h: z.ld[1] * k }; o += logo(r); rows.push([r.y, r.y + r.h, z.ld[1]]); y += r.h; }
    if (z.R) {
      y = box[3] - z.H * k / 2;
      z.R.forEach(function (l) {
        var t = y + l.y * k, c = l.h * k;
        if (l.A) { o += archSvg(l.A, font, fill, box[2], t, k); rows.push([t, t + l.A.H * k, Math.round(l.A.H), true]); return; }
        o += D.text(box[2], t + c, l.t, c / D.cap(font), fill, font); if (!l.more) rows.push([t, t + c, l.h]);   /* one height for the whole list: said once */
      });
      y += z.H * k;
    } else z.L.forEach(function (l) {
      y += l.g * k;
      var c = l.h * k; o += D.text(box[2], y + c, l.t, c / D.cap(font), fill, font); rows.push([y, y + c, l.h]); y += c;
    });
    return { svg: o, rows: rows, x1: box[2] - z.W * k / 2, x2: box[2] + z.W * k / 2, y2: y };
  };
  /* the overall length under the stack, and each row's own height beside it */
  var stackDims = function (a, z, light, plate) {
    var c = D.ink(light), x = Math.min(a.x2 + 12, 548), o = plate ? D.plate(a.x1 - 8, a.y2 + 14, a.x2 - a.x1 + 16, 30) : '';
    o += D.dimH(a.x1, a.x2, a.y2 + 24, '≈ ' + Math.round(z.W) + ' CM', light);
    a.rows.forEach(function (r) {
      var my = (r[0] + r[1]) / 2;
      if (plate) o += D.plate(x - 4, my - 11, 44, 22);
      /* the height of an arch stands on the left: rows that go up into its hollow have theirs on the right */
      if (r[3]) o += '<path d="M' + (a.x1 - 12) + ' ' + r[0] + 'V' + r[1] + '" stroke="' + c + '" stroke-width="1.2" fill="none"/><text x="' + (a.x1 - 17) + '" y="' + (my + 4) + '" text-anchor="end" fill="' + c + '" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1" font-size="12">' + r[2] + ' CM</text>';
      else o += '<path d="M' + x + ' ' + r[0] + 'V' + r[1] + '" stroke="' + c + '" stroke-width="1.2" fill="none"/><text x="' + (x + 5) + '" y="' + (my + 4) + '" fill="' + c + '" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1" font-size="12">' + r[2] + ' CM</text>';
    });
    return o;
  };
  var stackProps = function (s, z) {
    var o = {};
    z.L.forEach(function (l, i) {
      o['Line ' + (i + 1)] = l.t; o['Line ' + (i + 1) + ' letter height (mm)'] = l.h * 10;
      if (!i && z.A) { o['Line 1 shape'] = s.arc + ', ' + Math.round(z.A.W * 10) + ' x ' + Math.round(z.A.H * 10) + ' mm in all'; o['Line 1 arch'] = Math.round(z.A.a * 180 / Math.PI) + '° of a circle, radius ' + Math.round(z.A.R * 10) + ' mm at the foot of the letters'; }
    });
    if (z.S) {
      o['List of services'] = z.S.rows.map(function (r) { return r.t; }).join(' / '); o['List letter height (mm)'] = z.S.h * 10;
      o['List layout'] = (z.S.rows.length === 1 ? 'One row' : z.S.rows.length + (s.list === LISTS[1] ? ' lines, under each other' : ' rows')) + (s.list === LISTS[1] ? '' : ', with dots between') + ', centred';
      o['List size (mm)'] = Math.round(z.S.W) * 10 + ' x ' + Math.round(z.S.H) * 10;
    }
    if (z.L.length || z.S) o.Font = s.font;
    if (z.ld) o['Logo size (mm)'] = z.ld[0] * 10 + ' x ' + z.ld[1] * 10 + (z.L.length ? ', above the words' : '') + ', background left out';
    o['Overall size (mm)'] = Math.round(z.W) * 10 + ' x ' + Math.round(z.H) * 10;
    return o;
  };
  var stackMeta = function (z) { return '≈ ' + Math.round(z.W) + ' × ' + Math.round(z.H) + ' cm · ' + (z.L.length === 1 ? '1 line' : z.L.length + ' lines') + (z.A ? z.L.length > 1 ? ', the first arched' : ', arched' : '') + (z.S ? ', a list of ' + z.S.n : '') + (z.ld ? ' and logo' : ''); };
  var stackCheck = function (z) {
    var out = [], l = Math.round(Math.max(z.W, z.H));
    if (l > 61) out.push({ level: 'info', msg: 'About ' + l + ' cm long, so it comes rolled up. Delivery costs the same.' });
    if (Math.min(z.W, z.H) > WL_MAX) out.push({ level: 'info', msg: 'Over ' + WL_MAX + ' cm both ways, so each line comes as its own piece' + (z.S && Math.min(z.S.W, z.S.H) <= WL_MAX ? ', and the list in one,' : '') + ' for you to line up on the glass.' });
    return out;
  };
  /* logo mask tinted to the vinyl colour, fitted into rect r */
  var wlLogo = function (f, r, hex) {
    var rgb = [1, 3, 5].map(function (i) { return (parseInt(hex.substr(i, 2), 16) / 255).toFixed(3); }), src = knockout(f, true);
    if (!src) return '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="none" stroke="' + hex + '" stroke-dasharray="6 5" opacity=".7"/>' + D.text(r.x + r.w / 2, r.y + r.h / 2 + 10, 'YOUR LOGO', Math.min(34, r.w / 6), hex, 'Barlow');
    return '<filter id="vedcut" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ' + rgb[0] + '  0 0 0 0 ' + rgb[1] + '  0 0 0 0 ' + rgb[2] + '  0 0 0 1 0"/></filter>' +
      '<image href="' + D.esc(src) + '" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" preserveAspectRatio="xMidYMid meet" filter="url(#vedcut)"/>';
  };
  var logoSteps = function (help) {
    return [
      { t: 'upload', id: 'logo', label: 'Logo', req: true, reqName: 'your logo', cap: 'Upload logo', prop: 'Logo', minpx: 1000, cut: true, when: hasLogo, help: help },
      { t: 'size', id: 'lg', label: 'Logo size', pairMax: WL_MAX, pairVerb: 'cut', ratio: function (s, api) { var f = api.file('logo'); return f && f.w && f.h ? f.w / f.h : 0; }, when: hasLogo, fields: [{ k: 'w', l: 'Width', v: 40, min: 5, max: 300 }, { k: 'h', l: 'Height', v: 30, min: 5, max: 300 }], help: 'One side up to ' + WL_MAX + ' cm, the other up to 300 cm. Change one and the other follows your logo’s proportions.' }
    ];
  };
  var LOGOOK = 'I’ve checked the spelling, and I own this logo or have permission to use it.';

  VED.register('window-lettering', {
    name: 'Window lettering', group: G, anchor: 'cut', tiers: 'decal', minTotal: 12,
    facts: 'Your words in vinyl lettering, for a shop window, door or glass wall · straight or on an arch, with a list of services if you like · one colour, no background · comes ready to put on', tile: 'Your name, straight or arched, and a list of services in cut vinyl',
    steps: [{ t: 'chips', id: 'mode', label: 'What are we cutting', v: MODES[0], opts: MODES }].concat(
      logoSteps('We take the background away, so only the logo is cut, in one vinyl colour. Nothing finer than 1.5 mm. We send a proof before cutting.'),
      lineSteps(1, 'Bright Build', '', 15).reduce(function (all, st) {   /* straight or arched is asked under the words, before their height */
        return all.concat(st.t === 'size' ? [{ t: 'chips', id: 'arc', label: 'Straight or arched', v: ARCS[0], opts: ARCS, when: noLogo, help: function (s) { return arched(s) ? 'The curve in the picture is the curve we cut.' : ''; } }] : [], st);
      }, []), lineSteps(2, '', 'Building contractors', 8), lineSteps(3, '', '020 8000 0000', 6), [
        { t: 'chips', id: 'list', label: 'List of services', v: LISTS[0], opts: LISTS, help: function (s) { return listed(s) ? 'It’s a piece of its own, so you can put it anywhere on the glass.' : 'Up to ' + MOST + ' short lines, all the same height.'; } },
        { t: 'area', id: 'svc', label: 'Your services', v: '', demo: 'Haircuts\nBeard trims\nHot towel shaves\nKids’ cuts', ph: 'Haircuts\nBeard trims\nHot towel shaves\nKids’ cuts', req: true, reqName: 'your services, one on each line', when: listed, help: 'One on each line, up to ' + MOST + '.' },
        { t: 'size', id: 'svh', label: 'Height of the list', when: listed, fields: [{ k: 'h', l: 'Capital letter height', v: 5, min: 2, max: 20, why: 'the tallest we cut a list. For bigger words use line 2 or 3' }], help: function (s, api) { var S = VED.products['window-lettering'].zone(s, api).S; return S ? 'All of the list is about ' + Math.round(S.W) + ' cm wide and ' + Math.round(S.H) + ' cm high. 5 cm letters read from the pavement.' : ''; } },
        { t: 'font', id: 'font', label: 'Font', v: 'Barlow' },
        { t: 'colour', id: 'col', label: 'Vinyl colour', v: 'White', help: 'White shows best on a dark window, black on a bright one.' },
        GLASS,
        { t: 'qty', v: 1 },
        { t: 'confirm', id: 'ok', text: SPELL.text, when: noLogo },
        { t: 'confirm', id: 'ok', text: LOGOOK, when: hasLogo }
      ]),
    onFile: function (id, f, s) { if (id === 'logo') fitCut(s, 'lg', f, WL_MAX); },
    zone: function (s, api) { return stack(s, api.file('logo')); },
    /* text .012/cm2 of each line's box (lettering is mostly air); a logo is denser, .020 like a solid decal. PRICE IS A FIRST PASS */
    unit: function (s, api) { var z = this.zone(s, api); return Math.max(12, stackArea(z, .012, .020) * prem(api.colour(s.col))) + (z.A ? ARCH_ADD : 0); },
    check: function (s, api) {
      var z = this.zone(s, api), out = stackCheck(z), A = z.A, T = listed(s) ? api.lines(s.svc) : [], long = T.filter(function (t) { return t.length > 40; })[0], h;
      if (A && Math.min(A.W, A.H) > CUT) { h = archMax(s); out.push({ id: 'arc', near: true, level: 'error', msg: 'This arch is ' + Math.round(A.H) + ' cm high, and the whole curve has to fit our ' + CUT + ' cm cutter. <button type="button" class="ved-link" data-preset="ln1" data-v="' + h + '">Make line 1 ' + h + ' cm tall</button>, or pick a lower arch.' }); }
      if (noLogo(s) && ARCS.indexOf(s.arc) > 0 && !A && tidy(s.l1)) out.push({ id: 'arc', near: true, level: 'info', msg: 'An arch needs a name of 3 letters or more, so this one stays straight. Nothing is added for it.' });
      if (T.length > MOST) out.push({ id: 'svc', near: true, level: 'error', msg: 'A list can have up to ' + MOST + ' lines and yours has ' + T.length + '. Take ' + (T.length - MOST) + ' out, or make them a second design with “Add this and do another”.' });
      if (long) out.push({ id: 'svc', near: true, level: 'error', msg: 'Keep each line of the list to 40 letters. This one has ' + long.length + ': “' + D.esc(long.slice(0, 40)) + '…”' });
      return out;
    },
    /* an arched name brings its own drawing at full size, for the cutting program: the letters as outlines on their places on the curve, from the
       top left corner of the page, and under them, on a layer of its own, what to know before cutting. No outlines? Then the letters are text */
    printFiles: function (s, api) {
      var A = this.zone(s, api).A, f = VED.FONTS[s.font], inside = s.glass !== GLASS.v, w, h; if (!A) return [];
      w = Math.round(A.W * 10); h = Math.round(A.H * 10);
      var name = f.css.split(',')[0].replace(/"/g, ''), layer = function (id, of, html) { return '<g id="' + id + '" inkscape:groupmode="layer" inkscape:label="' + id + '"' + of + '>' + html + '</g>'; };
      var drawing = function (path) {
        var px = Math.max(4, Math.min(12, w / 40)), N = ['Note, not for cutting', inside ? 'MIRROR THIS BEFORE CUTTING' : 'DO NOT MIRROR THIS', inside ? 'It goes inside the glass and reads from outside.' : 'It goes on the outside of the glass.', 'Here it is the right way round, as people read it.',
          'True size: ' + w + ' x ' + h + ' mm', 'Font: ' + name + ({ 500: ' Medium', 600: ' SemiBold', 700: ' Bold' }[f.w] || ''), path ? 'The letters are outlines, so you don’t need the font.' : 'Install this font before you open the drawing.'];
        var W = Math.max(w, Math.ceil(px * 28)), H = Math.ceil(h + px * (N.length * 1.4 + 2));
        return [{ label: 'Arch drawing', file: new File(['<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="' + W + 'mm" height="' + H + 'mm" viewBox="0 0 ' + W + ' ' + H + '"><title>' + D.esc(A.t + ' · ' + name + ' ' + f.w + ' · capitals ' + A.h * 10 + ' mm · radius ' + Math.round(A.R * 10) + ' mm') + '</title>' +
          layer('Cut', '', path ? '<path d="' + path + '" fill="#000000" fill-rule="evenodd"/>' : archSvg(A, s.font, '#000000', A.W * 5, 0, 10)) +
          layer('Note', ' font-family="Arial, Helvetica, sans-serif" font-size="' + px + '" fill="#D6006C"', N.map(function (t, i) { return '<text x="0" y="' + (h + px * (i * 1.4 + 2.4)).toFixed(1) + '">' + D.esc(t) + '</text>'; }).join('')) + '</svg>'], 'arch-' + w + 'x' + h + 'mm' + (inside ? '-mirror' : '') + '.svg', { type: 'image/svg+xml' }) }];
      };
      return Promise.race([document.fonts.load(f.w + ' 100px ' + f.css, A.t), new Promise(function (ok) { setTimeout(ok, 4000, []); })]).then(function (got) { return drawing(got.length ? archPath(A, s.font) : ''); }).catch(function () { return drawing(''); });
    },
    meta: function (s, api) { return stackMeta(this.zone(s, api)) + ' · ' + s.col; },
    props: function (s, api) {
      var c = api.colour(s.col), o = stackProps(s, this.zone(s, api));
      o.Finish = 'Gloss'; o.Colour = c.name + ' ' + c.code; o.Fitted = VED.fitted(s.glass);
      return o;
    },
    draw: function (s, api) {
      var c = api.colour(s.col).hex, L = D.isLight(c), f = api.file('logo'), z = this.zone(s, api), a = stackArt(z, s.font, c, [470, 280, 292, 176], function (r) { return wlLogo(f, r, c); }, 96);
      return D.frame(L) + a.svg + stackDims(a, z, L) + (s.glass !== GLASS.v ? D.note('CUT MIRRORED · SHOWN AS SEEN FROM OUTSIDE', 388, L) : '');
    },
    /* the lettering and logo on the mockup photo's glass, at their real size */
    photoLabel: 'On a 2 m shop window',
    photo: function (s, api) {
      var c = api.colour(s.col).hex, f = api.file('logo'), z = this.zone(s, api), a = stackArt(z, s.font, c, [Math.min(580, z.W * 3), 420, 300, 300], function (r) { return wlLogo(f, r, c); }, Infinity);   /* the window is 2 m wide: 3 units = 1 cm */
      return D.scene('window-1', a.svg, { fx: 'vinyl', opacity: s.glass !== GLASS.v ? .9 : 0 });
    }
  });

  /* ---------- Opening hours ----------
     Any width on the slider, priced in a straight line through the old 25 / 35 / 45 cm prices
     (£25 / £30 / £35). PRICE IS A FIRST PASS.
     On top of that: a phone number, a website, up to three social names (£2.50 a line) and a logo (£4). The hours keep their
     size and the piece gets taller. LEAST = the smallest capitals of an added line, in cm: smaller ones, and the icons beside
     them, take too long to clean out. ADD = { chip: [step, example, sign in front of a name, icon on a 100 x 100 box] }; the
     icons are the ones the social tag designer cuts */
  var LEAST = 1.5, LOGO_ON = 'Logo', ADD = {
    Phone: ['phone', '07123 456 789'], Website: ['web', 'www.kervo.co.uk'],
    Instagram: ['insta', '@kervo', '@', 'M28 6h44a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22H28A22 22 0 0 1 6 72V28A22 22 0 0 1 28 6Zm0 12a10 10 0 0 0-10 10v44a10 10 0 0 0 10 10h44a10 10 0 0 0 10-10V28a10 10 0 0 0-10-10H28Zm22 12a20 20 0 1 1 0 40 20 20 0 0 1 0-40Zm0 12a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm25-15a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z'],
    Facebook: ['face', '/kervo', '/', 'M28 6h44a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22H28A22 22 0 0 1 6 72V28A22 22 0 0 1 28 6Zm27 88V60h11l2-13H55v-8a6 6 0 0 1 6-6h8V20H58a17 17 0 0 0-17 17v10H30v13h11v34h14Z'],
    TikTok: ['tiktok', '@kervo', '@', 'M60 6h14a27 27 0 0 0 23 23v14a41 41 0 0 1-23-7v29a30 30 0 1 1-30-30c2 0 4 0 6 1v15a15 15 0 1 0 10 14V6Z'],
    WhatsApp: ['whats', '07123 456 789', '', 'M50 6a44 44 0 0 0-37 68L7 94l21-6a44 44 0 1 0 22-82Zm0 12a32 32 0 1 1-17 59l-2-1-10 3 3-10-1-2A32 32 0 0 1 50 18Zm-14 15c-1 0-3 0-4 2-2 2-5 5-5 12s5 14 6 15 10 16 24 22c12 5 14 4 17 4 3-1 8-4 9-7 1-3 1-6 1-7l-3-2-9-4c-1-1-2-1-3 1l-4 5c-1 1-2 1-3 0-2 0-7-2-12-7-5-4-8-9-9-11 0-1 0-2 1-3l2-3 2-3v-3l-4-9c-1-2-2-2-3-2h-3Z'],
    YouTube: ['youtube', '@kervo', '@', 'M94 32a15 15 0 0 0-11-11c-9-2-33-2-33-2s-24 0-33 2A15 15 0 0 0 6 32a157 157 0 0 0 0 36 15 15 0 0 0 11 11c9 2 33 2 33 2s24 0 33-2a15 15 0 0 0 11-11 157 157 0 0 0 0-36ZM42 64V36l25 14-25 14Z'],
    X: ['ex', '@kervo', '@', 'M74 6h17L61 41l35 53H68L47 62 22 94H5l33-39L4 6h29l19 29L74 6Z'],
    LinkedIn: ['linked', '/kervo', '/', 'M14 6h72a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8Zm14 34H18v40h10V40Zm-5-18a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm59 58V57c0-11-6-17-15-17-6 0-10 3-12 6v-6H45v40h11V59c0-5 2-8 7-8s7 3 7 8v21h11Z']
  };
  var adds = function (s, k) { return (s.add || []).indexOf(k) > -1; };
  /* a pasted profile link becomes the name */
  var handle = function (t, sign) { var m = /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:instagram|facebook|fb|tiktok|youtube|x|twitter|linkedin)\.[a-z.]+\/(?:company\/|in\/|c\/)?@?([^\/?#\s]+)/i.exec(t); return m && m[1] !== 'profile.php' ? sign + m[1] : web(t); };
  /* the added lines as they are cut, top to bottom. One that is still empty shows its example */
  var added = function (s) { return Object.keys(ADD).filter(function (k) { return adds(s, k); }).map(function (k) { var a = ADD[k], v = String(s[a[0]] || '').trim(); return { k: k, id: a[0], typed: !!v, icon: a[3], t: a[3] ? handle(v || a[1], a[2]) : web(v || a[1]) }; }); };
  VED.register('opening-hours', {
    name: 'Opening hours', group: G, anchor: 'cut', tiers: 'decal',
    facts: 'Your times in vinyl lettering, for a door or window · add your phone, website, social names or logo', tile: 'Your times, phone and logo, cut to fit the door',
    steps: [
      { t: 'text', id: 'name', label: 'Business name', opt: true, v: '', max: 30, ph: 'Ivy & Fern' },
      { t: 'hours', id: 'hrs', label: 'Opens / closes', help: 'Closed that day? Take its tick off.' },
      { t: 'text', id: 'extra', label: 'Extra line', opt: true, v: '', max: 40, ph: 'Bank holidays closed' },
      { t: 'chips', id: 'add', label: 'Phone, website, socials or logo', opt: true, multi: true, none: true, v: [], opts: Object.keys(ADD).concat(LOGO_ON), off: function (o, s) { return ADD[o] && ADD[o][3] && added(s).filter(function (l) { return l.icon; }).length > 2 ? 'three social names is the most we put on one' : ''; }, help: 'Press what you want on it, press again to take it off. Lines go under the hours, your logo on top. All in the same colour.' }
    ].concat(Object.keys(ADD).map(function (k) {
      var a = ADD[k];
      return { t: 'text', id: a[0], label: a[3] ? (k === 'WhatsApp' ? 'WhatsApp number' : k + ' name') : k === 'Phone' ? 'Phone number' : k, v: '', max: /^0/.test(a[1]) ? 30 : 80, demo: a[1], ph: a[1], req: true, reqName: 'your ' + (k === 'Phone' ? 'phone number' : k === 'Website' ? 'website' : k === 'WhatsApp' ? 'WhatsApp number' : k + ' name') + ', or press ' + k + ' again to leave it out', when: function (s) { return adds(s, k); } };
    }), [
      { t: 'upload', id: 'logo', label: 'Logo', req: true, reqName: 'your logo', cap: 'Upload logo', prop: 'Logo', minpx: 1000, cut: true, when: function (s) { return adds(s, LOGO_ON); }, help: 'It goes on top, in place of the business name. We take the background away, so only the logo is cut, in one vinyl colour. Nothing finer than 1.5 mm. We send a proof before cutting.' },
      { t: 'cards', id: 'lay', label: 'Layout', v: 'Grouped', opts: [['List', 'Every day on its own row'], ['Grouped', 'Same hours merge: Mon – Fri'], ['Centred', 'One centred line per row']] },
      { t: 'chips', id: 'clock', label: 'Clock', v: '12 hour', opts: ['12 hour', '24 hour'] },
      { t: 'font', id: 'font', label: 'Font', v: 'Barlow' },
      { t: 'colour', id: 'col', label: 'Vinyl colour', v: 'White', help: 'White shows best on a dark window, black on a bright one.' },
      { t: 'size', id: 'sz', label: 'Width', fields: [{ k: 'w', l: 'Width', v: 35, min: 25, max: CUT, why: 'the widest we cut this' }], help: function (s) { var r = VED.products['opening-hours'].real(s); return 'At ' + s.sz_w + ' cm wide it comes out about ' + r.h + ' cm tall, with capitals ' + r.cap + ' cm tall' + (r.low ? ' in the hours and ' + r.low + ' cm in the lines under them' : '') + '. As a guide, 5 cm reads from the pavement and 2 to 3 cm from a doorway. Up to 58 cm wide.'; } },
      GLASS, { t: 'qty', v: 1 }, { t: 'confirm', id: 'ok', text: function (s) { return adds(s, LOGO_ON) ? LOGOOK : SPELL.text; } }
    ]),
    rows: function (s) { return D.hours(s.hrs, s.lay !== 'List', s.clock === '24 hour'); },
    /* name, hours and extra line in units where the full width is 284, the middle at 292, 200 */
    base: function (s, c) {
      var rows = this.rows(s), n = rows.length + (s.name ? 1.6 : 0) + (s.extra ? 1 : 0), lh = Math.min(40, 310 / n), px = lh * .78, y = 200 - n * lh / 2 + lh * .8, o = '', C = D.cap(s.font), q, top;
      if (s.name) { q = Math.min(lh * 1.3, D.fit(s.name, s.font, 284, 60)); o += D.text(292, y + lh * .3, s.name, q, c, s.font); top = y + lh * .3 - q * C; y += lh * 1.6; }
      /* every row in one size, the one real() states */
      var p = rows.reduce(function (m, r) { return Math.min(m, D.fit(r[0] + '   ' + r[1], s.font, 284, px)); }, px);
      if (!s.name) top = y - p * C;
      rows.forEach(function (r) {
        o += s.lay === 'Centred' ? D.text(292, y, r[0] + '\u00a0\u00a0\u00a0' + r[1], p, c, s.font) : D.text(150, y, r[0], p, c, s.font, 'start') + D.text(434, y, r[1], p, c, s.font, 'end');
        y += lh;
      });
      if (s.extra) { o += D.text(292, y, s.extra, Math.min(p, px * .8, D.fit(s.extra, s.font, 284, px)), c, s.font); y += lh; }
      return { o: o, lh: lh, px: Math.min(p, px * .8), cap: p * C, top: top, end: y - lh };
    },
    /* the whole piece in the same units: the logo above, the added lines below, a long one smaller than the rest. The size we state,
       the order and the preview are all read from here */
    plan: function (s, c) {
      var A = added(s), L = adds(s, LOGO_ON), C = D.cap(s.font), k = s.sz_w / 284, B = this.base(L ? Object.assign({}, s, { name: '' }) : s, c), o = B.o, top = B.top, end = B.end, f, a, w, h, lw, q, cap, y, em, low = 1e9, size;
      if (L) { f = VED.api.file('logo'); a = f && f.w && f.h ? f.w / f.h : 2.5; lw = Math.min(240, 90 * a); h = lw / a; top -= B.lh * .75 + h; o = wlLogo(f, { x: 292 - lw / 2, y: top, w: lw, h: h }, c) + o; }
      if (A.length) {
        em = function (l) { return D.measure(l.t, s.font, 100) / 100 + (l.icon ? 2 * C : 0); };   /* an icon is one and a half capitals tall, with half of one beside it */
        q = Math.max(B.px, LEAST / k / C); w = 0; y = end + B.lh * .35;
        a = Math.max.apply(null, A.map(function (l) { return l.icon ? em(l) : 0; }));   /* the social names share one size, and their icons stand in one column */
        A.forEach(function (l) { l.cap = Math.min(q, 284 / (l.icon ? a : em(l))) * C; if (l.icon) w = a * l.cap / C; });
        A.forEach(function (l) {
          cap = l.cap; y += Math.max(B.lh, q * C * 1.9); end = y + (l.icon ? cap * .25 : 0); size = cap * 1.5 / 88; low = Math.min(low, cap);
          o += l.icon ? '<path transform="translate(' + (292 - w / 2 - 6 * size) + ' ' + (y - cap * 1.25 - 6 * size) + ') scale(' + size + ')" fill="' + c + '" fill-rule="evenodd" d="' + l.icon + '"/>' + D.text(292 - w / 2 + cap * 2, y, l.t, cap / C, c, s.font, 'start') : D.text(292, y, l.t, cap / C, c, s.font);
        });
      }
      return { svg: o, top: top, end: end, more: !!(L || A.length), cap: B.cap * k, low: A.length ? low * k : 0, lines: A.map(function (l) { return [l.k, l.cap * k]; }), h: (end - top) * k, logo: L && [lw * k, h * k] };
    },
    real: function (s) { var P = this.plan(s, '#fff'), r = function (v) { return Math.round(v * 10) / 10; }; return { cap: r(P.cap), low: r(P.low), h: Math.round(P.h), logo: P.logo, lines: P.lines, more: P.more }; },
    unit: function (s, api) { return (12.5 + s.sz_w * .5) * prem(api.colour(s.col)) + added(s).length * 2.5 + (adds(s, LOGO_ON) ? 4 : 0); },
    check: function (s) {
      var out = this.rows(s).every(function (r) { return r[1] === 'Closed'; }) ? [{ level: 'warn', msg: 'No opening times entered yet — every day reads Closed.' }] : [], r = this.real(s);
      if (added(s).filter(function (l) { return l.icon; }).length > 3) out.push({ id: 'add', near: true, level: 'error', msg: 'Three social names is the most we put on one. Press one again to take it off.' });
      added(s).filter(function (l) { return l.typed; }).forEach(function (l) {
        var need = Math.ceil(D.runCm(l.t, s.font, LEAST) + (l.icon ? 2 * LEAST : 0)), say = function (level, msg) { out.push({ id: l.id, near: true, level: level, msg: msg }); };
        if (need > s.sz_w) say('error', 'Too long for ' + s.sz_w + ' cm: the smallest capitals we cut here are ' + LEAST + ' cm tall. ' + (need > CUT ? 'Use a shorter one or a narrower font.' : '<button type="button" class="ved-link" data-preset="sz" data-v="' + need + '">Make it ' + need + ' cm wide</button>, or use a shorter one.'));
        if (/^(Phone|WhatsApp)$/.test(l.k) && !VED.ruleOk('phone', l.t)) say('warn', 'This doesn’t look like a UK phone number. Check it before you order.');
        if (l.k === 'Website' && !VED.ruleOk('web', l.t) && !VED.ruleOk('email', l.t)) say('warn', 'This doesn’t look like a web address, like www.kervo.co.uk. Check it before you order.');
      });
      if (r.more && r.h > 61) out.push({ level: 'info', msg: 'About ' + r.h + ' cm tall, so it comes rolled up. Delivery costs the same.' });
      return out;
    },
    meta: function (s) { var r = this.real(s); return s.sz_w + ' × ' + r.h + ' cm · letters ' + (r.low && r.low < r.cap ? r.low + ' to ' : '') + r.cap + ' cm tall · ' + s.col; },
    props: function (s, api) {
      var c = api.colour(s.col), r = this.real(s), o = { 'Business name': adds(s, LOGO_ON) ? '' : s.name, Hours: this.rows(s).map(function (r) { return r[0] + ': ' + r[1]; }).join(' | '), 'Extra line': s.extra };
      added(s).forEach(function (l) { o[l.k] = l.t; });
      Object.assign(o, { Layout: s.lay, Font: s.font, Colour: c.name + ' ' + c.code, 'Width (mm)': s.sz_w * 10, Fitted: VED.fitted(s.glass) });
      if (r.more) o['Overall size (mm)'] = s.sz_w * 10 + ' x ' + r.h * 10;
      if (r.low) o['Letter height (mm)'] = 'Hours ' + Math.round(r.cap * 10) + r.lines.map(function (l) { return ', ' + l[0] + ' ' + Math.round(l[1] * 10); }).join('');
      if (r.logo) o['Logo size (mm)'] = Math.round(r.logo[0] * 10) + ' x ' + Math.round(r.logo[1] * 10) + ', on top, background left out';
      return o;
    },
    draw: function (s, api) {
      var c = api.colour(s.col).hex, L = D.isLight(c), P = this.plan(s, c), z, y;
      if (!P.more) return D.frame(L) + P.svg + D.dimH(150, 434, 372, s.sz_w + ' CM WIDE', L);
      z = Math.min(1, 328 / (P.end - P.top)); y = 188 - (P.end - P.top) * z / 2;   /* a taller piece is shown smaller, never squashed */
      return D.frame(L) + '<g transform="translate(' + 292 * (1 - z) + ' ' + (y - P.top * z) + ') scale(' + z + ')">' + P.svg + '</g>' + D.dimH(292 - 142 * z, 292 + 142 * z, 372, s.sz_w + ' CM WIDE', L) + D.dimV(292 + 142 * z + 16, y, y + (P.end - P.top) * z, Math.round(P.h) + ' CM TALL', L);
    }
  });

  /* ---------- Frosted decals (text and logo cut from etch film) ----------
     One film, no colour and no shade: a logo is flattened to one shape with its background knocked
     out, exactly as a cut vinyl logo, and every part of it is frost. */
  var frostLogo = function (f) {
    return function (r) {
      var src = knockout(f, true);
      return src ? '<image href="' + D.esc(src) + '" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" preserveAspectRatio="xMidYMid meet"/>'
        : '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#fff" opacity=".55"/>' + D.text(r.x + r.w / 2, r.y + r.h / 2 + 12, 'YOUR LOGO', Math.min(34, r.w / 6), '#fff', 'Barlow');
    };
  };
  VED.register('frosted-decals', {
    name: 'Frosted decals', group: G, anchor: 'cut', tiers: 'decal', minTotal: 14,
    facts: 'Cut from etched-glass film · looks sandblasted · one film, one frosted look · up to 58 cm', tile: 'Up to 3 lines, or 2 and a logo, in etched-glass film',
    steps: [{ t: 'chips', id: 'mode', label: 'What are we cutting', v: MODES[0], opts: MODES }].concat(
      logoSteps('Vector if you have it. We take the background away and flatten it to one shape, so it’s all one frosted look, with no colours or shading. Nothing finer than 1.5 mm. We send a proof before cutting.'),
      lineSteps(1, 'Reception', '', 12), lineSteps(2, '', 'Please ring for attention', 5), lineSteps(3, '', 'Open 9 to 5', 4), [
        { t: 'font', id: 'font', label: 'Font', v: 'Montserrat' },
        GLASS, { t: 'qty', v: 1 },
        { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling and the size.', when: noLogo },
        { t: 'confirm', id: 'ok', text: LOGOOK, when: hasLogo }
      ]),
    onFile: function (id, f, s) { if (id === 'logo') fitCut(s, 'lg', f, WL_MAX); },
    zone: function (s, api) { return stack(s, api.file('logo')); },
    /* .028/cm2 of each line's box and of the logo. PRICE IS A FIRST PASS */
    unit: function (s, api) { return Math.max(14, stackArea(this.zone(s, api), .028, .028)); },
    check: function (s, api) { return stackCheck(this.zone(s, api)); },
    meta: function (s, api) { return stackMeta(this.zone(s, api)); },
    props: function (s, api) { var o = stackProps(s, this.zone(s, api)); o.Film = 'Etched-glass film'; o.Fitted = VED.fitted(s.glass); return o; },
    /* Drawn over a lit room: the decal is the room blurred and whitened, which is what etch film does. */
    draw: function (s, api) {
      var z = this.zone(s, api), a = stackArt(z, s.font, '#fff', [430, 262, 286, 166], frostLogo(api.file('logo')), 94);
      return D.frost(a.svg, false) + stackDims(a, z, false, true) + D.plate(150, 372, 300, 22) + D.note('SHOWN ON GLASS WITH A LIT ROOM BEHIND', 387);
    },
    /* on the glass wall of the office mockup: the pane left of the door (artwork units 0-249 across) */
    photoLabel: 'On an office partition',
    photo: function (s, api) {
      var a = stackArt(this.zone(s, api), s.font, '#fff', [215, 170, 126, 190], frostLogo(api.file('logo')), 64);
      return D.scene('office-1', '<g opacity=".58">' + a.svg + '</g>');
    }
  });

  /* ---------- Frosted window film ----------
     One side of the glass is what the cutter holds to 58 cm, the other runs on to 300, wide or tall, so no pane comes in
     strips. On glass up to 58 cm high every pattern runs across. Lines are drawn in the pane's own
     units: a wider pane shows more repeats, not stretched ones. rows = heights as a share of the
     film, sw = stroke, amp + len = a wave, both as a share of the height. gap + fade: taller glass has more lines of the same
     size, this far apart, closer together at the top; they can also run up and down, the wide pattern on its side. */
  var CUSTOM = 'Custom pattern';
  var PAT = {
    'Plain': null, 'Pinstripe': { rows: [.2, .4, .6, .8], sw: .02, gap: .2, fade: 0 }, 'Stripe fade': { rows: [.13, .3, .5, .73], sw: .06, gap: .2, fade: .35 },
    'Organic lines': { rows: [.22, .52, .8], sw: .035, amp: .16, len: 2.6, gap: .3 }, 'Wave': { rows: [.33, .7], sw: .035, amp: .1, len: 1.5, gap: .4 }
  };
  var isCustom = function (s) { return s.pat === CUSTOM; };
  var isTall = function (s) { return s.sz_h > CUT; };
  /* one = the height the lines are sized for, when the glass is taller than that */
  var patPath = function (k, r, one) {
    var p = PAT[k], d = '', H = one || r.h, R = p && p.rows, n, i, y = 0;
    if (!p) return '';
    if (one) for (n = Math.round(r.h / one / p.gap), R = [], i = 0; i < n - (p.amp ? 0 : 1); i++) R.push(p.amp ? (i + .5) / n : y += (1 - p.fade + 2 * p.fade * i / (n - 1)) / n);
    R.forEach(function (f, i) {
      var y = r.y + r.h * f;
      if (!p.amp) { d += 'M' + r.x + ' ' + y + 'H' + (r.x + r.w); return; }
      var L = H * p.len, x = r.x - L * (i % 2 ? .6 : 1);
      d += 'M' + x + ' ' + y + 'q' + L / 4 + ' ' + -H * p.amp + ' ' + L / 2 + ' 0';
      for (x += L / 2; x < r.x + r.w; x += L / 2) d += 't' + L / 2 + ' 0';
    });
    return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + Math.max(1, H * p.sw) + '"/>';
  };
  var patOn = function (s, r) {   /* the pattern on this glass */
    return !isTall(s) ? patPath(s.pat, r) : s.run === 'Up and down' ? '<g transform="matrix(0 1 1 0 0 0)">' + patPath(s.pat, { x: r.y, y: r.x, w: r.h, h: r.w }) + '</g>' : patPath(s.pat, r, Math.max(30, s.sz_w) * r.k);   /* very narrow glass: not hundreds of hairlines */
  };
  var patThumb = function (k) {
    if (k === CUSTOM) return '<rect width="100" height="60" fill="currentColor" opacity=".25"/><path d="M34 44l3-11 22-20 8 9-22 20z" fill="currentColor"/>';
    return '<rect width="100" height="60" fill="currentColor" opacity=".25"/>' + patPath(k, { x: 0, y: 0, w: 100, h: 60 });
  };
  VED.register('frosted-graphics', {
    name: 'Frosted window film', group: G, anchor: 'cut', tiers: 'sign', minTotal: 18,
    facts: 'Privacy film cut to your glass, wide or tall · the pattern runs edge to edge · one side up to 58 cm, the other up to 300 cm', tile: 'Privacy film with a pattern that runs right across the glass',
    steps: [
      { t: 'picker', id: 'pat', label: 'Pattern', v: 'Stripe fade', opts: Object.keys(PAT).concat(CUSTOM).map(function (k) { return [k, '', '', '', patThumb(k)]; }) },
      { t: 'area', id: 'cdesc', label: 'Describe your pattern', v: '', ph: 'Stripes that get closer together towards the top, a row of leaves, your logo repeated…', req: true, reqName: 'a description of your pattern', when: isCustom, help: 'We draw it up to run the full width of your glass and send you a proof. If it costs more than the price here, we’ll tell you before we cut.' },
      { t: 'size', id: 'sz', label: 'Glass size', pairMax: CUT, fields: [{ k: 'w', l: 'Width', v: 90, min: 10, max: 300, step: .1, slide: 1 }, { k: 'h', l: 'Height', v: 50, min: 10, max: 300, step: .1, slide: 1 }], help: 'Measure the clear glass, edge to edge, to the nearest mm: 57.4 cm is fine. We cut the film 2 mm smaller all round, so it sits inside the edges. One side up to 58 cm, the other up to 300 cm, so a tall pane beside a door is fine too. Smooth glass only, or the smooth side of patterned glass.' },
      { t: 'chips', id: 'run', label: 'Which way the lines run', v: 'Across', opts: ['Across', 'Up and down'], when: function (s) { return isTall(s) && !!PAT[s.pat]; } },
      { t: 'text', id: 'band', label: 'Cut-out wording', opt: true, v: '', max: 30, ph: 'Meeting Room 2', help: function (s) { return 'Cut out of the film so the wording shows as clear glass.' + (String(s.band).trim() ? ' The letters come out about ' + cmOf(VED.products['frosted-graphics'].wordCap(s)) + ' tall.' : ''); } },
      { t: 'font', id: 'font', label: 'Font', v: 'Montserrat', when: function (s) { return !!s.band; } },
      { t: 'chips', id: 'pos', label: 'Wording position', v: 'Middle', opts: ['Top', 'Middle', 'Bottom'], when: function (s) { return !!s.band; } },
      Object.assign({}, GLASS, { when: function (s) { return !!s.band; }, help: 'Outside is the side people read it from. Inside: we cut it mirrored, so it still reads the right way from outside.' }),
      { t: 'qty', v: 1 },
      { t: 'confirm', id: 'ok', text: 'I’ve measured the glass and checked the pattern. The film is cut 2 mm smaller than the glass all round.' }
    ],
    /* plain 30, patterned or custom 38 per m2. PRICE IS A FIRST PASS: a custom pattern is confirmed before cutting */
    unit: function (s) { return Math.max(18, s.sz_w * s.sz_h / 10000 * (s.pat === 'Plain' && !s.band ? 30 : 38)); },
    check: function (s, api) { return (isCustom(s) ? [{ level: 'info', msg: 'Your pattern goes to the workshop with the order and we confirm it before cutting. Would rather have a price first? ' + api.quoteLink('Ask us for a quote') + '.' }] : []).concat(String(s.band).trim() && this.wordCap(s) < .8 ? { id: 'band', near: true, level: 'warn', msg: 'Your wording comes out about ' + cmOf(this.wordCap(s)) + ' tall, too small to read or cut cleanly. Use fewer words.' } : []); },
    meta: function (s) { return s.sz_w + ' × ' + s.sz_h + ' cm · ' + s.pat; },
    /* the cut-out wording at its largest: a sixth of the height, never wider than 80% of the glass. The font size, in the units of box r */
    wording: function (s, r) { return Math.min(r.h * .16, r.w * .8 / D.measure(s.band, s.font, 100) * 100); },
    wordCap: function (s) { return this.wording(s, { w: s.sz_w, h: s.sz_h }) * D.cap(s.font); },   /* its capitals, in cm */
    props: function (s) { var w = Math.round(s.sz_w * 10), h = Math.round(s.sz_h * 10); return { 'Glass size (mm)': w + ' x ' + h + ', film cut 2 mm smaller all round (' + (w - 4) + ' x ' + (h - 4) + ')', Pattern: s.pat, 'Lines run': isTall(s) && PAT[s.pat] ? s.run.toLowerCase() : '', 'Pattern description': isCustom(s) ? s.cdesc : '', 'Cut-out wording': s.band, Font: s.band ? s.font : '', 'Wording letter height (mm)': s.band ? Math.round(this.wordCap(s) * 10) : '', Position: s.band ? s.pos : '', Fitted: s.band ? VED.fitted(s.glass) : '' }; },
    /* The pane sits between two frames over a lit room: film = blurred + whitened, cut lines and wording = clear glass. */
    draw: function (s) {
      var r = isTall(s) ? D.box(s.sz_w, s.sz_h, 470, 300, 292, 180) : D.box(s.sz_w, s.sz_h, 470, 250, 292, 170), wall = '#16233D', edge = '#0A121D', right = r.x + r.w, bot = isCustom(s) ? 'CUSTOM PATTERN · WE DRAW IT UP AND SEND A PROOF' : 'SHOWN ON GLASS WITH A LIT ROOM BEHIND';
      var mask = '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#fff"/><g color="#000">' + patOn(s, r) + '</g>', slim = r.w < 40 ? 0 : 4;
      if (s.band) { var by = r.y + r.h * { Top: .2, Middle: .5, Bottom: .8 }[s.pos], px = this.wording(s, r); mask += '<rect x="' + r.x + '" y="' + (by - px) + '" width="' + r.w + '" height="' + px * 2 + '" fill="#fff"/>' + D.text(r.x + r.w / 2, by + px * .36, s.band, px, '#000', s.font); }
      return D.frost(mask, false) +
        '<rect width="' + (r.x - 8) + '" height="400" fill="' + wall + '"/><rect x="' + (right + 8) + '" width="' + (600 - right - 8) + '" height="400" fill="' + wall + '"/><rect x="' + (r.x - 8) + '" width="8" height="400" fill="' + edge + '"/><rect x="' + right + '" width="8" height="400" fill="' + edge + '"/>' +
        D.plate(r.x + r.w / 2 - 46, r.y + r.h + 10, 92, 30) + D.dimH(r.x + slim, right - slim, r.y + r.h + 20, s.sz_w + ' CM') + D.plate(right + 12, r.y - 6, 38, r.h + 12) + D.dimV(right + 18, r.y, r.y + r.h, s.sz_h + ' CM') +
        D.plate(120, 372, 360, 22) + D.note(bot, 387);
    }
  });

  /* ---------- Window posters ----------
     No white ink in the workshop, so every option ends up on a WHITE ground - nothing
     translucent is sold. Cling is printed mirrored so it reads from the street. Double sided is
     two prints back to back, charged well above a single side. PRICES ARE A FIRST PASS: the double
     sided rate is 1.6 x the dearest single side (45), the least it should ever be. */
  var ASIZE = { A4: [21, 29.7], A3: [29.7, 42], A2: [42, 59.4], A1: [59.4, 84.1], A0: [84.1, 118.9] };
  var OUTSIDE = 'Outside the glass', CLING = 'Inside, cling film', DOUBLE = 'Double sided poster';
  var PFIT = {};
  PFIT[OUTSIDE] = [38, 'White vinyl. Sticks to the outside face.', 'STUCK OUTSIDE · READS FROM OUTSIDE'];
  PFIT[CLING] = [45, 'Clings to the glass without glue, so none stays behind. Comes off and goes back up. Best for offers that change.', 'CLINGS INSIDE · PRINTED MIRRORED · READS FROM OUTSIDE'];
  PFIT[DOUBLE] = [72, 'Printed on both faces with a solid layer between, so nothing shows through. Reads from the street and from inside.', 'IN THE WINDOW · READS FROM BOTH SIDES'];
  /* For a snap frame or an A-board of their own: printed on the material of our banners, trimmed to size with no hem, so there is no glue on it.
     The frame lies about 1 cm over the print all round; words we set ourselves stay SAFE cm in. To stop selling it, take its PFIT line out */
  var FRAME = 'In a frame or A-board', HIDES = 1, SAFE = 2;
  PFIT[FRAME] = [38, 'Just the poster, for a frame you have. Not sticky. Takes the rain.', 'THE FRAME COVERS ABOUT 1 CM ALL ROUND · FRAME NOT INCLUDED'];
  var isFrame = function (s) { return s.fit === FRAME; };
  var isDouble = function (s) { return s.fit === DOUBLE; }, isTwo = function (s) { return isDouble(s) && !typed(s) && s.sides === 'Different artwork'; };   /* isTwo = each side its own picture. Words are the same on both */
  var LAM_MAX = 73.66;   /* cm. The clear laminate roll is 29 in wide, so a print fits it with its shorter side. One-way vision uses it too */
  /* ready starts: [big words, background, words, layout, picture, grey example for the small lines] */
  var PSTART = {
    'Sale': ['SALE', 'Signal Red', 'White', 'Plain', 'None', 'Up to 50% off\nThis week only'],
    'Now hiring': ['NOW HIRING', 'Safety Yellow', 'Black', 'Colour band', 'None', 'Full and part time\nAsk inside'],
    'Coming soon': ['COMING SOON', 'Navy', 'White', 'Frame', 'None', 'Opening in May'],
    'We are open': ['WE ARE OPEN', 'Green', 'White', 'Plain', 'None', 'Monday to Saturday, 9 to 5.30'],
    'Book online': ['BOOK ONLINE', 'Traffic Blue', 'White', 'Colour band', 'None', 'Or come in and ask'],
    'Closed for refit': ['CLOSED FOR REFIT', 'White', 'Black', 'Frame', 'None', 'Back on Monday 9 June']
  };
  var posterArt = function (s, api) { return VED.wordArt(PSTART, s, api, VED.products['window-posters'].dims(s), isFrame(s) ? { safe: SAFE } : null); };
  /* a plain silver snap frame round a poster at r, to scale: 2.5 cm wide, of which HIDES lie over the print */
  var snap = function (r) {
    var o = (2.5 - HIDES) * r.k, i = HIDES * r.k, a = r.x - o, b = r.y - o, c = r.x + r.w + o, d = r.y + r.h + o, e = r.x + i, f = r.y + i, g = r.x + r.w - i, h = r.y + r.h - i;
    return '<defs><linearGradient id="vedsnap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6F9"/><stop offset=".5" stop-color="#A9B3C1"/><stop offset="1" stop-color="#DCE1E8"/></linearGradient></defs>' +
      '<path d="M' + a + ' ' + b + 'H' + c + 'V' + d + 'H' + a + 'zM' + e + ' ' + f + 'V' + h + 'H' + g + 'V' + f + 'z" fill="url(#vedsnap)" stroke="rgba(14,24,38,.55)" stroke-width=".8"/>' +
      '<path d="M' + a + ' ' + b + 'L' + e + ' ' + f + 'M' + c + ' ' + b + 'L' + g + ' ' + f + 'M' + a + ' ' + d + 'L' + e + ' ' + h + 'M' + c + ' ' + d + 'L' + g + ' ' + h + '" stroke="rgba(14,24,38,.45)" stroke-width=".8"/>';
  };
  VED.register('window-posters', {
    name: 'Window posters', group: G, anchor: 'print', tiers: 'sign', minTotal: 8, fills: ['art', 'artb'],
    facts: 'Your picture or just your words, printed full colour on white so colours stay solid · outside the glass, cling, double sided or for a frame · up to 132 cm wide in one piece', tile: 'Your artwork or just your words: outside the glass, cling, double sided or for a frame',
    steps: VED.wordSteps(PSTART, { it: 'poster', looks: ['Plain', 'Frame', 'Colour band'], art: posterArt, mini: function (k, api) { return VED.wordMini(PSTART[k], api, 42, 59.4, 'Rect'); } }).concat([
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', pages: 'poster', when: function (s) { return !typed(s); }, help: 'A picture or a PDF. Upload it the right way round: if it goes inside the glass, we do the mirroring. We email you a proof before we print.' },
      { t: 'chips', id: 'fmt', label: 'Size', v: 'A2', opts: ['A4', 'A3', 'A2', 'A1', 'A0', 'Custom'], off: function (o, s) { return o === 'Custom' && isFrame(s) ? 'posters for a frame come in A sizes' : ''; }, help: function (s) { return s.fmt === 'Custom' ? '' : s.fmt + ' is ' + ASIZE[s.fmt].join(' × ') + ' cm.' + (isFrame(s) ? ' Is your frame another size? Get a free mockup and price' : ''); } },
      { t: 'chips', id: 'ori', label: 'Orientation', v: 'Portrait', opts: ['Portrait', 'Landscape'], when: function (s) { return s.fmt !== 'Custom'; } },
      { t: 'size', id: 'sz', label: 'Custom size', pairMax: PRINT, fields: [{ k: 'w', l: 'Width', v: 100, min: 10, max: 300, step: .1, slide: 1 }, { k: 'h', l: 'Height', v: 70, min: 10, max: 300, step: .1, slide: 1 }], when: function (s) { return s.fmt === 'Custom'; }, help: 'One side up to 132 cm — that’s our print width — the other up to 300 cm.' },
      { t: 'cards', id: 'fit', label: 'Where it goes', v: CLING, opts: Object.keys(PFIT).map(function (k) { return [k, PFIT[k][1]]; }), help: function (s) { return isFrame(s) ? 'We print the poster, the frame is yours. Measure the poster it takes: we trim to exactly that A size. Most frames cover about 1 cm all round, so ' + (typed(s) ? 'we keep your words 2 cm in from the edge.' : 'keep words and faces 2 cm in from the edge.') : ''; } },
      { t: 'chips', id: 'sides', label: 'Other side', v: 'Same artwork', opts: ['Same artwork', 'Different artwork'], when: function (s) { return isDouble(s) && !typed(s); } },
      { t: 'upload', id: 'artb', label: 'Side B artwork', req: true, reqName: 'the side B artwork', cap: 'Upload side B', prop: 'Side B artwork', when: isTwo },
      { t: 'cards', id: 'lam', label: 'Weather protection', v: 'None', auto: true, when: function (s) { return s.fit === OUTSIDE; }, help: 'Outside posters last longer laminated: rain, sun and wiping down.',
        opts: function (s) { var d = VED.products['window-posters'].dims(s), n = Math.min(d[0], d[1]); return [['None', 'For offers that change'], ['Gloss laminate', 'A clear film over the print', '', n > LAM_MAX ? 'our laminate is 73 cm wide and this poster is ' + n + ' cm on its shorter side. It fits A1 and smaller, or any size with one side of 73 cm or less' : '']]; } },
      { t: 'qty', v: 1, help: function (s) { return isFrame(s) ? 'An A-board takes two, one for each side.' : ''; } }, { t: 'confirm', id: 'ok', text: VED.wordOk }
    ]),
    nofit: isFrame,
    onSet: function (k, s, api, notes) {
      VED.wordStart(PSTART, k, s, notes);
      if (k !== 'fit') return;
      if (isFrame(s) && s.fmt === 'Custom') {   /* the A size nearest to theirs, and theirs again when they pick another way */
        var a = s.sz_w * s.sz_h, off = function (n) { return Math.abs(Math.log(ASIZE[n][0] * ASIZE[n][1] / a)); };
        s._fmt = 'Custom'; s.fmt = Object.keys(ASIZE).sort(function (x, y) { return off(x) - off(y); })[0]; s.ori = s.sz_w > s.sz_h ? 'Landscape' : 'Portrait';
        notes.fmt = 'Posters for a frame come in A sizes, so your ' + s.sz_w + ' × ' + s.sz_h + ' cm is now ' + s.fmt + ', the nearest one.';
      } else if (!isFrame(s) && s._fmt) { s.fmt = s._fmt; delete s._fmt; notes.fmt = ''; }
    },
    next: function (s) { return typed(s) ? ['words', 'small'] : ['art', 'artb']; },
    dims: function (s) { if (s.fmt === 'Custom') return [s.sz_w, s.sz_h]; var a = ASIZE[s.fmt]; return s.ori === 'Portrait' ? a : [a[1], a[0]]; },
    lamOn: function (s) { return s.fit === OUTSIDE && s.lam === 'Gloss laminate'; },
    unit: function (s) { var d = this.dims(s); return Math.max(8, d[0] * d[1] / 10000 * PFIT[s.fit][0] * (this.lamOn(s) ? 1.2 : 1)); },
    check: function (s, api) {
      var out = [], d = this.dims(s);
      if (typed(s)) out = VED.wordCheck(s, api, posterArt(s, api), 'poster');
      else if (VED.soft(this, 'art', s, 100) || (isTwo(s) && VED.soft(this, 'artb', s, 100))) out.push(VED.SOFT);
      if (isFrame(s) && s.fmt === 'Custom') out.push({ id: 'fmt', near: true, level: 'error', msg: 'Posters for a frame come in A sizes. Pick the one your frame takes.' });
      if (Math.max(d[0], d[1]) > 61) out.push({ level: 'info', msg: 'Over 61 cm, so it comes rolled up. ' + (isFrame(s) ? 'Let it lie flat before it goes in the frame. ' : '') + 'Delivery costs the same.' });
      return out;
    },
    meta: function (s) { var d = this.dims(s); return d[0] + ' × ' + d[1] + ' cm · ' + (isFrame(s) ? 'for a frame or A-board' : s.fit.toLowerCase()) + (this.lamOn(s) ? ' · laminated' : ''); },
    props: function (s, api) { var d = this.dims(s); return Object.assign(typed(s) ? VED.wordProps(s, api, posterArt(s, api)) : {}, { Size: s.fmt, 'Size (mm)': Math.round(d[0] * 10) + ' x ' + Math.round(d[1] * 10), 'Where it goes': s.fit, Material: isFrame(s) ? 'Banner material, trimmed to size, no hem, no eyelets' : '', Print: s.fit === OUTSIDE ? 'Right-reading on white' : isFrame(s) ? 'One side, right-reading' : isDouble(s) ? 'Both faces, ' + (typed(s) ? 'the same' : s.sides.toLowerCase()) : 'MIRRORED (reverse print), white behind. The ' + (typed(s) ? 'print file' : 'artwork') + ' is the right way round: mirror it', Laminate: this.lamOn(s) ? 'Gloss' : 'None' }); },
    printFiles: function (s, api) { return typed(s) ? VED.wordsFile(posterArt(s, api), s.fit === CLING ? 'poster-mirror' : 'poster') : []; },
    draw: function (s, api) {
      var d = this.dims(s), W = typed(s) && posterArt(s, api), dbl = isDouble(s), r = D.box(d[0], d[1], dbl ? 230 : 400, 250, dbl ? 160 : 292, 176), o = D.frame(false);
      /* a pane of glass, the poster on it, seen from the street */
      var sheet = function (r, f, tag) {
        var h = (isFrame(s) ? '' : '<rect x="' + (r.x - 30) + '" y="' + (r.y - 26) + '" width="' + (r.w + 60) + '" height="' + (r.h + 52) + '" fill="rgba(156,196,220,.10)" stroke="rgba(234,240,251,.35)" stroke-width="3"/>') + '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#FFFFFF"/>';
        h += W ? VED.wordsSvg(W, r) : f && f.url ? D.image(f, r) : D.text(r.x + r.w / 2, r.y + r.h / 2 + 8, f ? f.name : 'YOUR ARTWORK', Math.min(24, r.w / 9), 'rgba(14,24,38,.35)', 'Barlow');
        if (isFrame(s)) h += snap(r);
        else if (s.fit !== OUTSIDE) h += '<rect x="' + (r.x - 30) + '" y="' + (r.y - 26) + '" width="' + (r.w + 60) + '" height="' + (r.h + 52) + '" fill="rgba(156,196,220,.12)"/><path d="M' + (r.x - 10) + ' ' + (r.y + r.h * .7) + 'L' + (r.x + r.w * .45) + ' ' + (r.y - 26) + 'h40L' + (r.x - 30 + 40) + ' ' + (r.y + r.h + 26) + 'z" fill="rgba(255,255,255,.07)"/>';
        return h + (tag ? D.note(tag, r.y - 34).replace('x="300"', 'x="' + (r.x + r.w / 2) + '"') : '');
      };
      o += sheet(r, api.file('art'), dbl ? 'SIDE A' : '');
      if (dbl) { var b = { x: r.x + 280, y: r.y, w: r.w, h: r.h }; o += sheet(b, api.file(isTwo(s) ? 'artb' : 'art'), 'SIDE B'); }
      if (W && !String(s.words).trim()) o += D.note('EXAMPLE ONLY · YOUR WORDS GO HERE', r.y - (dbl ? 6 : 34));
      return o + (dbl ? '' : D.known(10, r.x - 52, r.y + r.h, r.k)) + D.dimH(r.x, r.x + r.w, r.y + r.h + 36, d[0] + ' CM') + D.dimV((dbl ? r.x + 280 : r.x) + r.w + 44, r.y, r.y + r.h, d[1] + ' CM') + D.note(PFIT[s.fit][2], 390);
    }
  });

  /* ---------- One-way vision (perforated window film) ----------
     Glass up to 128 cm wide, so the print (glass + 4 cm) stays within the 132 cm print limit. The clear laminate roll is 29 in, so laminate is only offered while the
     print, which is the glass + 4 cm, stays within LAM_MAX cm on the short side; past that the step
     goes and the order and the price follow. */
  var lamFits = function (s) { return Math.min(s.sz_w, s.sz_h) + 4 <= LAM_MAX; };
  var lamOn = function (s) { return lamFits(s) && s.lam === 'Yes'; };
  VED.register('one-way-vision', {
    name: 'One-way vision', group: G, anchor: 'print', tiers: 'sign', minTotal: 20,
    facts: 'Perforated window film · your print from outside, a clear view out from inside · fits on the outside of the glass', tile: 'Printed window film you can still see out through',
    steps: [
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', help: 'Bold shapes and big type work best — half the surface is holes, so fine detail is lost. We email a proof.' },
      { t: 'chips', id: 'use', label: 'What it’s going on', v: 'Shop or office window', opts: ['Shop or office window', 'Vehicle rear window'] },
      { t: 'text', id: 'veh', label: 'Vehicle make, model and year', v: '', max: 50, ph: 'Ford Transit Custom 2022', when: function (s) { return s.use === 'Vehicle rear window'; }, help: 'So we can check your sizes against that window before we print.' },
      { t: 'size', id: 'sz', label: 'Glass size', fields: [{ k: 'w', l: 'Width', v: 120, min: 20, max: 128, why: 'the widest we make this film (the print adds 2 cm each side, 132 cm in all)', step: .1, slide: 1 }, { k: 'h', l: 'Height', v: 60, min: 20, max: 300, step: .1, slide: 1 }], help: 'Measure the visible glass. Width up to 128 cm in a single piece. We add 2 cm all round to trim on the glass.' },
      { t: 'chips', id: 'lam', label: 'Clear laminate', v: 'Yes', opts: ['Yes', 'No'], when: lamFits, help: 'Stops rain and dirt filling the holes, so you can still see out in the wet. Strongly advised on vehicles. We can laminate up to 73 cm on the shorter side.' },
      { t: 'qty', v: 1 }, ARTOK
    ],
    fills: 'art', dims: function (s) { return [s.sz_w, s.sz_h]; },
    unit: function (s) { return Math.max(20, s.sz_w * s.sz_h / 10000 * 55 * (lamOn(s) ? 1.25 : 1)); },
    check: function (s, api) {
      var out = [{ level: 'info', msg: 'It works when it’s brighter outside than in. At night with the lights on inside, people can see in.' }], f = api.file('art'), car = s.use === 'Vehicle rear window';
      if (!lamFits(s)) out.push({ level: 'info', msg: 'This size comes without clear laminate: we can only laminate up to 73 cm (29 in) on the shorter side.' });
      if (car) out.push({ level: 'info', msg: 'Rear and rear-side windows only — never the windscreen or front door glass. The vehicle needs two door mirrors.' });
      if (car && !lamOn(s)) out.push({ level: 'warn', msg: (lamFits(s) ? 'Without laminate' : 'With no laminate at this size,') + ' the holes fill with water in the rain and you lose the view out through the rear window.' + (lamFits(s) ? '' : ' Under 73 cm on the shorter side we can laminate it.') });
      if (VED.soft(this, 'art', s, 72)) out.push(VED.SOFT);
      return out;
    },
    meta: function (s) { return s.sz_w + ' × ' + s.sz_h + ' cm · ' + s.use.toLowerCase() + (lamOn(s) ? ' · laminated' : ''); },
    props: function (s) { return { 'Going on': s.use, Vehicle: s.use === 'Vehicle rear window' ? s.veh : '', 'Glass size (mm)': Math.round(s.sz_w * 10) + ' x ' + Math.round(s.sz_h * 10), 'Print size (mm)': Math.round(s.sz_w * 10 + 40) + ' x ' + Math.round(s.sz_h * 10 + 40), 'Clear laminate': lamOn(s) ? 'Yes' : lamFits(s) ? 'No' : 'No, over 73.66 cm', Fit: 'Outside of the glass' }; },
    /* the whole print as the street sees it, or half and half with the view out */
    photoLabel: 'From outside', flatLabel: 'Half outside, half inside',
    photo: function (s, api) { return '<svg viewBox="0 0 600 400" role="img" aria-label="One-way vision from outside">' + this.draw(s, api, true) + '</svg>'; },
    draw: function (s, api, out) {
      var r = D.box(s.sz_w, s.sz_h, 440, 240, 292, 170), f = api.file('art'), half = out ? r.w : r.w / 2, o = D.frame(false);
      o += '<defs><pattern id="vedperf" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.7" fill="#000"/></pattern><clipPath id="vedowl"><rect x="' + r.x + '" y="' + r.y + '" width="' + half + '" height="' + r.h + '"/></clipPath><clipPath id="vedowr"><rect x="' + (r.x + half) + '" y="' + r.y + '" width="' + half + '" height="' + r.h + '"/></clipPath></defs>';
      /* left half: what the street sees. right half: what you see from inside. */
      o += '<g clip-path="url(#vedowl)"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#fff"/>' + (f && f.url ? D.image(f, r) : D.text(r.x + r.w / 2, r.y + r.h / 2 + 8, f ? f.name : 'YOUR ARTWORK', 24, 'rgba(14,24,38,.35)', 'Barlow')) + '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="url(#vedperf)" opacity=".28"/></g>';
      if (!out) o += '<g clip-path="url(#vedowr)"><svg x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">' + D.SCENE + '</svg><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#000" opacity=".32"/></g>';
      if (!out) o += '<path d="M' + (r.x + half) + ' ' + (r.y - 8) + 'v' + (r.h + 16) + '" stroke="#E8F338" stroke-width="2" stroke-dasharray="6 4"/>';
      return o + D.known(10, r.x - 26, r.y + r.h, r.k) + D.note('FROM OUTSIDE', r.y - 12).replace('x="300"', 'x="' + (r.x + half / 2) + '"') + (out ? '' : D.note('FROM INSIDE', r.y - 12).replace('x="300"', 'x="' + (r.x + half * 1.5) + '"')) + D.dimH(r.x, r.x + r.w, r.y + r.h + 22, s.sz_w + ' CM') + D.dimV(r.x + r.w + 20, r.y, r.y + r.h, s.sz_h + ' CM');
    }
  });
})(window.VED);
