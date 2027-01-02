/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 15: MAGNETS AND VEHICLE LETTERING
   Magnetic signs for doors, cut lettering for vans, cars, trailers
   and boats, and fridge magnets.
   Magnetic sheet 0.85 mm, about 61 cm wide, so 60 cm on one side.
   Printed on white: no white ink needed. Loads after products 9.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, SPELL = VED.steps.SPELL, ARTOK = VED.steps.ARTOK;
  var GF = 'Delivery and fleet', WHITE = '#FFFFFF', DARK = '#111418';
  var MADE = 'I’ve checked the spelling.';

  /* ================= Words on a printed sign =================
     Shared by the door magnets and the fridge magnets. Everything is worked out in the sign's own units, 10 to a cm. */
  var on = function (bg) { return D.lum(bg) > 150 ? DARK : WHITE; };
  /* a colour for words, unless it would not show on what is behind it: then black or white */
  var showOn = function (hex, bg) { return Math.abs(D.lum(hex) - D.lum(bg)) < 70 ? on(bg) : hex; };
  var least;   /* the smallest letters drawn since it was last reset */
  /* words as big as they go in w x h, on one row or up to `most`, broken between words only */
  function fitWords(t, font, w, h, most) {
    var cap = D.cap(font), over = /[À-ÖØ-Þ]/.test(t) ? .2 : 0, line = 1.06 + over, best = { px: 0, rows: [], h: 0 }, n, rows, px, wide;   /* É is taller than E */
    for (n = Math.max(4, t.length); n > 2; n--) {
      rows = D.wrap(t, n); if (rows.length > most) break;
      var tall = over + cap + (rows.length - 1) * line + (/[gjpqyçÇ,;()]/.test(rows[rows.length - 1]) ? .2 : 0);   /* a tail under the last row needs its room */
      wide = Math.max.apply(null, rows.map(function (r) { return D.measure(r, font, 100) / 100; })); px = Math.min(h / tall, w / wide);
      /* as big either way: the evener rows, so “Ltd” doesn't stand alone */
      if (px > best.px * 1.001 || (px > best.px * .999 && rows.length === best.rows.length && wide < best.wide)) best = { px: px, wide: wide, rows: rows, h: px * tall, cap: px * cap, top: px * (over + cap), line: px * line };
      if (rows.length === t.split(/\s+/).length) break;
    }
    return best;
  }
  /* rows of words in one box, the whole block in the middle of it. rows: [words, font, share of the height, colour, most rows]; air = room between two rows, as a share of the height */
  function block(rows, x, y, w, h, air) {
    rows = rows.filter(function (r) { return r[0]; }); if (!rows.length) return '';
    var gap = h * (air || .1), room = h - gap * (rows.length - 1), all = rows.reduce(function (t, r) { return t + r[2]; }, 0), o = '';
    var z = rows.map(function (r) { return fitWords(r[0], r[1], w, room * r[2] / all, r[4] || 1); });
    y += (h - z.reduce(function (t, f) { return t + f.h; }, gap * (rows.length - 1))) / 2;
    z.forEach(function (f, i) {
      least = Math.min(least, f.cap);
      f.rows.forEach(function (t, k) { o += D.text(x + w / 2, y + f.top + k * f.line, t, f.px, rows[i][3], rows[i][1]); });
      y += f.h + gap;
    });
    return o;
  }
  var WLOOK = 'White', FULL = 'Full colour', TWO = 'Two colours';
  /* a logo made for dark backgrounds is white itself: it goes straight on the colour, any other one on a white tile */
  var pale = function (f) { return !!f && f.flat > .6 && f.tone > 190; };
  var logoAt = function (f, x, y, w, h, tile) {
    if (!f) return '';
    var p = tile ? Math.min(w, h) * .08 : 0, a = f.w && f.h && tile ? f.w / f.h : (w - p * 2) / (h - p * 2), lh = Math.min(h - p * 2, (w - p * 2) / a), r = { x: x + (w - lh * a) / 2, y: y + (h - lh) / 2, w: lh * a, h: lh };   /* the tile has the same room all round the logo */
    return (tile ? '<rect x="' + (r.x - p) + '" y="' + (r.y - p) + '" width="' + (r.w + p * 2) + '" height="' + (r.h + p * 2) + '" rx="' + Math.min(w, h) * .07 + '" fill="' + WHITE + '"/>' : '') +
      (f.url ? D.image(f, r).replace('slice', 'meet') : '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="none" stroke="#8A94A3" stroke-width="2" stroke-dasharray="8 6"/>' + D.text(x + w / 2, y + h / 2 + 8, 'LOGO', Math.min(w / 3, h / 2.5, 60), '#6B7480', 'Barlow'));
  };
  /* the logo beside the words, or above them when it is wide or the sign is upright: draws it and gives back the room that is left */
  function withLogo(f, x, y, w, h, tile) {
    if (!f) return { svg: '', x: x, y: y, w: w, h: h };
    var a = f.w && f.h ? f.w / f.h : 1.5, up = w / h < 1.15 || a > 2.1, bw = up ? w * .85 : w * .36, bh = up ? h * .4 : h, lw = Math.min(bw, bh * a), lh = Math.min(bh, lw / a), gap = Math.min(w, h) * (up ? .07 : .1);
    if (up) return { svg: logoAt(f, x + (w - lw) / 2, y, lw, lh, tile), x: x, y: y + lh + gap, w: w, h: h - lh - gap };
    return { svg: logoAt(f, x, y + (h - lh) / 2, lw, lh, tile), x: x + lw + gap, y: y, w: w - lw - gap, h: h };
  }
  /* the letters of each look: the name, what they do, the phone number, the website */
  var SIGNFONT = { White: ['Barlow', 'Barlow', 'Archivo Black', 'Barlow'], 'Full colour': ['Oswald', 'Oswald', 'Oswald', 'Oswald'], 'Two colours': ['Archivo Black', 'Barlow', 'Archivo Black', 'Barlow'] };
  /* "Barlow Condensed Bold (name, website), Archivo Black (phone)": F as above, there = which of them are printed */
  var fontsOf = function (F, there) {
    var say = ['name', 'what they do', 'phone', 'website'];
    return F.filter(function (n, i) { return F.indexOf(n) === i; }).map(function (n) {
      var f = VED.FONTS[n], on = say.filter(function (t, i) { return F[i] === n && there[i]; });
      return on.length ? f.css.split(',')[0].replace(/"/g, '') + ({ 500: ' Medium', 600: ' SemiBold', 700: ' Bold' }[f.w] || '') + ' (' + on.join(', ') + ')' : '';
    }).filter(Boolean).join(', ');
  };
  /* The file we print from (VED.printJpg, products 16): the drawing of the preview read shape by shape and painted at true size.
     drawn = its SVG, u = its units to a cm, f = the logo */
  function printOf(drawn, u, f, w, h, dpi, name) {
    var g = document.createElement('div'), need = {}, all, font = function (n, px) { return n.getAttribute('font-weight') + ' ' + px + 'px ' + n.getAttribute('font-family'); };
    g.innerHTML = '<svg>' + drawn + '</svg>'; all = [].slice.call(g.firstChild.childNodes);
    all.forEach(function (n) { if (n.nodeName === 'text') need[font(n, 40)] = (need[font(n, 40)] || '') + n.textContent; });
    return VED.printJpg(need, function (c, k) {
      k /= u;
      all.forEach(function (n) {
        var a = function (t) { return +n.getAttribute(t) || 0; }, is = n.nodeName, x = a('x'), y = a('y'), W = a('width'), H = a('height'), r = a('rx'), p, z, iw, ih;
        if (is === 'text') { c.font = font(n, a('font-size') * k); c.textAlign = { start: 'left', middle: 'center', end: 'right' }[n.getAttribute('text-anchor')]; c.fillStyle = n.getAttribute('fill'); return c.fillText(n.textContent, x * k, y * k); }
        if (is === 'image') { iw = f.img.naturalWidth || f.w; ih = f.img.naturalHeight || f.h; z = Math.min(W / iw, H / ih) * k; return c.drawImage(f.img, (x + W / 2) * k - iw * z / 2, (y + H / 2) * k - ih * z / 2, iw * z, ih * z); }
        p = is === 'path' ? new Path2D(n.getAttribute('d')) : new Path2D();
        if (is === 'circle') p.arc(a('cx'), a('cy'), a('r'), 0, 7);
        if (is === 'rect' && !r) p.rect(x, y, W, H);
        if (is === 'rect' && r) { p.moveTo(x + r, y); p.arcTo(x + W, y, x + W, y + H, r); p.arcTo(x + W, y + H, x, y + H, r); p.arcTo(x, y + H, x, y, r); p.arcTo(x, y, x + W, y, r); p.closePath(); }
        c.save(); c.scale(k, k);
        if (n.getAttribute('fill') !== 'none') { c.fillStyle = n.getAttribute('fill'); c.fill(p); }
        if (n.getAttribute('stroke')) { c.strokeStyle = n.getAttribute('stroke'); c.lineWidth = a('stroke-width'); c.stroke(p); }
        c.restore();
      });
    }, w, h, dpi, name + '-plus-3mm-all-round.jpg').then(function (file) { return [{ label: 'Print file', file: file }]; });
  }
  /* s: name, line, phone, web, inlogo (the logo has the name in it), look, main, acc. w x h in units. A long, low sign has its two halves side by side */
  function face(s, api, w, h) {
    var main = api.colour(s.main, 'print').hex, acc = api.colour(s.acc, 'print').hex, f = api.file('logo'), long = w / h > 2.3, few = w / h < 1.15 ? 3 : 2, m = Math.min(w, h) * .08, tile = !pale(f), o, y, b;
    var F = SIGNFONT[s.look];
    var foot = s.phone || s.web, two = s.phone && s.web, rect = function (x, y, a, c, fill) { return '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + c + '" fill="' + fill + '"/>'; };
    /* the name and what they do (or the logo in place of the name) / the phone number and website, in the colours given */
    var top = function (x, y, a, c, c1, c2, tile) {
      if (f && s.inlogo) { var lh = s.line ? c * .7 : c, r = f.w && f.h ? f.w / f.h : 1.5, lw = Math.min(a, lh * r); return logoAt(f, x + (a - lw) / 2, y + (lh - lw / r) / 2, lw, lw / r, tile) + (s.line ? block([[s.line, F[1], 1, c2, 2]], x, y + c * .78, a, c * .22) : ''); }
      var R = withLogo(f, x, y, a, c, tile); return R.svg + block([[s.name, F[0], .7, c1, few], [s.line, F[1], .25, c2, 2]], R.x, R.y, R.w, R.h);
    };
    var low = function (x, y, a, c, c1, c2) { return block([[s.phone, F[2], .6, c1, 1], [s.web, F[3], two ? .32 : .6, c2, 1]], x, y, a, c, .17); };
    if (s.look === FULL) {
      o = rect(0, 0, w, h, main) + '<rect x="' + m * .7 + '" y="' + m * .7 + '" width="' + (w - m * 1.4) + '" height="' + (h - m * 1.4) + '" rx="' + m * .5 + '" fill="none" stroke="' + showOn(acc, main) + '" stroke-width="' + m * .16 + '"/>';
      if (long && foot) return o + top(m * 2, m * 1.8, w * .52 - m * 3, h - m * 3.6, on(main), on(main), tile) + rect(w * .52, h * .24, m * .12, h * .52, showOn(acc, main)) + low(w * .52 + m, h * .2, w * .48 - m * 3, h * .6, showOn(acc, main), on(main));
      y = foot ? two ? h * .57 : h * .67 : h - m * 1.6;
      return o + top(m * 1.8, m * 1.7, w - m * 3.6, y - m * 1.9, on(main), on(main), tile) + (foot ? low(m * 1.8, y + m * .2, w - m * 3.6, h - y - m * 1.8, showOn(acc, main), on(main)) : '');
    }
    if (s.look === TWO) {
      if (long && foot) return rect(0, 0, w, h, acc) + '<path d="M0 0H' + (w * .52 + h * .16) + 'L' + (w * .52 - h * .16) + ' ' + h + 'H0Z" fill="' + main + '"/>' + top(m, m, w * .52 - h * .16 - m * 2, h - m * 2, on(main), on(main), tile) + low(w * .52 + h * .16 + m, h * .16, w * .48 - h * .16 - m * 2, h * .68, on(acc), on(acc));
      y = foot ? h * .57 : h * .84;
      return rect(0, 0, w, h, acc) + '<path d="M0 0H' + w + 'V' + (y - h * .06) + 'L0 ' + (y + h * .06) + 'Z" fill="' + main + '"/>' + top(m, m, w - m * 2, y - h * .06 - m * 1.4, on(main), on(main), tile) +
        (foot ? low(m, y + h * .06 + m * .3, w - m * 2, h - y - h * .06 - m * 1.3, on(acc), on(acc)) : '');
    }
    o = rect(0, 0, w, h, WHITE);
    if (long && foot) return o + rect(w * .54, 0, w, h, acc) + rect(w * .54 + h * .05, 0, w, h, main) + top(m, m, w * .54 - m * 2, h - m * 2, showOn(main, WHITE), '#343A42') + low(w * .54 + h * .05 + m, h * .16, w * .46 - h * .05 - m * 2, h * .68, on(main), on(main));
    b = two ? h * .38 : foot ? h * .28 : h * .1; y = h - b;
    return o + rect(0, y - h * .035, w, h, acc) + rect(0, y, w, b, main) + top(m, m, w - m * 2, y - h * .035 - m * 1.8, showOn(main, WHITE), '#343A42') + low(m, y + b * .14, w - m * 2, b * .72, on(main), on(main));
  }
  /* small pictures of the three on their buttons */
  var bars = function (x, y, w, h, fill) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"/>'; };
  var LOOKS = [
    [WLOOK, 'White, with a bar in your colour', '', '', '<rect x="14" y="6" width="72" height="48" rx="3" fill="#fff" stroke="#8A94A3" stroke-width="1"/>' + bars(26, 14, 48, 9, '#005CB9') + bars(34, 27, 32, 4, '#6B7480') + bars(14, 35, 72, 3, '#FFD500') + '<path d="M14 38h72v13q0 3-3 3H17q-3 0-3-3z" fill="#005CB9"/>' + bars(26, 43, 48, 6, '#fff')],
    [FULL, 'Your colour all over', '', '', '<rect x="14" y="6" width="72" height="48" rx="3" fill="#005CB9"/><rect x="18" y="10" width="64" height="40" rx="2" fill="none" stroke="#FFD500" stroke-width="1.6"/>' + bars(26, 17, 48, 9, '#fff') + bars(34, 30, 32, 3.5, '#fff') + bars(28, 38, 44, 6, '#FFD500')],
    [TWO, 'Big phone number', '', '', '<rect x="14" y="6" width="72" height="48" rx="3" fill="#FFD500"/><path d="M17 6h66q3 0 3 3v20L14 35V9q0-3 3-3z" fill="#005CB9"/>' + bars(22, 14, 50, 9, '#fff') + bars(20, 40, 60, 8, '#111418')]
  ];
  var tidyWeb = function (t) { t = String(t || '').trim(); return /^https?:\/\//i.test(t) ? t.replace(/^https?:\/\//i, '').replace(/\/$/, '') : t; };   /* nobody wants https:// on a door */

  /* ================= Magnetic signs =================
     Priced as the shop's own Magnetic Vehicle Signs page: a pair of 40 x 30 £75, 60 x 40 £99, 75 x 50 £129, 90 x 60 £165.
     In between a straight line by area; smaller and bigger carry on along the nearest one. One sign is a pair / 1.9, the
     second one of the `sign` steps being .9 of the first. */
  var OWN = 'My own artwork', WORDS = 'My words', INLOGO = 'My logo has the name in it', PAIR = 'A pair', CAR = 'Car door', VAN = 'Van door';
  var PAID = [[1200, 75], [2400, 99], [3750, 129], [5400, 165]];
  var pairPrice = function (a) { var i = a < 2400 ? 0 : a < 3750 ? 1 : 2, p = PAID[i], q = PAID[i + 1]; return p[1] + (a - p[0]) * (q[1] - p[1]) / (q[0] - p[0]); };
  /* Until a word is typed the whole example shows; after that only what they typed, or an example line would look like part of the
     order. The space at the end of the name is not one a keyboard makes, so a customer who types our example is not taken for it */
  var EG = { name: 'KERVO\u00A0', line: 'Plumbing & Heating', phone: '07123 456 789', web: 'www.kervo.co.uk' };
  var said = function (s, eg) {
    var t = Object.assign({}, s, s.name === EG.name && !s.line && !s.phone && !s.web ? eg || EG : {});
    ['name', 'line', 'phone'].forEach(function (k) { t[k] = String(t[k] || '').trim(); });
    t.web = tidyWeb(t.web); t.inlogo = s.nm === INLOGO; return t;
  };
  /* A number or an address that looks wrong is pointed out, not refused: two numbers, or an Instagram name, may be just what they want */
  var phoneOk = function (v) { return v.replace(/\(0\)/g, '').split(/\s*(?:[\/·,|&]|\bor\b)\s*/).filter(Boolean).every(function (p) { return VED.ruleOk('phone', p); }); };
  var oddOnes = function (s) {
    var out = [], w = said(s);
    if (w.phone && !phoneOk(w.phone)) out.push({ id: 'phone', level: 'warn', msg: 'Check your phone number: a UK one has 10 or 11 digits. We print it exactly as you typed it.' });
    if (w.web && !VED.ruleOk('web', w.web)) out.push({ id: 'web', level: 'warn', msg: 'Your website doesn’t look like a web address. We print it exactly as you typed it.' });
    return out;
  };
  var typed = function (s) { return s.what === WORDS; }, pair = function (s) { return s.sides === PAIR; };
  /* the flat part of a car door is about this big: a larger sign is shown on a van */
  var carFits = function (s) { return s.sz_w <= 70 && s.sz_h <= 42; };

  /* ---------- drawn places, no make ----------
     Each is drawn to scale, k px to a cm, so what goes on it is as big as it will be. c = where it goes, on a flat part clear of
     handles, gaps and creases; svg(P) draws it in the paint P. */
  var CM = 3.5, SILVER = '#BCC6D2', DEFS = '<defs><linearGradient id="vedsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".34" stop-color="#fff" stop-opacity=".12"/><stop offset=".62" stop-color="#0B1524" stop-opacity=".06"/><stop offset="1" stop-color="#0B1524" stop-opacity=".34"/></linearGradient>' +
    '<linearGradient id="vedgl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46566A"/><stop offset=".55" stop-color="#28333F"/><stop offset="1" stop-color="#1A222B"/></linearGradient><linearGradient id="vedbk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F6F9"/><stop offset="1" stop-color="#CFD6DF"/></linearGradient>' +
    '<filter id="vedso" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>';
  /* one paint: its panels with light from above, the gap between two panels and a crease. On a dark one the light lines are softer */
  function paint(hex) {
    var dark = D.lum(hex) < 100, ln = function (d, c, w, o, at) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" opacity="' + o + '"' + (at ? ' transform="translate(' + at + ')"' : '') + '/>'; };
    return {
      body: function (d) { return '<path d="' + d + '" fill="' + hex + '"/><path d="' + d + '" fill="url(#vedsh)"/>'; },
      gap: function (d) { return ln(d, '#F2F5F8', 1.4, dark ? .22 : .75, '1.7 1') + ln(d, dark ? '#05070A' : '#3E4854', 2, 1); },
      crease: function (d) { return ln(d, '#FFFFFF', 3, dark ? .16 : .55) + ln(d, dark ? '#000000' : '#5C6878', 2.4, dark ? .5 : .38, '0 3'); }
    };
  }
  var wheel = function (x, y, r, rim) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#12161B"/><circle cx="' + x + '" cy="' + y + '" r="' + r * .87 + '" fill="#23282F"/><circle cx="' + x + '" cy="' + y + '" r="' + r * (rim || .62) + '" fill="#A9B2BD"/><circle cx="' + x + '" cy="' + y + '" r="' + r * (rim || .62) * .88 + '" fill="#7E8997"/><circle cx="' + x + '" cy="' + y + '" r="' + r * .13 + '" fill="#C9D0D8"/>'; };
  var DOORS = {};
  DOORS[CAR] = { k: CM, c: [305, 244], svg: function (P) { return P.body('M0 0H340L486 118Q560 126 600 142V372H0Z') + '<path d="M0 0H318L456 112H122V0H96V108H0Z" fill="url(#vedgl)"/><path d="M0 0H86V106H0ZM126 0H312L446 110H126Z" fill="url(#vedgl)"/><path d="M150 0H214L170 110H126V62ZM236 0H258L214 110H192Z" fill="#fff" opacity=".07"/>' +
      '<path d="M92 0H118V112H90Z" fill="#161C23"/><path d="M0 110L462 114" stroke="#161C23" stroke-width="5"/>' + P.crease('M0 146Q300 152 600 178') + P.crease('M0 326Q300 326 520 318') +
      P.gap('M104 114Q110 230 104 322Q103 340 122 340H462Q486 340 490 316Q500 220 494 124') + '<path d="M0 352H530L518 374H0Z" fill="#262D36"/>' + wheel(662, 346, 138) +
      '<rect x="126" y="133" width="84" height="23" rx="11" fill="#1C2530" opacity=".4"/>' + P.body('M129 134H197Q204 134 204 141.5T197 149H129Q122 149 122 141.5T129 134Z') + '<path d="M128 146q36 5 70 0" stroke="#1C2530" stroke-width="1.4" fill="none" opacity=".5"/>' +
      '<path d="M446 116L462 98L480 118Z" fill="#161C23"/>' + P.body('M440 78Q442 62 462 60H508Q528 62 526 82Q524 100 506 102L458 104Q440 102 440 78Z') + '<path d="M446 90Q470 96 522 86" stroke="#fff" stroke-width="2" opacity=".4" fill="none"/>'; } };
  DOORS[VAN] = { k: CM, c: [305, 233], svg: function (P) { return P.body('M0 0H392L516 84Q576 92 600 104V366H0Z') + '<path d="M122 0H366L488 86H388Q372 86 362 76H122Z" fill="url(#vedgl)" stroke="#161C23" stroke-width="5"/><path d="M160 0H226L200 74H132ZM250 0H270L244 74H224Z" fill="#fff" opacity=".07"/>' +
      P.crease('M0 122Q300 124 600 138') + P.gap('M102 0V336Q102 350 118 350H448Q476 350 486 326Q504 282 506 250V88') + '<path d="M0 356H532L520 382H0Z" fill="#262D36"/>' + P.gap('M52 0V346') + wheel(668, 350, 142) +
      '<rect x="120" y="93" width="76" height="25" rx="7" fill="#1C2530" opacity=".45"/><rect x="124" y="96" width="66" height="14" rx="6" fill="#1D242C"/>' +
      '<path d="M494 82L474 62V48L500 60Z" fill="#161C23"/><path d="M462 -8H512Q522 -6 522 8V64Q520 78 506 78H476Q462 76 462 62Z" fill="#20272F" stroke="#0F1318" stroke-width="1.5"/><path d="M470 0H512V44H470Z" fill="#3A4654" opacity=".6"/>'; } };
  /* a place with something on it, and one line of words under it */
  var place = function (Z, hex, art, label, words, ground) {
    return '<svg viewBox="0 0 600 400" role="img" aria-label="' + label + '">' + DEFS + '<rect width="600" height="400" fill="url(#vedbk)"/>' + (ground || '<rect y="366" width="600" height="34" fill="#A7B0BC"/><path d="M0 362H600V380Q300 392 0 380Z" fill="#000" opacity=".3" filter="url(#vedso)"/>') +
      Z.svg(paint(hex)) + art + D.strip(words) + '</svg>';
  };

  /* one sign with its rounded corners, w x h px at x, y */
  function sign(s, api, x, y, w, h, id) {
    var W = s.sz_w * 10, H = s.sz_h * 10, f = api.file('art'), rx = 20, box = 'width="' + W + '" height="' + H + '" rx="' + rx + '"';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + w / W + ')"><defs><clipPath id="' + id + '"><rect ' + box + '/></clipPath></defs><g clip-path="url(#' + id + ')">' +
      (typed(s) ? face(said(s), api, W, H) : '<rect ' + box + ' fill="' + WHITE + '"/>' + (f && f.url ? D.image(f, { x: 0, y: 0, w: W, h: H }) : D.text(W / 2, H / 2 + 14, f ? f.name : 'YOUR ARTWORK HERE', Math.min(60, D.fit(f ? f.name : 'YOUR ARTWORK HERE', 'Barlow', W * .8, 60)), '#6B7480', 'Barlow'))) + '</g></g>';
  }
  VED.register('magnetic-signs', {
    name: 'Magnetic van and car signs', group: GF, anchor: 'print', tiers: 'sign', fills: 'art',
    facts: 'For car and van doors · printed and laminated on 0.85 mm magnetic sheet · on for work, off for the weekend · needs a flat steel door',
    tile: 'Signs for your doors: on for work, off for the weekend',
    steps: [
      { t: 'size', id: 'sz', label: 'How big', presets: [[40, 30], [60, 40], [75, 50], [90, 60]], fields: [{ k: 'w', l: 'Width', v: 60, min: 30, max: 100, why: 'the widest magnetic sign we make online' }, { k: 'h', l: 'Height', v: 40, min: 20, max: 60, why: 'the width of the magnetic sheet' }], help: '60 × 40 suits most car doors, 75 × 50 and up are for vans. Measure the flat part of the door, clear of handles, creases and trim.' },
      { t: 'info', html: '<b>They only hold on flat steel.</b> Try a fridge magnet on the door first: aluminium, plastic and fibreglass doors won’t hold a sign.' },
      { t: 'chips', id: 'on', label: 'Show it on', free: true, v: CAR, opts: [CAR, VAN], help: function (s) { return s.on === CAR && !carFits(s) ? 'This size is too big for the flat part of most car doors, so it is shown on a van.' : 'Only for the picture.'; } },
      { t: 'cards', id: 'sides', label: 'How many', v: PAIR, opts: [[PAIR, 'Left and right, both the same'], ['One sign', 'For one door or the back']] },
      { t: 'chips', id: 'what', ask: 'What goes on it', label: 'Design', v: WORDS, opts: [WORDS, OWN], help: 'Same price. My words: type them and pick a look. My own artwork: upload a finished design.' },
      { t: 'text', id: 'name', label: 'Business name', v: '', demo: EG.name, ph: 'KERVO', max: 60, req: true, reqName: 'your business name', when: typed },
      { t: 'text', id: 'line', label: 'What you do', opt: true, v: '', ph: 'Plumbing & Heating', max: 60, when: typed },
      { t: 'text', id: 'phone', label: 'Phone number', opt: true, v: '', ph: '07123 456 789', max: 32, when: typed },
      { t: 'text', id: 'web', label: 'Website', opt: true, v: '', ph: 'www.kervo.co.uk', max: 60, when: typed },
      { t: 'picker', id: 'look', label: 'Look', v: WLOOK, opts: LOOKS, when: typed },
      { t: 'colour', id: 'main', label: 'Main colour', palette: 'print', v: 'Traffic Blue', custom: true, when: typed },
      { t: 'colour', id: 'acc', label: 'Second colour', palette: 'print', v: 'Safety Yellow', custom: true, when: typed },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 600, when: typed },
      { t: 'chips', id: 'nm', label: 'Your name next to the logo', v: 'Show both', opts: ['Show both', INLOGO], when: function (s, api) { return typed(s) && !!api.file('logo'); } },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', when: function (s) { return !typed(s); }, help: 'A picture or a PDF, printed to the size above. Keep words 2 cm in from the edge. No artwork yet? Pick My words, or Get a free mockup and price.' },
      { t: 'qty', v: 1, presets: [1, 2, 3, 5], help: function (s) { return 'How many vehicles.' + (pair(s) ? ' Each one gets its own pair.' : ' One sign for each.'); } },
      { t: 'vehicle', id: 'veh', many: function (s) { return s.qty; } },
      { t: 'info', html: '<b>Looking after them</b><br>Put them on a clean, dry panel, not across a crease or trim, and not on fresh paint. Take them off before a car wash. Once a week lift them, wipe the door and the back of the sign, dry both and put them back.' },
      { t: 'confirm', id: 'ok', text: MADE, when: typed },
      { t: 'confirm', id: 'ok', text: ARTOK.text, when: function (s) { return !typed(s); } }
    ],
    qty: function (s) { return s.qty * (pair(s) ? 2 : 1); },
    unit: function (s) { return pairPrice(s.sz_w * s.sz_h) / 1.9; },
    dims: function (s) { return [s.sz_w, s.sz_h]; },
    /* what is behind the logo (or the picture), so a white one on white is stopped */
    behind: function (s, api) { return typed(s) && s.look !== WLOOK && pale(api.file('logo')) ? api.colour(s.main, 'print').hex : WHITE; },
    check: function (s, api) {
      var out = [], tall;
      if (!typed(s)) { if (VED.soft(this, 'art', s, 72)) out.push(VED.SOFT); }
      else {
        out = oddOnes(s); least = 1e9; face(said(s), api, s.sz_w * 10, s.sz_h * 10); tall = Math.round(least) / 10;
        if (tall < 1.2) out.push({ id: 'sz', near: true, level: 'warn', msg: 'At this size your smallest words are about ' + tall + ' cm tall, too small to read from the pavement. Pick a bigger sign or use fewer words.' });
        if (s.look === WLOOK && pale(api.file('logo'))) out.push({ id: 'logo', near: true, level: 'info', msg: 'A white logo shows on a coloured sign: <button type="button" class="ved-link" data-set="look" data-v="' + FULL + '">use the ' + FULL + ' look</button>.' });
      }
      if (Math.max(s.sz_w, s.sz_h) > 61 || Math.min(s.sz_w, s.sz_h) > 46) out.push({ level: 'info', msg: 'This size goes by courier rather than Royal Mail. Delivery costs the same.' });
      return out;
    },
    meta: function (s) { return (pair(s) ? s.qty > 1 ? s.qty + ' pairs' : 'A pair' : s.qty > 1 ? s.qty + ' signs' : 'One sign') + ' · ' + s.sz_w + ' × ' + s.sz_h + ' cm · rounded corners'; },
    props: function (s, api) {
      var w = said(s), t = typed(s), n = this.qty(s), f = api.file('logo');
      return { 'Signs to make': n + (pair(s) ? ' (' + (s.qty > 1 ? s.qty + ' pairs' : '1 pair') + ', left and right the same)' : ''), 'Size of each': s.sz_w + ' x ' + s.sz_h + ' cm', Corners: 'Rounded', Design: s.what, 'Business name': t ? w.name + (w.inlogo && api.file('logo') ? ' (in the logo, not printed again)' : '') : '', 'What they do': t ? w.line : '', Phone: t ? w.phone : '', Website: t ? w.web : '', Look: t ? s.look : '', Font: t ? fontsOf(SIGNFONT[s.look], [!(w.inlogo && f), w.line, w.phone, w.web]) : '', 'Main colour': t ? api.colour(s.main, 'print').name : '', 'Second colour': t ? api.colour(s.acc, 'print').name : '', Made: 'Printed, laminated, on 0.85 mm magnetic sheet', 'Print size (mm)': t && !(f && !f.img) ? VED.printSize(this.dims(s)) : '' };
    },
    /* our own layout at true size, one file for a pair: 200 dots to the inch, fewer on a big sign or a phone can't hold it. Not with a PDF logo: we can't draw that in */
    printFiles: function (s, api) {
      var f = api.file('logo'), w = s.sz_w, h = s.sz_h; if (!typed(s) || (f && !f.img)) return [];
      return printOf(face(said(s), api, w * 10, h * 10), 10, f, w, h, Math.min(200, Math.sqrt(16e6 / ((w + .6) * (h + .6))) * 2.54), 'magnetic-sign-' + w + 'x' + h + 'cm');
    },
    face: face,
    photoLabel: 'On a door', flatLabel: 'Flat, with sizes',
    photo: function (s, api) {
      var at = s.on === CAR && carFits(s) ? CAR : VAN, Z = DOORS[at], w = s.sz_w * CM, h = s.sz_h * CM, x = Z.c[0] - w / 2, y = Z.c[1] - h / 2;
      return place(Z, SILVER, '<rect x="' + (x + 2) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="7" fill="#0A121D" opacity=".5" filter="url(#vedso)"/>' + sign(s, api, x, y, w, h, 'vedmp'),
        'Your sign on a ' + at.toLowerCase(), s.sz_w + ' × ' + s.sz_h + ' CM ON A ' + at.toUpperCase() + ', TO SCALE. ' + (D.big > 1.2 ? '' : 'DOORS DIFFER: ') + 'MEASURE YOURS');
    },
    draw: function (s, api) {
      var r = D.box(s.sz_w, s.sz_h, 430, 270, 306, 172), rx = 2 * r.k;
      return D.frame(false) + '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" rx="' + rx + '" fill="rgba(0,0,0,.4)"/>' + sign(s, api, r.x, r.y, r.w, r.h, 'vedms') +
        D.known(8, r.x - 24, r.y + r.h, r.k) + D.dimH(r.x, r.x + r.w, r.y + r.h + 20, s.sz_w + ' CM') + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, s.sz_h + ' CM') + D.note(pair(s) ? 'TWO OF THESE, LEFT AND RIGHT THE SAME' : 'ONE SIGN', 384);
    }
  });

  /* ---------- a logo is measured by its width ----------
     The height follows its own shape, so only the width is asked for. A file we can't read here (PDF, AI, EPS) has no shape to follow:
     then both are. o: id, long = the longest side, eg = width / height of the example, when, shape(file, answers) = its shape when
     that is not the whole picture, fine = heights under 10 cm to the millimetre. of = [width, height] in cm */
  VED.byWidth = function (o) {
    var LIM = VED.LIMITS.cut, W = o.id + '_w', BW = o.id + 'b_w', BH = o.id + 'b_h', file = function () { return VED.api.file('logo'); }, blind = function () { var f = file(); return !!f && !f.url && !(f.w && f.h); };
    var ask = function (yes) { return function (s) { return (!o.when || o.when(s)) && blind() === yes; }; };
    var shape = function (s) { var f = file(); return f && f.w && f.h ? o.shape ? o.shape(f, s) : f.w / f.h : o.eg; };
    var tops = function (s) { var a = shape(s); return a < 1 ? [LIM, o.long * a] : [LIM * a, o.long]; }, most = function (s) { return Math.max(1, Math.floor(Math.min.apply(null, tops(s)))); };
    var least = function (s) { return Math.min(most(s), Math.max(5, Math.ceil(2 * shape(s)))); };   /* and never under 2 cm high */
    var high = function (s) { var h = s[W] / shape(s), r = o.fine && h < 10 ? 10 : 1; return Math.max(1 / r, Math.round(h * r) / r); };
    var of = function (s) { return blind() ? [s[BW], s[BH]] : [s[W], high(s)]; };
    return {
      of: of, shape: shape, blind: blind,
      /* the same as a width and a height box would have, for the window lettering */
      box: function (s) { var z = of(s), b = {}; b[W] = z[0]; b[o.id + '_h'] = blind() ? z[1] : z[0] / shape(s) * 1.0001; return b; },
      set: function (s, w) { if (blind()) VED.api.resize(o.id + 'b', { w: Math.floor(w), h: Math.floor(s[BH] * w / s[BW]) }); else VED.api.resize(o.id, { w: Math.floor(w) }); },
      steps: [
        { t: 'size', id: o.id, label: 'Logo size', ask: 'How wide', when: ask(false), follows: high, fields: [{ k: 'w', l: 'Width', v: 40, min: least, max: most, why: function (s) { var a = shape(s), t = tops(s); return t[0] <= t[1] ? a < 1 ? 'the widest we cut' : 'as wide as this logo can be, because we cut up to ' + LIM + ' cm high' : a < 1 ? 'as wide as this logo can be, because we cut up to ' + o.long + ' cm long' : 'the longest we cut'; } }], help: function () { return file() ? 'The height follows the shape of your logo.' : 'The height follows the shape of your logo once it’s in. Until then this is the example.'; } },
        { t: 'size', id: o.id + 'b', label: 'Logo size', ask: 'How big', when: ask(true), pairMax: LIM, pairVerb: 'cut', fields: [{ k: 'w', l: 'Width', v: 40, min: 5, max: o.long }, { k: 'h', l: 'Height', v: 25, min: 5, max: o.long }], help: 'We can’t see the shape of this file here, so type both. We check them against your file.' }
      ]
    };
  };

  /* ================= Van and car lettering =================
     The window lettering designer with vehicle words: the same cutting, sizes and price (asked from that product, so the two can
     never drift apart), on a drawn place in the customer's paint. */
  var WL = VED.products['window-lettering'], LONGEST = 300, LOGO = '2 lines and a logo', MODES = ['3 lines of text', LOGO];
  var SIDE = 'Van or lorry side', DOOR = 'Car door', TRAILER = 'Trailer or horsebox', BOAT = 'Boat', WALL = 'Shop wall or board';
  var ONE = 'One side', BOTH = 'Both sides', ALL = 'Both sides and the back', PLAIN = 'Ordinary vinyl', SHINE = 'Reflective', SAMEBACK = 'Same colour, ordinary vinyl', REDBACK = 'Red, reflective';
  var SHINES = ['White', 'Yellow', 'Orange', 'Red', 'Green', 'Traffic Blue'];   /* what reflective comes in: the same six as the fleet numbers */
  var PAINTS = { White: '#F7F8F9', Silver: SILVER, Grey: '#5E666F', Black: '#1B1E22', Blue: '#1F4E96', Red: '#B3202B', Green: '#1F6B45', Yellow: '#F5C400' };
  /* flat = what is usually free there, in cm: bigger words get a tip and a button that makes them fit */
  var PLACES = {};
  PLACES[SIDE] = { on: 'van side', flat: [150, 60], k: 1.8, c: [268, 132], tip: 'Keep clear of door gaps, handles and creases: measure the flat part. On a lorry keep off rivets and ribs too.', svg: function (P) {
    return P.body('M34 42Q37 21 58 20H600V320H24L27 120Q28 72 34 42Z') + P.crease('M84 48H456Q474 48 473 66L468 198Q467 216 449 216H80Q61 216 62 197L66 66Q67 48 84 48Z') + P.crease('M27 236Q300 240 600 246') +
      P.gap('M499 24Q503 170 495 318') + '<path d="M517 56Q518 44 530 44H600V156H512Z" fill="url(#vedgl)" stroke="#161C23" stroke-width="4"/><path d="M560 46H586L548 154H524Z" fill="#fff" opacity=".07"/><rect x="511" y="180" width="46" height="17" rx="5" fill="#1C2530" opacity=".45"/><rect x="514" y="182" width="40" height="10" rx="4" fill="#1D242C"/>' +
      '<path d="M25 160L29 92Q30 84 38 84H42Q47 84 47 91L43 161Z" fill="#A81F2B"/><path d="M27 134H45L44 146H26Z" fill="#F2F4F6" opacity=".8"/><rect x="24" y="284" width="576" height="13" fill="#20262E"/><path d="M22 318H600V338H30Q22 338 22 330Z" fill="#262D36"/><path d="M96 338Q98 246 178 246T260 338Z" fill="#0E1217"/>' + wheel(178, 323, 61); } };
  PLACES[DOOR] = Object.assign({}, DOORS[CAR], { on: 'car door', flat: [90, 35], tip: 'Under the handle there’s about 90 × 35 cm of flat door on most cars. Keep clear of door gaps, handles and creases: measure the flat part.' });
  PLACES[TRAILER] = { on: 'trailer', flat: [220, 110], k: 1.75, c: [268, 152], tip: 'Keep clear of rivets, ribs, hinges and door gaps: measure the flat part.', svg: function (P) {
    var rivets = '', i; for (i = 0; i < 19; i++) rivets += '<circle cx="' + (52 + i * 24) + '" cy="35" r="1.6"/><circle cx="' + (52 + i * 24) + '" cy="289" r="1.6"/>';
    return '<path d="M496 300H566L580 296H592V306H582L566 312H496Z" fill="#2B323B"/><rect x="545" y="300" width="7" height="52" fill="#2B323B"/><circle cx="548" cy="361" r="14" fill="#161B21"/><rect x="40" y="292" width="464" height="14" fill="#262D36"/>' +
      P.body('M36 40Q36 28 48 28H492Q504 28 504 40V296H36Z') + '<path d="M36 42Q36 28 50 28H490Q504 28 504 42H36ZM36 282H504V296H36ZM36 42H48V282H36ZM492 42H504V282H492Z" fill="#CBD2DA"/><path d="M48 42H492V282H48Z" fill="none" stroke="#5C6878" stroke-width="1.2" opacity=".7"/><g fill="#6F7B8B">' + rivets + '</g><rect x="38" y="252" width="8" height="26" rx="2" fill="#A81F2B"/>' +
      wheel(214, 337, 43, .58) + wheel(320, 337, 43, .58) + '<path d="M156 318Q158 280 192 280H342Q376 280 378 318H364Q361 294 340 294H194Q173 294 170 318Z" fill="#20262E"/>'; } };
  PLACES[BOAT] = { on: 'boat', flat: [170, 50], k: 2.2, c: [250, 212], tip: 'Put the boat’s name first. It goes above the waterline, on a smooth, clean hull, clear of rails and fittings.', svg: function (P) {
    return '<path d="M0 60L150 44Q176 42 190 60L214 96L0 106Z" fill="url(#vedgl)" stroke="#D5DBE2" stroke-width="5"/><path d="M118 47L84 100" stroke="#D5DBE2" stroke-width="5"/><g fill="none" stroke="#9AA5B2" stroke-width="4" stroke-linecap="round"><path d="M236 92V58Q400 40 548 32L566 62"/><path d="M330 86V50M430 76V42M510 68V35"/></g>' +
      P.body('M0 106Q300 100 584 60Q590 60 588 68Q556 206 470 330H0Z') + '<path d="M0 106Q300 100 584 60L586 70Q300 112 0 119Z" fill="#20262E"/><path d="M0 290Q250 292 494 288L483 306Q250 312 0 310Z" fill="#20262E" opacity=".85"/>'; },
    water: '<path d="M0 306Q50 300 100 306T200 306T300 306T400 306T500 306T600 306V400H0Z" fill="#3F7FA6"/><path d="M0 306Q50 300 100 306T200 306T300 306T400 306T500 306T600 306" fill="none" stroke="#DCEBF3" stroke-width="3" opacity=".8"/><path d="M40 334Q80 328 120 334M190 350Q240 343 290 350M360 332Q410 325 460 332M470 362Q520 355 570 362M60 368Q100 362 140 368" fill="none" stroke="#DCEBF3" stroke-width="2.4" opacity=".45" stroke-linecap="round"/>' };
  PLACES[WALL] = { on: 'board', flat: [270, 64], k: 1.8, c: [300, 152], tip: 'For smooth boards, painted metal and glass-smooth walls. Not for brick, rough render or textured plastic. On a painted wall it holds, but paint can come off with it when you take it down.', svg: function (P) {
    return '<rect width="600" height="400" fill="#D9D3C7"/><rect y="0" width="600" height="58" fill="#CBC4B6"/><path d="M0 58H600" stroke="#B4AC9C" stroke-width="2"/><rect x="42" y="92" width="520" height="132" fill="#000" opacity=".28" filter="url(#vedso)"/>' + P.body('M38 84H562V220H38Z') + '<path d="M38 84H562V220H38Z" fill="none" stroke="#5C6878" stroke-width="1.6"/><g fill="#8993A0"><circle cx="50" cy="96" r="3.4"/><circle cx="550" cy="96" r="3.4"/><circle cx="50" cy="208" r="3.4"/><circle cx="550" cy="208" r="3.4"/></g>' +
      '<rect x="38" y="250" width="352" height="150" fill="#2A323C"/><rect x="50" y="262" width="158" height="138" fill="url(#vedgl)"/><rect x="220" y="262" width="158" height="138" fill="url(#vedgl)"/><path d="M96 262H128L82 400H50ZM290 262H306L262 400H246Z" fill="#fff" opacity=".07"/><rect x="418" y="250" width="144" height="150" fill="#2A323C"/><rect x="434" y="266" width="112" height="134" fill="url(#vedgl)"/><rect x="532" y="330" width="6" height="42" rx="3" fill="#C9D0D8"/>'; } };

  var CARE = 'Put it on a clean, dry surface at 10 °C or warmer; new paint needs 3 weeks first. Wait a week before the first wash. Hand wash is best: jet wash from about 50 cm, never at an edge.';
  VED.RIDES = { place: place, car: DOORS[CAR], van: DOORS[VAN], side: PLACES[SIDE], trailer: PLACES[TRAILER], silver: SILVER, care: CARE };   /* for the printed logo decals, products 19 */

  var logoMode = function (s) { return s.mode === LOGO; }, onWall = function (s) { return s.where === WALL; }, onRoad = function (s) { return !onWall(s) && s.where !== BOAT; }, many = function (s) { return onWall(s) ? 1 : s.sets === ONE ? 1 : s.sets === BOTH ? 2 : 3; };
  /* reflective has names of its own, and no numbers */
  var called = function (s) { return s.film === SHINE && s.ink === 'Traffic Blue' ? 'Blue' : s.ink; };
  /* Only red may reflect to the back. So with reflective sides in another colour the back is made in ordinary vinyl, and priced as
     that, or in red reflective if they pick it */
  var ownBack = function (s) { return s.film === SHINE && many(s) === 3 && s.ink !== 'Red'; }, plainBack = function (s) { return ownBack(s) && s.rear !== REDBACK; }, redBack = function (s) { return ownBack(s) && s.rear === REDBACK; };
  /* the example, all three lines of it, until a word is typed. A boat has a name and a home, not a phone number */
  var CUT_EG = ['Kervo Plumbing\u00A0', '07123 456 789', 'www.kervo.co.uk'], BOAT_EG = ['Kervo\u00A0', 'Ruislip', ''];
  var blank = function (s) { return !logoMode(s) && !String(s.l2 || '').trim() && !String(s.l3 || '').trim() && (!String(s.l1 || '').trim() || s.l1 === CUT_EG[0] || s.l1 === BOAT_EG[0]); };
  var lines = function (s) { var e = s.where === BOAT ? BOAT_EG : CUT_EG, b = blank(s); return Object.assign({}, s, { col: s.ink, l1: tidyWeb(b ? e[0] : s.l1), l2: tidyWeb(b ? e[1] : s.l2), l3: tidyWeb(b ? e[2] : s.l3) }, logoMode(s) ? LG.box(s) : {}); };
  var zone = function (s, api) { return WL.zone(lines(s), api); };
  var LG = VED.byWidth({ id: 'lg', long: LONGEST, eg: 4 / 3, when: logoMode });
  /* the logo in one colour, and the rows of words under it, all at one scale k with their middle at c */
  function cutArt(z, s, api, hex, k, c) {
    var y = c[1] - z.H * k / 2, o = '', rows = [], f = api.file('logo');
    if (z.ld) {
      var w = z.ld[0] * k, h = z.ld[1] * k, x = c[0] - w / 2, src = VED.knockout(f, true), rgb = [1, 3, 5].map(function (i) { return (parseInt(hex.substr(i, 2), 16) / 255).toFixed(3); });
      o += src ? '<filter id="vedcv" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ' + rgb[0] + '  0 0 0 0 ' + rgb[1] + '  0 0 0 0 ' + rgb[2] + '  0 0 0 1 0"/></filter><image href="' + D.esc(src) + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid meet" filter="url(#vedcv)"/>'
        : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + hex + '" stroke-dasharray="6 5" opacity=".7"/>' + D.text(c[0], y + h / 2 + Math.min(12, w / 18), 'YOUR LOGO', Math.min(34, w / 6), hex, 'Barlow');
      rows.push([y, y + h, z.ld[1]]); y += h;
    }
    z.L.forEach(function (l) { y += l.g * k; var a = l.h * k; o += D.text(c[0], y + a, l.t, a / D.cap(s.font), hex, s.font); rows.push([y, y + a, l.h]); y += a; });
    return { svg: o, rows: rows, x1: c[0] - z.W * k / 2, x2: c[0] + z.W * k / 2, y2: y };
  }
  /* one line: its words, then its height once there are words. The boat has example words of its own */
  function cutLine(n, asks, phs, h) {
    var id = 'l' + n, out = [], on = function (s) { return n < 3 || !logoMode(s); };
    [false, true].forEach(function (boat) {
      var here = function (s) { return on(s) && (s.where === BOAT) === boat; }, base = { t: 'text', id: id, label: 'Line ' + n, ask: asks[boat ? 1 : 0], v: '', ph: phs[boat ? 1 : 0], max: 60 };
      if (n === 1) { out.push(Object.assign({}, base, { demo: (boat ? BOAT_EG : CUT_EG)[0], req: true, reqName: 'the words you want cut', when: function (s) { return here(s) && !logoMode(s); }, help: 'Exactly as you want it cut, capitals and full stops included.' })); out.push(Object.assign({}, base, { opt: true, when: function (s) { return here(s) && logoMode(s); } })); }
      else out.push(Object.assign({}, base, { opt: true, when: here }));
    });
    var tall = function (s) { return /[gjpqy,;]/.test(s[id] || '') ? 45 : VED.LIMITS.cut; };
    out.push({ t: 'size', id: 'ln' + n, label: 'Line ' + n + ' height', when: function (s) { return on(s) && !!String(s[id] || '').trim(); }, fields: [{ k: 'h', l: 'Capital letter height', v: h, min: 2, max: tall, why: 'the tallest we can cut this line' }], help: function (s) { var c = s['ln' + n + '_h']; return 'With capitals ' + c + ' cm tall this line is about ' + Math.round(D.runCm(tidyWeb(s[id]), s.font, c)) + ' cm wide. As a guide, 10 cm reads from across a road, 5 cm from the pavement.'; } });
    return out;
  }
  VED.register('vehicle-lettering', {
    name: 'Van and car lettering', group: GF, anchor: 'cut', tiers: 'decal', minTotal: 12,
    facts: 'Your words in cut vinyl, for a van side, car door, trailer, boat or board · one colour, no background · comes ready to put on',
    tile: 'Name, phone and web in cut vinyl, one side or all',
    steps: [
      { t: 'chips', id: 'where', label: 'Goes on', ask: 'Where does it go', free: true, v: SIDE, opts: [SIDE, DOOR, TRAILER, BOAT, WALL], help: function (s) { return PLACES[s.where].tip; } },
      { t: 'chips', id: 'body', label: 'Colour it goes on', ask: 'What colour is it', free: true, v: 'White', opts: Object.keys(PAINTS), help: 'The nearest one will do: it’s for the picture, and to check that your letters stand out.' },
      { t: 'chips', id: 'mode', label: 'What are we cutting', v: MODES[0], opts: MODES },
      { t: 'upload', id: 'logo', label: 'Logo', req: true, reqName: 'your logo', cap: 'Upload logo', prop: 'Logo', minpx: 1000, cut: true, tight: .98, when: logoMode, help: 'We take the background away, so only the logo is cut, in one vinyl colour. Nothing finer than 1.5 mm.' },
    ].concat(LG.steps,
      cutLine(1, ['Line 1: your name', 'Line 1: the boat’s name'], ['Kervo Plumbing', 'Kervo'], 15), cutLine(2, ['Line 2: phone number', 'Line 2: home port'], ['07123 456 789', 'Ruislip'], 10), cutLine(3, ['Line 3: website', 'Line 3'], ['www.kervo.co.uk', 'www.kervo.co.uk'], 8), [
        { t: 'font', id: 'font', label: 'Font', v: 'Barlow', help: 'Wide letters use more vinyl, so they cost more.' },
        { t: 'chips', id: 'film', label: 'Vinyl', v: PLAIN, opts: [PLAIN, SHINE], help: function (s) { return s.film === SHINE ? 'It shines back in headlights. For upright panels, not a bonnet or roof.' : 'Gloss, one colour. Reflective shines back in headlights, and comes in white, yellow, orange, red, green and blue.'; } },
        { t: 'info', when: function (s) { return s.film === SHINE && !onWall(s); }, html: VED.REFLECT },
        { t: 'colour', id: 'ink', label: 'Vinyl colour', ask: function (s) { return ownBack(s) ? 'Colour on the sides' : ''; }, v: 'Traffic Blue', as: function (c, s) { return s.film !== SHINE ? null : { name: called({ film: SHINE, ink: c.name }), hex: c.hex }; }, only: function (s) { return s.film === SHINE ? SHINES : null; } },
        { t: 'cards', id: 'sets', label: 'How many sets', v: BOTH, when: function (s) { return !onWall(s); }, opts: function (s) { return [[ONE, 'One set'], [BOTH, 'Two sets, the same'], [ALL, plainBack(Object.assign({}, s, { sets: ALL })) ? 'Three sets, the back one in ordinary vinyl' : redBack(Object.assign({}, s, { sets: ALL })) ? 'Three sets, the back one in red' : 'Three sets, the same']]; } },
        { t: 'chips', id: 'rear', label: 'Colour on the back', v: SAMEBACK, opts: [SAMEBACK, REDBACK], when: ownBack },
        { t: 'qty', v: 1, presets: [1, 2, 5, 10], help: function (s) { return onWall(s) ? 'How many sets, all the same.' : 'How many vehicles'.replace('vehicles', s.where === BOAT ? 'boats' : s.where === TRAILER ? 'trailers' : 'vehicles') + '. Each gets the sets above.'; } },
        { t: 'vehicle', id: 'veh', when: onRoad, many: function (s) { return s.qty; }, help: function (s) { return 'So we can check the size and the place on that exact vehicle.' + (s.where === TRAILER ? ' A towed trailer wears the plate of the car: give its own make, model and year.' : ''); } },
        { t: 'info', html: '<b>Putting it on</b><br>It comes on transfer tape, spaced and ready, with fitting steps. ' + CARE },
        { t: 'confirm', id: 'ok', text: SPELL.text, when: function (s) { return !logoMode(s); } },
        { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling, and I own this logo or have permission to use it.', when: logoMode }
      ]),
    /* reflective comes in six colours: change one it doesn't come in, and say so. fitw = the button that makes the words fit the place */
    onSet: function (k, s, api, notes) {
      if (k === 'fitw') {
        /* first every row that is too wide on its own, then all of them together when they are too tall */
        var flat = PLACES[s.where].flat, w = lines(s), z = zone(s, api), n = 0, all = 1, r = z.ld ? Math.min(1, flat[0] / z.ld[0]) : 1, keep = z.ld;
        if (z.ld) LG.set(s, keep[0] * r);
        [1, 2, 3].forEach(function (i) { s['ln' + i + '_h'] = Math.max(2, Math.floor(s['ln' + i + '_h'] * Math.min(1, flat[0] / D.runCm(w['l' + i], s.font, s['ln' + i + '_h'])))); });
        while ((z = zone(s, api)).H > flat[1] && n++ < 9) {
          all = Math.min(.97, flat[1] / z.H); ['ln1_h', 'ln2_h', 'ln3_h'].forEach(function (h) { s[h] = Math.max(2, Math.floor(s[h] * all)); });
          if (z.ld) LG.set(s, z.ld[0] * all);
        }
        delete s.fitw; return;
      }
      notes.ink = ''; if (s.film !== SHINE || SHINES.indexOf(s.ink) > -1) return;
      var was = s.ink, light = D.lum(PAINTS[s.body]) > 128; s.ink = light ? 'Traffic Blue' : 'White';
      notes.ink = 'Reflective doesn’t come in ' + was + ', so your letters are now ' + called(s) + '. Pick another colour if you like.';
    },
    onFile: function (id, f, s) { if (id === 'logo') LG.set(s, s.lg_w); },
    behind: function (s) { return PAINTS[s.body]; },
    qty: function (s) { return s.qty * many(s); },
    /* a set costs what window lettering costs; reflective x 1.35, as on the fleet numbers. With an ordinary back, the average of the three */
    unit: function (s, api) { var u = WL.unit(lines(s), api); return s.film !== SHINE ? u : plainBack(s) ? (u * 2.7 + u) / 3 : u * 1.35; },
    check: function (s, api) {
      var out = [], z = zone(s, api), P = PLACES[s.where], self = this, any = z.L.length || z.ld;
      if (any && (z.W > P.flat[0] || z.H > P.flat[1])) out.push({ id: 'where', near: true, level: 'warn', msg: (blank(s) ? 'With these words a set is about ' : 'Your set is about ') + Math.round(z.W) + ' × ' + Math.round(z.H) + ' cm. A ' + P.on + ' usually has about ' + P.flat[0] + ' × ' + P.flat[1] + ' cm of flat space. <button type="button" class="ved-link" data-set="fitw" data-v="1">Make it fit</button>, or measure yours and set the heights yourself.' });
      z.L.forEach(function (l) { if (l.w <= LONGEST) return; var w = lines(s), n = [w.l1, w.l2, w.l3].indexOf(l.t) + 1; out.push({ id: 'ln' + n, near: true, level: 'error', msg: 'This line would be about ' + Math.round(l.w) + ' cm wide, and the longest piece we cut is ' + LONGEST + ' cm. Make the letters smaller, or split it over two lines.' }); });
      if (redBack(s) && s.body === 'Red') out.push({ id: 'rear', near: true, level: 'error', msg: 'Red won’t show on red paint. Pick the other one.' });
      if (any && Math.max(z.W, z.H) > 61) out.push({ level: 'info', msg: 'About ' + Math.round(Math.max(z.W, z.H)) + ' cm long, so it goes by courier rather than Royal Mail. Delivery costs the same.' });
      return out;
    },
    meta: function (s, api) { var z = zone(s, api), n = this.qty(s); return n + (n > 1 ? ' sets' : ' set') + ' · ≈ ' + Math.round(z.W) + ' × ' + Math.round(z.H) + ' cm each · ' + called(s) + (s.film === SHINE ? plainBack(s) ? ' reflective, back ordinary' : redBack(s) ? ' reflective, back red' : ' reflective' : ''); },
    props: function (s, api) {
      var w = lines(s), z = zone(s, api), c = api.colour(s.ink), n = this.qty(s), o = { 'Goes on': s.where + ', ' + s.body.toLowerCase() }, back = plainBack(s), each = s.qty > 1 ? ' on each of ' + s.qty : '';
      o['Sets to make'] = n + (onWall(s) ? '' : ' (' + (s.sets === ONE ? 'one side' : s.sets === BOTH ? 'both sides, the same' : 'both sides and the back') + each + ')');
      if (z.ld) o['Logo size'] = z.ld[0] + ' x ' + z.ld[1] + ' cm' + (z.L.length ? ', above the words' : '') + ', background left out';
      [w.l1, w.l2, logoMode(s) ? '' : w.l3].forEach(function (t, i) { if (t) { o['Line ' + (i + 1)] = t; o['Line ' + (i + 1) + ' letters'] = 'capitals ' + s['ln' + (i + 1) + '_h'] + ' cm tall, about ' + Math.round(D.runCm(t, s.font, s['ln' + (i + 1) + '_h'])) + ' cm wide'; } });
      if (z.L.length) o.Font = s.font;
      o.Vinyl = s.film === SHINE ? back ? 'Reflective for the ' + 2 * s.qty + ' sides, ordinary for the ' + (s.qty > 1 ? s.qty + ' backs' : 'back') : 'Reflective' : 'Ordinary, gloss';
      o.Colour = called(s) + (s.film !== SHINE ? ' ' + c.code : back ? ' (the ordinary one is ' + (called(s) !== c.name ? c.name + ' ' : '') + c.code + ')' : redBack(s) ? ' on the sides, Red on the back' : '');   /* the code is the ordinary vinyl's */
      o['Size of one set'] = Math.round(z.W) + ' x ' + Math.round(z.H) + ' cm'; o.Comes = 'On transfer tape, with fitting steps';
      return o;
    },
    photoLabel: 'In place', flatLabel: 'Flat, with sizes',
    photo: function (s, api) {
      var P = PLACES[s.where], z = zone(s, api), a = cutArt(z, s, api, api.colour(s.ink).hex, P.k, P.c);
      return place(P, PAINTS[s.body], P.water ? a.svg + P.water : a.svg, 'Your lettering on a ' + P.on, Math.round(z.W) + ' × ' + Math.round(z.H) + ' CM ON A ' + P.on.toUpperCase() + ', TO SCALE. MEASURE YOURS', P.water ? ' ' : '');
    },
    draw: function (s, api) {
      var hex = PAINTS[s.body], L = D.lum(hex) > 128, c = D.ink(L), z = zone(s, api), k = Math.min(470 / Math.max(z.W, 1), 270 / Math.max(z.H, 1), 6), a = cutArt(z, s, api, api.colour(s.ink).hex, k, [288, 172]), x = D.besideX(a.x2 + 12, 540, a.rows), n = many(s);
      return '<rect width="600" height="400" fill="' + hex + '"/>' + a.svg + D.dimH(a.x1, a.x2, a.y2 + 24, '≈ ' + Math.round(z.W) + ' CM', L) + a.rows.map(function (r) { return D.dimR(x, r, r[2] + ' CM', c); }).join('') +
        D.note(n === 1 ? 'ONE SET' : n === 2 ? 'TWO OF THESE, ONE FOR EACH SIDE' : plainBack(s) ? 'TWO REFLECTIVE FOR THE SIDES, ONE ORDINARY FOR THE BACK' : redBack(s) ? 'TWO OF THESE FOR THE SIDES, ONE IN RED FOR THE BACK' : 'THREE OF THESE, FOR BOTH SIDES AND THE BACK', 388, L);
    }
  });

  /* ================= Fridge magnets =================
     Priced as the magnets in club stickers: 1p per cm² with £1.50 at least, so every size here costs the same; `sign` steps, set-up
     on the first piece. Everything is worked out at 100 units to a cm. */
  var ROUND = 'Circle', MAGS = { '9 × 5.5 cm': [9, 5.5], Circle: [8, 8], '10 × 7 cm': [10, 7] };   /* the engine knows a round picture by the name Circle */
  var TRADE = 'Trade', FOOD = 'Takeaway', SALON = 'Salon', BLUSH = '#F6D9D2';
  /* what each look opens with: its two colours and the line of the example */
  var KINDS = { Trade: { main: 'Traffic Blue', acc: 'Safety Yellow', line: 'Plumbing & Heating' }, Takeaway: { main: 'Signal Red', acc: 'Safety Yellow', line: 'Burgers & Shakes' }, Salon: { main: 'Navy', acc: BLUSH, line: 'Hair & Beauty' } };
  var MAGFONT = { Trade: ['Barlow', 'Barlow', 'Archivo Black'], Takeaway: ['Anton', 'Barlow', 'Archivo Black'], Salon: ['Playfair', 'Montserrat', 'Montserrat'] };   /* the name, the line, the phone number */
  var onMag = function (s) { return said(s, { name: EG.name, line: KINDS[s.look].line, phone: EG.phone }); };
  /* rows of words between two heights of a circle d across, each as wide as the circle is there (r = how much of it may be used). Rows as in block() */
  function inRound(rows, d, y0, y1, air, r) {
    rows = rows.filter(function (r) { return r[0]; }); if (!rows.length) return '';
    var H = y1 - y0, gap = H * air, room = H - gap * (rows.length - 1), all = rows.reduce(function (t, r) { return t + r[2]; }, 0), R = d * (r || .455), y = y0, F, W, i, o = '';
    var wide = function (a, b) { var e = Math.max(Math.abs(a - d / 2), Math.abs(b - d / 2)); return e < R ? 2 * Math.sqrt(R * R - e * e) : 1; };
    W = rows.map(function (r) { var h = room * r[2] / all, v = wide(y, y + h); y += h + gap; return v; });
    for (i = 0; i < 4; i++) {
      F = rows.map(function (r, k) { return fitWords(r[0], r[1], W[k], room * r[2] / all, r[4] || 1); });
      y = y0 + (H - F.reduce(function (t, f) { return t + f.h; }, gap * (rows.length - 1))) / 2;
      F.forEach(function (f, k) { f.y = y; W[k] = wide(y, y + f.h); y += f.h + gap; });
    }
    F.forEach(function (f, k) {
      var z = Math.min(1, W[k] / (f.px * f.wide));   /* a row that moved to where the circle is narrower */
      least = Math.min(least, f.cap * z);
      f.rows.forEach(function (t, n) { o += D.text(d / 2, f.y + f.h * (1 - z) / 2 + (f.top + n * f.line) * z, t, f.px * z, rows[k][3], rows[k][1]); });
    });
    return o;
  }
  /* the logo needs a white tile on a dark colour, unless it was made for one. One saved on white gets it on every colour */
  var bare = function (s, api) { var f = api.file('logo'), light = D.lum(api.colour(s.acc, 'print').hex) > 150; return s.look === TRADE || (s.look === SALON && light !== pale(f) && !VED.onWhite(f)) || (s.look === FOOD && pale(f)); };
  function magnet(s, api, w, h) {
    var main = api.colour(s.main, 'print').hex, acc = api.colour(s.acc, 'print').hex, f = api.file('logo'), round = s.shape === ROUND, m = h * .09, fine = s.look === SALON, side = fine ? h * .17 : m * 1.2, tile = !bare(s, api), F = MAGFONT[s.look], o, y, i, n;
    var rect = function (x, y, a, c, fill) { return '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + c + '" fill="' + fill + '"/>'; };
    /* the logo and the words between two heights. A logo with the name in it takes the place of the name */
    var fill = function (rows, y0, y1, air) {
      var svg = '', H = y1 - y0, c = h / 2, rr = h * h * (fine ? .15 : .2), end, lh, lw = 0, a, i, v;
      if (f && (s.inlogo || round)) {
        if (s.inlogo) rows = rows.slice(1);
        lh = H * (s.inlogo ? rows.some(function (r) { return r[0]; }) ? .6 : 1 : .42); a = f.w && f.h ? f.w / f.h : 1.5; end = y0 + lh; v = y0 + (lh - Math.min(lh, (w - side * 2) / a)) / 2;
        /* in a circle a wide logo is biggest near the middle: the best height of twenty, then halfway between as high and as low as it goes */
        if (round) {
          for (i = 1; i < 21; i++) lw = Math.max(lw, Math.min(lh * i / 20 * a, 2 * Math.sqrt(Math.max(0, rr - Math.pow(Math.max(Math.abs(end - lh * i / 20 - c), Math.abs(end - c)), 2)))));
          v = (Math.max(y0, c - Math.sqrt(rr - lw * lw / 4)) + end - lw / a) / 2;
        } else lw = Math.min(lh * a, w - side * 2);
        svg = logoAt(f, w / 2 - lw / 2, v, lw, lw / a, tile); y0 = end + H * .06;
      }
      if (round) return svg + inRound(rows, w, y0, y1, air, fine && .39);
      var R = withLogo(f && !s.inlogo ? f : null, side, y0, w - side * 2, y1 - y0, tile); return svg + R.svg + block(rows, R.x, R.y, R.w, R.h, air * (1 + (y1 - y0) / R.h) / 2);
    };
    if (s.look === FOOD) {   /* an awning over the name */
      n = 9; y = h * (round ? .17 : .16); o = rect(0, 0, w, h, main);
      for (i = 0; i < n; i++) o += '<path d="M' + (i * w / n).toFixed(1) + ' 0H' + ((i + 1) * w / n).toFixed(1) + 'V' + y + 'a' + w / n / 2 + ' ' + w / n / 2 + ' 0 0 1 -' + w / n + ' 0Z" fill="' + (i % 2 ? WHITE : acc) + '"/>';
      return o + fill([[s.name, F[0], .5, on(main), 2], [s.line, F[1], .19, on(main), 2], [s.phone, F[2], f ? .36 : .25, showOn(acc, main), 1]], y + w / n / 2 + h * .05, h * (round ? .88 : .91), .1);
    }
    if (fine) {   /* a fine double frame */
      o = rect(0, 0, w, h, acc); n = showOn(main, acc);
      [[.045, .011], [.068, .005]].forEach(function (r) { var d = h * r[0]; o += (round ? '<circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + (h / 2 - d) + '"' : '<rect x="' + d + '" y="' + d + '" width="' + (w - d * 2) + '" height="' + (h - d * 2) + '" rx="' + Math.max(8, 50 - d) + '"') + ' fill="none" stroke="' + n + '" stroke-width="' + h * r[1] + '"/>'; });
      return o + fill([[s.name, F[0], .5, n, 2], [s.line, F[1], .16, n, 2], [s.phone, F[2], f ? .3 : .2, n, 1]], h * .17, h * .83, .13);
    }
    y = s.phone ? h * (round ? .655 : .69) : h * .86; o = rect(0, 0, w, h, WHITE) + rect(0, y - h * .035, w, h, acc) + rect(0, y, w, h, main);   /* white, the number on a bar */
    return o + fill([[s.name, F[0], .7, showOn(main, WHITE), 2], [s.line, F[1], .24, '#343A42', 2]], round ? h * .14 : m, y - h * .035 - m * .75, .1) +
      (s.phone ? round ? inRound([[s.phone, F[2], 1, on(main), 1]], w, y + h * .04, h * .87, 0) : block([[s.phone, F[2], 1, on(main), 1]], m * 1.2, y + (h - y) * .2, w - m * 2.4, (h - y) * .58) : '');
  }
  /* one magnet, k px to a cm, its top left corner at x, y */
  function oneMag(s, api, x, y, k, id) {
    var z = MAGS[s.shape], w = z[0] * 100, h = z[1] * 100, f = api.file('art'), cut = s.shape === ROUND ? '<circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + w / 2 + '"' : '<rect width="' + w + '" height="' + h + '" rx="50"';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k / 100 + ')"><defs><clipPath id="' + id + '">' + cut + '/></clipPath></defs><g clip-path="url(#' + id + ')">' +
      (typed(s) ? magnet(onMag(s), api, w, h) : cut + ' fill="' + WHITE + '"/>' + (f && f.url ? D.image(f, { x: 0, y: 0, w: w, h: h }) : D.text(w / 2, h / 2 + 20, f ? f.name : 'YOUR ARTWORK HERE', Math.min(80, D.fit(f ? f.name : 'YOUR ARTWORK HERE', 'Barlow', w * .8, 80)), '#6B7480', 'Barlow'))) +
      '</g>' + cut + ' fill="none" stroke="#1C2530" stroke-opacity=".28" stroke-width="4"/></g>';
  }
  var MAGPICS = {};
  MAGPICS['9 × 5.5 cm'] = '<rect x="20" y="12" width="60" height="37" rx="4" fill="currentColor"/>'; MAGPICS[ROUND] = '<circle cx="50" cy="30" r="26.5" fill="currentColor"/>'; MAGPICS['10 × 7 cm'] = '<rect x="17" y="7" width="66" height="46" rx="4" fill="currentColor"/>';
  var awning = ''; [0, 1, 2, 3, 4, 5].forEach(function (i) { awning += '<path d="M' + (14 + i * 12) + ' 6h12v9a6 6 0 0 1 -12 0z" fill="' + (i % 2 ? '#fff' : '#FFD500') + '"/>'; });
  var MAGLOOKS = [
    [TRADE, 'White, your number on a bar', '', '', LOOKS[0][4]],
    [FOOD, 'Bold, under an awning', '', '', '<rect x="14" y="6" width="72" height="48" fill="#C8102E"/>' + awning + bars(24, 26, 52, 11, '#fff') + bars(34, 40, 32, 3, '#fff') + bars(30, 46, 40, 4.5, '#FFD500')],
    [SALON, 'Soft, in a fine frame', '', '', '<rect x="14" y="6" width="72" height="48" rx="3" fill="' + BLUSH + '"/><rect x="17.5" y="9.5" width="65" height="41" rx="2" fill="none" stroke="#142E5C" stroke-width="1.2"/>' + bars(28, 20, 44, 7, '#142E5C') + bars(36, 31, 28, 2.6, '#142E5C') + bars(32, 38, 36, 3.6, '#142E5C')]
  ];
  VED.register('fridge-magnets', {
    name: 'Fridge magnets', group: 'Stickers and labels', anchor: 'print', tiers: 'sign', minTotal: 15, fills: 'art',
    facts: 'Your name and number, seen every day · printed on magnetic sheet, cut to shape · sticks to steel only',
    tile: 'Your name and number on their fridge',
    fitted: 'Ready to use: straight onto the fridge.',
    steps: [
      { t: 'chips', id: 'what', ask: 'What goes on it', label: 'Design', v: WORDS, opts: [WORDS, OWN], help: 'Same price. My words: type them and pick a look. My own artwork: upload a finished design.' },
      { t: 'picker', id: 'look', label: 'Look', v: TRADE, opts: MAGLOOKS, when: typed },
      { t: 'text', id: 'name', label: 'Business name', v: '', demo: EG.name, ph: 'KERVO', max: 60, req: true, reqName: 'your business name', when: typed },
      { t: 'text', id: 'line', label: 'One line', opt: true, v: '', ph: 'Plumbing & Heating', max: 60, when: typed, help: 'What you do, your website or an offer.' },
      { t: 'text', id: 'phone', label: 'Phone number', opt: true, v: '', ph: '07123 456 789', max: 32, when: typed },
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 400, when: typed },
      { t: 'chips', id: 'nm', label: 'Your name next to the logo', v: 'Show both', opts: ['Show both', INLOGO], when: function (s, api) { return typed(s) && !!api.file('logo'); } },
      { t: 'colour', id: 'main', label: 'Main colour', palette: 'print', v: KINDS.Trade.main, custom: true, when: typed },
      { t: 'colour', id: 'acc', label: 'Second colour', palette: 'print', v: KINDS.Trade.acc, custom: true, when: typed },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', when: function (s) { return !typed(s); }, help: 'A picture or a PDF. Keep words 5 mm in from the edge.' },
      { t: 'picker', id: 'shape', label: 'Size and shape', v: '9 × 5.5 cm', opts: [['9 × 5.5 cm', 'Rounded corners', '', '', MAGPICS['9 × 5.5 cm']], [ROUND, '8 cm across', '', '', MAGPICS[ROUND]], ['10 × 7 cm', 'Rounded corners', '', '', MAGPICS['10 × 7 cm']]], help: 'All three cost the same.' },
      { t: 'qty', v: 50, presets: [1, 10, 25, 50, 100, 250] },
      { t: 'info', html: function () { return '<b>Sticks to steel only.</b> Wooden fronts and some stainless steel won’t hold a magnet. Not for vehicles: <a class="ved-link" href="/pages/' + ((VED.SOON || []).indexOf('magnetic-signs') < 0 ? '' : 'design-online?p=') + 'magnetic-signs">magnetic signs</a> are made for those.'; } },   /* its own page as soon as there is one */
      { t: 'confirm', id: 'ok', text: MADE, when: typed },
      { t: 'confirm', id: 'ok', text: ARTOK.text, when: function (s) { return !typed(s); } }
    ],
    /* another look brings its own two colours, unless the customer has picked theirs */
    onSet: function (k, s) { if (k !== 'look') return; ['main', 'acc'].forEach(function (c) { if (Object.keys(KINDS).some(function (l) { return KINDS[l][c] === s[c]; })) s[c] = KINDS[s.look][c]; }); },
    dims: function (s) { return MAGS[s.shape]; },
    unit: function (s) { var z = MAGS[s.shape]; return Math.max(1.5, z[0] * z[1] * .010); },
    behind: function (s, api) { return !typed(s) || !bare(s, api) || s.look === TRADE ? WHITE : api.colour(s.look === FOOD ? s.main : s.acc, 'print').hex; },
    check: function (s, api) {
      var out = [], z = MAGS[s.shape], mm;
      if (!typed(s)) { if (VED.soft(this, 'art', s, 150)) out.push(VED.SOFT); return out; }
      out = oddOnes(s); least = 1e9; magnet(onMag(s), api, z[0] * 100, z[1] * 100); mm = Math.round(least) / 10;
      if (mm < 1.8) out.push({ id: 'shape', near: true, level: 'warn', msg: 'Your smallest words are about ' + mm + ' mm tall, too small to read easily. Use fewer words' + (s.shape === '10 × 7 cm' ? '' : ', or the 10 × 7 cm size') + '.' });
      if ((s.look === TRADE || !bare(s, api)) && pale(api.file('logo'))) out.push({ id: 'logo', near: true, level: 'info', msg: 'A white logo shows on a coloured magnet: <button type="button" class="ved-link" data-set="look" data-v="' + FOOD + '">use the ' + FOOD + ' look</button>.' });
      return out;
    },
    meta: function (s) { return s.qty + ' magnets · ' + (s.shape === ROUND ? '8 cm round' : s.shape + ' · rounded corners'); },
    props: function (s, api) {
      var w = onMag(s), t = typed(s), c = function (k) { return t ? api.colour(s[k], 'print').name : ''; }, f = api.file('logo');
      return { 'Size of each': s.shape === ROUND ? 'Round, 8 cm across' : s.shape.replace('×', 'x') + ', corners rounded 5 mm', Design: s.what, Look: t ? s.look : '', 'Business name': t ? w.name + (w.inlogo && api.file('logo') ? ' (in the logo, not printed again)' : '') : '', 'One line': t ? w.line : '', Phone: t ? w.phone : '', Font: t ? fontsOf(MAGFONT[s.look], [!(w.inlogo && f), w.line, w.phone]) : '', 'Main colour': c('main'), 'Second colour': c('acc'), Made: 'Printed on magnetic sheet, cut to shape, all the same', 'Print size (mm)': t && !(f && !f.img) ? VED.printSize(MAGS[s.shape], s.shape === ROUND && '8 cm round') : '' };
    },
    /* our own layout at true size, 600 dots to the inch: the smallest words are about 2 mm. The round one is a square of colour, to be cut round */
    printFiles: function (s, api) {
      var f = api.file('logo'), z = MAGS[s.shape]; if (!typed(s) || (f && !f.img)) return [];
      return printOf(magnet(onMag(s), api, z[0] * 100, z[1] * 100), 100, f, z[0], z[1], 600, 'fridge-magnet-' + (s.shape === ROUND ? '8cm-round' : z.join('x') + 'cm'));
    },
    oneMag: oneMag,
    photoLabel: 'On a fridge', flatLabel: 'Flat, with sizes',
    /* a plain steel door, 26 px to a cm, and a shopping list (A6) to show how big it is */
    photo: function (s, api) {
      var z = MAGS[s.shape], K = 26, w = z[0] * K, h = z[1] * K, x = 262 - w / 2, y = 172 - h / 2, i, o = '', shade = s.shape === ROUND ? '<circle cx="' + (x + w / 2 + 2) + '" cy="' + (y + h / 2 + 5) + '" r="' + w / 2 + '"' : '<rect x="' + (x + 2) + '" y="' + (y + 5) + '" width="' + w + '" height="' + h + '" rx="13"';
      for (i = 0; i < 9; i++) o += '<path d="M150 ' + (186 + i * 26) + 'H374" stroke="#9DB4CC" stroke-width="1.4"/>';
      return '<svg viewBox="0 0 600 400" role="img" aria-label="Your magnet on a fridge">' + DEFS + '<rect width="600" height="400" fill="#A9C3BE"/><rect width="600" height="400" fill="url(#vedsh)" opacity=".55"/><path d="M0 30H600" stroke="#2A3A3C" stroke-width="6"/><path d="M0 34.5H600" stroke="#fff" stroke-width="2" opacity=".5"/>' +
        '<g transform="rotate(-1.6 262 150)"><rect x="129" y="138" width="273" height="385" fill="#000" opacity=".28" filter="url(#vedso)"/><rect x="126" y="132" width="273" height="385" fill="#FBFAF4"/><path d="M168 132V400" stroke="#E2A5A5" stroke-width="1.6"/>' + o + '</g>' +
        '<rect x="520" y="84" width="40" height="330" rx="16" fill="#0A121D" opacity=".32" filter="url(#vedso)"/><rect x="514" y="76" width="40" height="340" rx="16" fill="#D5DBE2"/><rect x="520" y="82" width="10" height="330" rx="5" fill="#fff" opacity=".75"/><rect x="541" y="82" width="8" height="330" rx="4" fill="#7E8997" opacity=".5"/>' +
        shade + ' fill="#0A121D" opacity=".45" filter="url(#vedso)"/>' + oneMag(s, api, x, y, K, 'vedfg') + D.strip((s.shape === ROUND ? '8 CM ROUND' : s.shape.toUpperCase()) + ' ON A FRIDGE DOOR, TO SCALE') + '</svg>';
    },
    draw: function (s, api) {
      var z = MAGS[s.shape], r = D.box(z[0], z[1], 330, 256, 322, 172);
      return D.frame(false) + (s.shape === ROUND ? '<circle cx="' + (r.x + r.w / 2 + 3) + '" cy="' + (r.y + r.h / 2 + 5) + '" r="' + r.w / 2 + '"' : '<rect x="' + (r.x + 3) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" rx="' + r.k / 2 + '"') + ' fill="rgba(0,0,0,.4)"/>' + oneMag(s, api, r.x, r.y, r.k, 'vedff') +
        D.known(8, r.x - 24, r.y + r.h, r.k, ['coin']) + D.dimH(r.x, r.x + r.w, r.y + r.h + 20, z[0] + ' CM') + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, z[1] + ' CM') + D.note(s.qty + ' OF THESE', 384);
    }
  });
  ['magnetic-signs', 'vehicle-lettering', 'fridge-magnets'].forEach(VED.filled);
})(window.VED);
