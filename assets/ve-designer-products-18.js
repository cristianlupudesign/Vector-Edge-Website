/* ============================================================
   VECTOR EDGE - SIGNS THAT STAND
   pavement-signs: a panel sign or an A-board for outside a shop, printed on both sides.
   roll-up-banners: a printed banner on a stand.
   post-signs: an aluminium board on one post or two.
   Drawn with the parts of the site boards, so what they saw is what we print.
   Load after ve-designer-products-16.js (VED.BOARD, VED.aluBoard and the colours live there).
   ============================================================ */
(function () {
  'use strict';
  var VED = window.VED, D = VED.D, B = VED.BOARD, G = 'Signs and boards', WHITE = '#FFFFFF', DARK = '#111418', CREAM = '#F6F1E4', MINE = 'My own artwork', PAL = 'boards';
  var box = B.box, path = B.path, words = B.words, pic = B.pic, svg = B.svg, run = B.run, on = B.on, clear = B.clear, tidy = B.tidy, mix = B.mix, stack = B.stack, short = B.short;

  /* The price each drops 5% from 2, 10% from 5 and 15% from 10. The engine adds the pieces up band by band, so each band holds
     what the next piece has to cost to bring the price each to just that */
  VED.TIERS = VED.TIERS || {};
  VED.TIERS.stand = [{ min: 1, mult: 1 }, { min: 2, mult: .9 }, { min: 3, mult: .95 }, { min: 5, mult: .7 }, { min: 6, mult: .9 }, { min: 10, mult: .4 }, { min: 11, mult: .85 }];

  /* ---------- more parts ---------- */
  var hex = function (c) { return VED.colour(c, PAL).hex; };
  /* a small drawing made on a field of its own: each pair "x y" in it moved to cx, cy and made k times as big. Capitals only (M L C Q Z) */
  var put = function (d, cx, cy, k) { return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (_, a, b) { return +(cx + a * k).toFixed(3) + ' ' + +(cy + b * k).toFixed(3); }); };
  /* an arrow s long round x, y that points to the Left, the Right or Up */
  var ARROW = [[-.5, -.13], [.05, -.13], [.05, -.36], [.5, 0], [.05, .36], [.05, .13], [-.5, .13]];
  var arrow = function (x, y, s, to, f) { return path('M' + ARROW.map(function (q) { var a = q[0] * s, b = q[1] * s, p = to === 'Left' ? [x - a, y + b] : to === 'Right' ? [x + a, y + b] : [x + b, y - a]; return +p[0].toFixed(3) + ' ' + +p[1].toFixed(3); }).join('L') + 'z', f); };
  /* the logo as big as it fits in a space on the colour under, on a card where it needs one. A PDF can't be shown: a block stands in for it */
  function mark(f, x, y, w, h, under, side) {
    var bg = B.card(f, under), r = f.w ? f.w / f.h : 1.6, e = bg ? Math.min(w, h) * .07 : 0, lw = Math.min(w - 2 * e, (h - 2 * e) * r), lh = lw / r, X = side ? x : x + (w - lw) / 2 - e, Y = y + (h - lh) / 2 - e;
    return (bg ? [box(X, Y, lw + 2 * e, lh + 2 * e, bg, e * .5)] : []).concat(f.url ? pic(f, X + e, Y + e, lw, lh) : [box(X + e, Y + e, lw, lh, clear('#9AA4AE', under)), words(X + e + lw / 2, Y + e + lh * .57, 'YOUR LOGO', Math.min(lh * .16, lw * .8 / run('YOUR LOGO', 'Barlow')), under, 'Barlow')]);
  }
  /* one line, or two when it is long, in the middle of a space */
  var line = function (s, n, f, x, y, w, h, side) { return stack([{ s: s, n: n, f: f, lines: 2 }], x, y, w, h, side, .62).parts; };
  /* the questions of the words: each look brings its own example. from = the looks, key = the question that picks one. A line they may leave
     out shows its example only while nothing of theirs is there. The example ends in spaces nobody sees: that is how we know it from their words */
  var EG = '\n  ', isEg = function (v) { return /\n/.test(v); };
  var ask = function (st, from, key, fresh, more) {
    return [].concat.apply([], Object.keys(from).map(function (L) {
      var eg = from[L][st.id], mine = function (s) { return s[key] === L && (!more || more(s)); }; if (!eg) return [];
      return st.req ? [Object.assign({ t: 'text', v: '', ph: eg, demo: eg + EG, when: mine }, st)] : B.twin(Object.assign({ t: 'text', opt: true, v: '' }, st), eg, fresh, mine);
    }));
  };
  var PHONE = '07123 456 789', WEB = 'www.kervo.co.uk';
  /* the same rules for a phone number, a website and two colours on each of them. say(id, level, words) */
  function rules(s, say) {
    if (tidy(s.phone) && !VED.ruleOk('phone', s.phone.replace('(0)', ''))) say('phone', 'error', 'That isn’t a full UK phone number. It should look like 020 7946 0000 or 07700 900123.');   /* +44 (0)20 is how many firms write theirs */
    if (tidy(s.web) && !VED.ruleOk('web', s.web)) say('web', 'error', 'That isn’t a website address. It should look like yourfirm.co.uk.');
    if (Math.abs(D.lum(hex(s.col)) - D.lum(hex(s.acc))) < 30) say('acc', 'warn', 'Your two colours are close, so parts of the drawing won’t stand out. Pick a lighter or darker one.');
  }
  /* the smallest letters of a design, in cm */
  var least = function (L) { return L.reduce(function (m, p) { return p.t === 'words' ? Math.min(m, p.c) : m; }, 99); };
  /* the tile of "My own artwork", lying down and standing up */
  var OWN = '<rect x="4" y="1" width="92" height="57" fill="#fff"/><path d="M4 58V44l24-19 20 17 14-10 34 26z" fill="#9FB0C8"/><circle cx="72" cy="17" r="7" fill="#F5C501"/>';
  var OWNTALL = '<rect x="29" y="-5.8" width="44" height="74" fill="#0E1826" opacity=".28"/><rect x="28" y="-7" width="44" height="74" fill="#fff"/><path d="M28 67V46l13-11 10 10 7-6 14 12v16z" fill="#9FB0C8"/><circle cx="60" cy="10" r="5.5" fill="#F5C501"/>';

  /* ================= Pavement signs =================
     Both prices are set by us. d = the panel in cm, the same size on the back */
  var PANEL = 'Panel sign', FOLDS = 'A-board', SAME = 'The same', OTHER = 'Different';
  var STANDS = {}; STANDS[PANEL] = { d: [46, 78], p: 149 }; STANDS[FOLDS] = { d: [50, 70], p: 189 };
  /* each look: its colours, its letters and the words it opens with */
  var SHOPS = {
    'Café': { a: 'Dark Green', b: 'Orange', n: 'Playfair', head: 'KERVO Coffee', line: 'Eat in or take away', foot: 'Open every day, 8 to 4', head2: 'Lunch from 12', line2: 'Soup, rolls and salads' },
    'Open': { a: 'Safety Yellow', b: 'Black', n: 'Anton', head: 'WE’RE OPEN', line: 'Come on in', foot: 'Monday to Saturday, 8 to 5', head2: 'PARKING AT THE BACK', line2: 'Free for customers' },
    'Barber': { a: 'Navy', b: 'Signal Red', n: 'Oswald', head: 'KERVO Barbers', line: 'Walk-ins welcome', foot: 'Closed on Mondays', head2: 'Cut and beard trim', line2: 'No need to book' },
    'Salon': { a: 'Burgundy', b: 'Orange', n: 'Playfair', head: 'Hair & beauty', line: 'Book today or walk in', foot: 'www.kervo.co.uk', head2: 'Nails & lashes', line2: 'Ask inside for a time' },
    'Offer': { a: 'Signal Red', b: 'Safety Yellow', n: 'Archivo Black', head: 'HALF PRICE', line: 'All lamps, this week only', foot: 'www.kervo.co.uk', head2: 'NEW IN', line2: 'Chairs and tables' }
  };

  /* Big words with a line under them, as big as they fit in a space: the big words on up to `most` lines, the line on one or two. It wants
     to be o.k of the big words. Room left over opens the gap between the two. o = { k, most, top: the tallest a capital may be, side, up: at the top of the space } */
  function pair(R, x, y, w, h, o) {
    var A = R[0], C = R[1], K = o.k || .42, best = null, n, m, tail = function (L) { return /[gjpqy,;()]/.test(L[L.length - 1]) ? .28 : 0; }, wide = function (L, f) { return Math.max.apply(null, L.map(function (s) { return run(s, f); })); };
    if (!A.s) return C.s ? line(C.s, C.n, C.f, x, y, w, h, o.side) : [];
    for (n = 1; n <= (o.most || 4); n++) for (m = C.s ? 1 : 0; m <= (C.s ? 2 : 0); m++) {
      var P = B.fold(A.s, n, A.n), Q = m ? B.fold(C.s, m, C.n) : [], hat = /[À-Ý]/.test(P[0]) ? .3 : 0, c = Math.min(w / wide(P, A.n), o.top || h * .6), d, tall, z; if (P.length < n || Q.length < m) continue;
      d = m ? Math.min(c * K, w / wide(Q, C.n)) : 0;
      tall = c * (hat + P.length + (P.length - 1) * .46 + tail(m ? [] : P)) + (m ? c * .34 + d * (Q.length * 1.5 - .1 + tail(Q)) : 0);
      z = Math.min(1, h / tall); c *= z; d *= z;
      z = c * (m ? Math.pow(Math.min(1, d / c / K), .7) : 1) * (1 - .05 * n - .02 * m);   /* fewer lines read quicker: another one has to be worth it */
      if (!best || z > best.v) best = { v: z, P: P, Q: Q, c: c, d: d, hat: hat, tall: tall * Math.min(1, h / tall) };
    }
    var c1 = best.c, c2 = best.d, free = h - best.tall, g = best.Q.length ? Math.min(c1 * .35, free * .4) : 0, at = y + (o.up ? 0 : (free - g) / 2) + c1 * (1 + best.hat), L = [], side = o.side || 'middle', X = o.side ? x : x + w / 2;
    best.P.forEach(function (t, i) { L.push(words(X, at + i * c1 * 1.46, t, c1, A.f, A.n, side)); }); at += (best.P.length - 1) * c1 * 1.46 + c1 * .34 + g;
    best.Q.forEach(function (t, i) { L.push(words(X, at + c2 * (1 + i * 1.5), t, c2, C.f, C.n, side)); });
    return L;
  }
  /* where a block of words ends */
  var foot = function (L) { var p = L[L.length - 1]; return p ? p.y + (/[gjpqy,;()]/.test(p.s) ? p.c * .28 : 0) : 0; };
  /* the logo, the words and the arrow under each other in a space on the colour under */
  function pile(T, x, y, w, h, under, c1, c2, ca) {
    var L = [], end = y + h, s;
    if (T.logo) { L = mark(T.logo, x + w * .08, y, w * .84, h * .24, under); y += h * .3; }
    if (T.to) { s = Math.min(w * .5, h * .28); end -= s * .72; L.push(arrow(x + w / 2, end + s * .36, s, T.to, ca)); end -= h * .05; }
    return L.concat(pair([{ s: T.head, n: T.n, f: c1 }, { s: T.line, n: 'Barlow', f: c2 }], x, y, w, end - y, {}));
  }
  /* each takes T (the words of one side, the logo, where the arrow points and the two colours a and b) and the panel W x H */
  var SHOP = {
    /* a cup in a frame with cut-in corners */
    'Café': function (T, W, H) {
      var a = T.a, ink = on(a) === WHITE ? CREAM : DARK, b = clear(T.b, a), x = W / 2, k = Math.min(W * .027, H * .0165), top = H * .09, o = [box(0, 0, W, H, a)], low = T.foot ? H * .83 : H * .93;
      var ring = function (i, r, s) { var z = function (x, y) { return 'A' + r + ' ' + r + ' 0 0 0 ' + x + ' ' + y; }; return path('M' + (i + r) + ' ' + i + 'H' + (W - i - r) + z(W - i, i + r) + 'V' + (H - i - r) + z(W - i - r, H - i) + 'H' + (i + r) + z(i, H - i - r) + 'V' + (i + r) + z(i + r, i) + 'z', '', ink, s); };
      o.push(ring(W * .035, W * .05, W * .011), ring(W * .062, W * .05, W * .0035));
      if (!T.logo) {
        o.push(path(put('M-5 0L5 0C5 4 3.6 6.4 1.6 6.4L-1.6 6.4C-3.6 6.4 -5 4 -5 0Z', x - k * .6, top + k * 5.2, k), ink), path(put('M4.6 1C7.8 .3 8 4.8 3.9 4.5', x - k * .6, top + k * 5.2, k), '', ink, k * .9), path(put('M-6.6 7.5L6.6 7.5C6 8.6 5 8.8 4 8.8L-4 8.8C-5 8.8 -6 8.6 -6.6 7.5Z', x - k * .6, top + k * 5.2, k), ink));
        o.push(path(put('M-1.9 -1.2C-3.3 -2.6 -.5 -3.4 -1.9 -5M1.9 -1.2C.5 -2.6 3.3 -3.4 1.9 -5', x - k * .6, top + k * 5.2, k), '', b, k * .7));
        top += k * 15.6;
      }
      if (T.foot && !T.to) o.push(path('M' + W * .16 + ' ' + (low - H * .01) + 'H' + W * .44 + 'M' + W * .56 + ' ' + (low - H * .01) + 'H' + W * .84, '', ink, W * .005), path(put('M-1 0L0 -1L1 0L0 1Z', x, low - H * .01, W * .018), b));
      return o.concat(pile(T, W * .12, top, W * .76, low - top - H * (T.to ? .02 : .045), a, ink, ink, b), line(T.foot, 'Barlow', ink, W * .15, low + H * .015, W * .7, H * .075));
    },
    /* one big word, and a slanted block that carries the arrow and the small line */
    'Open': function (T, W, H) {
      var a = T.a, b = T.b, c = clear(a, b), y = T.to ? H * .66 : T.foot ? H * .82 : H * .93, s = Math.min(W * .62, H * .3), o = [box(0, 0, W, H, a), path('M0 ' + (y + W * .07) + 'L' + W + ' ' + (y - W * .03) + 'V' + H + 'H0z', b)];
      if (T.to) o.push(arrow(W / 2, y + H * (T.foot ? .135 : .17), s, T.to, c));
      return o.concat(pile({ logo: T.logo, head: T.head, line: T.line, n: T.n }, W * .07, H * .05, W * .86, y - H * .085, a, clear(b, a), on(a)), line(T.foot, 'Barlow', on(b), W * .08, H * (T.to ? .9 : .875), W * .84, H * (T.to ? .065 : .085)));
    },
    /* the stripes of a barber’s pole down the side and a moustache */
    'Barber': function (T, W, H) {
      var a = T.a, b = T.b, ink = on(a), w = W * .17, t = W * .125, i, d = ['', ''], o = [box(0, 0, w, H, WHITE)], x = w + (W - w) / 2, top = H * .07, k = W * .034, low = T.foot ? H * .84 : H * .94;
      for (i = -2; i * t * 2 < H + w; i++) d[i & 1] += 'M0 ' + i * 2 * t + 'L' + w + ' ' + (i * 2 * t - w * .9) + 'v' + t + 'L0 ' + (i * 2 * t + t) + 'z';
      o.push(path(d[0], b), path(d[1], clear(a, WHITE)), box(w, 0, W - w, H, a), box(w, 0, W * .012, H, WHITE));
      if (!T.logo) { o.push(path(put('M0 .6C-.8 -.9 -2.6 -1.1 -3.5 0C-4.2 .9 -5.4 .9 -6.2 -.2C-6 2.2 -4.1 3.1 -2.2 2.5C-1.1 2.1 -.4 1.5 0 1C.4 1.5 1.1 2.1 2.2 2.5C4.1 3.1 6 2.2 6.2 -.2C5.4 .9 4.2 .9 3.5 0C2.6 -1.1 .8 -.9 0 .6Z', x, top + k * 1.2, k), ink)); top += k * 5.6; }
      if (T.foot && !T.to) o.push(box(x - W * .1, low - H * .012, W * .2, W * .012, clear(b, a)));
      return o.concat(pile(T, w + W * .08, top, W - w - W * .15, low - top - H * .04, a, ink, ink, clear(b, a)), line(T.foot, 'Barlow', ink, w + W * .08, low + H * .02, W - w - W * .15, H * .07));
    },
    /* an arch with a sprig in it, on a pale ground */
    'Salon': function (T, W, H) {
      var a = clear(T.a, WHITE), b = clear(T.b, WHITE), m = W * .07, r = W / 2 - m, x = W / 2, k = W * .03, top = m + r * .42, low = T.foot ? H * .85 : H * .94, leaf = 'M0 0C1 -1.9 3.2 -2.5 5 -1.7C4.4 .5 2 1.5 0 0Z', o = [box(0, 0, W, H, mix(T.a, WHITE, .84))], i, side;
      var arch = function (e, f, s, sw) { return path('M' + (m + e) + ' ' + H + 'V' + (m + r) + 'A' + (r - e) + ' ' + (r - e) + ' 0 0 1 ' + (W - m - e) + ' ' + (m + r) + 'V' + H + 'z', f, s, sw); };
      o.push(arch(0, WHITE), path('M' + (m + W * .025) + ' ' + H + 'V' + (m + r) + 'A' + (r - W * .025) + ' ' + (r - W * .025) + ' 0 0 1 ' + (W - m - W * .025) + ' ' + (m + r) + 'V' + H, '', a, W * .005));
      if (!T.logo) {
        side = function (q) { return leaf.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (_, u, v) { u = +u; v = +v; return (q * (u * .8 - v * .5)).toFixed(2) + ' ' + (-u * .55 + v * .84).toFixed(2); }); };
        o.push(path(put('M0 6C.5 3 -.3 0 0 -4', x, m + k * 7.6, k), '', a, k * .3));
        for (i = 0; i < 4; i++) o.push(path(put(side(1), x, m + k * (12 - i * 2.3), k * (1.15 - i * .17)) + put(side(-1), x, m + k * (12 - i * 2.3), k * (1.15 - i * .17)), i % 2 ? b : a));
        o.push(path(put('M0 0C1.1 -1 1.1 -2.6 0 -3.8C-1.1 -2.6 -1.1 -1 0 0Z', x, m + k * 4, k * .7), a));
        top = m + k * 15;
      }
      if (T.foot && !T.to) o.push(box(x - W * .07, low - H * .014, W * .14, W * .008, b));
      return o.concat(pile(T, W * .15, top, W * .7, low - top - H * .035, WHITE, a, DARK, b), line(T.foot, 'Barlow', a, W * .15, low + H * .012, W * .7, H * .07));
    },
    /* a burst with the big words in it */
    'Offer': function (T, W, H) {
      var a = clear(T.a, WHITE), b = T.b, fh = T.foot ? H * .13 : H * .04, top = T.logo ? H * .165 : H * .03, need = H * (T.line ? T.to ? .24 : .17 : T.to ? .15 : 0), r = Math.min(W * .46, (H - fh - top - need - H * .03) / 2), cy = need ? top + r : (top + H - fh) / 2, n = 18, d = '', i, q, o = [box(0, 0, W, H, WHITE), box(0, H - fh, W, fh, b)];
      for (i = 0; i < n * 2; i++) { q = Math.PI * i / n; d += (i ? 'L' : 'M') + (W / 2 + Math.sin(q) * r * (i % 2 ? .86 : 1)).toFixed(3) + ' ' + (cy - Math.cos(q) * r * (i % 2 ? .86 : 1)).toFixed(3); }
      o.push(path(d + 'z', a)); if (T.logo) o = o.concat(mark(T.logo, W * .15, H * .03, W * .7, H * .115, WHITE));
      q = cy + r + H * .02; i = H - fh - q - H * .02;
      return o.concat(pair([{ s: T.head, n: T.n, f: on(a) }, { s: '' }], W / 2 - r * .68, cy - r * .5, r * 1.36, r, { top: r * .62 }),
        T.to ? arrow(W / 2, H - fh - H * .02 - H * .05, H * .14, T.to, a) : [], T.line ? line(T.line, 'Barlow', DARK, W * .07, q, W * .86, T.to ? i - H * .12 : i) : [], line(T.foot, 'Barlow', on(b), W * .06, H - fh * .8, W * .88, fh * .6));
    }
  };
  var lookOf = Object.keys(SHOPS), said = function (s) { return s.pav !== MINE; }, apart = function (s) { return s.sides === OTHER; }, turned = { Left: 'Right', Right: 'Left' };
  /* the back is a picture of its own when its words are, and also when there is an arrow: it has to point at the same door */
  var twoFaces = function (s) { return apart(s) || (said(s) && !!turned[s.to]); };
  var blankShop = function (s, api) { return ['head', 'line', 'foot', 'head2', 'line2'].every(function (k) { return !tidy(s[k]); }) && !api.file('logo'); };
  /* one side of the sign as parts, in cm */
  function shopSide(s, api, back) {
    var d = STANDS[s.kind].d, o = back && apart(s), f = api.file('logo'), T = { n: SHOPS[s.pav].n, a: hex(s.col), b: hex(s.acc), head: tidy(o ? s.head2 : s.head), line: tidy(o ? s.line2 : s.line), foot: tidy(s.foot), to: turned[s.to] && (back ? turned[s.to] : s.to) };
    return B.once(JSON.stringify(['pav', s.pav, d, T, f && f.url, document.fonts.status]), function () { T.logo = f; return SHOP[s.pav](T, d[0], d[1]); });
  }

  /* ---------- in the pictures ---------- */
  /* their artwork in the space r of a picture, or the words that hold its place. tall = how much of it shows, in px, when that isn’t all */
  function theirs(f, r, id, tall) {
    var t = f ? 'YOUR PDF GOES HERE' : 'YOUR ARTWORK';
    return '<clipPath id="' + id + '"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + (tall || r.h) + '"/></clipPath><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + (tall || r.h) + '" fill="#FFFFFF"/>' + (f && f.url ? '<g clip-path="url(#' + id + ')">' + D.image(f, r) + '</g>' : D.text(r.x + r.w / 2, r.y + r.h / 2, t, D.fit(t, 'Barlow', r.w * .84, r.h * .2), '#75787B', 'Barlow'));
  }
  /* a name on a dark label, for a picture with more than one thing in it */
  function label(x, y, t) { var w = D.wide(t, D.px(13)) + 18 * D.big; return D.plate(x - w / 2, y - 14 * D.big, w, 19 * D.big).replace('.78', '.85') + D.note(t, y, false, x, 13); }
  /* a shop over the pavement. The sign stands nearer than the shop, so it is drawn at a bigger scale.
     No big plain rect in here: Chrome on a phone shows its colour as a hairline under the picture column */
  var STREET = (function () {
    var i, o = '', lines = '';
    for (i = -9; i <= 9; i++) lines += 'M' + (300 + i * 62) + ' 296L' + (300 + i * 100) + ' 400';
    o = '<defs><linearGradient id="vpvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C3D2DA"/><stop offset="1" stop-color="#93A7B3"/></linearGradient><linearGradient id="vpvp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4B5B1"/><stop offset="1" stop-color="#CDCDC8"/></linearGradient></defs><path d="M0 0h30v300H0zM570 0h30v300h-30z" fill="#D9D1C3"/><path d="M0 24h28M0 52h28M0 80h28M0 108h28M0 136h28M0 164h28M0 192h28M0 220h28M0 248h28M0 276h28M572 24h28M572 52h28M572 80h28M572 108h28M572 136h28M572 164h28M572 192h28M572 220h28M572 248h28M572 276h28" stroke="#C4BAA9" stroke-width="2"/>';
    o += '<path d="M28 0h544v296H28z" fill="#6C7F8A"/><path d="M28 0h544v14H28z" fill="#566873"/><path d="M48 32h326v176H48zM410 32h142v204H410z" fill="url(#vpvg)"/><path d="M62 208v-52h84v52M180 208v-78h60v78M262 208v-38h92v38" fill="#7E929E" opacity=".55"/><path d="M110 32v34M214 32v22M318 32v34" stroke="#63747F" stroke-width="2"/><path d="M98 66h24l7 14H91zM202 54h24l7 14h-38zM306 66h24l7 14h-38z" fill="#F2E4B8"/><path d="M48 150L166 32h46L48 196zM410 176L552 34v40L410 216z" fill="#fff" opacity=".16"/>';
    o += '<path d="M48 32h326v176H48zM211 32v176M410 32h142v204H410z" fill="none" stroke="#50616C" stroke-width="5"/><path d="M52 224h152v56H52zM220 224h152v56H220zM416 252h130v32H416z" fill="none" stroke="#5B6D78" stroke-width="3"/><path d="M392 14v282" stroke="#5B6D78" stroke-width="3"/><path d="M424 128v54" stroke="#E3D9BE" stroke-width="5" stroke-linecap="round"/><path d="M402 290h158v8H402z" fill="#9C9B94"/>';
    return o + '<rect y="296" width="600" height="104" fill="url(#vpvp)"/><path d="M0 312H600M0 336H600M0 370H600' + lines + '" stroke="#A3A49F" stroke-width="1.6" fill="none"/><rect y="294" width="600" height="5" fill="#0E1826" opacity=".16"/>';
  })();
  /* the sign on the pavement: x = its middle, y = the ground, k px to the cm. face(r) draws what is on the panel r.
     Only the panels are known to the mm: the base, the tube's bends and how wide it opens are drawn about right */
  function stood(kind, face, x, y, k) {
    var d = STANDS[kind].d, w = d[0] * k, h = d[1] * k, r, o, t = 3.2 * k, e, top, foot, tube;
    if (kind === PANEL) {
      r = { x: x - w / 2, y: y - 7.2 * k - h, w: w, h: h, k: k };
      return '<ellipse cx="' + (x + 2 * k) + '" cy="' + (y - .6 * k) + '" rx="' + 31 * k + '" ry="' + 2.6 * k + '" fill="#0E1826" opacity=".3"/><path d="M' + (x - 27 * k) + ' ' + (y - 5.4 * k) + 'L' + (x - 23.8 * k) + ' ' + (y - 9.6 * k) + 'H' + (x + 23.8 * k) + 'L' + (x + 27 * k) + ' ' + (y - 5.4 * k) + 'z" fill="#33383E"/><rect x="' + (r.x + 1.1 * k) + '" y="' + (r.y + .5 * k) + '" width="' + w + '" height="' + h + '" fill="#AEB6BC"/>' + face(r) + '<rect x="' + r.x + '" y="' + r.y + '" width="' + w + '" height="' + h + '" fill="none" stroke="#0E1826" stroke-opacity=".22"/>' +
        '<rect x="' + (x - 27 * k) + '" y="' + (y - 5.6 * k) + '" width="' + 54 * k + '" height="' + 5.6 * k + '" rx="' + .9 * k + '" fill="#191C20"/><path d="M' + (x - 26.4 * k) + ' ' + (y - 5.2 * k) + 'H' + (x + 26.4 * k) + '" stroke="#565D64" stroke-width="' + .35 * k + '"/>';
    }
    e = (d[0] + 3.4) / 2; foot = 19; top = d[1] + foot + 1.7;
    tube = function (q, lift, c, c2) {   /* q = how much smaller the frame behind looks, lift = how much higher its feet stand in the picture */
      var X = e * k * q, Y = y - lift * k, T = Y - top * k * q, R = 6 * k * q, p = 'M' + (x - X) + ' ' + Y + 'V' + (T + R) + 'Q' + (x - X) + ' ' + T + ' ' + (x - X + R) + ' ' + T + 'H' + (x + X - R) + 'Q' + (x + X) + ' ' + T + ' ' + (x + X) + ' ' + (T + R) + 'V' + Y, b = Y - (foot - 1.8) * k * q;
      return '<path d="' + p + 'M' + (x - X) + ' ' + b + 'H' + (x + X) + '" fill="none" stroke="#6E7982" stroke-width="' + (t * q + 1.6) + '"/><path d="' + p + 'M' + (x - X) + ' ' + b + 'H' + (x + X) + '" fill="none" stroke="' + c + '" stroke-width="' + t * q + '"/><path d="' + p + '" transform="translate(' + -t * q * .22 + ' 0)" fill="none" stroke="' + c2 + '" stroke-width="' + t * q * .28 + '"/>' +
        [x - X, x + X].map(function (v) { return '<rect x="' + (v - t * q * .56) + '" y="' + (Y - 2.4 * k * q) + '" width="' + t * q * 1.12 + '" height="' + 2.9 * k * q + '" rx="' + .4 * k + '" fill="#1D2126"/>'; }).join('');
    };
    r = { x: x - w / 2, y: y - (foot + d[1]) * k, w: w, h: h, k: k };
    o = '<path d="M' + (x - (e + 2) * k) + ' ' + (y + .6 * k) + 'L' + (x - e * k * .9) + ' ' + (y - 9 * k) + 'H' + (x + (e + 6) * k) + 'L' + (x + (e + 4) * k) + ' ' + (y + .6 * k) + 'z" fill="#0E1826" opacity=".17"/>';
    return o + tube(.93, 7.4, '#C3CACF', '#D6DCE0') + tube(1, 0, '#F1F4F5', '#FFFFFF') + face(r) + '<rect x="' + r.x + '" y="' + r.y + '" width="' + w + '" height="' + h + '" fill="none" stroke="#0E1826" stroke-opacity=".28"/>';
  }
  /* the tiles of the looks are tall, like the signs: a drawing of w x h cm in the middle of a tile, cut off at its edges */
  document.head.insertAdjacentHTML('beforeend', '<style>.ved-step:is([data-step="pav"],[data-step="roll"]) .ved-card > svg{width:17rem;height:10.2rem;max-width:none;margin:1.3rem calc(50% - 8.5rem) 1.7rem;overflow:visible}</style>');
  function tile(key, w, h, make) {
    return B.once(['tile', key, document.fonts.status].join(), function () { var k = 74 / h, x = 50 - w * k / 2; return '<rect x="' + (x + 1.2).toFixed(2) + '" y="-5.8" width="' + (w * k).toFixed(2) + '" height="74" fill="#0E1826" opacity=".28"/>' + svg([{ t: 'clip', x: 0, y: 0, w: w, h: h, L: make() }], x, -7, k); });
  }

  VED.register('pavement-signs', {
    name: 'Pavement signs and A-boards', group: G, anchor: 'board', tiers: 'stand', fills: ['art', 'artb'],
    facts: 'A panel sign in a solid base, or a folding A-board · printed both sides, the same or different · five looks, or your own artwork · outdoor vinyl under a clear film', tile: 'Your words on both sides, outside your door',
    steps: [
      { t: 'picker', id: 'kind', label: 'Sign', ask: 'Which sign?', v: PANEL, opts: [
        [PANEL, 'One white panel, 46 × 78 cm, in a solid black base. 10 kg', '', '', '<path d="M33 2h34v48H33z" fill="#fff" stroke="#8D97A3"/><path d="M33 2h34v17H33z" fill="#00338F"/><path d="M40 27h20M43 34h14M46 41h8" stroke="#8D97A3" stroke-width="2.6"/><path d="M31 49h38l3 5H28z" fill="#3A4047"/><rect x="28" y="53" width="44" height="5" rx="1.2" fill="#15181C"/>'],
        [FOLDS, 'A folding white steel frame with two panels, 50 × 70 cm. 9 kg', '', '', '<path d="M39 53V7h31v46" fill="none" stroke="#6E7982" stroke-width="3.4"/><path d="M39 53V7h31v46" fill="none" stroke="#C3CACF" stroke-width="2"/><path d="M30 59V6q0-4 4-4h26q4 0 4 4v53" fill="none" stroke="#6E7982" stroke-width="4.2"/><path d="M30 59V6q0-4 4-4h26q4 0 4 4v53" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M32.5 5h29v41h-29z" fill="#fff" stroke="#8D97A3"/><path d="M32.5 5h29v14h-29z" fill="#00338F"/><path d="M38 26h18M41 32h12M43 38h8" stroke="#8D97A3" stroke-width="2.4"/>']
      ] },
      { t: 'picker', id: 'pav', label: 'Look', ask: 'Pick a look', v: lookOf[0], help: 'Change it any time: your words stay.', opts: function () {
        return lookOf.map(function (L) { return [L, '', '', '', tile(L, 46, 78, function () { var q = SHOPS[L]; return SHOP[L]({ n: q.n, a: hex(q.a), b: hex(q.b), head: q.head, line: q.line, foot: '' }, 46, 78); })]; }).concat([[MINE, '', '', '', OWNTALL]]);
      } }
    ].concat(
      ask({ id: 'head', label: 'Big words', req: true, reqName: 'your big words', max: 40 }, SHOPS, 'pav'),
      ask({ id: 'line', label: 'Line under it', max: 50 }, SHOPS, 'pav', blankShop),
      ask({ id: 'foot', label: 'Bottom line', max: 50, help: 'Opening times, your phone number or your website.' }, SHOPS, 'pav', blankShop), [
      { t: 'chips', id: 'to', label: 'Arrow', v: 'None', opts: ['None', 'Left', 'Right'], when: said, help: 'It points the other way on the back, so both sides send people to the same door.' },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 400, when: said },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', pages: 'sign', when: function (s) { return !said(s); }, help: 'A picture or a PDF. We email a proof.' },
      { t: 'chips', id: 'sides', label: 'The other side', v: SAME, opts: [SAME, OTHER], help: 'Both sides are printed. A different one costs no more.' }],
      ask({ id: 'head2', label: 'Big words on the back', req: true, reqName: 'the big words for the back', max: 40 }, SHOPS, 'pav', null, apart),
      ask({ id: 'line2', label: 'Line under it, on the back', max: 50 }, SHOPS, 'pav', blankShop, apart), [
      { t: 'upload', id: 'artb', label: 'Artwork for the back', req: true, reqName: 'the artwork for the back', cap: 'Upload the back', prop: 'Artwork for the back', when: function (s) { return !said(s) && apart(s); }, help: 'Both sides in one PDF? Upload it in both places.' },
      { t: 'colour', id: 'col', label: 'Main colour', v: SHOPS[lookOf[0]].a, palette: PAL, custom: true, when: said },
      { t: 'colour', id: 'acc', label: 'Second colour', v: SHOPS[lookOf[0]].b, palette: PAL, custom: true, when: said },
      { t: 'qty', v: 1, presets: [1, 2, 5, 10] },
      { t: 'info', html: 'Needs no fixing. Take it in when it’s very windy. Your council may want a licence for a sign on a public pavement.<br>Goes by courier. Delivery costs the same.' },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling, and any logo is ours to use.', when: said },
      { t: 'confirm', id: 'ok', text: VED.steps.ARTOK.text, when: function (s) { return !said(s); } }
    ]),
    next: function (s) { return said(s) ? ['head', 'line', 'foot', 'head2', 'line2'] : ['art', 'artb']; },
    /* another look brings its own colours, unless they picked theirs */
    onSet: function (k, s) { if (k === 'pav' && SHOPS[s.pav] && lookOf.some(function (L) { return SHOPS[L].a === s.col && SHOPS[L].b === s.acc; })) { s.col = SHOPS[s.pav].a; s.acc = SHOPS[s.pav].b; } },
    dims: function (s) { return STANDS[s.kind].d; },
    unit: function (s) { return STANDS[s.kind].p; },
    /* what the logo stands on: white on two of the looks, the main colour on the others, or its card */
    behind: function (s, api) { var u = said(s) && !/Salon|Offer/.test(s.pav) ? hex(s.col) : WHITE; return said(s) && B.card(api.file('logo'), u) || u; },
    check: function (s, api) {
      var out = [], small, n = tidy(s.foot);
      if (!said(s)) return VED.soft(this, 'art', s, 60) || apart(s) && VED.soft(this, 'artb', s, 60) ? [VED.SOFT] : out;
      /* the bottom line may hold anything. Only numbers in it = a phone number */
      rules({ phone: /^[\d\s()+]{8,}$/.test(n) ? n : '', col: s.col, acc: s.acc }, function (id, level, msg) { out.push({ id: id === 'phone' ? 'foot' : id, near: true, level: level, msg: msg }); });
      small = tidy(s.head) ? Math.min(least(shopSide(s, api)), apart(s) && tidy(s.head2) ? least(shopSide(s, api, true)) : 99) : 99;
      if (small < 1.2) out.push({ level: 'warn', msg: 'Your smallest letters come out ' + Math.round(small * 10) + ' mm tall. Fewer words makes them bigger.' });
      return out;
    },
    meta: function (s) { var d = STANDS[s.kind].d; return s.kind + ' · ' + d[0] + ' × ' + d[1] + ' cm · printed both sides'; },
    props: function (s, api) {
      var d = STANDS[s.kind].d, t = said(s), c = function (k) { return api.colour(s[k], PAL).name; }, f = api.file('logo'), two = twoFaces(s), say = function (a, b) { return [a, b, s.foot].map(tidy).filter(Boolean).join(' | '); };
      return { Sign: s.kind === PANEL ? 'Panel sign: one upright white panel in a solid black base' : 'A-board: folding white steel frame, two panels', 'Size (cm)': d[0] + ' wide x ' + d[1] + ' high, each side', Print: 'Both sides, ' + (apart(s) ? 'different on the back' : two ? 'the same words, arrow turned on the back' : 'the same'), Material: 'Outdoor vinyl with a clear film over it',
        Look: s.pav, Front: t ? say(s.head, s.line) : '', Back: t && apart(s) ? say(s.head2, s.line2) : '', Arrow: t && turned[s.to] ? s.to.toLowerCase() + ' on the front, ' + turned[s.to].toLowerCase() + ' on the back' : '', Colours: t ? 'main ' + c('col') + ', second ' + c('acc') : '', 'Print size (mm)': t && !(f && !f.img) ? VED.printSize(d) : '' };
    },
    eg: function (s, api) { return said(s) ? isEg(s.head) || apart(s) && isEg(s.head2) : !api.file('art'); },
    /* what stands on one side, in the space r of a picture */
    side: function (s, api, r, back) { return said(s) ? svg([{ t: 'clip', x: 0, y: 0, w: r.w / r.k, h: r.h / r.k, L: shopSide(s, api, back) }], r.x, r.y, r.k) : theirs(api.file(back && apart(s) ? 'artb' : 'art'), r, 'vpvc' + (back ? 'b' : 'a')); },
    photoLabel: 'On the pavement', flatLabel: 'Flat, with its size',
    photo: function (s, api) {
      var me = this, two = twoFaces(s), eg = me.eg(s, api), k = s.kind === PANEL ? 3.7 : 3.5;
      var one = function (x, back) { return stood(s.kind, function (r) { return me.side(s, api, r, back); }, x, 357, k) + (two ? label(x, 23, back ? 'BACK' : 'FRONT') : ''); };
      return '<svg viewBox="0 0 600 400" role="img" aria-label="Your sign on the pavement outside a shop, to scale">' + STREET + (two ? one(156) + one(444, true) : one(300)) + (eg ? B.tag('EXAMPLE ONLY · YOUR ' + (said(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE') : two ? B.tag('THE TWO SIDES OF ONE SIGN') : '') + '</svg>';
    },
    draw: function (s, api) {
      var me = this, d = STANDS[s.kind].d, two = twoFaces(s), eg = me.eg(s, api), q = D.box(d[0], d[1], 230, 262, two ? 196 : 300, two ? 190 : 182), b = { x: q.x + 226, y: q.y, w: q.w, h: q.h, k: q.k };
      var one = function (r, back) { return '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(0,0,0,.4)"/>' + me.side(s, api, r, back) + (two ? D.note(back ? 'BACK' : 'FRONT', r.y - 8, false, r.x + r.w / 2, 13) : ''); };
      return D.frame(false) + one(q) + (two ? one(b, true) : '') + (eg ? D.note('EXAMPLE ONLY · YOUR ' + (said(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE', q.y - (two ? 12 + 14 * D.big : 12)) : '') +
        D.known(4, q.x - 18, q.y + q.h, q.k, ['sheet']) + D.dimH(q.x, q.x + q.w, q.y + q.h + 18, d[0] + ' CM') + D.dimV((two ? b : q).x + q.w + 16, q.y, q.y + q.h, d[1] + ' CM') + (two ? '' : D.note('PRINTED THE SAME ON BOTH SIDES', 392));
    },
    /* the words at true size, ready to print: one file, or one for each side. Not with a PDF logo: we can't draw that in */
    printFiles: function (s, api) {
      var d = STANDS[s.kind].d, f = api.file('logo'), two = twoFaces(s); if (!said(s) || (f && !f.img)) return [];
      var make = function (back) { return B.jpg(shopSide(s, api, back), d[0], d[1], 150, 'pavement-sign-' + (two ? back ? 'back-' : 'front-' : '') + d.join('x') + 'cm').then(function (file) { return { label: 'Print file' + (two ? back ? ', back' : ', front' : ''), file: file }; }); };
      return document.fonts.ready.then(function () { return make(false); }).then(function (a) { return two ? make(true).then(function (b) { return [a, b]; }) : [a]; });
    }
  });

  /* ================= Roll-up banners =================
     The print is 79.5 x 207.5 cm. Its lowest 7.5 cm goes inside the stand, so 200 show, and nothing that matters stands in the lowest 15 */
  var RW = 79.5, RH = 207.5, HIDDEN = 7.5, LOW = 15;
  var ROLLS = {
    'Bold': { a: 'Traffic Blue', b: 'Safety Yellow', n: 'Archivo Black', name: 'KERVO Kitchens', head: 'Kitchens made to measure', rows: 'Free home visit\nDrawn in 3D first\nMade in our own workshop\nFitted in a week' },
    'Picture': { a: 'Dark Green', b: 'Orange', n: 'Oswald', name: 'KERVO Camping', head: 'Pitches and cabins by the lake', rows: 'Open April to October\nHot showers and a shop\nDogs welcome' },
    'Clean': { a: 'Navy', b: 'Traffic Blue', n: 'Montserrat', name: 'KERVO Dental', head: 'Now taking new patients', rows: 'Check-ups and cleaning\nChildren seen every day\nOpen on Saturdays\nStep-free entrance' },
    'Event': { a: 'Black', b: 'Orange', n: 'Anton', name: 'KERVO Tools', head: 'SEE THEM WORK TODAY', rows: 'Hall 4, stand 27\nA demo every hour\nBring your own timber\nShow prices all weekend' }
  };
  /* up to four short lines, one size for all but no taller than o.top: from the left with a tick in front, or in the middle (o.mid) */
  function ticks(R, x, y, w, h, c, f, o) {
    if (!R.length) return [];
    var n = R.length, k = Math.min(o.top, w / (Math.max.apply(null, R.map(function (r) { return run(r, 'Barlow'); })) + (o.mid ? 0 : 1.7)), h / (n * 1.75 - .55)), step = n > 1 ? Math.min(k * 2.35, (h - k * 1.2) / (n - 1)) : 0, at = y + k + (o.up ? 0 : (h - k * 1.2 - step * (n - 1)) / 2);
    return [].concat.apply([], R.map(function (r, i) {
      var v = at + i * step, t = o.mid ? [] : [path('M' + (x + k * .1) + ' ' + (v - k * .48) + 'L' + (x + k * .42) + ' ' + (v - k * .12) + 'L' + (x + k * 1.05) + ' ' + (v - k * .88), '', f, k * .24)];
      if (o.rule && i) t = [box(x, v - k - (step - k) / 2 - k * .03, w, k * .06, o.rule)].concat(t);
      return t.concat(words(o.mid ? x + w / 2 : x + k * 1.7, v, r, k, c, 'Barlow', o.mid ? 'middle' : 'start'));
    }));
  }
  /* a code people scan, white all round as it needs. Each row of squares reaches a hair into the next, or the print shows white lines between them */
  function scan(q, x, y, s) { var c = s / (q.getModuleCount() + 8); return [box(x, y, s, s, WHITE), path(VED.QR.path(q, x + 4 * c, y + 4 * c, c, DARK).match(/ d="([^"]*)"/)[1].split('v' + c.toFixed(3)).join('v' + (c * 1.04).toFixed(3)), '#000000')]; }
  /* the phone number, the website and the code in a space: the code on the right, the words in what is left of it */
  function talk(T, x, y, w, h, c1, c2, side) {
    var said = T.phone || T.web, q = T.code ? Math.min(h, w * .36) : 0;
    return (said ? pair([{ s: T.phone || T.web, n: 'Barlow', f: c1 }, { s: T.phone ? T.web : '', n: 'Barlow', f: c2 }], x, y, w - (q ? q + w * .07 : 0), h, { side: side || (q ? 'start' : ''), most: 1, top: h * .42, k: q ? .62 : .5 }) : []).concat(q ? scan(T.code, said ? x + w - q : x + (side ? 0 : (w - q) / 2), y + (h - q) / 2, q) : []);
  }
  /* a lake with a tent, where their picture goes on the example */
  function lake(x, y, w, h) {
    var k = Math.max(w / 80, h / 80), X = x + (w - 80 * k) / 2, Y = y + (h - 80 * k) / 2, L = [box(x, y, w, h, '#CFE4EA')], p = function (d, f, s, sw) { L.push(path(put(d, X, Y, k), f, s, sw && sw * k)); };
    L.push(box(X + 52 * k, Y + 12 * k, 12 * k, 12 * k, '#F7D98A', 6 * k));
    p('M-10 44L8 24L18 34L32 14L50 36L62 25L90 46L90 50L-10 50Z', '#9DBFC4'); p('M32 14L39 22.5L35 21.5L31.5 25L28 21L25.5 23.3Z', '#F3F8F9'); p('M-10 47L14 34L34 46L56 35L90 48L90 54L-10 54Z', '#6E9C97');
    L.push(box(x, Y + 50 * k, w, y + h - Y - 50 * k, '#86BCCF')); p('M6 55L26 55M40 57.5L70 57.5M14 60.5L40 60.5M52 63L76 63', '', '#B9DBE6', .7);
    p('M-10 66C10 60 34 62 50 66C64 69 76 66 90 62L90 90L-10 90Z', '#3E7360'); p('M-10 74C14 69 44 72 90 70L90 90L-10 90Z', '#2F5D4E');
    [[6, 66, 1], [12, 68, .8], [72, 64, 1.1], [64, 66.5, .75]].forEach(function (t) { p('M0 0L5 0L2.5 -5L4.2 -5L1.9 -10L3.2 -10L0 -17L-3.2 -10L-1.9 -10L-4.2 -5L-2.5 -5L-5 0Z'.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (_, a, b) { return (t[0] + a * t[2]) + ' ' + (t[1] + b * t[2]); }), '#1F4A3E'); });
    p('M28 72L40 54L54 72Z', '#F08A3C'); p('M40 54L54 72L60 69.5Z', '#C96A24'); p('M36.5 72L40 60L44 72Z', '#3A2A1E');
    return L;
  }
  /* whose it is: the logo, the name, or both beside each other */
  var brand = function (T, x, y, w, h, under, ink, side) { return T.name ? B.firm({ logo: T.logo, name: T.name, line: '', n: T.n, most: .32 }, x, y, w, h, under, ink, ink, side) : T.logo ? mark(T.logo, x, y, w * .8, h, under, side || 0) : []; };
  /* Each takes T: the words, the logo, the picture, the code and the two colours. T.art = a drawing stands in for the picture: only on the example */
  var W = RW, H = RH, END = RH - LOW - 1.5, ROLL = {
    /* big words over a slanted block */
    'Bold': function (T) {
      var a = T.a, b = clear(T.b, a), ink = on(a), deep = ink === WHITE ? mix(a, '#000000', .32) : DARK, low = T.phone || T.web || T.code, y = low ? 160 : 182, m = 7.5, top = T.logo || T.name ? 35 : 24, P = T.photo, end = P ? y - 53 : y - 24, o = [box(0, 0, W, H, a)], hd = pair([{ s: T.head, n: T.n, f: ink }, { s: '' }], m, top, W - 2 * m, (T.rows.length ? P ? 73 : 90 : end - 8) - top, { side: 'start', top: 14, most: 6, up: true }), at = foot(hd) + 4.5;
      if (P) o.push(pic(P, 0, y - 53, W, 53, T.keep), path('M0 0H' + W + 'V' + (y - 53) + 'L0 ' + (y - 37) + 'z', a));
      o.push(path('M0 ' + y + 'L' + W + ' ' + (y - 16) + 'V' + H + 'H0z', deep), path('M0 ' + (y - 3.4) + 'L' + W + ' ' + (y - 19.4) + 'v3.4L0 ' + y + 'z', b), box(m, at, 15, 1.5, b));
      return o.concat(brand(T, m, 11, W - 2 * m, 16, a, ink, 'start'), hd, ticks(T.rows, m, at + 6.5, W - 2 * m, end - at - 6.5, ink, b, { top: P ? 3.8 : 4.5, up: true }), low ? talk(T, m, y + 3, W - 2 * m, END - y - 3, clear(b, deep), on(deep), 'start') : []);
    },
    /* their picture between two curves */
    'Picture': function (T) {
      var a = T.a, b = clear(T.b, a), ink = on(a), m = 7, P = T.photo || T.art, low = T.phone || T.web || T.code, y = P ? 72 : 96, z = low ? 166 : 182, t = !P ? 110 : T.rows.length ? 138 : z - 12, o = [box(0, 0, W, H, WHITE)];
      if (P) o = o.concat(T.photo ? pic(T.photo, 0, y - 6, W, t - y + 8, T.keep) : lake(0, y - 6, W, t - y + 8), path('M0 ' + t + 'Q' + W / 2 + ' ' + (t - 13) + ' ' + W + ' ' + t + 'V' + H + 'H0z', WHITE));
      o.push(path('M0 0H' + W + 'V' + (y + 1.6) + 'Q' + W / 2 + ' ' + (y + 16) + ' 0 ' + (y + 1.6) + 'z', b), path('M0 0H' + W + 'V' + y + 'Q' + W / 2 + ' ' + (y + 14) + ' 0 ' + y + 'z', a), box(0, z, W, H - z, a), box(0, z, W, 1.5, b));
      return o.concat(brand(T, m, 10, W - 2 * m, 15, a, b), pair([{ s: T.head, n: T.n, f: ink }, { s: '' }], m, T.logo || T.name ? 29 : 14, W - 2 * m, y - (T.logo || T.name ? 28 : 13), { top: 12, most: 6 }), ticks(T.rows, m + 2, t - (P ? 2 : 0), W - 2 * m - 4, z - t - (P ? 2 : 4), DARK, b, { mid: true, top: 3.9 }), low ? talk(T, m, z + 4.5, W - 2 * m, END - z - 4.5, ink, ink) : []);
    },
    /* plenty of white, one bar down the side */
    'Clean': function (T) {
      var a = clear(T.a, WHITE), b = clear(T.b, WHITE), m = 13, w = W - m - 7, P = T.photo, low = T.phone || T.web || T.code, top = T.logo || T.name ? 37 : 24, y = low ? P ? 173 : 156 : END, o = [box(0, 0, W, H, WHITE), path('M' + (W + 30) + ' 128a52 52 0 1 0 0.01 0z', mix(a, WHITE, .9)), box(0, 0, 5, H, a), box(5, 0, 1.3, H, b)], hd = pair([{ s: T.head, n: T.n, f: a }, { s: '' }], m, top, w, (P ? 78 : 92) - top, { side: 'start', top: 10, most: 6, up: !P }), at = P ? 143 : foot(hd) + 11;
      if (P) o.push(pic(P, m, 86, W - m, 52, T.keep)); else o.push(box(m, at - 6.5, 15, 1.3, b));
      return o.concat(brand(T, m, 12, w, 16, WHITE, b, 'start'), hd, ticks(T.rows, m, at, w, y - at - (P ? 2 : 8), DARK, b, { top: P ? 3.6 : 4.1, up: true }), low ? [box(m, y, w, .35, mix(a, WHITE, .6))].concat(talk(T, m, y + (P ? 2 : 4), w, END - y - (P ? 2 : 4), a, DARK, 'start')) : []);
    },
    /* rays behind the big words, the first line on a slanted band */
    'Event': function (T) {
      var a = T.a, b = clear(T.b, a), ink = on(a), m = 7, P = T.photo, low = T.phone || T.web || T.code, z = low ? 166 : H, top = T.logo || T.name ? 31 : 14, mid = P ? 76 : 90, d = '', i, q, R = T.rows, o = [box(0, 0, W, H, a)];
      for (i = 0; i < 16; i++) { q = Math.PI * (i + .25) / 8; d += 'M' + W / 2 + ' ' + 62 + 'L' + (W / 2 + 260 * Math.cos(q)).toFixed(2) + ' ' + (62 + 260 * Math.sin(q)).toFixed(2) + 'L' + (W / 2 + 260 * Math.cos(q + Math.PI / 16)).toFixed(2) + ' ' + (62 + 260 * Math.sin(q + Math.PI / 16)).toFixed(2) + 'z'; }
      o.push(path(d, mix(a, ink, .1)));
      if (P) { q = R.length ? mid + 14 : mid + 20; i = R.length ? 0 : 1.2; o.push(box(0, q, W, mid + 68 - q, b), pic(P, 0, q + i, W, mid + 66.8 - q - i, T.keep)); }   /* it starts behind the band */
      o = o.concat(brand(T, m, 10, W - 2 * m, 15, a, b), pair([{ s: T.head, n: T.n, f: ink }, { s: '' }], m, top, W - 2 * m, mid - top - 2, { top: 17, most: 6 }));
      d = line(R[0], 'Barlow', on(b), m, mid + 5.5, W - 2 * m, 11.5); if (d.length > 1) d = line(R[0], 'Barlow', on(b), m, mid + 7, W - 2 * m, 8.6);   /* two lines stay off the band's slanted edges */
      if (R.length) o = o.concat(path('M0 ' + (mid + 6.5) + 'L' + W + ' ' + (mid + 3) + 'v13L0 ' + (mid + 19.5) + 'z', b), d);
      o = o.concat(ticks(R.slice(1), m, P ? mid + 70 : mid + 26, W - 2 * m, P ? z - mid - 74 : z - mid - 34, ink, b, { mid: true, top: 4.2 }));
      return low ? o.concat(box(0, z, W, H - z, b), talk(T, m, z + 3.5, W - 2 * m, END - z - 3.5, on(b), on(b))) : o;
    }
  };
  /* ---------- what the banner says ---------- */
  var rollOf = Object.keys(ROLLS), talks = function (s) { return s.roll !== MINE; }, CROP = { Left: 'xMinYMid', Right: 'xMaxYMid', Top: 'xMidYMin', Bottom: 'xMidYMax' };
  var linesOf = function (v) { return String(v || '').split(/\r?\n/).map(tidy).filter(Boolean); };
  var blankRoll = function (s, api) { return ['name', 'head', 'rows', 'phone', 'web', 'link'].every(function (k) { return !tidy(s[k]); }) && !api.file('logo') && !api.file('photo'); };
  /* the whole print as parts, in cm. api is left out for a tile */
  function rollup(s, api) {
    var f = api && api.file('logo'), p = api && api.file('photo'), q = B.link(s.link), T = { n: ROLLS[s.roll].n, a: hex(s.col), b: hex(s.acc), name: tidy(s.name), head: tidy(s.head), rows: linesOf(s.rows).slice(0, 4), phone: tidy(s.phone), web: short(s.web), keep: CROP[s.part] || 'xMidYMid', art: isEg(s.head) && !(p && p.url) };
    return B.once(JSON.stringify(['roll', s.roll, T, q, f && f.url, p && p.url, document.fonts.status]), function () { T.logo = f; T.photo = p && p.url ? p : null; T.code = q && VED.QR.make(q, 'M'); return ROLL[s.roll](T); });
  }
  /* the picture's place on the banner, and how much wider than that the picture is: under 0 = it is taller. 0 = it fits */
  var slot = function (s, api) { return rollup(s, api).filter(function (p) { return p.t === 'pic' && p.i === api.file('photo'); })[0]; };
  function spare(s, api) { var p = talks(s) && slot(s, api); return p && p.i.w ? p.i.w / p.i.h / (p.w / p.h) - 1 : 0; }

  /* ---------- in the pictures ---------- */
  /* a room with a door, 198 x 76 cm like most in Britain, to give the size away: on the same floor, a step further back */
  var ROOM = (function (k) {
    var x = 62, y = 340, w = 76 * k, h = 198 * k;
    return '<defs><linearGradient id="vrlw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D5DBDE"/><stop offset=".55" stop-color="#E6EAEC"/><stop offset="1" stop-color="#D0D6DA"/></linearGradient><linearGradient id="vrlf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9F9386"/><stop offset="1" stop-color="#B9AEA2"/></linearGradient><linearGradient id="vrlm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F5F6"/><stop offset=".45" stop-color="#C3CACF"/><stop offset="1" stop-color="#88939B"/></linearGradient></defs>' +
      '<rect width="600" height="342" fill="url(#vrlw)"/><rect y="340" width="600" height="60" fill="url(#vrlf)"/><path d="M0 352H600M0 371H600M36 340L-20 400M140 340L104 400M244 340L228 400M356 340L372 400M460 340L496 400M564 340L620 400" stroke="#8F8377" stroke-width="1.3"/><rect y="326" width="600" height="15" fill="#F4F6F7"/><path d="M0 326H600" stroke="#B7BFC4"/>' +
      '<rect x="' + (x - 7) + '" y="' + (y - h - 7) + '" width="' + (w + 14) + '" height="' + (h + 7) + '" fill="#F7F8F9" stroke="#B7BFC4"/><rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="#B98F66"/><path d="M' + x + ' ' + (y - h) + 'h' + w + 'v' + h + '" fill="none" stroke="#8C6844" stroke-width="2"/><path d="M' + (x + w * .2) + ' ' + (y - h) + 'v' + h + 'M' + (x + w * .47) + ' ' + (y - h) + 'v' + h + 'M' + (x + w * .74) + ' ' + (y - h) + 'v' + h + '" stroke="#AC835B" stroke-width="2"/><path d="M' + (x + w - 21) + ' ' + (y - 98 * k) + 'h12" stroke="#E9EDEF" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M497 338l5-44h36l5 44z" fill="#F4F6F7" stroke="#B7BFC4"/><path d="M520 296C510 262 486 250 470 252C488 258 502 272 514 297zM520 296C516 250 500 226 484 218C498 240 508 264 516 297zM520 296C520 240 524 214 536 196C540 228 532 262 524 297zM522 296C532 262 548 244 568 240C552 254 538 274 527 297zM521 297C540 274 558 268 576 272C558 276 542 284 528 298z" fill="#4E7F5E"/>';
  })(1.5);
  /* the banner on its stand: x = its middle, y = the floor, k px to the cm. face(r) draws the print in r, of which 200 cm show */
  function unrolled(face, x, y, k) {
    var r = { x: x - RW / 2 * k, y: y - 211 * k, w: RW * k, h: RH * k, k: k }, b = r.y + 200 * k, foot = function (u) { return '<path d="M' + (x + (u - 2.4) * k) + ' ' + (y - 2.6 * k) + 'h' + 4.8 * k + 'l' + .9 * k + ' ' + 6.4 * k + 'h' + -6.6 * k + 'z" fill="#98A3AB" stroke="#5F6A72" stroke-width=".8"/>'; };
    return '<ellipse cx="' + (x + 2 * k) + '" cy="' + (y + .6 * k) + '" rx="' + 50 * k + '" ry="' + 5 * k + '" fill="#0E1826" opacity=".25"/><rect x="' + (r.x + 3) + '" y="' + (r.y + 2) + '" width="' + r.w + '" height="' + 200 * k + '" fill="#0E1826" opacity=".16"/>' + face(r) +
      '<rect x="' + (r.x - .7 * k) + '" y="' + (r.y - 2.2 * k) + '" width="' + (r.w + 1.4 * k) + '" height="' + 3.2 * k + '" rx="' + .8 * k + '" fill="url(#vrlm)" stroke="#6E7982" stroke-width=".7"/>' + foot(-27) + foot(27) + '<rect x="' + (x - 43 * k) + '" y="' + (b - .6 * k) + '" width="' + 86 * k + '" height="' + 9.6 * k + '" rx="' + 2 * k + '" fill="url(#vrlm)" stroke="#6E7982" stroke-width=".8"/><path d="M' + (x - 41 * k) + ' ' + (b + .7 * k) + 'H' + (x + 41 * k) + '" stroke="#5F6A72" stroke-width="' + .7 * k + '"/><path d="M' + (x - 39.6 * k) + ' ' + b + 'v' + 9 * k + 'M' + (x + 39.6 * k) + ' ' + b + 'v' + 9 * k + '" stroke="#6E7982" stroke-width=".9"/>';
  }

  VED.register('roll-up-banners', {
    name: 'Roll-up banners', group: G, anchor: 'print', tiers: 'stand', fills: 'art',
    facts: '80 × 200 cm, with an aluminium stand and a black carry case · four ready looks, or your own artwork · printed on film that lies flat', tile: 'Your words and a picture on a stand, 200 cm tall, in a carry case',
    steps: [
      { t: 'picker', id: 'roll', label: 'Look', ask: 'Pick a look', v: rollOf[0], help: 'Change it any time: your words stay.', opts: function () {
        return rollOf.map(function (L) { return [L, '', '', '', tile(L, RW, 200, function () { var q = ROLLS[L]; return rollup({ roll: L, col: q.a, acc: q.b, name: q.name, head: q.head + EG, rows: q.rows, phone: PHONE }); })]; }).concat([[MINE, '', '', '', OWNTALL.replace(/width="44"/g, 'width="29.4"').replace('x="29"', 'x="36.5"').replace('x="28"', 'x="35.3"').replace('M28 67V46l13-11 10 10 7-6 14 12v16z', 'M35.3 67V48l9-9 7 8 5-5 8.4 9v16z').replace('cx="60" cy="10" r="5.5"', 'cx="57" cy="8" r="4"')]]);
      } }
    ].concat(
      ask({ id: 'name', label: 'Name', ask: 'Your name or your firm', max: 40 }, ROLLS, 'roll', blankRoll),
      ask({ id: 'head', label: 'Heading', ask: 'The big words', req: true, reqName: 'the big words', max: 60 }, ROLLS, 'roll'),
      ask({ t: 'area', id: 'rows', label: 'Short lines', help: function (s) { return 'Up to four, one to a line.' + (s.roll === 'Event' ? ' The first one goes on the band.' : ''); } }, ROLLS, 'roll', blankRoll), [
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 400, when: talks },
      { t: 'upload', id: 'photo', label: 'Picture', opt: true, cap: 'Upload picture', prop: 'Picture', accept: '.jpg,.jpeg,.jfif,.png,.webp', types: 'JPG · PNG · max 20 MB', when: talks, help: 'It goes right across, so use the original from your phone or camera.' },
      { t: 'chips', id: 'part', label: 'Which part of the picture stays', v: 'Middle', opts: function (s) { return spare(s, VED.api) > 0 ? ['Left', 'Middle', 'Right'] : ['Top', 'Middle', 'Bottom']; }, when: function (s, api) { return Math.abs(spare(s, api)) > .03; } },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', pages: 'banner', when: function (s) { return !talks(s); }, help: '79.5 cm wide and 207.5 cm high. The lowest 7.5 cm goes inside the stand: keep words and faces out of the lowest 15 cm. We email a proof.' }],
      B.twin({ t: 'text', id: 'phone', label: 'Phone number', opt: true, v: '', max: 20 }, PHONE, blankRoll, talks),
      B.twin({ t: 'text', id: 'web', label: 'Website', opt: true, v: '', max: 60 }, WEB, blankRoll, talks), [
      { t: 'text', id: 'link', label: 'Link', ask: 'A link for a QR code', opt: true, v: '', max: 200, ph: 'yourfirm.co.uk/offer', when: talks, help: 'It goes on as a code people scan with their phone.' },
      { t: 'colour', id: 'col', label: 'Main colour', v: ROLLS[rollOf[0]].a, palette: PAL, custom: true, when: talks },
      { t: 'colour', id: 'acc', label: 'Second colour', v: ROLLS[rollOf[0]].b, palette: PAL, custom: true, when: talks },
      { t: 'qty', v: 1, presets: [1, 2, 5, 10] },
      { t: 'info', html: function (s) {
        var on = s.near === 'y', say = 'For indoors, or outdoors in still weather. Goes by courier. Delivery costs the same.'; if (!talks(s)) return say;
        return say + '<br><button type="button" class="ved-chip" style="margin-top:10px" data-set="near" data-v="' + (on ? 'n' : 'y') + '" aria-expanded="' + on + '">' + (on ? 'Close it' : 'Read it up close') + '</button>' +
          (on ? '<svg viewBox="0 0 ' + RW * 10 + ' 2000" role="img" aria-label="Your banner, up close" style="display:block;width:100%;height:auto;margin-top:12px">' + svg(rollup(s, VED.api), 0, 0, 10) + '</svg>' : '');
      } },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling and the number, and the pictures are ours to use.', when: talks },
      { t: 'confirm', id: 'ok', text: VED.steps.ARTOK.text, when: function (s) { return !talks(s); } }
    ]),
    next: function (s) { return talks(s) ? ['head', 'rows', 'photo'] : ['art']; },
    onSet: function (k, s) {
      if (k !== 'roll') return; s.part = 'Middle';
      if (ROLLS[s.roll] && rollOf.some(function (L) { return ROLLS[L].a === s.col && ROLLS[L].b === s.acc; })) { s.col = ROLLS[s.roll].a; s.acc = ROLLS[s.roll].b; }
    },
    onFile: function (id, f, s) { if (id === 'photo') s.part = 'Middle'; },
    dims: function () { return [RW, RH]; },
    unit: function () { return 69; },
    behind: function (s, api) { var u = talks(s) && s.roll !== 'Clean' ? hex(s.col) : WHITE; return talks(s) && B.card(api.file('logo'), u) || u; },
    check: function (s, api) {
      var out = [], say = function (id, level, msg) { out.push({ id: id, near: true, level: level, msg: msg }); }, n = linesOf(s.rows).length, q = B.link(s.link), p, small;
      if (!talks(s)) return VED.soft(this, 'art', s, 50) ? [VED.SOFT] : out;
      if (n > 4) say('rows', 'error', 'That’s ' + n + ' lines, and the banner takes four. Take ' + (n === 5 ? 'one' : n - 4) + ' out.');
      rules(s, say);
      if (tidy(s.link) && !q) say('link', 'error', 'That isn’t a web address. It should look like yourfirm.co.uk/offer.');
      else if (q && VED.QR.ok() && !VED.QR.make(q, 'M')) say('link', 'error', 'That link is too long for a code. Use a shorter one.');
      p = slot(s, api);
      if (p && !p.i.vec && Math.min(p.i.w / p.w, p.i.h / p.h) * 2.54 < 45) say('photo', 'warn', 'This picture is small, so it will look soft. Use the original from your phone or camera if you have it.');
      if (s.roll === 'Picture' && !api.file('photo') && tidy(s.head)) say('photo', 'info', 'This look is made for a picture. Without one it is printed as you see it here.');
      small = tidy(s.head) ? least(rollup(s, api)) : 99;
      if (small < 1.5) out.push({ level: 'warn', msg: 'Your smallest letters come out ' + Math.round(small * 10) + ' mm tall. Fewer words makes them bigger.' });
      return out;
    },
    meta: function () { return '80 × 200 cm · stand and carry case included'; },
    props: function (s, api) {
      var t = talks(s), c = function (k) { return api.colour(s[k], PAL).name; }, f = api.file('logo');
      return { Stand: 'Aluminium roll-up stand for 80 x 200 cm, on two feet, with a black carry case', 'Size (cm)': 'Print 79.5 wide x 207.5 high. The lowest 7.5 goes inside the stand', Material: 'Grey-backed banner film that lies flat, not laminated',
        Look: s.roll, Name: t ? tidy(s.name) : '', 'Big words': t ? tidy(s.head) : '', 'Short lines': t ? linesOf(s.rows).join(' | ') : '', Phone: t ? tidy(s.phone) : '', Website: t ? short(s.web) : '', 'QR code opens': t ? B.link(s.link) : '', 'Picture keeps': t && Math.abs(spare(s, api)) > .03 ? 'the ' + s.part.toLowerCase() : '', Colours: t ? 'main ' + c('col') + ', second ' + c('acc') : '', 'Print size (mm)': t && !(f && !f.img) ? VED.printSize([RW, RH]) : '' };
    },
    eg: function (s, api) { return talks(s) ? isEg(s.head) : !api.file('art'); },
    /* the print in the space r of a picture. tall = how much of it shows, in cm */
    print: function (s, api, r, tall) { return talks(s) ? svg([{ t: 'clip', x: 0, y: 0, w: RW, h: tall, L: rollup(s, api) }], r.x, r.y, r.k) : theirs(api.file('art'), r, 'vrlc', tall * r.k); },
    photoLabel: 'On its stand', flatLabel: 'Flat, with its size',
    photo: function (s, api) {
      var me = this;
      return '<svg viewBox="0 0 600 400" role="img" aria-label="Your banner on its stand in a room, next to a door, to scale">' + ROOM + unrolled(function (r) { return me.print(s, api, r, 200); }, 330, 355, 1.59) + (me.eg(s, api) ? B.tag('EXAMPLE ONLY · YOUR ' + (talks(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE') : '') + '</svg>';
    },
    draw: function (s, api) {
      var r = D.box(RW, RH, 300, 320, 316, 193), c = D.ink(false), low = r.y + 192.5 * r.k, mid = r.y + 203.75 * r.k, x = r.x - 14, tell = function (y, t) { return '<path d="M' + x + ' ' + y + 'H' + (r.x + 1) + '" stroke="' + c + '" stroke-width="' + 1.2 * D.big + '"/>' + D.word(x - 6, y + (y === low ? -3 : 4) * D.big, t, 13, c, 'end'); };
      return D.frame(false) + '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(0,0,0,.4)"/>' + this.print(s, api, r, RH) +
        '<defs><pattern id="vrlh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#0E1826" fill-opacity=".55"/><rect width="3" height="7" fill="#F7F7F5" fill-opacity=".75"/></pattern></defs><rect x="' + r.x + '" y="' + (r.y + 200 * r.k) + '" width="' + r.w + '" height="' + 7.5 * r.k + '" fill="url(#vrlh)"/><path d="M' + r.x + ' ' + low + 'h' + r.w + '" stroke="#0E1826" stroke-width="3" opacity=".5"/><path d="M' + r.x + ' ' + low + 'h' + r.w + '" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="6 4"/>' +
        tell(low, 'WORDS STAY ABOVE') + tell(mid, 'INSIDE THE STAND') + (this.eg(s, api) ? D.note('EXAMPLE ONLY · YOUR ' + (talks(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE', r.y - 11) : '') + D.dimH(r.x, r.x + r.w, r.y + r.h + 14, '79.5 CM') + D.dimV(r.x + r.w + 16, r.y, r.y + r.h, '207.5 CM');
    },
    /* the whole print at true size. Not with a PDF logo: we can't draw that in */
    printFiles: function (s, api) {
      var f = api.file('logo'); if (!talks(s) || (f && !f.img)) return [];
      return document.fonts.ready.then(function () { return B.jpg(rollup(s, api), RW, RH, Math.sqrt(16e6 / (RW * RH)) * 2.54, 'roll-up-banner-79.5x207.5cm'); }).then(function (file) { return [{ label: 'Print file', file: file }]; });
    }
  });

  /* ================= Signs on posts =================
     The board costs the same as a site board of that size (VED.aluBoard). What holds it is added to that:
     [what it adds in £, how many posts, true = the posts are new and come with it] */
  var HOW = { 'Clips for one post': [25, 1], 'Clips for two posts': [25, 2], 'With one new 2 m post': [150, 1, true], 'With two new 2 m posts': [245, 2, true] }, ways = Object.keys(HOW);
  var BOARDS = { 'A2': [59.4, 42], 'A1': [84, 59.4], '118 × 74 cm': [118, 74] }, NOONE = 'one post is only for A2. A bigger board needs two';
  /* of = the site board it is drawn like. Way in is drawn here: a block with an arrow at the side it points to */
  var LANDS = {
    'Business': { of: 'Builder', a: 'Navy', b: 'Safety Yellow', n: 'Barlow', name: 'KERVO Joinery', line: 'Trade counter open to all' },
    'Farm shop': { of: 'Landscaper', a: 'Green', b: 'Safety Yellow', n: 'Roboto Slab', name: 'KERVO Farm Shop', line: 'Eggs, vegetables and cut flowers' },
    'New homes': { of: 'Roofer', a: 'Black', b: 'Orange', n: 'Oswald', name: 'KERVO Homes', line: 'Two and three bedroom houses' },
    'For sale': { of: 'Sold or to let', a: 'Signal Red', b: 'Navy', n: 'Poppins', name: 'KERVO Estates', line: 'Land, farms and houses' },
    'Way in': { a: 'Traffic Blue', b: 'Safety Yellow', n: 'Montserrat', name: 'KERVO Nursery', line: 'Entrance in 50 m' }
  };
  var landOf = Object.keys(LANDS), BIGS = ['FOR SALE', 'TO LET', 'SOLD', 'LET AGREED', 'UNDER OFFER', 'Other words'], SALE = landOf[3], WAY = landOf[4], AHEAD = 'Straight on';
  var lands = function (s) { return s.land !== MINE; }, blankLand = function (s, api) { return ['name', 'line', 'phone', 'web'].every(function (k) { return !tidy(s[k]); }) && !api.file('logo'); }, bigOf = function (s) { return s.big === BIGS[5] ? tidy(s.bigw) : s.big; };
  function wayIn(T, W, H, p) {
    var a = T.a, e = W * .012, w = W * .32, low = T.phone || T.web, x = T.to === 'Right' ? W - w : 0, tx = T.to === 'Right' ? p : w + e + p * .8, tw = W - w - e - p * 1.8;
    return [box(0, 0, W, H, WHITE), box(x, 0, w, H, a), box(T.to === 'Right' ? x - e : w, 0, e, H, T.b), arrow(x + w / 2, H / 2, Math.min(w * .74, H * .6), T.to, clear(T.b, a))].concat(B.firm(T, tx, p * .9, tw, (low ? H * .66 : H) - p * 1.7, WHITE, clear(a, WHITE), DARK), low ? [box(tx, H * .68, tw, W * .004, mix(a, WHITE, .6))].concat(B.reach(T, tx, H * .72, tw, H * .28 - p, clear(a, WHITE), DARK)) : []);
  }
  function landSign(s, api) {
    var d = BOARDS[s.size], f = api && api.file('logo'), T = { n: LANDS[s.land].n, a: hex(s.col), b: hex(s.acc), name: tidy(s.name), line: tidy(s.line), phone: tidy(s.phone), web: short(s.web), big: bigOf(s), to: s.to };
    return B.once(JSON.stringify(['land', s.land, d, T, f && f.url, document.fonts.status]), function () { T.logo = f; return (LANDS[s.land].of ? B.drawn[LANDS[s.land].of] : wayIn)(T, d[0], d[1], Math.max(3.2, d[1] * .06)); });
  }

  /* ---------- in the pictures ---------- */
  /* a field with a hedge and a gate, far behind the sign */
  var FIELD = (function () {
    var i, o = '', x;
    for (i = 0; i < 7; i++) o += 'M34 ' + (254 + i * 13) + 'H196';
    for (i = 0, x = ''; i < 15; i++) x += '<circle cx="' + (214 + i * 29) + '" cy="' + (262 + (i * 7) % 9) + '" r="' + (21 + (i * 5) % 7) + '"/>';
    return '<defs><linearGradient id="vpss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#AFCDE0"/><stop offset="1" stop-color="#E9F0F0"/></linearGradient><linearGradient id="vpsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93AC74"/><stop offset="1" stop-color="#6F8C55"/></linearGradient><linearGradient id="vpsp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7C858C"/><stop offset=".3" stop-color="#C9CFD3"/><stop offset="1" stop-color="#6B747B"/></linearGradient></defs>' +
      '<rect width="600" height="400" fill="url(#vpss)"/><path d="M0 214Q90 176 210 198T430 184T600 206V290H0z" fill="#A5BBA5"/><path d="M0 240Q120 214 260 230T600 222V300H0z" fill="#B7C58C"/><rect y="268" width="600" height="132" fill="url(#vpsg)"/><g fill="#5A7B4C">' + x + '<path d="M196 262H600V296H196zM0 250h22v46H0z"/></g><path d="M0 296Q120 288 210 300Q330 312 600 296V322H0z" fill="#7F9B62"/>' +
      '<g transform="translate(-94 0)"><path d="M26 236v92M204 236v92" stroke="#7B6247" stroke-width="10"/><path d="' + o + 'M36 332L194 252M115 252V332" stroke="#C6CDD1" stroke-width="3.6" fill="none"/><path d="M34 250V336M196 250V336" stroke="#AEB6BB" stroke-width="5"/><path d="M0 400L30 334H200L250 400z" fill="#B9A88C"/></g><path d="M0 360Q300 344 600 360V400H0z" fill="#86A068"/>';
  })();
  /* one post, 7.6 cm across, from the height y down: new = ours, grey metal with a cap. Theirs is only an outline */
  function post(x, y, k, ours, end) {
    var w = 7.6 * k;
    return ours ? '<rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="' + (end - y) + '" fill="url(#vpsp)"/><path d="M' + (x - w * .55) + ' ' + (y + 1.8 * k) + 'v' + -1.2 * k + 'q0 ' + -1.4 * k + ' ' + w * .3 + ' ' + -1.4 * k + 'h' + w * .5 + 'q' + w * .3 + ' 0 ' + w * .3 + ' ' + 1.4 * k + 'v' + 1.2 * k + 'z" fill="#2B3137"/>' :
      '<path d="M' + (x - w / 2) + ' ' + end + 'V' + y + 'h' + w + 'V' + end + '" fill="#F7F7F5" fill-opacity=".35" stroke="#33404B" stroke-width="2" stroke-dasharray="7 5"/>';
  }
  var along = function (n) { return n === 1 ? [.5] : [.24, .76]; };   /* where the posts stand, as a part of the board's width */
  /* the four ways up as tiles. Clips: the back of the board with its two channels, on posts that are only an outline. New posts: the front, in the ground */
  function wayTile(h) {
    var q = HOW[h], X = along(q[1]).map(function (a) { return 22 + a * 56; }), o = q[2] ? '<path d="M8 55h84v3H8z" fill="#7F9B62"/>' : '';
    o += X.map(function (x) { return q[2] ? '<path d="M' + (x - 2.4) + ' 4h4.8v52h-4.8z" fill="#AEB7BD" stroke="#5F6A72" stroke-width=".7"/><path d="M' + (x - 2.9) + ' 2.4h5.8v2.6h-5.8z" fill="#2B3137"/>' : '<path d="M' + (x - 2.6) + ' 59V2.5h5.2V59" fill="none" stroke="#D1DBEE" stroke-width="1.1" stroke-dasharray="3 2"/>'; }).join('');
    if (q[2]) return o + '<path d="M22 8h56v30H22z" fill="#fff" stroke="#5F6A72" stroke-width=".7"/><path d="M22 8h56v18H22z" fill="#142E5C"/><path d="M22 26h56v2H22z" fill="#FFD500"/><path d="M32 17h36" stroke="#fff" stroke-width="4.4"/><path d="M38 33h24" stroke="#142E5C" stroke-width="3"/>';
    return o + '<path d="M22 8h56v36H22z" fill="#DDE2E6" stroke="#5F6A72" stroke-width=".8"/>' + X.map(function (x) { return '<path d="M' + (x - 2.6) + ' 8v36M' + (x + 2.6) + ' 8v36" stroke="#5F6A72" stroke-width=".8" stroke-dasharray="3 2"/>'; }).join('') + [15.5, 36.5].map(function (y) { return '<path d="M24 ' + y + 'h52" stroke="#7C8790" stroke-width="4.4"/><path d="M24 ' + (y - .7) + 'h52" stroke="#B9C2C8" stroke-width="1.5"/>' + X.map(function (x) { return '<path d="M' + (x - 5.2) + ' ' + y + 'h2.6a2.6 2.6 0 0 1 5.2 0h2.6" fill="none" stroke="#15181C" stroke-width="2.4"/>'; }).join(''); }).join('');
  }

  VED.register('post-signs', {
    name: 'Signs on posts', group: G, anchor: 'board', tiers: 'stand', fills: 'art',
    facts: 'An aluminium board printed on one side, with two channels on the back · on your posts or on new ones · five ready looks, or your own artwork · A2 to 118 × 74 cm', tile: 'An aluminium board with clips for your posts, or with new posts',
    steps: [
      { t: 'picker', id: 'land', label: 'Look', ask: 'Pick a look', v: landOf[0], help: 'Change it any time: your words stay.', opts: function () {
        return landOf.map(function (L) { return [L, '', '', '', B.once(['land', L, document.fonts.status].join(), function () { var q = LANDS[L]; return svg((q.of ? B.drawn[q.of] : wayIn)({ n: q.n, a: hex(q.a), b: hex(q.b), name: 'KERVO', line: q.line, phone: q.of ? PHONE : '', web: '', big: BIGS[0], to: 'Left' }, 60, 37, 3.2), 4, 1, 1.53); })]; }).concat([[MINE, '', '', '', OWN]]);
      } },
      { t: 'chips', id: 'to', label: 'Arrow', v: 'Left', opts: ['Left', 'Right', AHEAD], when: function (s) { return s.land === WAY; } },
      { t: 'chips', id: 'big', label: 'Big word', v: BIGS[0], opts: BIGS, when: function (s) { return s.land === SALE; } },
      { t: 'text', id: 'bigw', label: 'Your big word', req: true, reqName: 'your big word', v: '', max: 18, ph: 'PLOTS FOR SALE', demo: 'PLOTS FOR SALE' + EG, when: function (s) { return s.land === SALE && s.big === BIGS[5]; } }
    ].concat(
      ask({ id: 'name', label: 'Name', ask: 'Your name or your firm', req: true, reqName: 'your name or your firm', max: 60 }, LANDS, 'land'),
      ask({ id: 'line', label: 'Line under it', max: 70 }, LANDS, 'land', blankLand),
      B.twin({ t: 'text', id: 'phone', label: 'Phone number', opt: true, v: '', max: 20 }, PHONE, blankLand, function (s) { return lands(s) && s.land !== WAY; }),
      B.twin({ t: 'text', id: 'web', label: 'Website', opt: true, v: '', max: 60 }, WEB, blankLand, function (s) { return lands(s) && s.land !== WAY; }), [
      { t: 'text', id: 'phone', label: 'Phone number', opt: true, v: '', max: 20, ph: PHONE, when: function (s) { return s.land === WAY; } },
      { t: 'text', id: 'web', label: 'Website', opt: true, v: '', max: 60, ph: WEB, when: function (s) { return s.land === WAY; } },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 400, when: lands },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', pages: 'board', when: function (s) { return !lands(s); }, help: 'A picture or a PDF, lying down. We email a proof.' },
      { t: 'colour', id: 'col', label: 'Main colour', v: LANDS[landOf[0]].a, palette: PAL, custom: true, when: lands },
      { t: 'colour', id: 'acc', label: 'Second colour', v: LANDS[landOf[0]].b, palette: PAL, custom: true, when: lands },
      { t: 'cards', id: 'size', label: 'Size', v: 'A1', opts: [['A2', '59.4 × 42 cm, for one post or two'], ['A1', '84 × 59.4 cm'], ['118 × 74 cm', 'The easiest to read from a car']] },
      { t: 'picker', id: 'how', label: 'How it goes up', v: ways[1], opts: function (s) {
        return ways.map(function (h) { var q = HOW[h], one = q[1] === 1; return [h, q[2] ? 'Grey metal, 76 mm across, with ' + (one ? 'a cap. The clips are included' : 'caps. The clips are included') : 'For ' + (one ? 'a post' : 'posts') + ' you have, 76 mm across', '', one && s.size !== 'A2' ? NOONE : '', wayTile(h)]; });
      }, help: function (s) { return HOW[s.how][2] ? 'New posts go to the UK mainland only. About 50 cm goes into the ground with post mix, which is not included.' : 'A post of 76 mm measures 24 cm all the way round. Another size? Tell us in the notes.'; } },
      { t: 'qty', v: 1, presets: [1, 2, 3, 5] },
      { t: 'info', html: function () { return 'For private land, with the owner’s permission. Going on a fence or a wall? Use our <a class="ved-link" href="/pages/' + ((VED.SOON || []).indexOf('site-boards') < 0 ? '' : 'design-online?p=') + 'site-boards">site boards</a>.<br>Goes by courier. Delivery costs the same.'; } },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling and the number, and any logo is ours to use.', when: lands },
      { t: 'confirm', id: 'ok', text: VED.steps.ARTOK.text, when: function (s) { return !lands(s); } }
    ]),
    next: function (s) { return lands(s) ? ['name', 'line'] : ['art']; },
    onSet: function (k, s, api, notes) {
      if (k === 'land' && LANDS[s.land] && landOf.some(function (L) { return LANDS[L].a === s.col && LANDS[L].b === s.acc; })) { s.col = LANDS[s.land].a; s.acc = LANDS[s.land].b; }
      /* one post holds only the smallest board: the same way up with two of them takes its place, and we say so */
      if (k === 'size' || k === 'how') notes.how = '';
      if (k === 'size') { var q = HOW[s.how]; if (q[1] === 1 && s.size !== 'A2') { s.how = ways[q[2] ? 3 : 1]; notes.how = 'Changed to “' + s.how + '”.'; } }
    },
    dims: function (s) { return BOARDS[s.size]; },
    unit: function (s) { var d = BOARDS[s.size]; return VED.aluBoard(d[0] * d[1]) + HOW[s.how][0]; },
    /* what the logo stands on: white on three of the looks, the main colour on the others, or its card */
    behind: function (s, api) { var u = lands(s) && !/Farm|sale|Way/.test(s.land) ? hex(s.col) : WHITE; return lands(s) && B.card(api.file('logo'), u) || u; },
    check: function (s, api) {
      var out = [], small;
      if (!lands(s)) return VED.soft(this, 'art', s, 60) ? [VED.SOFT] : out;
      rules(s, function (id, level, msg) { out.push({ id: id, near: true, level: level, msg: msg }); });
      small = tidy(s.name) ? least(landSign(s, api)) : 99;
      if (small < 1.5) out.push({ level: 'warn', msg: 'Your smallest letters come out ' + Math.round(small * 10) + ' mm tall. Fewer words' + (s.size === '118 × 74 cm' ? '' : ' or a bigger board') + ' makes them bigger.' });
      return out;
    },
    meta: function (s) { var d = BOARDS[s.size], q = HOW[s.how]; return d[0] + ' × ' + d[1] + ' cm · 3 mm aluminium · ' + (q[2] ? q[1] === 1 ? 'one new post' : 'two new posts' : q[1] === 1 ? 'clips for one post' : 'clips for two posts'); },
    props: function (s, api) {
      var d = BOARDS[s.size], q = HOW[s.how], t = lands(s), c = function (k) { return api.colour(s[k], PAL).name; }, f = api.file('logo');
      return { Material: 'Aluminium board, 3 mm composite, printed on one side', 'Size (cm)': d[0] + ' wide x ' + d[1] + ' high', 'How it goes up': q[2] ? (q[1] === 1 ? 'One new post' : 'Two new posts') + ', 2 m, grey metal, 76 mm across, with ' + (q[1] === 1 ? 'a cap' : 'caps') : 'On ' + (q[1] === 1 ? 'one existing post' : 'two existing posts') + ', 76 mm across', 'On the back': 'Two aluminium channels across the board, ' + q[1] * 2 + ' clips for 76 mm posts',
        Look: s.land, Arrow: s.land === WAY ? s.to : '', 'Big word': s.land === SALE ? bigOf(s) : '', Name: t ? tidy(s.name) : '', 'Line under it': t ? tidy(s.line) : '', Phone: t ? tidy(s.phone) : '', Website: t ? short(s.web) : '', Colours: t ? 'main ' + c('col') + ', second ' + c('acc') : '', Holes: 'None', Corners: 'Square', 'Print size (mm)': t && !(f && !f.img) ? VED.printSize(d) : '' };
    },
    eg: function (s, api) { return lands(s) ? isEg(s.name) || s.land === SALE && s.big === BIGS[5] && isEg(s.bigw) : !api.file('art'); },
    board: function (s, api, r) { return '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" fill="#0E1826" opacity=".35"/>' + (lands(s) ? svg([{ t: 'clip', x: 0, y: 0, w: r.w / r.k, h: r.h / r.k, L: landSign(s, api) }], r.x, r.y, r.k) : theirs(api.file('art'), r, 'vpsc')); },
    photoLabel: 'On its posts', flatLabel: 'Flat, with its size',
    photo: function (s, api) {
      var d = BOARDS[s.size], q = HOW[s.how], r = D.box(d[0], d[1], 360, 214, 300, 148), one = q[1] === 1;
      return '<svg viewBox="0 0 600 400" role="img" aria-label="Your sign on ' + (one ? 'a post' : 'two posts') + ' by a field gate">' + FIELD + along(q[1]).map(function (a) { return post(r.x + a * r.w, r.y - 3.6 * r.k, r.k, q[2], 400); }).join('') + this.board(s, api, r) +
        B.tag(this.eg(s, api) ? 'EXAMPLE ONLY · YOUR ' + (lands(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE' : q[2] ? one ? 'THE NEW POST IS INCLUDED' : 'BOTH NEW POSTS ARE INCLUDED' : one ? 'ON YOUR OWN POST' : 'ON YOUR OWN POSTS') + '</svg>';
    },
    draw: function (s, api) {
      var d = BOARDS[s.size], q = HOW[s.how], r = D.box(d[0], d[1], 400, 252, 300, 178);
      return D.frame(false) + this.board(s, api, r) + (this.eg(s, api) ? D.note('EXAMPLE ONLY · YOUR ' + (lands(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE', r.y - 12) : '') + D.known(4, r.x - 20, r.y + r.h, r.k) + D.dimH(r.x, r.x + r.w, r.y + r.h + 18, d[0] + ' CM') + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, d[1] + ' CM') +
        D.note('ON THE BACK: 2 CHANNELS, ' + q[1] * 2 + ' CLIPS', 392);
    },
    /* the words at true size, ready to print. Not with a PDF logo: we can't draw that in */
    printFiles: function (s, api) {
      var d = BOARDS[s.size], f = api.file('logo'); if (!lands(s) || (f && !f.img)) return [];
      return document.fonts.ready.then(function () { return B.jpg(landSign(s, api), d[0], d[1], Math.min(150, Math.sqrt(16e6 / (d[0] * d[1])) * 2.54), 'post-sign-' + d.join('x') + 'cm'); }).then(function (file) { return [{ label: 'Print file', file: file }]; });
    }
  });

  ['pavement-signs', 'roll-up-banners', 'post-signs'].forEach(VED.filled);
})();
