/* ============================================================
   VECTOR EDGE - RACING STRIPES DESIGNER
   Side stripes drawn on a side-view car (ve-designer-stripes-car.js),
   bonnet / roof stripes on a plan view. Cut vinyl: every stripe is far
   under the 58 cm cut limit on its short side. Up to two colours of
   film; text optional, and some styles carry a built-in text panel.
   PRICING in `unit` is a first pass - review before go-live.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, CAR = VED.CAR, G = 'Cars and motorsport';
  var prem = function (c) { return c.premium ? 1.5 : 1; };

  /* ---------- side stripe geometry ----------
     A side stripe is drawn in "band units": 100 high, L long (L = run / height x 100),
     front of the car at x=0. Features keep their size and the runs stretch, so one
     style works from a short door stripe to a full-length run. */
  var SL = .75;   /* forward lean of every slanted edge: x offset per unit of height */
  var n1 = function (v) { return Math.round(v * 10) / 10; };
  var P = function (pts) { return 'M' + pts.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'Z'; };
  /* a bar from x1 to x2 (bottom-left to top-right) with both ends leaning forward */
  var bar = function (x1, x2, y, h) { return x2 - x1 < h * SL + 4 ? '' : P([[x1 + h * SL, y], [x2, y], [x2 - h * SL, y + h], [x1, y + h]]); };
  /* n leaning slashes filling x1..x2, each narrower than the last by up to `shrink` */
  function slashes(x1, x2, y, h, n, shrink) {
    var w = [], sum = 0, i, o = '', x = x1;
    for (i = 0; i < n; i++) { w.push(1 - (shrink || 0) * (n > 1 ? i / (n - 1) : 0)); sum += w[i]; }
    var u = (x2 - x1 - h * SL) / (sum + .6 * (n - 1));
    if (u <= 2) return '';
    for (i = 0; i < n; i++) { o += bar(x, x + w[i] * u + h * SL, y, h); x += w[i] * u + .6 * u; }
    return o;
  }
  var cnt = function (span, pitch, min) { return Math.max(min || 3, Math.round(span / pitch)); };
  /* chevron pointing forward */
  var chev = function (x, y, h, w) { return P([[x, y + h / 2], [x + h * .5, y], [x + h * .5 + w, y], [x + w, y + h / 2], [x + h * .5 + w, y + h], [x + h * .5, y + h]]); };
  /* chequer, `rows` high, cols wide; `fade` > 0 thins it out towards the front, < 0 towards the rear */
  function cheq(x, y, h, rows, cols, fade) {
    var s = h / rows, o = '', f = Math.abs(fade || 0) * cols;
    for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
      if ((r + c) % 2) continue;
      var d = fade > 0 ? c : cols - 1 - c;
      if (fade && d < f && ((c * 7 + r * 3) % Math.ceil(f + 1)) > d) continue;
      o += P([[x + c * s, y + r * s], [x + (c + 1) * s, y + r * s], [x + (c + 1) * s, y + (r + 1) * s], [x + c * s, y + (r + 1) * s]]);
    }
    return o;
  }
  var hex = function (cx, cy, r) { var p = []; for (var i = 0; i < 6; i++) p.push([cx + r * Math.cos(Math.PI / 3 * i), cy + r * Math.sin(Math.PI / 3 * i)]); return P(p); };

  /* name, description, uses a second colour, draw(L) -> { p: [[colour 1|2, path]], slot: text box } */
  var SIDE = [
    ['Blade', 'Leaning head block with twin pinlines to the rear', false, function (L) { return { p: [[1, bar(0, 200, 42, 58)], [1, bar(56, L, 0, 14)], [1, bar(220, L * .8, 46, 10)]] }; }],
    ['Triple slash', 'Three slashes leading a pair of pinlines', false, function (L) { return { p: [[1, slashes(0, 220, 36, 64, 3, 0)], [1, bar(40, L, 0, 14)], [1, bar(240, L * .78, 46, 10)]] }; }],
    ['Wedge', 'A long wedge under one pinline', false, function (L) { return { p: [[1, bar(0, Math.min(420, L * .45), 28, 72)], [1, bar(60, L, 0, 16)]] }; }],
    ['Hash blade', 'Block, four hash marks, a pinline that breaks into dashes', false, function (L) {
      var e = L * .8; return { p: [[1, bar(0, 210, 30, 70)], [1, slashes(222, 430, 54, 46, 4, 0)], [1, bar(56, e, 0, 14)], [1, slashes(e + 14, L, 0, 14, cnt(L - e, 44), 0)], [1, bar(450, L * .7, 86, 14)]] };
    }],
    ['Grille blade', 'An open head with bars inside, pinline and dashed tail', false, function (L) {
      var e = L * .82; return { p: [[1, bar(0, 287, 24, 76) + bar(22, 250, 38, 48)], [1, bar(48, 232, 48, 7) + bar(42, 226, 59, 7) + bar(36, 220, 70, 7)], [1, bar(70, e, 0, 12)], [1, slashes(e + 12, L, 0, 12, cnt(L - e, 44), 0)]], rule: [0] };
    }],
    ['Slash run', 'Full-height slashes, thinning towards the rear', false, function (L) { return { p: [[1, slashes(0, L, 0, 100, cnt(L, 95, 6), .78)]] }; }],
    ['Block to slashes', 'A solid block that breaks up into slashes', false, function (L) { return { p: [[1, bar(0, L * .52, 0, 100)], [1, slashes(L * .52 + 28, L, 0, 100, cnt(L * .48, 110, 4), .65)]] }; }],
    ['Dash to block', 'Dashes lead into a block between two pinlines', false, function (L) {
      var a = L * .36; return { p: [[1, slashes(0, a, 20, 60, 6, 0)], [1, slashes(24, a, 0, 9, 6, 0) + slashes(0, a - 24, 91, 9, 6, 0)], [1, bar(a + 24, L, 0, 9) + bar(a, L - 20, 91, 9) + bar(a + 12, L - 40, 20, 60)]] };
    }],
    ['Framed block', 'Slashes and a block, framed top and bottom', false, function (L) { var a = L * .38; return { p: [[1, bar(30, L, 0, 8) + bar(0, L - 40, 92, 8)], [1, slashes(6, a, 16, 68, 6, 0)], [1, bar(a + 16, L - 16, 16, 68)]] }; }],
    ['Chevron hook', 'Chevrons into a hooked two-tone stripe', true, function (L) {
      var o = '', x0 = 6 * 58 + 12; for (var i = 0; i < 6; i++) o += chev(i * 58, 0, 100, 28);
      return { p: [[1, o], [1, P([[x0, 75], [x0 + 25, 50], [L - 127.5, 50], [L - 90, 0], [L, 0], [L - 75, 100], [x0 + 25, 100]])], [2, bar(x0 + 64, L - 120, 0, 34)]] };
    }],
    ['Hook and hash', 'A two-tone hook up front, hash marks behind', true, function (L) {
      var a = L * .45; return { p: [[2, P([[0, 100], [75, 0], [165, 0], [127.5, 50], [a, 50], [a + 37.5, 0], [a + 127.5, 0], [a + 52.5, 100]])], [1, bar(170, a - 10, 0, 34)], [1, slashes(a + 150, L, 0, 100, cnt(L - a - 150, 70, 4), .45)]] };
    }],
    ['Twin hook fade', 'Stepped two-tone bars that fade into fine slashes', true, function (L) {
      var b = L * .62; return { p: [[2, P([[0, 100], [75, 0], [b, 0], [b - 27, 36], [150, 36], [102, 100]])], [1, bar(150, b - 40, 62, 38)], [1, slashes(b + 18, L, 0, 100, cnt(L - b, 42, 6), 0)]] };
    }],
    ['Hash lead', 'Fine slashes up front, a stepped two-tone tail', true, function (L) {
      var a = L * .55 + 10; return { p: [[1, slashes(0, a - 18, 0, 100, cnt(a, 42, 8), 0)], [2, P([[a, 100], [a + 75, 0], [L, 0], [L - 27, 36], [a + 150, 36], [a + 102, 100]])], [1, bar(a + 150, L - 60, 62, 38)]] };
    }],
    ['Split flag', 'A flag tip, a stepped block, a dashed lower bar', true, function (L) {
      var m = L * .4, d = Math.max(120, L * .18); return { p: [[2, bar(0, 110, 0, 100)], [1, P([[130, 100], [205, 0], [L, 0], [L - 27, 36], [m + 48, 36], [m, 100]])], [2, bar(m + 60, m + 190, 62, 38) + slashes(m + 205, m + 205 + d, 62, 38, 9, 0) + bar(m + 220 + d, L - 80, 62, 38)]] };
    }],
    ['Bracket', 'Interlocking two-tone brackets with rear slashes', true, function (L) {
      var e = L * .78; return { p: [[1, bar(0, 120, 0, 100)], [2, slashes(145, 330, 0, 100, 2, 0)], [2, bar(300, e - 30, 62, 38)], [1, bar(420, e, 0, 34) + bar(e - 110, e + 40, 0, 100)], [2, slashes(e + 70, L, 0, 100, 4, 0)]] };
    }],
    ['Frame dash', 'An open frame with a bar and dashes inside', true, function (L) {
      var a = L * .45; return { p: [[1, P([[0, 100], [75, 0], [150, 0], [112.5, 50], [L - 160, 50], [L - 122.5, 0], [L, 0], [L - 75, 100]])], [2, bar(150, a, 0, 34)], [1, slashes(a + 30, L - 200, 0, 34, cnt(L - a - 230, 60, 4), .3)]] };
    }],
    ['Chequer fade', 'A chequered flag fading into a solid stripe', false, function (L) { return { p: [[1, cheq(0, 0, 100, 3, 14, .45)], [1, bar(458, L, 0, 100)]] }; }],
    ['Chequer ends', 'A solid stripe with chequers fading out at both ends', false, function (L) { var s = 100 / 3; return { p: [[1, cheq(0, 0, 100, 3, 9, .6)], [1, bar(9 * s + 10, L - 9 * s - 10, 0, 100)], [1, cheq(L - 9 * s, 0, 100, 3, 9, -.6)]] }; }],
    ['Arrow trail', 'Forward chevrons, shrinking towards the rear', false, function (L) {
      var n = cnt(L, 80, 7), o = '', x = 0, u = (L - 60) / n; for (var i = 0; i < n; i++) { var w = 34 * (1 - .6 * i / n); o += chev(x, 0, 100, w); x += u; } return { p: [[1, o]] };
    }],
    ['Sill fade', 'Pinline, band, pinline - the band breaks into slashes at the back', false, function (L) { var a = L * .66; return { p: [[1, bar(0, L, 0, 8) + bar(0, L, 92, 8)], [1, bar(0, a, 18, 64)], [1, slashes(a + 20, L, 18, 64, cnt(L - a, 40, 6), .45)]] }; }],
    ['Hex trail', 'A stripe breaking into a trail of hexagons', false, function (L) {
      var a = L * .55, o = '', x = a + 40; while (x < L - 28) { o += hex(x, 50, 30) + hex(x, 50, 20); x += 62; }
      return { p: [[1, bar(0, a, 20, 60)], [1, o]], rule: [1] };
    }],
    ['Classic twin', 'A wide stripe over a narrow one', false, function (L) { return { p: [[1, bar(0, L, 0, 62) + bar(0, L, 78, 22)]] }; }],
    ['Solid band', 'One solid band, ends cut to lean forward', false, function (L) { return { p: [[1, bar(0, L, 0, 100)]] }; }],
    ['Sport line', 'Slashes, then your text, over a long underline', false, function (L) {
      var w = Math.max(160, L * .42), r = 300 + w, o = [[1, slashes(0, 250, 0, 100, 4, .35)], [1, bar(262, L, 88, 12)]];
      [8, 32, 56].forEach(function (y, i) { if (r + 40 + i * 40 < L - 60) o.push([1, bar(r + 40 + i * 40, L, y, 14)]); });
      return { p: o, slot: { x: 280, y: 6, w: w, h: 72 } };
    }],
    ['Chequer text', 'A chequered block, your text, an underline', false, function (L) {
      var w = Math.max(160, L * .45); return { p: [[1, cheq(0, 0, 100, 3, 8, .3)], [1, bar(290, L, 88, 12)], [1, slashes(310 + w, L, 0, 74, cnt(L - 310 - w, 60, 2), .5)]], slot: { x: 300, y: 4, w: w, h: 74 } };
    }],
    ['Speed text', 'Speed lines either side of your text', false, function (L) {
      var a = L * .3, b = L * .7; return { p: [[1, bar(0, a, 12, 14) + bar(30, a, 43, 14) + bar(60, a, 74, 14)], [1, bar(b, L, 12, 14) + bar(b, L - 30, 43, 14) + bar(b, L - 60, 74, 14)]], slot: { x: a + 24, y: 8, w: b - a - 48, h: 84 } };
    }]
  ];
  /* 2026-10-23: his own design line, drawn from his van and 4x4 work (VE photo albums): tapering swooshes and
     wedges rising to the rear, layered shards, bold front slashes, 45-degree circuit lines, the Vector Edge
     chevron, chequers only as a rear-quarter accent. Two colours, colour 2 is the accent. They lead the picker.
     strip(): the area between top(x) and bot(x) from xa to xb, the rear end cut back by `cut` so it leans
     forward like every other stripe end. */
  var strip = function (xa, xb, top, bot, cut, n) {
    var pts = [], i, x; n = n || 36;
    for (i = 0; i <= n; i++) { x = xa + (xb - xa) * i / n; pts.push([x, Math.max(0, top(x))]); }
    for (i = n; i >= 0; i--) { x = xa + (xb - cut - xa) * i / n; pts.push([x, bot(x)]); }
    return P(pts);
  };
  /* a thick polyline that steps up 45 degrees at xs: y = top edge before the step, d = rise, t = thickness */
  var trace = function (x1, x2, xs, y, d, t) { var k = t * .41; return P([[x1, y], [xs, y], [xs + d, y - d], [x2, y - d], [x2 - t * SL, y - d + t], [xs + d + k, y - d + t], [xs + k, y + t], [x1, y + t]]); };
  var LINE = [
    ['Swoosh', 'A curved swoosh from a sharp point up to full height at the rear, accent underneath', true, function (L) {
      var acc = function (x) { return 100 - 10 - 10 * x / L; };   /* top of the accent band, thickening to the rear */
      return { p: [[1, strip(0, L, function (x) { return (acc(x) - 5) * (1 - Math.pow(x / L, 1.5)); }, function (x) { return acc(x) - 5; }, 70)],
        [2, strip(0, L, acc, function () { return 100; }, 16)]] };
    }],
    ['Blade sweep', 'A straight blade from a point up to full height, line underneath', true, function (L) {
      return { p: [[1, strip(0, L, function (x) { return 82 - 82 * x / L; }, function () { return 82; }, 62)], [2, bar(0, L, 88, 12)]] };
    }],
    ['Shards', 'Two layered blades sharpening to the front', true, function (L) {
      var w = function (x0, yb, h) { return strip(x0, L, function (x) { return yb - h * (x - x0) / (L - x0); }, function () { return yb; }, h * SL); };
      return { p: [[1, w(0, 100, 58)], [2, w(L * .28, 38, 38)]] };
    }],
    ['Circuit trace', 'Three lines stepping up at 45 degrees', true, function (L) {
      return { p: [[1, trace(0, L, L * .55, 16, 14, 14) + trace(0, L, L * .25, 74, 14, 14) + P([[0, 66], [22, 66], [22, 96], [0, 96]])], [2, trace(0, L, L * .4, 45, 14, 14)]] };
    }],
    ['Edge chevron', 'A band ending in two chevrons, pinline below', true, function (L) {
      return { p: [[1, bar(0, L - 170, 22, 52) + chev(L - 80, 0, 100, 30)], [2, chev(L - 150, 0, 100, 30) + bar(0, L - 60, 84, 12)]] };
    }],
    /* 2026-10-23 from his "car strip with text.eps" (2009 x 100 band units): a taller front block with the
       customer's text cut out of it, letters a touch taller than the block so they break its edges, then a
       lower band running back into seven slashes (the sixth in colour 2). The tail keeps its shape and the
       band between stretches; on a short run the tail shrinks rather than the text block. */
    ['Headline', 'Your text cut out of a taller front block, the stripe runs back into slashes', true, function (L) {
      var s = Math.min(1, Math.max(.4, (L - 715) / 641)), X = function (x) { return n1(L - (2009 - x) * s); };
      /* 2026-10-23 he asked for it more elegant: the run and slashes are T deep instead of his 63, same slant */
      var T = 44, f = T / 63.2, q = function (a, b, c, d) { return 'M' + X(a) + ' 0.4L' + X(a + (b - a) * f) + ' ' + T + 'L' + X(d + (c - d) * f) + ' ' + T + 'L' + X(d) + ' 0.4Z'; };
      return { p: [[1, 'M99.3 0.3C44.4 0.3 0 44.8 0 99.6L640.3 99.6L' + n1(640.3 + (99.6 - T) * 1.01) + ' ' + T + 'L' + X(1368.8 + 42.8 * f) + ' ' + T + 'L' + X(1368.8) + ' 0.3Z' +
          q(1391.5, 1434.3, 1496.9, 1454.1) + q(1482.5, 1525.4, 1582.3, 1539.3) + q(1573.4, 1616.4, 1667.6, 1624.6) +
          q(1664.4, 1707.4, 1753, 1709.9) + q(1755.3, 1798.5, 1838.3, 1795.1) + q(1937.2, 1980.6, 2009, 1965.7)],
        [2, q(1846.3, 1889.5, 1923.7, 1880.4)]], slot: { x: 26, y: 0, w: 604, h: 100, ko: 1.04 } };
    }],
    ['Volt slash', 'Bold two-tone slashes up front, lines to the rear', true, function (L) {
      var o1 = '', o2 = '', x = 0;
      [46, 40, 34, 28].forEach(function (w, i) { var s = bar(x, x + w + 75, 0, 100); if (i % 2) o1 += s; else o2 += s; x += w + 22; });
      return { p: [[1, o1 + bar(x + 10, L, 46, 32)], [2, o2 + bar(x + 30, L - 40, 86, 14)]] };
    }],
    ['Chequer quarter', 'Twin pinstripes into a chequer on the rear quarter', true, function (L) {
      return { p: [[1, cheq(L - 200, 0, 100, 4, 8, .35)], [2, bar(0, L - 210, 52, 14) + bar(30, L - 210, 76, 22)]] };
    }],
    /* 2026-10-23 the classics he asked for ("like the Mini and Ford 500 ones"), drawn generic so no maker's
       name is used: muscle-car rocker with text up front, the 70s script sill, the rally stripe that kicks
       up over the rear wheel, the hot-hatch twin, a chequer-led twin, the 80s pickup tri-stripe. */
    ['GT rocker', 'The muscle-car rocker stripe: your text up front, a pinline above', true, function (L) {
      return { p: [[1, bar(0, L, 30, 70)], [2, bar(28, L - 28, 0, 14)]], slot: { x: 70, y: 30, w: Math.min(560, L * .42), h: 70, ko: .78 } };
    }],
    ['Script sill', 'A 70s sill stripe with your name cut right through it', false, function (L) {
      return { p: [[1, bar(0, L, 0, 100)]], slot: { x: 110, y: 0, w: Math.max(200, L - 220), h: 100, ko: .74 } };
    }],
    ['Rally kick-up', 'The 70s rally stripe that kicks up over the rear wheel, your text in it', false, function (L) {
      var d = 46, t = 100 - d, xk = L * .74, xr = xk + 22;
      return { p: [[1, P([[0, 100], [t * SL, d], [xk, d], [xk + d, 0], [L, 0], [L - t * SL, t], [xr + 100 - t, t], [xr, 100]])]],
        slot: { x: 80, y: d, w: Math.max(160, Math.min(560, xk - 170)), h: t, ko: .8 } };
    }],
    ['Twin sill', 'Two equal stripes, the hot-hatch classic', false, function (L) { return { p: [[1, bar(0, L, 0, 40) + bar(0, L, 60, 40)]] }; }],
    ['Chequer twin', 'A chequered block leading two stripes, rally style', true, function (L) {
      return { p: [[2, cheq(0, 0, 100, 3, 6, 0)], [1, bar(212, L, 0, 100 / 3) + bar(212, L, 200 / 3, 100 / 3)]] };
    }],
    ['Retro tri-stripe', 'Three 80s stripes stepping up towards the rear', true, function (L) {
      var xs = L * .62, b = function (i) { return trace(0, L, xs + i * 26 * .414, 30 + i * 26, 30, 18); };
      return { p: [[1, b(0) + b(2)], [2, b(1)]] };
    }]
  ];
  /* the supplied design library (ve-designer-stripes-lib.js) goes first. Each design is
     lengthened only inside its stretch zone z = [from, to]: everything before keeps its
     place, everything after slides along, so heads, slashes and chequers never distort.
     No zone, or a run shorter than the fixed parts: scale evenly. */
  function stretch(d, L, flip) {
    var z = d.z, fixed = z ? d.w - (z[1] - z[0]) : d.w, k, fx;
    if (z && L > fixed + 20) { k = (L - fixed) / (z[1] - z[0]); fx = function (x) { return x < z[0] ? x : x > z[1] ? x + (z[1] - z[0]) * (k - 1) : z[0] + (x - z[0]) * k; }; }
    else { k = L / d.w; fx = function (x) { return x * k; }; }
    return d.p.map(function (q) { return [q[0], q[1].replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, function (m, x, y) { return n1(fx(+x)) + ' ' + (flip ? n1(100 - y) : y); })]; });
  }
  /* his per-design placement (2026-10-23): 'front' = always from just behind the front wheel to the end of
     the doors; 'wheels' = from just behind the front wheel to just before the rear one. FLIP = drawn upside down. */
  var REACH = { 'Edge chevron': 'front', 'Street 1': 'front', 'Street 2': 'front', 'Street 8': 'front', 'Apex 1': 'front', 'Flame 2': 'front',
    'Flame 3': 'front', 'Rise 1': 'front', 'Slash': 'front', 'Rally 3': 'front', 'Block to slashes': 'front', 'Chequer fade': 'front',
    'Sill fade': 'front', 'Street 7': 'wheels', 'Slash run': 'wheels', 'Classic twin': 'wheels', 'Headline': 'rear',
    'GT rocker': 'wheels', 'Script sill': 'wheels', 'Rally kick-up': 'wheels', 'Twin sill': 'wheels', 'Chequer twin': 'wheels', 'Retro tri-stripe': 'wheels' };   /* rear: starts on the front door's leading edge, runs back to the rear arch */
  var FLIP = { 'Rally 3': true };
  var SCALE = { 'Headline': .8 };   /* his per-design size, share of the guide height (2026-10-23) */
  /* st[4] = which ends are a plain continuous run ('f' front, 'r' rear): only those may run on past
     the doors, to the front arch or over the rear arch, and only as far as the design needs to fit
     (his placement guide, 2026-10-22). A library design counts as plain at an end when its stretch
     zone reaches within 1.5 heights of it. 'e' = edge to edge: runs past both wheels and the car's
     own outline trims it. st[5] = the shortest run (band units) a design fits in without squashing:
     its fixed parts plus a little stretch. My 26 are drawn to any length, so 0. */
  var RUNON = { 'Blade': 'r', 'Triple slash': 'r', 'Wedge': 'r', 'Block to slashes': 'f', 'Dash to block': 'r', 'Framed block': 'r',
    'Chequer fade': 'r', 'Sill fade': 'f', 'Hex trail': 'f', 'Classic twin': 'fr', 'Solid band': 'e', 'Sport line': 'r' };
  /* his per-design nudges, cm towards the rear (2026-10-22) */
  var NUDGE = {};   /* 2026-10-23: Street 1 (3 cm) and Street 2 (5 cm) now reach to the front wheel instead */
  SIDE = LINE.concat(SIDE);   /* his design line leads the picker */
  SIDE.forEach(function (st) { st[4] = RUNON[st[0]] || ''; st[5] = 0; });
  var LIB = (VED.STRIPELIB || []).map(function (d) {
    var eo = []; d.p.forEach(function (q, i) { if (q[2]) eo.push(i); });
    var on = d.z ? (d.z[0] <= 150 ? 'f' : '') + (d.w - d.z[1] <= 150 ? 'r' : '') : '';
    return [d.n, d.two ? 'Two-tone, stretches to fit your car' : 'Stretches to fit your car', d.two, function (L) { return { p: stretch(d, L, FLIP[d.n]), rule: eo }; }, on, d.z ? d.w - (d.z[1] - d.z[0]) + 20 : 0];
  });
  /* 2026-10-22 trim, his call after a market check (bold rocker / door stripes, rally and chequer nods,
     JDM slashes and two-tone speed lines sell; thin, busy, clip-art and near-duplicate designs go).
     Kept in the code so any can come back by taking its name off this list. */
  var HIDE = ['Apex 2', 'Apex 4', 'Blade line 2', 'Flame 5', 'Flame 6', 'Rise 2', 'Arrow 1', 'Arrow 4', 'Arrow 5', 'Step 2', 'Rally 2',
    'Circuit 4', 'Circuit 5', 'Sport line 2', 'Sport line 3', 'Speed 2', 'Blade', 'Triple slash', 'Wedge', 'Hash blade', 'Grille blade',
    'Framed block', 'Hook and hash', 'Hash lead', 'Split flag', 'Bracket', 'Frame dash', 'Arrow trail', 'Hex trail',
    'Bonnet spears', 'Bonnet panel', 'Wing hash marks',
    /* new Magnific sheets (Grid, Pit lane, Podium, 2026-10-22): broken trace, busy or near-duplicates */
    'Grid 1', 'Grid 2', 'Grid 7', 'Grid 9', 'Grid 12', 'Grid 17', 'Pit lane 6', 'Podium 2', 'Podium 6',
    /* 2026-10-23 design-line pass: chequer runs, dotted dashes, rounded ends, thin hatching, baked-in words */
    'Street 3', 'Street 4', 'Street 6', 'Street 9', 'Street 10', 'Arc', 'Flame 1', 'Flame 4', 'Rally 1', 'Circuit 1', 'Circuit 2',
    'Circuit 3', 'Circuit 6', 'Sport line 1', 'Speed 3', 'Arrow 3', 'Step 1',
    'Grid 3', 'Grid 5', 'Grid 8', 'Grid 10', 'Grid 11', 'Grid 15', 'Pit lane 1', 'Pit lane 3', 'Pit lane 5', 'Podium 4', 'Podium 7',
    'Dash to block', 'Chequer ends', 'Chequer text',
    /* 2026-10-23 his own cut after seeing the design line on the cars */
    'Swoosh', 'Blade sweep', 'Shards', 'Circuit trace', 'Volt slash', 'Chequer quarter', 'GT', 'Apex 3', 'Blade line 1', 'Rise 3', 'Arrow 2',
    'Speed 1', 'Speed 4', 'Grid 4', 'Grid 6', 'Grid 13', 'Grid 14', 'Grid 16', 'Pit lane 2', 'Pit lane 4', 'Podium 1', 'Podium 3', 'Podium 5',
    'Chevron hook', 'Twin hook fade', 'Sport line', 'Speed text'];
  var shown = function (st) { return VED.SHOWALL || HIDE.indexOf(st[0]) < 0; };   /* SHOWALL: test gallery only */
  SIDE = SIDE.slice(0, LINE.length).concat(LIB, SIDE.slice(LINE.length)).filter(shown);   /* his line, the library, then the rest */

  var R = function (x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; };
  var TP = function (pts) { return '<path d="M' + pts.join('L') + 'Z"/>'; };
  /* bonnet and roof: t(g, sw, x1) on the plan view, x1 = where the vinyl starts. A string is
     all colour 1; an array is [colour 1, colour 2]. */
  var TOP = [
    ['Twin classic', 'Two equal stripes, nose to tail', 'top', true, function (g, sw, x1) { var L = g.x + g.len - x1; return R(x1, g.cy - 6 - sw, L, sw) + R(x1, g.cy + 6, L, sw); }],
    ['Le Mans tri-stripe', 'A centre stripe between two outer stripes', 'top', false, function (g, sw, x1) { var L = g.x + g.len - x1, w = sw * .85, gap = Math.max(4, sw * .28); return [R(x1, g.cy - w * 1.5 - gap, L, w) + R(x1, g.cy + w / 2 + gap, L, w), R(x1, g.cy - w / 2, L, w)]; }, true],
    ['Twin wide-set', 'Two stripes set apart, over the wings', 'top', true, function (g, sw, x1) { var L = g.x + g.len - x1, o = g.wid * .2; return R(x1, g.cy - o - sw / 2, L, sw) + R(x1, g.cy + o - sw / 2, L, sw); }],
    ['Twin with pin edges', 'Twin stripes, a pinline outside each', 'top', true, function (g, sw, x1) { var L = g.x + g.len - x1; return [R(x1, g.cy - 6 - sw, L, sw) + R(x1, g.cy + 6, L, sw), R(x1, g.cy - 13 - sw, L, 3) + R(x1, g.cy + 10 + sw, L, 3)]; }, true],
    ['Triple', 'Wide centre, a thin stripe each side', 'top', true, function (g, sw, x1) { var L = g.x + g.len - x1, w = sw * 1.2, t = Math.max(4, sw * .28); return [R(x1, g.cy - w / 2, L, w), R(x1, g.cy - w / 2 - 6 - t, L, t) + R(x1, g.cy + w / 2 + 6, L, t)]; }, true],
    ['Single centre', 'One bold stripe down the middle', 'top', true, function (g, sw, x1) { var w = sw * 1.6; return R(x1, g.cy - w / 2, g.x + g.len - x1, w); }],
    ['Offset single', 'One stripe over the driver’s side', 'top', true, function (g, sw, x1) { return R(x1, g.cy - g.wid * .27 - sw / 2, g.x + g.len - x1, sw); }],
    ['Offset with pinline', 'Offset stripe with a pinline inboard', 'top', true, function (g, sw, x1) { var L = g.x + g.len - x1, y = g.cy - g.wid * .27 - sw / 2; return [R(x1, y, L, sw), R(x1, y + sw + 5, L, 3)]; }, true],
    ['Offset unequal pair', 'Wide and narrow, off-centre', 'top', true, function (g, sw, x1) { var L = g.x + g.len - x1, y = g.cy - g.wid * .3 - sw / 2; return R(x1, y, L, sw) + R(x1, y + sw + 6, L, Math.max(4, sw * .35)); }],
    ['Bonnet spears', 'Two spears tapering back from the nose', 'top', false, function (g, sw, x1) { var n = g.x + g.len; return TP([n + ' ' + (g.cy - 8 - sw), x1 + ' ' + (g.cy - 8 - sw * .5), n + ' ' + (g.cy - 8)]) + TP([n + ' ' + (g.cy + 8), x1 + ' ' + (g.cy + 8 + sw * .5), n + ' ' + (g.cy + 8 + sw)]); }],
    ['Bonnet panel', 'A shaped centre panel on the bonnet', 'bonnet', true, function (g, sw, x1) { var n = g.x + g.len, h = g.wid * .26 + sw * .4; return TP([x1 + ' ' + (g.cy - h), n + ' ' + (g.cy - h * .62), n + ' ' + (g.cy + h * .62), x1 + ' ' + (g.cy + h)]); }],
    ['Viper taper', 'Twin stripes narrowing to the nose', 'top', false, function (g, sw, x1) { var n = g.x + g.len, k = .45; return TP([x1 + ' ' + (g.cy - 7 - sw), n + ' ' + (g.cy - 5 - sw * k), n + ' ' + (g.cy - 5), x1 + ' ' + (g.cy - 7)]) + TP([x1 + ' ' + (g.cy + 7), n + ' ' + (g.cy + 5), n + ' ' + (g.cy + 5 + sw * k), x1 + ' ' + (g.cy + 7 + sw)]); }],
    ['Chequer band', 'A two-row chequered stripe', 'top', false, function (g, sw, x1) { var c = Math.max(7, sw * .6), o = '', n = Math.ceil((g.x + g.len - x1) / c); for (var i = 0; i < n; i++) o += R(x1 + i * c, g.cy - (i % 2 ? 0 : c), c, c); return o + R(x1, g.cy - c - 5, g.x + g.len - x1, 2.5) + R(x1, g.cy + c + 2.5, g.x + g.len - x1, 2.5); }],
    /* 2026-10-23 classic: the muscle-car nose band, a wide band and a pinline across the front of the bonnet */
    ['Bumblebee', 'A wide band and a pinline across the nose, muscle-car style', 'bonnet', false, function (g, sw, x1) { var n = g.x + g.len, a = n - (n - x1) * .2, w = sw * 1.8; return [R(a - w, g.y - 5, w, g.wid + 10), R(a - w - 5 - sw * .4, g.y - 5, sw * .4, g.wid + 10)]; }, true],
    ['Wing hash marks', 'Two slashes over the front wing, each side', 'wing', false, function (g, sw) { var o = '', w = Math.max(9, sw * .7); [g.y + 4, g.y + g.wid - 44].forEach(function (yy) { [0, 1].forEach(function (i) { var xx = g.fx(.8) + i * (w + 8); o += TP([xx + ' ' + yy, (xx + w) + ' ' + yy, (xx + w - 14) + ' ' + (yy + 40), (xx - 14) + ' ' + (yy + 40)]); }); }); return o; }]
  ].filter(shown);

  var KINDS = ['Side stripes', 'Bonnet and roof'];
  var OFF = function () { return false; };
  var isSide = function (s) { return s.kind !== KINDS[1]; };
  var sideStyle = function (k) { return SIDE.filter(function (x) { return x[0] === k; })[0] || SIDE[0]; };
  var topStyle = function (k) { return TOP.filter(function (x) { return x[0] === k; })[0] || TOP[0]; };
  var has2 = function (s) { return isSide(s) ? sideStyle(s.style)[2] : !!topStyle(s.style)[5]; };
  var two = function (s) { return has2(s) && s.two === 'Two colours'; };
  var slotted = function (s) { return isSide(s) && !!sideStyle(s.style)[3](600).slot; };
  /* a slot with ko: its text is cut out of the vinyl (ko = letter height as a share of the slot) */
  var koSlot = function (s) { return slotted(s) && !!sideStyle(s.style)[3](600).slot.ko; };

  /* where a side stripe runs, in cm on the car: front x1, rear x2, bottom edge, height */
  var POS = ['Low, between the wheels', 'Lower sill', 'Shoulder line, full length'];
  var HEIGHT = { '8 cm': 7, '12 cm': 9, '16 cm': 11, '20 cm': 13, '25 cm': 16 };   /* £ per metre, per side */
  function band(s) {
    var sp = CAR.spec(s.veh_body), h = parseFloat(s.h), low = sp.sill + 7, mid = Math.max(sp.r + 12, low);   /* mid-door: starts behind the front arch, cut around the rear one */
    if (s.pos === POS[2]) return { x1: sp.bon + 24, x2: sp.L - 24, bottom: Math.max(mid, sp.belt - 8 - h), h: h };
    if (s.pos === POS[1]) {
      /* full length, on the clear panel just above the wheel arches: never cut by an arch.
         Height follows the room between the arch tops and the window line. */
      var arch = sp.r * 2.2, top = sp.band ? Math.max(sp.band, arch) : arch, room = sp.belt - top - 4;
      var hh = Math.max(8, Math.min(h, room * .8));
      /* 2026-09-26: he chose the lower sill line (between the wheels, 7 cm above the sill) for all
         vehicles, keeping the full-length stripe height. Full-length run kept here for reference:
         { x1: Math.max(sp.bon + 6, sp.wf - sp.r * .55), x2: sp.L - 6, bottom: top + Math.max(2, (room - hh) * .3) } */
      /* 2026-10-22, his placement guide: the design sits on the doors, bottom edge 1 cm above their
         bottom shut line and tilted with it (photos carry doors / ends, measure-run.py). A plain front
         end runs on to just behind the front arch, a plain rear end over the rear arch to the back.
         Never thicker than his guide: 21% of shut line to window line. ang = degrees it rises towards
         the rear; len = run along the slope; d1..d2 = the doors along the run (text goes there). */
      var q = sp.doors;
      if (q) {
        var st = sideStyle(s.style), on = st[4], nd = NUDGE[st[0]] || 0, k = (q[3] - q[1]) / (q[2] - q[0]), f = Math.sqrt(1 + k * k);
        var y = function (x) { return q[1] + k * (x - q[0]) + 1; }, bh = Math.min(hh, (sp.belt - y(q[0])) * .21) * (SCALE[s.style] || 1);
        var x1 = q[0], x2 = q[2], need = st[5] / 100 * bh / f - (x2 - x1), fr = on.indexOf('f') > -1 ? q[0] - sp.ends[0] : 0, rr = on.indexOf('r') > -1 ? sp.ends[1] - q[2] : 0;
        if (need > 0 && fr + rr > 0) {   /* too long for the doors: spill into green / pink, shared while both have room */
          var a = Math.min(fr, Math.max(need / 2, need - rr)), b = Math.min(rr, need - a);
          x1 -= Math.min(fr, need - b); x2 += b;
        }
        var re = REACH[st[0]]; if (re && re !== 'rear') x1 = sp.ends[0]; if ((re === 'wheels' || re === 'rear') && sp.ends[2]) x2 = sp.ends[2];
        if (on === 'e') { x1 = -15; x2 = sp.L + 15; }
        x1 += nd; x2 += nd;
        return { x1: x1, x2: x2, bottom: y(x1), h: bh, ang: Math.atan(k) * 180 / Math.PI, len: (x2 - x1) * f, d1: (q[0] - x1) * f, d2: (q[2] - x1) * f };
      }
      return { x1: sp.wf + sp.r + 14, x2: sp.wr - sp.r - 14, bottom: sp.sill + 7, h: hh };
    }   /* band: per-photo stripe line (vans sit it above the rubbing strip) */   /* both ends clear of the arches */
    return { x1: sp.wf + sp.r + 14, x2: sp.wr - sp.r - 14, bottom: low, h: h };
  }
  var runCm = function (s) { var b = band(s), L = CAR.spec(s.veh_body).L; return Math.round(Math.min(b.x2, L) - Math.max(b.x1, 0)); };   /* edge-to-edge runs overhang the car */

  /* the side stripe in band units, as SVG in colours c1 / c2 */
  function sidePaths(st, L, c1, c2) {
    var r = st[3](L);
    return r.p.map(function (q, i) { return q[1] ? '<path d="' + q[1] + '" fill="' + (q[0] === 2 ? c2 : c1) + '"' + (r.rule && r.rule.indexOf(i) > -1 ? ' fill-rule="evenodd"' : '') + '/>' : ''; }).join('');
  }
  /* lettering between u1 and u2 (band units), baseline at base, cap height cap. It is pulled
     clear of the wheel arches (they are cut out of the vinyl) and shrinks to the room left. */
  function letters(s, b, u1, u2, base, cap, fill) {
    var sp = CAR.spec(s.veh_body), k = b.h / 100, top = b.bottom + b.h, ya = top - (base + cap * .3) * k, yb = top - (base - cap * 1.1) * k, lo = u1, hi = u2;
    [sp.wf, sp.wr].forEach(function (cx) {
      var R = sp.r + 10, dy = Math.max(ya, Math.min(sp.r, yb)) - sp.r; if (Math.abs(dy) >= R) return;
      var half = Math.sqrt(R * R - dy * dy), a = (cx - half - b.x1) / k, z = (cx + half - b.x1) / k;
      if (z <= lo || a >= hi) return;
      if (a - lo >= hi - z) hi = a; else lo = z;
    });
    var w = Math.max(20, hi - lo) * .96, px = Math.min(cap / D.cap(s.font), D.fit(s.text, s.font, w, 400));
    return '<g transform="translate(' + n1((lo + hi) / 2) + ' ' + n1(base) + ')' + (s.lean === 'Leaning' ? ' skewX(-14)' : '') + '">' + D.text(0, 0, s.text, px, fill, s.font) + '</g>';
  }

  /* where a design can carry cut-out text (2026-10-22: text must sit inside the stripe, on the doors).
     The tallest solid bar of the design (a filled shape at least 30 high that fills 70% of its box),
     trimmed by its own height at each end for the lean and to the doors u1..u2 (band units). It must
     leave room for about three letters. null = the design has no part to cut text from. */
  function koBox(r, u1, u2) {
    var best = null, score = 0;
    r.p.forEach(function (q, i) {
      if (!q[1] || (r.rule && r.rule.indexOf(i) > -1)) return;   /* even-odd shapes have holes */
      q[1].split('M').forEach(function (sub) {
        var n = sub.match(/-?\d+(?:\.\d+)?/g), pts = [], j, a = 0;
        if (!n || n.length < 6) return;
        for (j = 0; j + 1 < n.length; j += 2) pts.push([+n[j], +n[j + 1]]);
        var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
        var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys), h = y1 - y0;
        for (j = 0; j < pts.length; j++) { var p = pts[j], z = pts[(j + 1) % pts.length]; a += p[0] * z[1] - z[0] * p[1]; }
        if (h < 30 || Math.abs(a) / 2 < (x1 - x0) * h * .7) return;
        var lo = Math.max(x0 + h, u1), hi = Math.min(x1 - h, u2), sc = h * Math.min(hi - lo, h * 8);
        if (hi - lo >= h * 3 && sc > score) { score = sc; best = { x0: lo, x1: hi, y0: y0, y1: y1 }; }
      });
    });
    return best;
  }
  /* the doors along the run, band units */
  var doorsU = function (b, L) { return b.d2 ? [Math.max(0, b.d1 / b.h * 100), Math.min(L, b.d2 / b.h * 100)] : [0, L]; };
  var sideKo = function (s) { var b = band(s), L = (b.len || b.x2 - b.x1) / b.h * 100, u = doorsU(b, L); return koBox(sideStyle(s.style)[3](L), u[0], u[1]); };
  var canText = function (s) { return isSide(s) ? slotted(s) || !!sideKo(s) : canKo(s); };

  var PLACE = { 'Bonnet only': .45, 'Bonnet, roof and boot': 1, 'Front wings (pair)': .3 };
  var WIDTH = { '5 cm': .7, '7.5 cm': .85, '10 cm': 1, '15 cm': 1.25, '20 cm': 1.5 };
  var places = function (s) { var v = topStyle(s.style)[2]; return v === 'wing' ? ['Front wings (pair)'] : v === 'bonnet' ? ['Bonnet only'] : ['Bonnet only', 'Bonnet, roof and boot']; };
  var canKo = function (s) { return !isSide(s) && topStyle(s.style)[3] && parseFloat(s.w) >= 10; };
  function topVinyl(st, body, sw, place, c1, c2, paint, thumb, id) {
    var t = CAR.top(body, paint, thumb, id), x1 = place === 'Bonnet only' || st[2] === 'bonnet' ? t.fx(t.bonk || .7) : t.x, v = st[4](t, sw, x1);
    if (typeof v === 'string') v = [v, ''];
    var vinyl = '<g fill="' + c1 + '">' + v[0] + '</g><g fill="' + c2 + '">' + v[1] + '</g>';
    /* a photo supplies its own vinyl mask (the paint, so glass stays clear); the drawn car clips to its shell */
    if (t.mask) return t.under + '<g mask="url(#' + t.mask + ')"><g id="' + t.sid + '">' + vinyl + '</g></g>' + t.over;
    return t.under + '<defs><clipPath id="' + id + '">' + t.shell + '</clipPath></defs><g clip-path="url(#' + id + ')">' + vinyl + '</g>' + t.over;
  }

  VED.register('racing-stripes', {
    name: 'Racing stripes', group: G, anchor: 'cut', tiers: 'none',
    remember: ['veh_body', 'veh_make', 'veh_model', 'veh_year', 'paint'],   /* the customer's car, shared with racing numbers */
    facts: 'Cut vinyl stripe kits · ' + SIDE.length + ' side styles and ' + TOP.length + ' bonnet styles · one or two colours · your text · sized to your vehicle',
    tile: SIDE.length + TOP.length + ' stripe styles, side and bonnet, with your text',
    steps: [
      { t: 'vehicle', id: 'veh', label: 'Your car', eg: ['Ford', 'Fiesta ST', '2019'], help: 'The body type sets the lengths and the price. The rest is so we can check the size and the place on that exact car.' },
      { t: 'chips', id: 'kind', label: 'Stripes for', v: KINDS[0], opts: KINDS },
      { t: 'picker', id: 'style', label: 'Style', v: SIDE[0][0], opts: function (s) {
        if (isSide(s)) return SIDE.map(function (st) { var r = st[3](600); return [st[0], '', '', '', '<g transform="translate(5 23) scale(.15)">' + sidePaths(st, 600, 'currentColor', 'currentColor" opacity=".45') + (r.slot ? D.text(r.slot.x + r.slot.w / 2, r.slot.y + r.slot.h * .86, 'SPORT', r.slot.h * 1.1, 'currentColor', 'Barlow', 'middle', 'opacity=".8"') : '') + '</g>']; });
        return TOP.map(function (st, i) { return [st[0], '', '', '', '<g transform="translate(-7 -8) scale(.19)">' + topVinyl(st, 'Hatchback', 17, 'Bonnet, roof and boot', 'currentColor', 'currentColor" opacity=".5', '', true, 'vedth' + i) + '</g>']; });
      }, help: function (s) { return (isSide(s) ? sideStyle(s.style)[1] : topStyle(s.style)[1]) + '.'; } },
      /* Kept to the bare minimum on purpose (2026-09-24). The hidden steps still set the state;
         to offer a choice again, change "when: OFF" back to the commented condition, or widen opts. */
      { t: 'chips', id: 'pos', label: 'Where on the side', v: POS[1], opts: POS, when: OFF /* isSide */ },
      { t: 'chips', id: 'h', label: 'Stripe height', v: '20 cm', opts: ['12 cm', '20 cm'], when: OFF /* isSide - sizes now follow the vehicle, 2026-09-24 */, help: 'Runs low along the doors, between the wheel arches. Supplied as a mirrored pair, one for each side of the car.' },
      { t: 'chips', id: 'place', label: 'Where', v: 'Bonnet, roof and boot', opts: places, when: OFF /* !isSide(s) */ },
      { t: 'chips', id: 'w', label: 'Stripe width', v: '10 cm', opts: ['10 cm', '15 cm'], when: OFF /* !isSide(s) */ },
      { t: 'colour', id: 'paint', label: 'Your vehicle’s colour', palette: 'paint', custom: true, v: 'White', help: 'Pick the nearest colour, or the rainbow square for any colour. For the preview only.' },
      /* opens with a red stripe and black as the second colour, on a white car (2026-10-22) */
      { t: 'colour', id: 'col', label: 'Stripe colour', v: 'Red' },
      { t: 'chips', id: 'two', label: 'Colours', v: 'One colour', opts: ['One colour', 'Two colours'], when: has2, help: 'This style has parts that can be cut in a second colour. Adds 40%.' },
      { t: 'colour', id: 'col2', label: 'Second colour', v: 'Black', when: two },
      { t: 'chips', id: 'finish', label: 'Finish', v: 'Gloss', opts: ['Gloss', 'Matt'] },
      { t: 'chips', id: 'txt', label: 'Text', v: 'No text', opts: function (s) { return canText(s) ? ['No text', 'Add text'] : ['No text']; }, help: function (s) {
        return slotted(s) ? 'This style has a panel made for your text.' : !canText(s) ? 'This style has no solid part wide enough to cut text from. Pick a style with a solid band to add text.' :
          'Your text is cut out of the stripe' + (isSide(s) ? ' on the doors' : '') + ', so your paint shows through the letters.'; } },
      { t: 'text', id: 'text', label: 'Your text', v: '', max: 20, ph: 'SPORT LINE · GT · your name', req: true, reqName: 'your text, or switch text off', when: function (s) { return s.txt === 'Add text'; } },
      { t: 'font', id: 'font', label: 'Font', v: 'Archivo Black', when: function (s) { return s.txt === 'Add text'; } },
      { t: 'chips', id: 'lean', label: 'Lettering', v: 'Leaning', opts: ['Leaning', 'Upright'], when: function (s) { return s.txt === 'Add text' && isSide(s); }, help: 'Leaning letters follow the angle of the stripe.' },
      { t: 'chips', id: 'tcol', label: 'Text colour', v: 'Stripe colour', opts: ['Stripe colour', 'Second colour'], when: function (s) { return s.txt === 'Add text' && two(s) && slotted(s) && !koSlot(s); } },   /* cut-out text has no colour of its own */
      { t: 'chips', id: 'tpos', label: 'Text sits', v: 'Beside the stripe', opts: function (s) { return canKo(s) ? ['Knocked out of the stripe', 'Beside the stripe'] : ['Beside the stripe']; }, when: OFF /* s.txt === 'Add text' && !isSide(s) */, help: 'Knock-out needs a solid stripe at least 10 cm wide, or the letters get too small to cut.' },
      { t: 'qty', v: 1 },
      { t: 'confirm', id: 'ok', text: 'The car is right. I know the kit is supplied to fit myself, with spare length to trim on the car.' }
    ],
    onSet: function (k, s) {
      if (k === 'kind') { s.style = (isSide(s) ? SIDE : TOP)[0][0]; }
      if (k === 'kind' || k === 'style') {
        s.two = has2(s) ? 'Two colours' : 'One colour';
        if (!isSide(s)) s.place = places(s).slice(-1)[0];   /* the full run for the style; "Where" is hidden */
        if (slotted(s)) { s.txt = 'Add text'; if (!s.text) s.text = 'SPORT LINE'; if (s.style === 'Headline') s.font = 'Montserrat'; }   /* closest to the font in his artwork */
        else if (!canText(s)) s.txt = 'No text';
      }
      /* bonnet text is cut out of the stripe whenever the style allows it (2026-10-22: text inside the design) */
      if (k === 'kind' || k === 'style' || k === 'w') s.tpos = canKo(s) ? 'Knocked out of the stripe' : 'Beside the stripe';
    },
    hasText: function (s) { return s.txt === 'Add text' && !!String(s.text).trim() && canText(s); },
    unit: function (s, api) {
      var m = prem(api.colour(s.col));
      if (two(s)) m = Math.max(m, prem(api.colour(s.col2))) * 1.4;
      var base = isSide(s) ? runCm(s) / 100 * 2 * HEIGHT[s.h] : CAR.BODY[s.veh_body][0] * PLACE[s.place] * WIDTH[s.w];
      return base * m + (this.hasText(s) ? 10 : 0);
    },
    check: function (s, api) {
      var paint = api.colour(s.paint, 'paint').hex, c = api.colour(s.col).hex;
      return Math.abs(D.lum(paint) - D.lum(c)) < 25 ? [{ level: 'warn', msg: 'The stripe colour is very close to your car’s colour, so it will barely show. Try a contrasting colour.' }] : [];
    },
    meta: function (s) {
      var car = VED.vehicle(s);
      return (car ? car + ' · ' : '') + s.veh_body + ' · ' + s.style + (isSide(s) ? ' · both sides' : ' · bonnet and roof');
    },
    props: function (s, api) {
      var c = api.colour(s.col), c2 = api.colour(s.col2), t = this.hasText(s), side = isSide(s);
      return { Reg: VED.reg(s.veh_reg), Make: s.veh_make, Model: s.veh_model, Year: s.veh_year, 'Body type': s.veh_body, 'Stripes for': s.kind, Style: s.style,
        Where: side ? s.pos + ' (mirrored pair)' : s.place, 'Sizing': 'To the vehicle',
        Colour: c.name + ' ' + c.code, 'Second colour': two(s) ? c2.name + ' ' + c2.code : '', Finish: s.finish,
        Text: t ? s.text : 'None', Font: t ? s.font : '', Lettering: t && side ? s.lean : '', 'Text colour': t && two(s) && slotted(s) && !koSlot(s) ? s.tcol : '',
        'Text position': t ? (slotted(s) ? 'In the text panel of the style' : side ? 'Cut out of the stripe, on the doors' : s.tpos) : '',
        'Car colour (preview only)': s.paint, Note: 'Cut lengths +10% for trimming' };
    },
    draw: function (s, api) {
      CAR.prefetch(s.veh_body);   /* once: warm the other photo layers in the background */
      if (s.txt === 'Add text' && VED.loadFonts) VED.loadFonts();   /* lettering fonts only when text is on (store hook) */
      var c1 = api.colour(s.col).hex, c2 = two(s) ? api.colour(s.col2).hex : c1, paint = api.colour(s.paint, 'paint').hex, tfill = two(s) && s.tcol === 'Second colour' ? c2 : c1;
      var o = D.frame(false), note = (s.veh_body + ' outline' + (VED.vehicle(s) ? ' · cut for your ' + VED.vehicle(s) : ' · tell us your car and we cut to fit')).toUpperCase();
      if (isSide(s)) {
        var g = CAR.side(s.veh_body, paint, 'vedcar'), b = band(s), st = sideStyle(s.style), L = (b.len || b.x2 - b.x1) / b.h * 100, r = st[3](L), txt = '';
        var paths = sidePaths(st, L, c1, c2);
        if (this.hasText(s)) {
          var u = doorsU(b, L), ko = r.slot && r.slot.ko,
            kb = ko ? { x0: r.slot.x, x1: r.slot.x + r.slot.w, y0: r.slot.y, y1: r.slot.y + r.slot.h } : !r.slot && koBox(r, u[0], u[1]);
          if (r.slot && !ko) txt = letters(s, b, r.slot.x, r.slot.x + r.slot.w, r.slot.y + r.slot.h * .92, r.slot.h * .84, tfill);
          else if (kb) {   /* cut out of the design's solid bar: the paint shows through the letters */
            var ch = (kb.y1 - kb.y0) * (ko || .62), w = L + 400;
            paths = '<defs><mask id="vedko" maskUnits="userSpaceOnUse" x="-200" y="-200" width="' + w + '" height="500"><rect x="-200" y="-200" width="' + w + '" height="500" fill="#fff"/>' +
              letters(s, b, kb.x0, kb.x1, (kb.y0 + kb.y1) / 2 + ch / 2, ch, '#000') + '</mask></defs><g mask="url(#vedko)">' + paths + '</g>';
          }
        }
        o += g.under + '<g mask="url(#' + g.mask + ')"><g id="' + g.sid + '" transform="' + (b.ang ? 'rotate(' + n1(-b.ang) + ' ' + g.X(b.x1) + ' ' + g.Y(b.bottom) + ') ' : '') + 'translate(' + g.X(b.x1) + ' ' + g.Y(b.bottom + b.h) + ') scale(' + n1(b.h * g.k / 100 * 1000) / 1000 + ')">' + paths + txt + '</g></g>' + g.over;
        return o + D.note(note, 26);
      }
      var tst = topStyle(s.style), sw = parseFloat(s.w) * 1.7;
      o += topVinyl(tst, s.veh_body, sw, s.place, c1, c2, paint, false, 'vedcar');
      if (this.hasText(s)) {
        var t = CAR.top(s.veh_body, paint), n = tst[0], ty = n === 'Single centre' || n === 'Triple' || n === 'Bonnet panel' || n === 'Le Mans tri-stripe' ? t.cy : n.indexOf('Offset') === 0 ? t.cy - t.wid * (n === 'Offset unequal pair' ? .3 : .27) : n === 'Twin wide-set' ? t.cy - t.wid * .2 : t.cy - 6 - sw / 2;
        if (s.tpos === 'Knocked out of the stripe' && canKo(s)) {
          /* cut out along one stripe on the bonnet, reading along the car, letters 60% of that stripe's width */
          var sww = sw * (n === 'Single centre' ? 1.6 : n === 'Triple' ? 1.2 : n === 'Le Mans tri-stripe' ? .85 : n === 'Bonnet panel' ? 1.5 : 1), bx0 = t.fx(t.bonk || .7) + 6, bx1 = t.fx(.97), cp = sww * .6;
          o += D.text(n1((bx0 + bx1) / 2), n1(ty + cp / 2), s.text, Math.min(cp / D.cap(s.font), D.fit(s.text, s.font, (bx1 - bx0) * .85, 400)), paint, s.font);
        }
        else { var tw = Math.min(280, D.measure(s.text, s.font, D.fit(s.text, s.font, 260, 30)) + 36); o += '<rect x="' + (300 - tw / 2) + '" y="' + (t.y + t.wid + 14) + '" width="' + tw + '" height="36" rx="4" fill="' + paint + '"/>' + D.text(300, t.y + t.wid + 42, s.text, D.fit(s.text, s.font, 260, 30), tfill, s.font) + D.note('TEXT · CUT IN THE SAME VINYL · SHOWN ON YOUR PAINT', t.y + t.wid + 66); }
      }
      return o + D.note(note, 26);
    }
  });
})(window.VED);
