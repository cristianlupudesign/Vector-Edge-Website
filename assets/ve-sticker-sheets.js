/* ============================================================
   VECTOR EDGE - STICKER SHEETS (templates/page.sticker-sheets.liquid)
   Up to 12 of the customer's own pictures on one A5, A4 or A3 sheet, each sticker cut round by itself.
   The page finds every outline, lays the sheet out at real size and shows it on the film they pick. When it goes in the
   cart it makes the two files the workshop needs: the print (PNG or JPG at real size) and the cut lines (SVG in mm).
   Nothing leaves the browser before that.
   Prices, sizes, films and words are at the top of the template. Lengths here are in cm unless a name says px.
   ============================================================ */
(function () {
  'use strict';
  var root = document.querySelector('.ve-sheets'); if (!root) return;
  var CFG = JSON.parse(document.getElementById('ve-sheets-setup').textContent), WORDS = CFG.words;
  var EDGE = .6, GAP = .3, RIM = .2;        /* no print at the edge of the sheet, between two stickers, and round each picture */
  var LEAST = 2.5, THIN = 1, MOST = 12;     /* longest side and shorter side at least; different pictures on a sheet */
  var ROUND = .35, SMALL = 900, TOL = 42;   /* corner of a rounded sticker; working copy in px; how far a colour may be off the background */
  var MB = 1048576, SVGNS = 'http://www.w3.org/2000/svg';

  function $(q) { return root.querySelector(q); }
  function all(q) { return [].slice.call(root.querySelectorAll(q)); }
  function find(list, k) { return list.filter(function (x) { return x.key === k; })[0]; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* the owner's words, with {name} and the like filled in. {bigger} = pick a bigger sheet, or what to do when there is none */
  function say(k, o) { return (WORDS[k] || '').replace(/\{(\w+)\}/g, function (_, n) { return n === 'bigger' ? WORDS[S.sheet === CFG.sheets[CFG.sheets.length - 1].key ? 'noBigger' : 'bigger'] : o && o[n] != null ? o[n] : ''; }); }
  function cm(n) { return String(Math.round(n * 10) / 10); }
  function money(n) { return '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function neat(n) { return money(n).replace(/\.00$/, ''); }   /* on the page £203, on the order £203.00 */
  function many(n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); }
  function breathe() { return new Promise(function (ok) { setTimeout(ok, 0); }); }   /* lets the page answer a finger between two jobs */
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function pen(c) { var x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; return x; }
  function each(list, job) { return list.reduce(function (before, x, i) { return before.then(function () { return job(x, i); }); }, Promise.resolve()); }   /* one after the other */

  /* ---------- what the customer picked ---------- */
  /* pics = [{ id, name, cut: shape | rect | disc, keep: background stays, part: which part of a photo a circle keeps, turn: quarter turns to the right, n, size }]
     each = how many of each: 0 = we choose, 'own' = a number and a size per picture (n, size). open = the picture that is open.
     sent = this very sheet is in the cart */
  var S = { sheet: 'A4', each: 0, film: 'standard', lam: 'glossy', qty: 1, pics: [] };
  var FILES = {}, PICS = {};   /* by id: the customer's file, and what we know of the picture */
  var eg = [], docs = [], L = null, on = '', busy = false, told = '';   /* the example, files we can't lay out here, the layout on screen, the picture that is open, reading or sending, why "how many" moved */
  var stage = $('#ss-stage'), ctx = stage.getContext('2d'), input = $('#ss-file'), btn = $('#se-cart'), flash = $('#se-flash'), work = $('#se-overlay-work');

  function pics() { return S.pics.length ? S.pics : eg; }
  function know(o) { return PICS[o.id]; }
  function sheet() { return find(CFG.sheets, S.sheet); }

  /* ---------- reading a picture ---------- */
  /* its background off, where its ink is, and a small copy to draw with. im = anything a canvas can draw, w x h px */
  function study(im, w, h, win) {
    var k = Math.min(1, SMALL / Math.max(win[2], win[3])), c = canvas(win[2] * k, win[3] * k), x = pen(c), W = c.width, H = c.height, N = W * H, d, i, j, q, at, clear = 0;
    x.drawImage(im, win[0], win[1], win[2], win[3], 0, 0, W, H);
    d = x.getImageData(0, 0, W, H).data;
    var p = { w: w, h: h, win: win, W: W, H: H, k: W / win[2], pic: c, kind: 'photo', on: null, off: null, bg: null, white: false, grids: {}, rings: {} };
    for (i = 3; i < N * 4; i += 4) if (d[i] < 128) clear++;
    if (clear > N * .001) {
      p.kind = 'clear'; p.on = new Uint8Array(N);
      for (i = 0; i < N; i++) p.on[i] = d[i * 4 + 3] > 40 ? 1 : 0;
    } else {
      /* a plain background: nearly all of the rim has the colour of the corners. It goes from the edge inwards, so the inside of an "O" stays */
      at = [0, W - 1, (H - 1) * W, N - 1];
      q = [0, 1, 2].map(function (ch) { var v = at.map(function (n) { return d[n * 4 + ch]; }).sort(function (a, b) { return a - b; }); return (v[1] + v[2]) / 2; });
      var plain = function (n) { n *= 4; var r = d[n] - q[0], g = d[n + 1] - q[1], b = d[n + 2] - q[2]; return r * r + g * g + b * b < TOL * TOL; };
      var rim = [], off = new Uint8Array(N), stack = new Int32Array(N), top = 0, push = function (n) { if (!off[n] && plain(n)) { off[n] = 1; stack[top++] = n; } };
      for (i = 0; i < W; i++) rim.push(i, (H - 1) * W + i);
      for (i = 0; i < H; i++) rim.push(i * W, i * W + W - 1);
      if (rim.filter(plain).length / rim.length >= .9) {
        var spread = function (a) { while (a < top) { i = stack[a++]; j = i % W; if (j) push(i - 1); if (j < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); } };
        rim.forEach(push); spread(0);
        p.on = new Uint8Array(N); for (i = j = 0; i < N; i++) if (!off[i]) { p.on[i] = 1; j++; }
        if (j) { p.kind = 'plain'; p.off = off; p.bg = 'rgb(' + q.map(Math.round) + ')'; p.rgb = q; p.white = Math.min(q[0], q[1], q[2]) > 214; } else p.on = null;   /* one flat colour: a rectangle */
        /* a coloured background goes from the inside of an "O" as well; a speck that happens to have that colour stays (2). White we don't print anyway */
        if (p.off && !p.white) for (at = 0; at < N; at++) if (!off[at] && plain(at)) { top = 0; push(at); spread(0); if (top < 60) while (top) off[stack[--top]] = 2; }
        for (i = 0; i < N; i++) if (off[i] === 2) off[i] = 0;
        if (p.off) { p.wide = new Uint8Array(N); for (i = 0; i < N; i++) if (off[i]) { j = i % W; p.wide[i] = 1; if (j) p.wide[i - 1] = 1; if (j < W - 1) p.wide[i + 1] = 1; if (i >= W) p.wide[i - W] = 1; if (i < N - W) p.wide[i + W] = 1; } }   /* and one square further, for the soft rim */
      }
    }
    if (p.on) { dust(p); box(p); if (!p.box) { p.kind = 'photo'; p.on = p.off = null; } }
    p.whole = ink(p, d, true); p.bare = p.off ? ink(p, d) : p.whole;   /* with its background colour, and without */
    return p;
  }
  /* specks too small to be anything are not part of the shape */
  function dust(p) {
    var W = p.W, N = W * p.H, on = p.on, seen = new Uint8Array(N), q = new Int32Array(N), i, a, z, n, x; if (N < 40000) return;
    for (i = 0; i < N; i++) if (on[i] && !seen[i]) {
      a = 0; z = 1; q[0] = i; seen[i] = 1;
      while (a < z) {
        n = q[a++]; x = n % W;
        if (x && on[n - 1] && !seen[n - 1]) { seen[n - 1] = 1; q[z++] = n - 1; }
        if (x < W - 1 && on[n + 1] && !seen[n + 1]) { seen[n + 1] = 1; q[z++] = n + 1; }
        if (n >= W && on[n - W] && !seen[n - W]) { seen[n - W] = 1; q[z++] = n - W; }
        if (n < N - W && on[n + W] && !seen[n + W]) { seen[n + W] = 1; q[z++] = n + W; }
      }
      if (z < 12) while (z) on[q[--z]] = 0;
    }
  }
  function box(p) {
    var l = p.W, t = p.H, r = -1, b = -1, i, x, y;
    for (i = 0; i < p.W * p.H; i++) if (p.on[i]) { x = i % p.W; y = (i - x) / p.W; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    p.box = r < 0 ? null : [l, t, r + 1, b + 1];
  }
  /* is this dot (n = its place in d) the plain background, or a mix of it with white: the soft rim that is left round white letters? */
  function ground(p, d, n) {
    var q = p.rgb, r = d[n] - q[0], g = d[n + 1] - q[1], b = d[n + 2] - q[2], R = 255 - q[0], G = 255 - q[1], B = 255 - q[2], t = Math.max(0, Math.min(1, (r * R + g * G + b * B) / (R * R + G * G + B * B || 1)));
    r -= t * R; g -= t * G; b -= t * B; return r * r + g * g + b * b < TOL * TOL;
  }
  /* we don't print white, so white parts show the bare film: how much of the picture is that, and is there anything else at all */
  function ink(p, d, whole) {
    var seen = 0, white = 0, dark = 0, tones = new Uint8Array(4096), i, n, low;
    for (i = 0; i < p.W * p.H; i += 3) if (d[i * 4 + 3] > 200 && (whole && (p.off || !p.on) || p.on && p.on[i] && !(p.off && p.wide[i] && ground(p, d, i * 4)))) { n = i * 4; seen++; low = Math.min(d[n], d[n + 1], d[n + 2]); if (low > 235) white++; else if (low < 215) dark++; tones[(d[n] >> 4) * 256 + (d[n + 1] >> 4) * 16 + (d[n + 2] >> 4)] = 1; }
    p.tones = tones.reduce(function (a, b) { return a + b; }, 0);   /* how many colours: a photo has hundreds, a logo a handful */
    return { pale: seen ? white / seen : 1, blank: dark < p.W * p.H * .001 };
  }
  /* the small copy, with or without its plain background */
  function art(p, keep) {
    if (!p.off || keep) return p.pic;
    if (!p.art) { p.art = canvas(p.W, p.H); var x = pen(p.art), id, i; x.drawImage(p.pic, 0, 0); id = x.getImageData(0, 0, p.W, p.H); for (i = 0; i < p.wide.length; i++) if (p.wide[i] && ground(p, id.data, i * 4)) id.data[i * 4 + 3] = 0; x.putImageData(id, 0, 0); }
    return p.art;
  }
  function look(im, w, h) {
    var p = study(im, w, h, [0, 0, w, h]), b = p.box, m, win;
    /* a small logo on a big empty page: look again at that part only, or its outline would be rough */
    if (b && (p.kind === 'clear' || p.white) && p.k < 1 && Math.max((b[2] - b[0]) / p.W, (b[3] - b[1]) / p.H) < .55) {
      m = Math.max(b[2] - b[0], b[3] - b[1]) * .06 + 3;
      win = [Math.max(0, b[0] - m) / p.k, Math.max(0, b[1] - m) / p.k]; win.push(Math.min(p.W, b[2] + m) / p.k - win[0], Math.min(p.H, b[3] + m) / p.k - win[1]);
      m = study(im, w, h, win); if (m.box && m.kind === p.kind) return m;
    }
    return p;
  }

  /* ---------- the body of a sticker: the part of the picture that is printed ---------- */
  /* in px of the small copy: x, y, w, h, how it is cut (cut) and a colour under it (fill) */
  function body(o) {
    var p = know(o), b = p.box, cut = o.cut, r, m, i, n, x, y, X, Y;
    if (cut === 'shape') return { cut: cut, x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] };
    if (cut === 'rect') {
      if (!b || o.keep) return { cut: cut, x: 0, y: 0, w: p.W, h: p.H };
      m = Math.max(b[2] - b[0], b[3] - b[1]) * .07; return { cut: cut, x: b[0] - m, y: b[1] - m, w: b[2] - b[0] + 2 * m, h: b[3] - b[1] + 2 * m };
    }
    if (!b) { r = Math.min(p.W, p.H); m = { start: 0, end: 1 }[o.part]; if (m == null) m = .5; return { cut: cut, x: (p.W - r) * m, y: (p.H - r) * m, w: r, h: r }; }   /* a photo fills the circle */
    /* a logo sits whole in it: the circle clears the furthest corner. One that is round already gets no extra ring */
    X = (b[0] + b[2]) / 2; Y = (b[1] + b[3]) / 2;
    if (!p.reach) { for (i = n = r = 0; i < p.W * p.H; i++) if (p.on[i]) { x = i % p.W + .5 - X; y = Math.floor(i / p.W) + .5 - Y; n++; r = Math.max(r, x * x + y * y); } p.reach = Math.sqrt(r) * (n > .85 * Math.PI * r ? 1 : 1.1); }
    return { cut: cut, x: X - p.reach, y: Y - p.reach, w: p.reach * 2, h: p.reach * 2, fill: o.keep ? p.bg : '' };
  }
  function shape(o) { var b = body(o); return b.w / b.h; }
  function roundRect(x, X, Y, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  /* the print of one sticker (it) at d px per cm, white edge included. from = the picture; k = its px for one px of the small
     copy; left, top = where the small copy starts in it. Cut round its shape, a soft shadow may run on into the edge */
  function print(it, d, from, k, left, top) {
    var p = know(it.o), b = body(it.o), c = canvas(it.w * d, it.h * d), x = pen(c), rim = RIM * d, z = (it.w - 2 * RIM) * d / b.w, m = b.cut === 'shape' ? rim / z : 0,
      x0 = Math.max(0, b.x - m), y0 = Math.max(0, b.y - m), x1 = Math.min(p.W, b.x + b.w + m), y1 = Math.min(p.H, b.y + b.h + m);
    x.drawImage(from, left + x0 * k, top + y0 * k, (x1 - x0) * k, (y1 - y0) * k, rim + (x0 - b.x) * z, rim + (y0 - b.y) * z, (x1 - x0) * z, (y1 - y0) * z);
    c.of = { x: b.x - rim / z, y: b.y - rim / z, z: z, b: b, d: d }; return c;
  }
  /* the corners of a photo and all that lies outside a circle come off; a circle's colour goes under */
  function trim(c) {
    var x = c.getContext('2d'), b = c.of.b, rim = RIM * c.of.d, W = c.width, H = c.height;
    if (b.fill) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = b.fill; x.fillRect(0, 0, W, H); }
    if (b.cut !== 'shape') {
      x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000';
      if (b.cut === 'disc') { x.beginPath(); x.arc(W / 2, H / 2, W / 2 - rim, 0, 7); } else roundRect(x, rim, rim, W - 2 * rim, H - 2 * rim, (ROUND - RIM) * c.of.d);
      x.fill();
    }
    x.globalCompositeOperation = 'source-over'; return c;
  }

  /* ---------- the line the blade follows ---------- */
  /* how far every square is from the nearest marked one, squared (Felzenszwalb and Huttenlocher) */
  function away(mark, w, h) {
    var FAR = 1e12, n = Math.max(w, h), d = new Float64Array(w * h), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), i;
    for (i = 0; i < w * h; i++) d[i] = mark[i] ? 0 : FAR;
    function line(at, step, len) {
      var k = 0, q, s; for (q = 0; q < len; q++) f[q] = d[at + q * step];
      v[0] = 0; z[0] = -FAR; z[1] = FAR;
      for (q = 1; q < len; q++) {
        do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && k--);
        v[++k] = q; z[k] = s; z[k + 1] = FAR;
      }
      for (q = k = 0; q < len; q++) { while (z[k + 1] < q) k++; d[at + q * step] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
    }
    for (i = 0; i < w; i++) line(i, w, h);
    for (i = 0; i < h; i++) line(i * w, 1, w);
    return d;
  }
  /* the ink on a grid f times coarser: a square counts as soon as there is any ink in it, so thin lines are never lost */
  function grid(p, f) {
    if (p.grids[f]) return p.grids[f];
    var b = p.box, w = Math.ceil((b[2] - b[0]) / f), h = Math.ceil((b[3] - b[1]) / f), g = new Uint8Array(w * h), x, y;
    for (y = b[1]; y < b[3]; y++) for (x = b[0]; x < b[2]; x++) if (p.on[y * p.W + x]) g[((y - b[1]) / f | 0) * w + ((x - b[0]) / f | 0)] = 1;
    return p.grids[f] = { w: w, h: h, on: g };
  }
  /* the outline of a picture printed w cm wide, grown by the white edge: one closed line, no thin slits, inner holes ignored.
     Points in cm from the finished sticker's top left corner */
  function outline(p, w) {
    var key = w.toFixed(3); if (p.rings[key]) return p.rings[key];
    var b = p.box, tall = w * (b[3] - b[1]) / (b[2] - b[0]), f = 1, g, s, C, turn, pad, W, H, m, d, i, x, y, F, parts, pts;
    while (f < 8 && (b[2] - b[0]) / f / 2 / w > 45) f *= 2;   /* fine enough is 0.2 mm a square; finer only takes longer */
    g = grid(p, f); s = (b[2] - b[0]) / f / w;                /* squares per cm */
    /* grow by the edge and a bit, then shrink by that bit: it closes gaps under twice the bit. Parts that don't touch are one
       sticker, so the bit grows until they are joined */
    for (turn = 0, C = .25; turn < 5; turn++, C *= 2) {
      pad = Math.ceil((RIM + C) * s) + 2; W = g.w + 2 * pad; H = g.h + 2 * pad; m = new Uint8Array(W * H);
      for (y = 0; y < g.h; y++) for (x = 0; x < g.w; x++) if (g.on[y * g.w + x]) m[(y + pad) * W + x + pad] = 1;
      d = away(m, W, H); for (i = 0; i < W * H; i++) m[i] = d[i] > (RIM + C) * (RIM + C) * s * s ? 1 : 0;
      d = away(m, W, H); F = new Uint8Array(W * H); for (i = 0; i < W * H; i++) F[i] = d[i] >= C * C * s * s ? 1 : 0;
      parts = walk(F, W, H); if (parts.length < 2) break;
    }
    pts = parts.length > 1 ? wrap([].concat.apply([], parts)) : parts[0];
    pts = simple(smooth(pts, Math.max(2, Math.round(.09 * s))), .004 * s).map(function (q) { return [Math.max(0, Math.min(w + 2 * RIM, (q[0] + .5 - pad) / s + RIM)), Math.max(0, Math.min(tall + 2 * RIM, (q[1] + .5 - pad) / s + RIM))]; });
    return p.rings[key] = pts;
  }
  /* once round the outside of every part */
  function walk(F, w, h) {
    var seen = new Uint8Array(w * h), out = [], q = new Int32Array(w * h), D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], i, a, z, n, x, y, t, k, dir, pts, guard;
    for (i = 0; i < w * h; i++) if (F[i] && !seen[i]) {
      for (a = 0, z = 1, q[0] = i, seen[i] = 1; a < z; a++) for (t = 0; t < 8; t++) { n = q[a] + D[t][0] + D[t][1] * w; if (F[n] && !seen[n]) { seen[n] = 1; q[z++] = n; } }   /* the grid has an empty rim, so n is always on it */
      x = i % w; y = (i - x) / w; dir = guard = 0; pts = [];
      do { for (t = 0; t < 8; t++) { k = (dir + 6 + t) % 8; n = (y + D[k][1]) * w + x + D[k][0]; if (F[n]) { x += D[k][0]; y += D[k][1]; dir = k; break; } } pts.push([x, y]); } while ((x !== i % w || y !== (i - i % w) / w) && ++guard < 60000);
      out.push(pts);
    }
    return out;
  }
  /* a band stretched round loose parts that are too far apart to join */
  function wrap(P) {
    P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function half(list) { var h = []; list.forEach(function (p) { var n; while ((n = h.length) > 1 && (h[n - 1][0] - h[n - 2][0]) * (p[1] - h[n - 2][1]) - (h[n - 1][1] - h[n - 2][1]) * (p[0] - h[n - 2][0]) <= 0) h.pop(); h.push(p); }); return h.slice(0, -1); }
    var h = half(P).concat(half(P.reverse())), out = [];
    h.forEach(function (p, i) { var q = h[(i + 1) % h.length], n = Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))) || 1, k; for (k = 0; k < n; k++) out.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
    return out;
  }
  function smooth(p, r) {
    var n = p.length; if (n < r * 4) return p;
    return p.map(function (_, i) { var x = 0, y = 0, k, q; for (k = -r; k <= r; k++) { q = p[(i + k + n) % n]; x += q[0]; y += q[1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; });
  }
  /* leaves out the points that lie on a straight line, give or take tol (Douglas and Peucker) */
  function simple(p, tol) {
    function run(a, b) {
      var i, d, most = 0, at = 0, dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], len = Math.sqrt(dx * dx + dy * dy) || 1e-9;
      for (i = a + 1; i < b; i++) { d = Math.abs((p[i][0] - p[a][0]) * dy - (p[i][1] - p[a][1]) * dx) / len; if (d > most) { most = d; at = i; } }
      return most > tol ? run(a, at).concat(run(at, b)) : [p[a]];
    }
    var h = p.length >> 1; return run(0, h).concat(run(h, p.length - 1));
  }
  /* the same line for the screen (px per cm) and as an SVG path (mm), so what they see is what we cut */
  function cutLine(it, x, X, Y, k) {
    if (it.o.cut === 'disc') { x.beginPath(); x.arc(X + it.w * k / 2, Y + it.h * k / 2, it.w * k / 2, 0, 7); x.closePath(); }
    else if (it.o.cut === 'rect') roundRect(x, X, Y, it.w * k, it.h * k, ROUND * k);
    else { x.beginPath(); outline(know(it.o), it.w - 2 * RIM).forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](X + q[0] * k, Y + q[1] * k); }); x.closePath(); }
  }
  function cutPath(it) {
    var X = it.x * 10, Y = it.y * 10, w = it.w * 10, h = it.h * 10, f = function (n) { return +n.toFixed(2); }, r = f(it.o.cut === 'disc' ? w / 2 : Math.min(ROUND * 10, w / 2, h / 2));
    function turn(x, y) { return 'a' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + y; }   /* quarter turns: half a circle in one go wanders off with the least rounding */
    if (it.o.cut !== 'shape') return 'M' + f(X + r) + ' ' + f(Y) + 'h' + f(w - 2 * r) + turn(r, r) + 'v' + f(h - 2 * r) + turn(-r, r) + 'h' + f(2 * r - w) + turn(-r, -r) + 'v' + f(2 * r - h) + turn(r, -r) + 'Z';
    return outline(know(it.o), it.w - 2 * RIM).map(function (q, i) { return (i ? 'L' : 'M') + f(X + q[0] * 10) + ' ' + f(Y + q[1] * 10); }).join('') + 'Z';
  }

  /* ---------- laying the sheet out ---------- */
  /* The pictures take turns: 1 2 3 1 2 3, so the same one is not side by side while there are others. To lose little room they go by
     height, tallest first, in groups of two or more that share their rows. One group for all looks most mixed, more groups give
     bigger stickers. some = the groupings to try, or null for all of them and then one picture after the other, which fits most */
  var known = {};
  function splits(m) {   /* m pictures in groups, fewest groups first: 4 = [4] or [2, 2] */
    if (known[m]) return known[m]; var out = [];
    (function go(left, list) { if (!left) out.push(list); for (var n = left; n > 1; n--) if (left - n !== 1) go(left - n, list.concat(n)); })(m, []);
    return known[m] = (m > 1 ? out : [[m]]).sort(function (a, b) { return a.length - b.length; });
  }
  function turns(group) {   /* more of one than of another: they spread evenly between the others */
    var out = []; group.forEach(function (d, i) { d.on.forEach(function (n, j) { out.push([(j + .5) / d.on.length, i, n]); }); });
    return out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (q) { return q[2]; });
  }
  function rows(it, some, W, H) {
    var by = [], i, R;
    it.forEach(function (k, n) { var d = by.filter(function (z) { return z.o === k.o; })[0]; if (!d) by.push(d = { o: k.o, h: k.h, i: by.length, on: [] }); d.on.push(n); });
    by.sort(function (a, b) { return b.h - a.h || a.i - b.i; }); some = some || splits(by.length).concat([by.map(function () { return 1; })]);
    for (i = 0; i < some.length; i++) if ((R = filled(it, by, some[i], W, H))) { R.split = some[i]; return R; }
    return null;
  }
  /* every sticker upright, in the first row with room for it where it does not land next to itself. null = they don't all fit */
  function filled(it, by, split, W, H) {
    var R = [], y = -GAP, from = 0, g, i, j, on, k, r, last;
    for (g = 0; g < split.length; g++) for (on = turns(by.slice(from, from += split[g])), i = 0; i < on.length; i++) {
      k = it[on[i]]; last = R[R.length - 1]; r = null; if (k.w > W + 1e-9) return null;
      for (j = 0; j < R.length && !r; j++) if (R[j].x + k.w <= W + 1e-9 && (R[j] === last || k.h <= R[j].h + 1e-9 && it[R[j].on[R[j].on.length - 1]].o !== k.o)) r = R[j];
      if (!r) { R.push(r = { g: g, h: 0, x: 0, on: [] }); y += GAP; }
      if (k.h > r.h) { y += k.h - r.h; r.h = k.h; }
      if (y > H + 1e-9) return null;
      r.on.push(on[i]); r.x += k.w + GAP;
    }
    R.tall = Math.max(0, y); return R;
  }
  /* where each one goes: [[x, y]] by item. Rows of different groups take turns too, and a row starts with another picture than the ones
     above it. What room is left over goes between them, up to 1.2 cm; the rest round the outside */
  function spread(it, R, W, H) {
    var all = [], seen = [], at = [], above = [[], []], spare = H - R.tall, gy = Math.min(1.2, spare / (R.length + 1)), top = (spare - gy * (R.length - 1)) / 2;
    R.forEach(function (r) { all[r.g] = (all[r.g] || 0) + 1; });
    R.forEach(function (r) { seen[r.g] = (seen[r.g] || 0) + 1; r.turn = (seen[r.g] - .5) / all[r.g]; });
    R.slice().sort(function (a, b) { return a.turn - b.turn || a.g - b.g; }).forEach(function (r) {
      var n = r.on.length, left = W - r.x + GAP, gx = Math.min(1.2, left / (n + 1)), best = null, i, line;
      function put(on) {
        var x = (left - gx * (n - 1)) / 2, cost = 0;
        on = on.map(function (m, j) {
          var q = { n: m, o: it[m].o, x: x, to: x + it[m].w }; x = q.to + GAP + gx; if (j && it[on[j - 1]].o === q.o) cost += 99;
          above.forEach(function (z, far) { z.forEach(function (u) { if (u.o === q.o) cost += Math.max(0, Math.min(u.to, q.to) - Math.max(u.x, q.x)) * (far ? .4 : 1); }); });
          return q;
        });
        if (!best || cost < best.cost - 1e-6) best = { on: on, cost: cost };
      }
      for (i = 0; i < 2 * n; i++) { line = r.on.slice(i % n).concat(r.on.slice(0, i % n)); put(i < n ? line : line.reverse()); }
      best.on.forEach(function (q) { at[q.n] = [q.x, top + (r.h - it[q.n].h) / 2]; });
      above = [best.on, above[0]]; top += r.h + GAP + gy;
    });
    return at;
  }
  /* sizes that differ a lot: big ones first, each into the free corner it fills best. What doesn't fit has no place in at */
  function corners(it, W, H) {
    var free = [[0, 0, W + GAP, H + GAP]], at = [], r = 0, b = 0;
    it.map(function (_, i) { return i; }).sort(function (a, z) { return it[z].w * it[z].h - it[a].w * it[a].h || a - z; }).forEach(function (n) {
      var w = it[n].w + GAP, h = it[n].h + GAP, best = null, next = [];
      free.forEach(function (f) { if (w > f[2] + 1e-9 || h > f[3] + 1e-9) return; var s = Math.min(f[2] - w, f[3] - h) + f[1] * .02; if (!best || s < best.s) best = { s: s, x: f[0], y: f[1] }; });
      if (!best) return;
      at[n] = [best.x, best.y]; r = Math.max(r, best.x + w); b = Math.max(b, best.y + h);
      free.forEach(function (f) {
        if (best.x >= f[0] + f[2] - 1e-9 || best.x + w <= f[0] + 1e-9 || best.y >= f[1] + f[3] - 1e-9 || best.y + h <= f[1] + 1e-9) { next.push(f); return; }
        if (best.x > f[0] + 1e-9) next.push([f[0], f[1], best.x - f[0], f[3]]);
        if (best.x + w < f[0] + f[2] - 1e-9) next.push([best.x + w, f[1], f[0] + f[2] - best.x - w, f[3]]);
        if (best.y > f[1] + 1e-9) next.push([f[0], f[1], f[2], best.y - f[1]]);
        if (best.y + h < f[1] + f[3] - 1e-9) next.push([f[0], best.y + h, f[2], f[1] + f[3] - best.y - h]);
      });
      free = next.filter(function (f, i) { return f[2] > 1 && f[3] > 1 && !next.some(function (g, j) { return j !== i && f[0] >= g[0] - 1e-9 && f[1] >= g[1] - 1e-9 && f[0] + f[2] <= g[0] + g[2] + 1e-9 && f[1] + f[3] <= g[1] + g[3] + 1e-9 && (j < i || f[2] * f[3] < g[2] * g[3] - 1e-9); }); });
    });
    r = (W + GAP - r) / 2; b = (H + GAP - b) / 2;   /* the lot in the middle of the sheet */
    return at.map(function (q) { return [q[0] + r, q[1] + b]; });
  }
  function ways() { var z = sheet(); return [[z.h, z.w], [z.w, z.h]]; }   /* lying first: it shows bigger on a screen, so upright has to be clearly better */
  function placed(it, at, way) {
    var out = { W: way[0], H: way[1], it: [], n: it.length };
    it.forEach(function (k, i) { if (at[i]) out.it.push({ o: k.o, w: k.w, h: k.h, x: EDGE + at[i][0], y: EDGE + at[i][1] }); });
    out.over = it.length - out.it.length; return out;
  }
  /* k of each, all with the same area, as big as the sheet allows. A better mix may cost up to 5% of the size */
  function same(k) {
    var list = pics(), a = list.map(shape), all = splits(list.length), best = null, out;
    function items(s) { var it = []; list.forEach(function (o, i) { for (var n = 0; n < k; n++) it.push({ o: o, w: s * Math.sqrt(a[i]) + 2 * RIM, h: s / Math.sqrt(a[i]) + 2 * RIM }); }); return it; }
    ways().forEach(function (way) {
      var W = way[0] - 2 * EDGE, H = way[1] - 2 * EDGE, top, few, mix = null;
      function seek(some, lo, hi, n) {   /* the biggest size, from lo to hi, at which one of these groupings fits */
        var got = null, s, it, R;
        for (s = lo; n--; s = (lo + hi) / 2) { it = items(s); R = rows(it, some, W, H); if (R) { got = { s: s, it: it, R: R, W: W, H: H, way: way }; lo = s; } else if (got) hi = s; else return null; }
        return got;
      }
      top = seek(all, .4, 42, 16); if (!top) return;
      few = all.filter(function (g) { return g.length < top.R.split.length && rows(items(top.s * .95), [g], W, H); });
      few.forEach(function (g) { if (g.length > few[0].length) return; var t = seek([g], top.s * .95, top.s * 1.02, 8); if (!mix || t.s > mix.s) mix = t; });
      top = mix || top; if (!best || top.s > best.s * 1.04) best = top;
    });
    if (!best) return { W: ways()[0][0], H: ways()[0][1], it: [], n: 0, over: 0, s: 0, fine: false };
    out = placed(best.it, spread(best.it, best.R, best.W, best.H), best.way); out.s = best.s;
    out.fine = best.it.every(function (z) { return Math.max(z.w, z.h) >= LEAST && Math.min(z.w, z.h) >= THIN; });
    return out;
  }
  /* finished size from its longest side, white edge included */
  function sized(o, size) { var a = shape(o), long = size - 2 * RIM; return a >= 1 ? { o: o, w: size, h: long / a + 2 * RIM } : { o: o, w: long * a + 2 * RIM, h: size }; }
  function smallest(o) { var a = shape(o); return Math.ceil(Math.max(LEAST, (THIN - 2 * RIM) * Math.max(a, 1 / a) + 2 * RIM) * 10) / 10; }
  function biggest(o) { var z = sheet(), top = 0; ways().forEach(function (w) { var a = shape(o), W = w[0] - 2 * EDGE - 2 * RIM, H = w[1] - 2 * EDGE - 2 * RIM; top = Math.max(top, a >= 1 ? Math.min(W, H * a) : Math.min(H, W / a)); }); return Math.floor(Math.min(top + 2 * RIM, z.h - 2 * EDGE) * 10) / 10; }
  /* their own numbers and sizes, times f */
  function own(f) {
    var it = [], best = null, more;
    pics().forEach(function (o) { var z = sized(o, Math.max(smallest(o), Math.min(biggest(o), f === 1 ? o.size : Math.floor(o.size * f * 10) / 10))), n; for (n = 0; n < o.n; n++) it.push(z); });
    more = Math.max(0, it.length - 200); it = it.slice(0, 200);   /* a sheet never holds more than about 150 */
    ways().forEach(function (way) {
      var W = way[0] - 2 * EDGE, H = way[1] - 2 * EDGE, R = rows(it, null, W, H), l = placed(it, R ? spread(it, R, W, H) : corners(it, W, H), way);
      if (!best || l.over < best.over) best = l;
    });
    best.over += more; best.n += more; return best;
  }
  /* how many of each we offer: fewer different pictures, more of each */
  function counts() { var n = pics().length; return CFG.counts[n === 1 ? 0 : n === 2 ? 1 : n === 3 ? 2 : n < 7 ? 3 : 4]; }
  var kept = { key: '' };   /* the layouts for the buttons, until a picture or the sheet changes */
  function layouts() {
    var key = S.sheet + pics().map(function (o) { return o.id + shape(o).toFixed(4); }).join();
    if (kept.key !== key) { kept = { key: key, by: {} }; counts().forEach(function (k) { kept.by[k] = same(k); }); }
    return kept.by;
  }
  function chosen() {   /* how many of each it is now: theirs while it can be made, else the nearest that can */
    var by = layouts(), good = counts().filter(function (k) { return by[k].fine; }), k = S.each;
    if (!good.length) return counts()[0];   /* too long and thin: missing() says so */
    if (!k) { good.forEach(function (g) { if (!k || by[g].s >= 4.4) k = g; }); return S.pics.length ? k : 3; }   /* the example has three of each */
    return good.indexOf(k) >= 0 ? k : good.filter(function (g) { return g < k; }).pop() || good[0];
  }

  /* ---------- price ---------- */
  /* set-up once, then each sheet; a cheaper rate counts only for the sheets in its band, so 10 can never cost less than 9 */
  function raw(qty) {
    var z = sheet(), one = z.each * find(CFG.films, S.film).rate * find(CFG.laminates, S.lam).rate, T = CFG.bands, sum = z.setup, i;
    for (i = 0; i < T.length && qty >= T[i].from; i++) sum += (Math.min(qty, T[i + 1] ? T[i + 1].from - 1 : Infinity) - T[i].from + 1) * one * T[i].rate;
    return sum;
  }
  function quote(qty) { var q = VEPiece.quote(raw, qty || S.qty); if (q.qty > CFG.most) q.variant = null; return q; }

  /* ---------- drawing ---------- */
  function filmFill(x, key, X, Y, w, h) {
    var g, i, a;
    if (key === 'standard') return '#FFFFFF';
    if (key === 'chrome') { g = x.createLinearGradient(X, Y, X + w * .35, Y + h); a = ['#F4F7FA', '#B9C3CF', '#7F8C9B', '#DDE3EA', '#F8FAFC', '#A5B0BD', '#76838F', '#CDD5DD', '#F1F4F7']; }
    else { g = x.createLinearGradient(X, Y, X + w, Y + h); a = ['#F3A9DC', '#FBCB9F', '#F9F0A2', '#A9EBCB', '#A4D3FB', '#D2B0FB', '#F3A9DC', '#FBCB9F', '#F9F0A2', '#A9EBCB', '#A4D3FB', '#D2B0FB', '#F3A9DC']; }
    for (i = 0; i < a.length; i++) g.addColorStop(i / (a.length - 1), a[i]);
    return g;
  }
  function sheen(x, X, Y, w, h) {
    var g = x.createLinearGradient(X, Y, X + w, Y + h);
    if (S.lam === 'glossy') { [[0, .12], [.2, .03], [.42, 0], [.47, .12], [.53, .12], [.58, 0], [1, .02]].forEach(function (s) { g.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'); }); x.fillStyle = g; }
    else x.fillStyle = 'rgba(247,247,245,.16)';
    x.fillRect(X, Y, w, h);
  }
  /* the stickers of layout l, k px to a cm: film and shadow, print, laminate, blade line. The print multiplies onto the film,
     because no white goes under it: what is white or clear in the picture is the film itself */
  function paint(x, l, X, Y, k, line) {
    var stamps = {}, w = l.W * k, h = l.H * k, film = filmFill(x, S.film, X, Y, w, h);
    x.save(); x.shadowColor = 'rgba(6,12,24,.45)'; x.shadowBlur = 26; x.shadowOffsetY = 9; x.fillStyle = '#FFF'; x.fillRect(X, Y, w, h); x.restore();
    x.fillStyle = film; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(0,32,92,.07)'; x.fillRect(X, Y, w, h);   /* the film round the stickers a touch darker, so each one stands out */
    l.it.forEach(function (it) { x.save(); x.shadowColor = 'rgba(0,32,92,.30)'; x.shadowBlur = .16 * k; x.shadowOffsetY = .05 * k; x.fillStyle = film; cutLine(it, x, X + it.x * k, Y + it.y * k, k); x.fill(); x.restore(); });
    x.save(); x.globalCompositeOperation = 'multiply';
    l.it.forEach(function (it) {
      var id = it.o.id + it.w.toFixed(3), c = stamps[id] = stamps[id] || trim(print(it, k, art(know(it.o), it.o.keep), 1, 0, 0));
      x.drawImage(c, Math.round(X + it.x * k), Math.round(Y + it.y * k));
    });
    x.restore();
    sheen(x, X, Y, w, h);
    x.strokeStyle = '#EC008C'; x.lineWidth = line; x.lineJoin = 'round';
    l.it.forEach(function (it) { cutLine(it, x, X + it.x * k, Y + it.y * k, k); x.stroke(); });
  }
  function label(x, text, X, Y, u) {
    x.font = '700 ' + Math.round(16 * u) + 'px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    var w = x.measureText(text).width + 12 * u; x.fillStyle = '#00205C'; x.fillRect(X - w / 2, Y - 11 * u, w, 22 * u); x.fillStyle = '#E5E521'; x.fillText(text, X, Y + 1);
  }
  function draw() {
    var x = ctx, W = stage.width, H = stage.height, u = W / (stage.clientWidth || 700), top = 12 * u, foot = 30 * u, side = 66 * u, k, X, Y, w, h;   /* u = canvas px per screen px, so words read the same on a phone */
    x.clearRect(0, 0, W, H); if (!L) return;
    k = Math.min((W - side - 12 * u) / L.W, (H - top - foot) / L.H); w = L.W * k; h = L.H * k; X = 12 * u + (W - side - 12 * u - w) / 2; Y = top + (H - top - foot - h) / 2;
    stage.at = { X: X, Y: Y, k: k };
    paint(x, L, X, Y, k, Math.max(1.6 * u / 1.5, .02 * k));
    x.strokeStyle = '#FFF'; x.lineWidth = Math.max(1.2, .8 * u); x.beginPath();
    x.moveTo(X, Y + h + 17 * u); x.lineTo(X + w, Y + h + 17 * u); x.moveTo(X + w + 34 * u, Y); x.lineTo(X + w + 34 * u, Y + h); x.stroke();
    label(x, cm(L.W) + ' cm', X + w / 2, Y + h + 17 * u, u); label(x, cm(L.H) + ' cm', X + w + 34 * u, Y + h / 2, u);
  }
  /* one picture by itself, with its blade line, for its tile */
  function tile(c, o) {
    var x = c.getContext('2d'), W = c.width, H = c.height, b = sized(o, 5), k = Math.min(W, H) * .86 / 5, X = (W - b.w * k) / 2, Y = (H - b.h * k) / 2;
    x.clearRect(0, 0, W, H); cutLine(b, x, X, Y, k); x.fillStyle = filmFill(x, S.film, 0, 0, W, H); x.fill();
    x.globalCompositeOperation = 'multiply'; x.drawImage(trim(print(b, k, art(know(o), o.keep), 1, 0, 0)), X, Y); x.globalCompositeOperation = 'source-over';
    x.strokeStyle = '#EC008C'; x.lineWidth = W / 60; cutLine(b, x, X, Y, k); x.stroke();
  }

  /* ---------- the page ---------- */
  function sizeOf(o) { var it = L && L.it.filter(function (z) { return z.o.id === o.id; })[0]; return it ? [it.w, it.h] : null; }
  /* "3.8" or, when they differ, "3.1 to 6.4" */
  function span(l, to) { var a = l.it.map(function (z) { return Math.max(z.w, z.h); }), lo = cm(Math.min.apply(0, a)), hi = cm(Math.max.apply(0, a)); return +hi - +lo < .35 ? hi : lo + (to || ' to ') + hi; }
  /* under 100 dots an inch a picture prints soft; an SVG never does */
  function soft(o) { var p = know(o), z = sizeOf(o); return !!z && !p.svg && body(o).w / p.k / (z[0] - 2 * RIM) < 40; }
  function printed(o) { return know(o)[o.keep ? 'whole' : 'bare']; }
  function warn(o) {
    var p = know(o), z = sizeOf(o), out = [];
    if (printed(o).blank) return [say(p.off && !p.white ? 'blankKeep' : 'blank')];
    if (S.film !== 'standard' && p.kind !== 'photo' && printed(o).pale > .6) out.push(say('pale'));   /* on white film white looks white */
    if (soft(o)) out.push(say('soft', { size: cm(Math.max(z[0], z[1])) }));
    if (p.words) out.push(say('font'));
    return out;
  }
  function chip(on, data, text, off, sub) { return '<button type="button" class="se-preset' + (sub ? ' is-named' : '') + (on ? ' is-active' : '') + '" ' + data + (off ? ' aria-disabled="true"' : '') + '><span>' + text + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</button>'; }

  /* a message starts by saying how urgent it is ("Still to do:"), and those words are bold */
  function lead(html) { return html.replace(/^[A-Z][a-z ]{4,22}:/, '<b>$&</b>'); }
  function must(html) { return /^Fix this first:/.test(html); }

  /* new content for a box, only when it changed, with the keyboard left where it was */
  function fill(e, html) {
    if (e.was === html) return;
    var at = [].indexOf.call(e.querySelectorAll('button, input'), document.activeElement), b;
    e.was = html; e.innerHTML = html; b = at >= 0 && e.querySelectorAll('button, input')[at]; if (b) b.focus({ preventScroll: true });
  }
  function showPics() {
    var box = $('#ss-pics'), panel = $('#ss-open'), o, p, z, photo, h;
    $('#ss-upload').textContent = say(S.pics.length ? 'more' : 'add');
    $('#ss-first').hidden = !!S.pics.length; box.hidden = !S.pics.length;
    if (!S.pics.some(function (q) { return q.id === on; })) on = S.pics.length ? S.pics[0].id : '';
    if (box.dataset.ids !== S.pics.map(function (q) { return q.id; }).join()) {
      box.dataset.ids = S.pics.map(function (q) { return q.id; }).join();
      box.innerHTML = S.pics.map(function (q, i) { return '<button type="button" class="ss-tile" data-pic="' + q.id + '"><canvas width="144" height="144" aria-hidden="true"></canvas><b>' + (i + 1) + '</b><i aria-hidden="true">Check</i></button>'; }).join('');
    }
    S.pics.forEach(function (q, i) {
      var b = box.children[i], bad = warn(q).length > 0;
      b.classList.toggle('is-active', q.id === on); b.classList.toggle('is-bad', bad); b.setAttribute('aria-pressed', q.id === on);
      b.setAttribute('aria-label', 'Picture ' + (i + 1) + ', ' + q.name + (bad ? ', has a note' : '')); tile(b.firstChild, q);
    });
    o = S.pics.filter(function (q) { return q.id === on; })[0]; panel.hidden = !o; if (!o) return;
    p = know(o); z = sizeOf(o); photo = p.kind === 'photo';
    h = '<p class="ss-name"><b>' + (S.pics.indexOf(o) + 1) + '</b> <span>' + esc(o.name) + '</span></p>' +
      '<p class="se-subnote">' + (z ? cm(z[0]) + ' × ' + cm(z[1]) + ' cm, ' + many(L.it.filter(function (q) { return q.o.id === o.id; }).length, 'sticker') + ' on the sheet' : say('left')) + '</p>' +
      '<div class="se-size-chips" role="group" aria-label="How to cut it">' + chip(o.cut === 'shape', 'data-cut="shape"', say('cutShape'), photo) + chip(o.cut === 'rect', 'data-cut="rect"', say('cutRect')) + chip(o.cut === 'disc', 'data-cut="disc"', say('cutDisc')) + '</div>';
    if (photo) h += '<p class="se-subnote">' + say('noShape') + '</p>';
    if (photo && o.cut === 'disc' && Math.abs(p.W / p.H - 1) > .03) h += '<p class="se-subnote">' + say('part') + '</p><div class="se-size-chips" role="group" aria-label="Which part stays">' + (p.H > p.W ? ['Top', 'Middle', 'Bottom'] : ['Left', 'Middle', 'Right']).map(function (t, i) { var v = ['start', '', 'end'][i]; return chip((o.part || '') === v, 'data-part="' + v + '"', t); }).join('') + '</div>';
    if (p.off && !p.white) h += '<p class="se-note">' + say(o.keep ? 'bgKept' : 'bgGone') + ' <button type="button" class="se-swap" data-bg="1">' + say(o.keep ? 'bgTake' : 'bgKeep') + '</button></p>';
    h += warn(o).map(function (t) { return '<p class="se-note' + (must(t) ? ' ss-warn' : '') + '" data-hard>' + lead(t) + '</p>'; }).join('') + '<p class="ss-do"><button type="button" class="se-swap" data-turn="1">' + say('turn') + '</button><button type="button" class="se-swap" data-drop="1">' + say('remove') + '</button></p>';
    fill(panel, h);
  }
  function showCounts() {
    var by = layouts(), now = chosen(), one = pics().length === 1, mine = S.each === 'own', box = $('#ss-counts'), h, list = $('#ss-own'), note = $('#ss-fit');
    $('#ss-counts-lab').textContent = say(one ? 'howOne' : 'howEach');
    h = counts().map(function (k) { return chip(!mine && k === now, 'data-each="' + k + '"', say(one ? 'nOne' : 'nEach', { n: k }), !by[k].fine, by[k].fine ? span(by[k], '–') + ' cm' : say('tooSmall')); }).join('') + chip(mine, 'data-each="own"', say('own'), !S.pics.length, say(S.pics.length ? 'ownSub' : 'ownFirst'));
    fill(box, h);
    list.hidden = !mine;
    if (mine) {
      if (list.dataset.ids !== S.pics.map(function (q) { return q.id; }).join()) {
        list.dataset.ids = S.pics.map(function (q) { return q.id; }).join();
        list.innerHTML = '<p class="ss-row ss-head"><span></span><span>' + say('ownN') + '</span><span>' + say('ownSize') + '</span></p>' + S.pics.map(function (q) {
          var step = function (what, name, more) { return '<small class="ss-lab" aria-hidden="true">' + say(what === 'n' ? 'ownN' : 'ownSize') + '</small><div class="se-qty-row" data-own="' + what + '"><button type="button" class="se-qty-btn" data-by="-1" aria-label="' + more[0] + '">−</button><input type="number" inputmode="decimal" autocomplete="off" aria-label="' + name + '"><button type="button" class="se-qty-btn" data-by="1" aria-label="' + more[1] + '">+</button></div>'; };
          return '<div class="ss-row" data-pic="' + q.id + '"><canvas width="96" height="96" aria-hidden="true"></canvas>' + step('n', 'How many of ' + esc(q.name), ['One fewer', 'One more']) + step('size', 'Longest side of ' + esc(q.name) + ' in cm', ['Smaller', 'Bigger']) + '</div>';
        }).join('');
      }
      S.pics.forEach(function (q, i) {
        var row = list.children[i + 1], box = row.querySelectorAll('input'); tile(row.querySelector('canvas'), q);
        if (box[0] !== document.activeElement) box[0].value = q.n; if (box[1] !== document.activeElement) box[1].value = q.size;
      });
    }
    h = !mine ? told : (told ? told + ' ' : '') + (!L.n ? say('none') : L.over ? say('over', { over: L.over, n: L.n, sheet: S.sheet }) + (own(.01).over ? '' : ' <button type="button" class="se-swap" data-fit="1">' + say('fitBtn') + '</button>') : say('fits', { n: L.n, sheet: S.sheet }));
    note.hidden = !h; note.classList.toggle('ss-warn', mine && (!L.n || L.over > 0)); fill(note, lead(h));
  }
  function cards(sel, list, key) { all(sel + ' .se-fcard').forEach(function (b) { b.classList.toggle('is-active', b.dataset.key === S[key]); b.querySelector('.pct').textContent = quote().variant ? VEFiles.extra(S, key, b.dataset.key, function () { return quote().total; }) : ''; }); }
  function showPrice() {
    var q = quote(), ask = !q.variant, u = $('#se-unit-price'), n = L ? L.it.length : 0;
    u.textContent = ask ? '' : neat(q.each); u.dataset.n = ask ? 1 : q.qty;
    $('#se-total').textContent = ask ? say('byQuote') : neat(q.total); $('#se-total-lab').textContent = q.qty > 1 ? 'Total for ' + q.qty : 'Total';
    $('#se-post').textContent = VEFiles.post(ask ? 0 : q.total);
    if (!busy && !VEFiles.swapping()) btn.firstElementChild.textContent = say(ask ? 'askPrice' : 'cart');
    cards('#ss-sheets', CFG.sheets, 'sheet'); cards('#se-bases', CFG.films, 'film'); cards('#se-laminations', CFG.laminates, 'lam');
    $('#ss-nowhite').hidden = S.film === 'standard';
    all('#ss-qtys .se-tier').forEach(function (b) { var k = +b.dataset.qty, a = quote(k); b.classList.toggle('is-active', k === S.qty); b.innerHTML = a.variant ? (k > 1 ? '<b>' + k + ' at ' + neat(a.each) + ' each</b><span>' + neat(a.total) + ' in total</span>' : '<b>1 for ' + neat(a.total) + '</b>') : '<b>' + k + '</b><span>' + say('byQuote').toLowerCase() + '</span>'; });
    $('#ss-cap').innerHTML = !L ? '' : (S.pics.length ? '' : '<b>' + say('example') + '</b> ') + many(n, 'sticker') + (n ? ', ' + span(L) + ' cm' : '') + ', ' + S.sheet + ', ' + find(CFG.films, S.film).name.toLowerCase() + ', ' + find(CFG.laminates, S.lam).name.toLowerCase() + (S.pics.length ? '' : '. ' + say('example2'));
  }
  function plan() {
    if (!pics().length) { L = null; return; }
    var was = S.each, k;
    if (was === 'own' && !S.pics.length) S.each = 0;
    if (S.each === 'own') { S.pics.forEach(function (o) { o.size = Math.max(smallest(o), Math.min(biggest(o), o.size)); }); L = own(1); return; }
    k = chosen(); L = layouts()[k];
    if (S.each && k !== S.each) { told = say('moved', { was: S.each, now: k, sheet: S.sheet }); S.each = k; }
  }
  function show() {
    plan(); showPics(); if (L) { showCounts(); draw(); } showPrice();
    $('#se-overlay-start').classList.toggle('is-hidden', !!S.pics.length); stage.style.cursor = S.pics.length > 1 ? 'pointer' : '';
    stage.setAttribute('aria-label', 'Your sheet: ' + $('#ss-cap').textContent);
    save();
  }
  function save() { S.open = on; S.sent = false; VEFiles.keep('sheets', S); }
  function flashUp(text, good) {
    flash.innerHTML = lead(text); flash.className = 'se-flash is-' + (good ? 'success' : 'error');
    if (!good) VEFiles.until(function () { flash.className = 'se-flash'; });
  }
  function working(title, sub, part) {   /* nothing = done */
    work.classList.toggle('is-hidden', !title); if (!title) return;
    $('#se-work-label').textContent = title; $('#se-work-sub').textContent = sub || ''; $('#se-work-bar').style.width = Math.round((part || 0) * 100) + '%';
  }

  /* ---------- the customer's files ---------- */
  function opened(src) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { no(new Error('broken')); }; im.src = src; }); }
  /* an SVG has no size in px, or a tiny one: give it a big one, or some browsers draw it blurred */
  function svgPic(file) {
    return new Response(file).text().then(function (t) {
      var d = new DOMParser().parseFromString(t, 'image/svg+xml'), e = d.documentElement, v, w, h, k;
      if (e.nodeName.toLowerCase().split(':').pop() !== 'svg' || d.querySelector('parsererror')) throw new Error('broken');
      v = (e.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number); w = parseFloat(e.getAttribute('width')); h = parseFloat(e.getAttribute('height'));
      if (/%/.test(e.getAttribute('width') || '%') || !(w > 0) || !(h > 0)) { w = v[2]; h = v[3]; }
      if (!(w > 0) || !(h > 0)) { w = 300; h = 150; }
      if (v.length !== 4) e.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      k = 3000 / Math.max(w, h); e.setAttribute('width', Math.round(w * k)); e.setAttribute('height', Math.round(h * k)); if (!e.getAttribute('xmlns')) e.setAttribute('xmlns', SVGNS);
      return opened('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(e))).then(function (im) { return { im: im, w: im.naturalWidth, h: im.naturalHeight, words: !!d.querySelector('text') || [].some.call(d.querySelectorAll('image'), function (g) { return !/^data:/.test(g.getAttribute('href') || g.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || ''); }) }; });
    });
  }
  /* a picture ready to draw at its full size. Big photos are unpacked away from the page, so it doesn't freeze */
  function load(file) {
    if (/\.svg$/i.test(file.name) || file.type === 'image/svg+xml') return svgPic(file);
    var url = URL.createObjectURL(file), done = function () { URL.revokeObjectURL(url); };
    return opened(url).then(function (im) {
      var w = im.naturalWidth, h = im.naturalHeight, plain = function () { return (im.decode ? im.decode() : Promise.resolve()).then(function () { return { im: im, w: w, h: h, done: done }; }); };
      if (!w || !h) throw new Error('broken');
      if (w * h > CFG.maxPixels) throw new Error('huge');
      if (w * h < 3e6 || !window.createImageBitmap) return plain();
      return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (b) { if (b.width !== w || b.height !== h) return plain(); done(); return { im: b, w: w, h: h, done: function () { b.close(); } }; }, plain);   /* turned the way the camera was held, like the page does; a browser that doesn't know this takes the slower way */
    }).catch(function (e) { done(); throw e; });
  }
  /* the picture turned n quarters to the right, still sharp enough for A3 */
  function turned(s, n) {
    if (!n) return s;
    var k = Math.min(1, 4000 / Math.max(s.w, s.h)), w = Math.round(s.w * k), h = Math.round(s.h * k), c = n % 2 ? canvas(h, w) : canvas(w, h), x = pen(c);
    x.translate(c.width / 2, c.height / 2); x.rotate(n * Math.PI / 2); x.drawImage(s.im, -w / 2, -h / 2, w, h); if (s.done) s.done();
    return { im: c, w: c.width, h: c.height, words: s.words, done: function () { c.width = c.height = 1; } };
  }
  function fresh() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  /* why a file can't be used: the message to show, '' = try it */
  function refuse(f) {
    var n = f.name.toLowerCase();
    return !f.size ? 'empty' : /\.(pdf|ai|eps|ps|psd|indd|cdr|docx?|pptx?)$/.test(n) || /pdf|postscript|illustrator|photoshop|word|powerpoint/.test(f.type) ? 'doc' : f.size > 80 * MB ? 'huge' :
      !/^image\//.test(f.type) && !/\.(png|jpe?g|jfif|webp|gif|svg|avif|bmp|heic|heif|tiff?)$/.test(n) ? 'kind' : '';
  }
  function failed(f, e) { return /\.(heic|heif)$/i.test(f.name) || /hei[cf]/.test(f.type) ? 'heic' : e.message === 'huge' || e.message === 'nothing' ? e.message : /\.tiff?$/i.test(f.name) ? 'doc' : 'broken'; }
  function start(p, id, name) {   /* a new picture's first choices: white comes off, a colour stays, a photo gets round corners */
    var keep = !!p.off && !p.white; return { id: id, name: name, cut: p.kind === 'photo' || keep ? 'rect' : 'shape', keep: keep, part: '', n: 2, size: 5 };
  }
  /* reads one file. o = its choices when it comes back from the cart or a refresh */
  function take(file, o) {
    return load(file).then(function (s) {
      s = turned(s, o && o.turn);
      var p = look(s.im, s.w, s.h), id = o ? o.id : fresh(), n = o || start(p, id, file.name), was = PICS[id];
      if (p.whole.blank && !p.on) throw new Error('nothing');
      p.svg = /\.svg$/i.test(file.name) || file.type === 'image/svg+xml'; p.words = s.words;
      if (n.cut === 'shape' && !p.box) n.cut = 'rect'; if (n.keep && (!p.off || p.white)) n.keep = false;
      PICS[id] = p; FILES[id] = file;
      /* the copy that is kept is never a turned one */
      return (n.turn ? Promise.resolve(was && was.copy) : lighter(file, s, p)).then(function (f) { if (f) p.copy = f; if (s.done) s.done(); return n; });
    });
  }
  /* a picture of over 6 MB is kept for a refresh as a smaller one, still sharp enough for A3: twelve big ones would not fit in the
     browser's cupboard. The same copy goes with the order when the picture itself is too big to send */
  function lighter(file, s, p) {
    if (file.size < 6 * MB) return Promise.resolve(null);
    var k = Math.min(1, 3600 / Math.max(s.w, s.h)), c = canvas(s.w * k, s.h * k), type = p.kind === 'photo' ? 'image/jpeg' : 'image/png'; pen(c).drawImage(s.im, 0, 0, c.width, c.height);
    return blobOf(c, type, .9).then(function (b) { c.width = c.height = 1; return b && b.size < file.size ? new File([b], file.name, { type: type }) : null; });
  }
  function add(list) {
    if (!list.length) return;
    if (busy) { flashUp(say('wait')); return; }
    var bad = {}, room = MOST - S.pics.length, good = 0;   /* bad = { message: [file names] }, so ten of a kind read as one line */
    function no(why, f) { (bad[why] = bad[why] || []).push(f.name); if (why === 'doc' || why === 'heic') docs.push(f); }
    docs = []; list = list.filter(function (f) { var why = refuse(f); if (why) no(why, f); return !why; });
    list.splice(room).forEach(function (f) { no('full', f); }); busy = true;
    return each(list, function (f, i) {
      working(say('reading'), list.length > 1 ? (i + 1) + ' of ' + list.length : f.name, i / list.length);
      return breathe().then(function () { return take(f); }).then(function (n) { S.pics.push(n); if (!good++) on = n.id; }, function (e) { no(failed(f, e), f); });
    }).then(function () {
      var lines = Object.keys(bad).map(function (k) { return say(k, { name: '<b>' + esc(bad[k].join(', ')) + '</b>' }); });
      if (docs.length) lines.push('<button type="button" class="se-swap" data-send="1">' + say('send') + '</button>');
      if (lines.length && good) lines.push(say('rest'));
      busy = false; working(); note(lines); told = ''; show(); cupboard();
    });
  }
  function note(lines) { var e = $('#ss-files'); e.hidden = !lines.length; e.innerHTML = lines.map(lead).join('<br>'); }
  /* their pictures stay in this browser, so a refresh or Back brings them back */
  function files() { var m = {}; S.pics.forEach(function (o) { var f = PICS[o.id] && PICS[o.id].copy || FILES[o.id]; if (f) m[o.id] = f; }); return m; }
  function cupboard() { VEPics.hold('!sheets', files()); }

  /* window hears it first: the shared helper (ve-order-files.js) keeps one file per editor, and this page has twelve */
  window.addEventListener('change', function (e) { if (e.target !== input) return; e.stopPropagation(); var l = [].slice.call(input.files); input.value = ''; add(l); }, true);
  ['dragover', 'drop'].forEach(function (t) {
    window.addEventListener(t, function (e) { if (!e.dataTransfer || [].indexOf.call(e.dataTransfer.types, 'Files') < 0 || !root.contains(e.target)) return; e.preventDefault(); e.stopPropagation(); if (t === 'drop') add([].slice.call(e.dataTransfer.files)); }, true);
  });

  /* ---------- the example: shown until they add their own, drawn here so it is as sharp and true as theirs ---------- */
  var INK = '#10273A', TEAL = '#12B096', AMBER = '#FDB022';
  function kay(x, X, Y, h) {   /* the K of the made-up brand */
    var r = h / 100; x.save(); x.translate(X, Y); x.scale(r, r); x.lineCap = 'round'; x.lineWidth = 21; [['#FFF', 12, 12, 12, 88], [TEAL, 32, 46, 62, 13], [AMBER, 36, 56, 66, 88]].forEach(function (l) { x.strokeStyle = l[0]; x.beginPath(); x.moveTo(l[1], l[2]); x.lineTo(l[3], l[4]); x.stroke(); }); x.restore();
  }
  function word(x, t, X, Y, px, col, font) { x.font = (font || 'italic 900') + ' ' + px + 'px "Barlow Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(t, X, Y); }
  function slab(x, X, Y, w, h, r, col) { roundRect(x, X, Y, w, h, r); x.fillStyle = col; x.fill(); }
  var EXAMPLE = [
    [620, 360, function (x) { slab(x, 0, 0, 620, 360, 46, INK); kay(x, 70, 78, 190); word(x, 'KERVO', 402, 158, 138, '#FFF'); word(x, 'HOME & PROPERTY', 402, 262, 48, AMBER, '700'); }],
    [440, 440, function (x) { x.beginPath(); x.arc(220, 220, 220, 0, 7); x.fillStyle = TEAL; x.fill(); x.beginPath(); x.arc(220, 220, 190, 0, 7); x.fillStyle = INK; x.fill(); kay(x, 150, 116, 208); }],
    [640, 210, function (x) { slab(x, 0, 0, 640, 210, 105, AMBER); word(x, 'FREE QUOTES', 316, 112, 122, INK); }],
    [660, 400, function (x) {   /* a van, seen from the side */
      x.fillStyle = INK; x.beginPath(); x.moveTo(30, 40); x.quadraticCurveTo(30, 10, 60, 10); x.lineTo(430, 10); x.quadraticCurveTo(470, 10, 495, 45); x.lineTo(552, 140); x.lineTo(610, 165); x.quadraticCurveTo(645, 180, 645, 220); x.lineTo(645, 320); x.lineTo(30, 320); x.closePath(); x.fill();
      x.fillStyle = '#BFE9E2'; x.beginPath(); x.moveTo(402, 48); x.lineTo(434, 48); x.quadraticCurveTo(450, 48, 462, 66); x.lineTo(508, 142); x.lineTo(402, 142); x.closePath(); x.fill();
      x.fillStyle = TEAL; x.fillRect(30, 262, 615, 30); word(x, 'KERVO', 206, 150, 128, '#FFF');
      [150, 520].forEach(function (X) { x.beginPath(); x.arc(X, 322, 66, 0, 7); x.fillStyle = '#0A1622'; x.fill(); x.beginPath(); x.arc(X, 322, 30, 0, 7); x.fillStyle = AMBER; x.fill(); }); }],
    [460, 450, function (x) {   /* a house */
      x.fillStyle = TEAL; x.fillRect(70, 190, 320, 250); x.fillStyle = INK; x.beginPath(); x.moveTo(230, 8); x.lineTo(452, 206); x.lineTo(412, 250); x.lineTo(230, 90); x.lineTo(48, 250); x.lineTo(8, 206); x.closePath(); x.fill(); x.fillRect(338, 44, 48, 96);
      slab(x, 190, 268, 92, 172, 12, AMBER); x.beginPath(); x.arc(262, 356, 9, 0, 7); x.fillStyle = INK; x.fill(); }],
    [700, 190, function (x) { slab(x, 0, 0, 700, 190, 34, INK); word(x, '07123 456 789', 346, 102, 118, '#FFF'); }],
    [430, 450, function (x) {   /* a paint roller */
      slab(x, 20, 16, 330, 120, 26, AMBER); x.strokeStyle = INK; x.lineWidth = 24; x.lineJoin = 'round'; x.beginPath(); x.moveTo(350, 76); x.lineTo(404, 76); x.lineTo(404, 198); x.lineTo(214, 236); x.lineTo(214, 290); x.stroke(); slab(x, 184, 272, 60, 166, 26, TEAL); }],
    [680, 170, function (x) { slab(x, 0, 0, 680, 170, 85, TEAL); word(x, 'www.kervo.co.uk', 340, 90, 88, '#FFF', '700'); }]
  ];
  function example() {
    var fonts = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('italic 900 60px "Barlow Condensed"'), document.fonts.load('700 60px "Barlow Condensed"')]), new Promise(function (ok) { setTimeout(ok, 2500); })]).catch(function () {}) : Promise.resolve();
    return fonts.then(function () { return each(EXAMPLE, function (e, i) { var c = canvas(e[0] + 8, e[1] + 8), x = pen(c), id = 'eg' + i, p; x.translate(4, 4); e[2](x); p = study(c, c.width, c.height, [0, 0, c.width, c.height]); PICS[id] = p; eg.push(start(p, id, 'Example ' + (i + 1))); return breathe(); }); });
  }

  /* ---------- the two files for the workshop ---------- */
  function blobOf(c, type, q) { return new Promise(function (ok) { try { c.toBlob(ok, type, q); } catch (e) { ok(null); } }); }
  /* the plain background off a picture at print size: where the small copy has it, and only what has its colour, so edges stay sharp */
  function clean(c, p) {
    var x = c.getContext('2d'), t = c.of, z = t.z, W = c.width, H = c.height, y = 0;
    function some() {
      var h = Math.min(160, H - y), id, d, X, Y, sx, sy, n; if (h <= 0) return Promise.resolve();
      id = x.getImageData(0, y, W, h); d = id.data;
      for (Y = 0; Y < h; Y++) { sy = Math.floor(t.y + (y + Y + .5) / z); if (sy < 0 || sy >= p.H) continue; for (X = 0; X < W; X++) { sx = Math.floor(t.x + (X + .5) / z); if (sx < 0 || sx >= p.W || !p.wide[sy * p.W + sx]) continue; n = (Y * W + X) * 4; if (ground(p, d, n)) d[n + 3] = 0; } }
      x.putImageData(id, 0, y); y += h; return breathe().then(some);
    }
    return some();
  }
  /* the sheet at real size: white (no ink) with every picture on it. Resolves to { blob, ext } or null when this browser can't */
  function printFile(l, dpi, tell) {
    var k = dpi / 2.54, c = canvas(l.W * k, l.H * k), x = c.getContext('2d'), used = S.pics.filter(function (o) { return l.it.some(function (z) { return z.o.id === o.id; }); }), photo = false;
    if (!x || c.width < l.W * k - 1) return Promise.resolve(null);
    x.fillStyle = '#FFF'; x.fillRect(0, 0, c.width, c.height);
    return each(used, function (o, i) {
      var p = know(o), f = FILES[o.id]; tell(i, used.length); photo = photo || p.tones > 400;
      return breathe().then(function () { return load(f); }).then(function (s) {
        s = turned(s, o.turn); var sizes = {}; l.it.forEach(function (z) { if (z.o.id === o.id) (sizes[z.w.toFixed(3)] = sizes[z.w.toFixed(3)] || []).push(z); });
        return each(Object.keys(sizes), function (w) {
          var r = s.w / p.w, t = print(sizes[w][0], k, s.im, r / p.k, p.win[0] * r, p.win[1] * r);   /* r: a kept copy may be smaller than the file was */
          return (p.off && !o.keep ? clean(t, p) : breathe()).then(function () { trim(t); sizes[w].forEach(function (q) { x.drawImage(t, Math.round(q.x * k), Math.round(q.y * k)); }); t.width = t.height = 1; });
        }).then(function () { if (s.done) s.done(); return breathe(); });
      });
    }).then(function () {
      tell(used.length, used.length);
      /* flat colours are sharp and small as PNG; with photos that would be huge */
      return photo ? null : blobOf(c, 'image/png');
    }).then(function (b) { return b && b.size < 8 * MB ? { blob: b, ext: 'png' } : blobOf(c, 'image/jpeg', .95).then(function (j) { return j && { blob: j, ext: 'jpg' }; }); })
      .then(function (r) { c.width = c.height = 1; return r && realSize(r, dpi); });
  }
  /* writes the dots per inch into the file, so it opens at the right size in cm: a browser leaves that out */
  function realSize(r, dpi) {
    return new Response(r.blob).arrayBuffer().then(function (buf) {
      var a = new Uint8Array(buf), t, i, n, crc, ppm = Math.round(dpi / .0254);
      if (r.ext === 'jpg') {
        if (a[6] === 74 && a[7] === 70 && a[8] === 73 && a[9] === 70) { a = a.slice(); a[13] = 1; a[14] = a[16] = dpi >> 8; a[15] = a[17] = dpi & 255; r.blob = new Blob([a], { type: 'image/jpeg' }); }
        else r.blob = new Blob([a.subarray(0, 2), new Uint8Array([255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0]), a.subarray(2)], { type: 'image/jpeg' });
        return r;
      }
      t = new Uint8Array([0, 0, 0, 9, 112, 72, 89, 115, ppm >>> 24, ppm >>> 16 & 255, ppm >>> 8 & 255, ppm & 255, ppm >>> 24, ppm >>> 16 & 255, ppm >>> 8 & 255, ppm & 255, 1, 0, 0, 0, 0]);
      for (crc = -1, i = 4; i < 17; i++) { crc ^= t[i]; for (n = 0; n < 8; n++) crc = crc >>> 1 ^ (crc & 1 ? 0xEDB88320 : 0); }
      crc = (crc ^ -1) >>> 0; for (i = 0; i < 4; i++) t[17 + i] = crc >>> 24 - 8 * i & 255;
      r.blob = new Blob([a.subarray(0, 33), t, a.subarray(33)], { type: 'image/png' }); return r;
    });
  }
  /* one closed line per sticker in "CutContour", the name a cutter's software looks for; the edge of the sheet apart, in blue */
  function cutFile(l) {
    var W = l.W * 10, H = l.H * 10;
    return new Blob(['<svg xmlns="' + SVGNS + '" width="' + W + 'mm" height="' + H + 'mm" viewBox="0 0 ' + W + ' ' + H + '"><title>' + S.sheet + ' sheet, ' + l.it.length + ' stickers, cut lines in mm</title>' +
      '<g id="SheetEdge" fill="none" stroke="#0000FF" stroke-width="0.1"><rect x="0" y="0" width="' + W + '" height="' + H + '"/></g>' +
      '<g id="CutContour" fill="none" stroke="#FF00FF" stroke-width="0.1">' + l.it.map(function (it) { return '<path d="' + cutPath(it) + '"/>'; }).join('') + '</g></svg>'], { type: 'image/svg+xml' });
  }

  /* ---------- ordering ---------- */
  function cutWords(o) { var p = know(o); return o.cut === 'disc' ? 'circle' + (p.kind === 'photo' ? '' : ', whole picture in it') : o.cut === 'rect' ? 'rounded corners' : 'round its shape'; }
  function details(q) {
    var z = sheet(), film = find(CFG.films, S.film), lam = find(CFG.laminates, S.lam), n = S.pics.length ? L.it.length : 0, used = S.pics.map(function (o, i) { var s = sizeOf(o); return s && (i + 1) + '. ' + (o.name.length > 48 ? o.name.slice(0, 32) + '…' + o.name.slice(-14) : o.name) + ': ' + L.it.filter(function (t) { return t.o.id === o.id; }).length + ' a sheet, ' + cm(s[0]) + ' × ' + cm(s[1]) + ' cm, ' + cutWords(o) + (o.turn ? ', turned ' + o.turn * 90 + '°' : ''); }).filter(Boolean);
    return { 'Product': 'Sticker sheet', 'Sheet size': S.sheet + ', ' + cm(z.w) + ' × ' + cm(z.h) + ' cm', 'Sheets': q.qty + (q.qty > 1 ? ', all the same' : ''), 'Stickers on each sheet': n || '', 'Did not fit': n && L.over ? L.over + ' of ' + L.n : '', 'Film': film.name, 'Laminate': lam.cart, 'Pictures': used.join('\n'),
      'Unit price': q.variant ? money(q.each) : '', 'Price': q.variant ? money(q.total) : '', 'Notes': $('#se-notes').value.trim(), '_editor': 'sticker-sheets v1' };
  }
  /* what is still missing before it can go in the cart: a message and where to look. look = show the picture it is about */
  function missing(look) {
    var i;
    if (!S.pics.length) return [say('needPics'), '.se-upload-btn'];
    for (i = 0; i < S.pics.length; i++) if (printed(S.pics[i]).blank && sizeOf(S.pics[i])) { if (look) { on = S.pics[i].id; show(); } return [say('needInk', { no: i + 1 }), '#ss-open']; }
    if (S.each !== 'own' && !L.fine) return [say('thin'), '#ss-pics'];
    if (!L.n) return [say('none'), '#ss-counts'];
    if (L.over) return [say('needFit', { sheet: S.sheet }), '#ss-fit'];
    if (!$('#ss-ok').checked) return [say('needTick'), '.ss-tick'];
    return null;
  }
  function order(ask) {   /* ask = they want us to look at it first: then nothing has to be right yet */
    if (busy) { flashUp(say('wait')); return; }
    var q = quote(), props, made = [], state, code, sent = [], left = [], no; ask = ask === true || !q.variant; no = !ask && missing(true);
    if (ask && !S.pics.length && !docs.length) { location.href = '/pages/get-a-quote'; return; }
    if (no) { flashUp(no[0]); $(no[1]).scrollIntoView({ block: 'center' }); return; }
    busy = true; btn.disabled = true; btn.classList.add('is-busy'); props = details(q);
    if (ask) { props['Price on the page'] = props.Price; props.Price = props['Unit price'] = ''; }   /* they only ask: this is what the page showed, nothing is agreed yet */
    state = JSON.parse(JSON.stringify(S)); state.notes = $('#se-notes').value.trim();
    code = VEFiles.hold('sheets', state, files(), function () { return VEPics.shrink(stage, stage.width, stage.height); }); props._design = code;
    var tell = function (i, n) { working(say('making'), i < n ? 'Picture ' + (i + 1) + ' of ' + n : say('making2'), i / (n + 1)); };
    tell(0, S.pics.length);
    (S.pics.length ? printFile(L, sheet().dpi, tell).catch(function () { return null; }).then(function (r) { return r || printFile(L, 200, tell).catch(function () { return null; }); }) : Promise.resolve()).then(function (r) {
      var name = S.sheet + '-sheet-' + code, spare = 24 * MB;
      if (r) { made.push({ label: 'Print file', file: r.blob, name: name + '-print.' + r.ext }); spare -= r.blob.size; } else if (S.pics.length) props['Print file'] = 'Not made: this browser could not. Lay it out from the pictures';
      if (S.pics.length) made = made.concat({ label: 'Cut file', file: cutFile(L), name: name + '-cut.svg' }, VEFiles.shot(stage));
      if (ask) docs.forEach(function (f, i) { if (f.size < spare) { spare -= f.size; made.push({ label: 'Extra file ' + (i + 1), file: f, name: f.name }); } else left.push(f.name); });
      /* their own files go along while there is room, small ones first: the print file already has all of them */
      S.pics.map(function (o, i) { return { label: 'Picture ' + (i + 1), file: FILES[o.id], copy: PICS[o.id].copy, name: o.name, i: i }; }).filter(function (f) { return f.file; }).sort(function (a, b) { return a.file.size - b.file.size; }).forEach(function (f) {
        if (f.copy && (f.file.size > 19 * MB || f.file.size > spare)) { f.file = f.copy; f.name = 'smaller-copy-' + f.name; }
        if (f.file.size < 19 * MB && f.file.size < spare) { spare -= f.file.size; sent.push(f); } else left.push(f.name);
      });
      sent.sort(function (a, b) { return a.i - b.i; }); if (left.length) props['Files too big to send'] = left.join(', ') + (ask ? '' : ' (they are in the print file)');
      working(say('sending'), '', .95);
      if (ask) { flashUp(say('toQuote'), true); return VEFiles.toQuote({ variant: Object.keys(window.VE_PRICE_VARIANTS).map(function (k) { return window.VE_PRICE_VARIANTS[k]; })[0], lines: VEFiles.lines(props), files: made.concat(sent), pic: S.pics.length ? VEPics.shrink(stage, stage.width, stage.height) : '' }); }
      var toCart = function (list) {
        return fetch('/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: VEFiles.form(q.variant, props, list, q.qty) }).then(function (a) {
          if (a.ok) return;
          return a.json().catch(function () { return {}; }).then(function (e) { e = new Error(e.description || 'Cart error'); e.refused = true; throw e; });
        });
      };
      /* should the shop ever refuse the cut file, the order goes without it: the lines can be drawn again from the print file */
      return toCart(made.concat(sent)).catch(function (e) {
        if (!e.refused) throw e;
        props['Cut file'] = 'Not sent, the shop refused it. Cut 2 mm outside each picture in the print file';
        return toCart(made.filter(function (f) { return f.label !== 'Cut file'; }).concat(sent)).catch(function (again) { throw again.refused ? e : again; });
      }).then(function () { S.sent = true; VEFiles.keep('sheets', S); VEFiles.added({ what: many(q.qty, 'sheet') + ', ' + S.sheet + ', ' + many(L.it.length, 'sticker') + (q.qty > 1 ? ' on each' : '') + ', ' + money(q.total), more: say('again'), again: another }); });
    }).catch(function (e) { flashUp('Not in your cart yet: ' + esc(VEFiles.sorry(e))); }).then(function () { busy = false; working(); btn.disabled = false; btn.classList.remove('is-busy'); showPrice(); });
  }
  /* another sheet: the same size, film and laminate, new pictures */
  function another() { S.pics.forEach(function (o) { delete PICS[o.id]; delete FILES[o.id]; }); S.pics = []; docs = []; S.each = 0; on = told = ''; $('#ss-ok').checked = false; $('#se-notes').value = ''; note([]); cupboard(); show(); $('.se-upload-btn').scrollIntoView({ block: 'center' }); }

  /* ---------- what a tap does ---------- */
  function opts(o, k, v) { o[k] = v; delete kept.key; }
  function openPic(id, go) { on = id; showPics(); save(); if (go) $('#ss-open').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'), d = b && b.dataset, o = S.pics.filter(function (q) { return q.id === on; })[0], row, q, p;
    if (!b || busy && b !== btn) return;
    if (b === btn) return order();
    if (!d.pic) told = '';
    if (d.pic) return openPic(d.pic);
    if (d.cut) { if (b.getAttribute('aria-disabled')) return; opts(o, 'cut', d.cut); if (d.cut === 'shape') o.keep = false; }
    else if (d.part != null) opts(o, 'part', d.part);
    else if (d.bg) { opts(o, 'keep', !o.keep); if (o.keep && o.cut === 'shape') o.cut = 'rect'; else if (!o.keep && o.cut === 'rect') o.cut = 'shape'; }
    else if (d.turn) {
      o.turn = ((o.turn || 0) + 1) % 4; busy = true; if (FILES[o.id].size > MB) working(say('turning'), o.name, .3);
      return breathe().then(function () { return take(FILES[o.id], o); }).catch(function () { o.turn = (o.turn + 3) % 4; }).then(function () { busy = false; working(); delete kept.key; show(); });
    }
    else if (d.drop) { S.pics.splice(S.pics.indexOf(o), 1); delete PICS[o.id]; delete FILES[o.id]; note([]); cupboard(); show(); return ($('.ss-tile.is-active') || $('.se-upload-btn')).focus({ preventScroll: true }); }
    else if (d.each) {
      if (b.getAttribute('aria-disabled')) return;
      if (d.each === 'own') { if (S.each !== 'own') { S.pics.forEach(function (z) { var s = sizeOf(z); z.n = L.it.filter(function (t) { return t.o.id === z.id; }).length; z.size = Math.max(smallest(z), Math.floor(Math.max(s[0], s[1]) * 2) / 2); }); } S.each = 'own'; } else S.each = +d.each;
    }
    else if (d.fit) { for (p = 1, q = .01; p - q > .004;) { row = (p + q) / 2; if (own(row).over) p = row; else q = row; } S.pics.forEach(function (z) { z.size = Math.max(smallest(z), Math.min(biggest(z), Math.floor(z.size * q * 10) / 10)); }); }
    else if (d.by && b.closest('[data-own]')) {
      row = b.closest('.ss-row'); q = S.pics.filter(function (z) { return z.id === row.dataset.pic; })[0];
      if (b.parentNode.dataset.own === 'n') q.n = Math.max(0, Math.min(CFG.mostEach, q.n + +d.by)); else q.size = Math.max(smallest(q), Math.min(biggest(q), +d.by > 0 ? Math.floor(q.size * 2 + 1.001) / 2 : Math.ceil(q.size * 2 - 1.001) / 2));
    }
    else if (d.step) { $('#se-qty').value = Math.max(1, S.qty + +d.step); S.qty = +$('#se-qty').value; showPrice(); return save(); }
    else if (d.qty) { S.qty = +d.qty; $('#se-qty').value = S.qty; showPrice(); return save(); }
    else if (b.id === 'ss-ask' || d.send) return order(true);
    else if (b.closest('#ss-sheets')) S.sheet = d.key;
    else if (b.closest('#se-bases')) S.film = d.key;
    else if (b.closest('#se-laminations')) S.lam = d.key;
    else return;
    show();
  });
  /* typing: a half-typed number is left alone and tidied when they leave the box */
  function typed(e, end) {
    var t = e.target, v = parseFloat(String(t.value).replace(',', '.')), row, q;
    if (t.id === 'se-qty') { v = Math.floor(v); if (v >= 1) S.qty = Math.min(v, 9999); else if (!end) return; if (end) t.value = S.qty; showPrice(); save(); return; }
    row = t.closest('.ss-row'); if (!row) return; if (!end) told = ''; q = S.pics.filter(function (z) { return z.id === row.dataset.pic; })[0];
    if (t.closest('[data-own]').dataset.own === 'n') { if (v >= 0) q.n = Math.min(CFG.mostEach, Math.floor(v)); else if (!end) return; }
    else if (v >= smallest(q) || end && v > 0) {
      q.size = Math.round(Math.max(smallest(q), Math.min(biggest(q), v)) * 10) / 10;
      told = v < smallest(q) ? say('least', { size: smallest(q) }) : v > biggest(q) ? say('most', { size: biggest(q), sheet: S.sheet }) : told;
    } else if (!end) return;
    show(); if (end) { t.value = t.closest('[data-own]').dataset.own === 'n' ? q.n : q.size; }
  }
  root.addEventListener('input', function (e) { if (e.target.type === 'number') typed(e); });
  root.addEventListener('focusout', function (e) { if (e.target.type === 'number') typed(e, true); });
  /* a tap on a sticker opens its picture */
  stage.addEventListener('click', function (e) {
    var r = stage.getBoundingClientRect(), a = stage.at, z = stage.width / r.width, X, Y, hit; if (!a || S.pics.length < 2) return;
    X = ((e.clientX - r.left) * z - a.X) / a.k; Y = ((e.clientY - r.top) * z - a.Y) / a.k; hit = L.it.filter(function (it) { return X >= it.x && X <= it.x + it.w && Y >= it.y && Y <= it.y + it.h; })[0];
    if (hit) openPic(hit.o.id, true);
  });
  var turn; window.addEventListener('resize', function () { clearTimeout(turn); turn = setTimeout(draw, 120); });

  /* ---------- opening the page ---------- */
  var last = VEFiles.start('sheets'), want = [], code = new URLSearchParams(location.search).get('design');
  ['sheet', 'film', 'lam'].forEach(function (k) { if (find(CFG[{ sheet: 'sheets', film: 'films', lam: 'laminates' }[k]], last[k])) S[k] = last[k]; });
  if (last.qty >= 1) S.qty = Math.floor(last.qty);
  $('#se-qty').value = S.qty; if (last.notes) $('#se-notes').value = last.notes;
  /* a sheet that was ordered comes back after a refresh or Back, not on a new visit: nobody should order it twice by accident */
  var way = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
  want = Array.isArray(last.pics) && (code || !last.sent || way === 'reload' || way === 'back_forward') ? last.pics : [];
  btn.disabled = false; showPrice(); busy = !!want.length;
  VEFiles.ready(function () { return quote().variant && missing(); });
  VEFiles.reopen(function () {});   /* says "this is the design from your cart"; the pictures come back below, all of them */
  if (want.length) {
    working(say('back'), '', .1);
    Promise.all([VEPics.held('!sheets'), code ? VEPics.held(code) : {}]).then(function (m) {
      var gone = [];
      return each(want, function (o, i) {
        var f = m[0][o.id] || m[1][o.id]; working(say('back'), (i + 1) + ' of ' + want.length, i / want.length);
        if (!f) { gone.push(o.name); return; }
        return breathe().then(function () { return take(f, o); }).then(function (n) { S.pics.push(n); }, function () { gone.push(o.name); });
      }).then(function () { S.each = S.pics.length ? last.each || 0 : 0; on = last.open; if (gone.length) note([say('lost', { name: '<b>' + esc(gone.join(', ')) + '</b>' })]); });
    }).catch(function () {}).then(function () { busy = false; working(); if (S.pics.length) { show(); cupboard(); } else example().then(show); });
  } else example().catch(function () {}).then(show);
})();
