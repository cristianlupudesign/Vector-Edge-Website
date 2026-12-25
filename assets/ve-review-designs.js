/* ============================================================
   VECTOR EDGE - REVIEW PLATE DESIGNS
   The plates themselves, drawn as SVG on a 480 x 480 box so the same
   artwork fills the big preview and the small tiles. The QR is real:
   qrcode-generator modules on white, four modules of quiet zone, always
   dark on white whatever the design, or it stops scanning.
   VERP.render(key, d) takes
     d = { headline, sub, foot, business, logo, shape, card, pale, qr, main, pop, icon, scan }
   shape = the logo's width over its height: its card is cut to fit it.
   card = the logo came on a coloured background: its card is that colour. pale = it is white or nearly, so it can't sit on white
   icon = a plate that opens something else than reviews: this picture takes the place of the stars. scan = it says "Scan to join"
   VERP.file(key, d, cm, art, name) makes the file we print from out of the same drawing.
   Editor logic: ve-review-plate.js.
   ============================================================ */
(function () {
  'use strict';
  var FONT = "Poppins,'Segoe UI',Arial,sans-serif", NAVY = '#16233D', GOLD = '#FFB400', ctx = null;

  function r(n) { return Math.round(n * 100) / 100; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  /* ---------- colour ---------- */
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(a, b, t) {
    var A = rgb(a), B = rgb(b), o = '#';
    for (var i = 0; i < 3; i++) o += ('0' + Math.round(A[i] + (B[i] - A[i]) * t).toString(16)).slice(-2);
    return o.toUpperCase();
  }
  function lum(h) {
    var c = rgb(h).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  /* everything a design needs, worked out from the two colours the customer picked */
  function paints(main, pop) {
    var ink = lum(main) > 0.42 ? NAVY : '#FFFFFF';
    return {
      main: main, pop: pop, ink: ink,
      star: contrast(pop, main) >= 1.8 ? pop : ink,            /* stars on the main colour */
      gold: contrast(pop, '#FFFFFF') >= 1.6 ? pop : GOLD,      /* stars on white */
      strong: contrast(main, '#FFFFFF') >= 3 ? main : NAVY,    /* the main colour as type on white */
      popInk: lum(pop) > 0.42 ? NAVY : '#FFFFFF',
      tint: mix(main, '#FFFFFF', 0.86),
      soft: lum(main) < 0.08 ? mix(pop, '#FFFFFF', 0.62) : mix(main, '#FFFFFF', 0.86),   /* a dark colour tints to grey, so lean on the second one */
      dark: lum(main) < 0.08,
      deep: mix(main, NAVY, 0.3),
      under: contrast(main, '#FFFFFF') >= 3 ? main : NAVY      /* what a white logo can sit on */
    };
  }

  /* ---------- type: measured with the real font, so words shrink before they ever squash ---------- */
  function measure(str, size, weight) {
    ctx = ctx || document.createElement('canvas').getContext('2d');
    ctx.font = weight + ' ' + size + "px Poppins,'Segoe UI',Arial,sans-serif";
    return ctx.measureText(str).width;
  }
  function tx(str, x, y, o) {
    str = String(str == null ? '' : str);
    if (!str) return '';
    var size = o.size, wt = o.w || 600, max = o.max, m = measure(str, size, wt);
    if (max && m > max) { size = Math.max(o.min || size * 0.55, size * max / m); m = measure(str, size, wt); }
    return '<text x="' + r(x) + '" y="' + r(y) + '" text-anchor="' + (o.a || 'middle') + '" font-family="' + FONT + '" font-size="' + r(size) + '" font-weight="' + wt + '" fill="' + o.fill + '"' +
      (o.o ? ' opacity="' + o.o + '"' : '') + (max && m > max ? ' textLength="' + r(max) + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(str) + '</text>';
  }
  /* cut = a word that is too long for a line goes on in the next one */
  function wrap(str, size, wt, max, cut) {
    var words = String(str).split(/\s+/), rows = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (cur && measure(t, size, wt) > max) { rows.push(cur); cur = words[i]; } else cur = t;
      while (cut && cur.length > 1 && measure(cur, size, wt) > max) {
        var n = cur.length - 1;
        while (n > 1 && measure(cur.slice(0, n), size, wt) > max) n--;
        if (/[\ud800-\udbff]$/.test(cur.slice(0, n))) n++;   /* not through the middle of an emoji */
        rows.push(cur.slice(0, n)); cur = cur.slice(n);
      }
    }
    if (cur) rows.push(cur);
    return rows;
  }
  /* a capital with an accent stands taller: more space from line to line, or it touches what is above it */
  function tall(str) { return /[A-Z][̀-ͯ]/.test(str.normalize('NFD')); }
  function lead(str, lh) { return tall(str) ? Math.max(1.3, lh) : lh; }
  function within(rows, size, wt, max) { return rows.every(function (t) { return measure(t, size, wt) <= max; }); }
  /* the biggest size, from o.size down, at which words fit o.n lines and a box o.max wide and o.h tall: { size, rows, cut }. A plate is 10 cm at least and
     480 units wide, so 12 units are capitals 1.7 mm tall. Before words get smaller than that, the ones that are too long are cut */
  function fit(str, o) {
    var wt = o.w || 600, lh = lead(str, o.lh || 1.16), F;
    for (var cut = 0; cut < 2; cut++) for (var size = o.size; size >= (cut ? 5 : Math.min(12, o.size * 0.8)); size -= 1) {
      F = { size: size, rows: wrap(str, size, wt, o.max, cut), cut: cut };
      if (F.rows.length <= o.n && F.rows.length * size * lh <= o.h && within(F.rows, size, wt, o.max)) return F;
    }
    return F;
  }
  /* two lines of about the same length, not one long and one short */
  function even(F, str, wt, max) {
    for (var t; (t = wrap(str, F.size, wt, max -= 4, F.cut)).length <= F.rows.length && within(t, F.size, wt, max);) F.rows = t;
    return F;
  }
  /* a paragraph: shrinks until it fits, sits centred in its box from o.top */
  function block(str, x, o) {
    if (!str) return '';
    var F = o.even ? even(fit(str, o), str, o.w || 600, o.max) : fit(str, o), lh = F.size * lead(str, o.lh || 1.16), y = o.top + (o.h - F.rows.length * lh) / 2 + F.size * (tall(str) ? 1 : 0.86);
    return F.rows.map(function (t, i) { return tx(t, x, y + i * lh, { size: F.size, w: o.w, fill: o.fill, a: o.a, max: o.max, o: o.o }); }).join('');
  }
  /* one line as long as it stays o.least or bigger, else two in the space from top to top + h */
  function line(str, x, y, o, top, h) {
    return !str || measure(str, o.least, o.w) <= o.max ? tx(str, x, y, o) : block(str, x, { top: top, h: h, n: 2, lh: 1.1, even: true, size: o.size, w: o.w, fill: o.fill, a: o.a, max: o.max });
  }
  /* the web address in its corner, or, too long for that, in the space along the bottom: far = { x, y, max, a, fill } */
  function foot(d, x, y, o, far) {
    var long = d.foot && measure(d.foot, 12, o.w) > o.max;
    return tx(d.foot, long ? far.x : x, long ? far.y : y, long ? { size: o.size, w: o.w, fill: far.fill || o.fill, a: far.a, max: far.max } : o);
  }
  /* the business name, its middle at cy: one line while that keeps it big, else two of about the same length, no bigger than o.two */
  function named(str, x, cy, o) {
    var one = o.size * Math.min(1, o.max / measure(str, o.size, 700)), F = { size: one, rows: [str] };
    if (one < Math.max(13, o.size * 0.6)) F = even(fit(str, { size: o.two, w: 700, max: o.max, n: 2, h: 99 }), str, 700, o.max);
    return F.rows.map(function (t, i) { return tx(t, x, cy + F.size * (0.357 + lead(str, 1.12) * (i - (F.rows.length - 1) / 2)), { size: F.size, w: 700, fill: o.fill, a: o.a }); }).join('');
  }

  /* ---------- parts ---------- */
  function rect(x, y, w, h, fill, rx, extra) { return '<rect x="' + r(x) + '" y="' + r(y) + '" width="' + r(w) + '" height="' + r(h) + '" fill="' + fill + '"' + (rx ? ' rx="' + r(rx) + '"' : '') + (extra || '') + '/>'; }
  function starPts(cx, cy, R) {
    var p = '';
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 5, b = a + Math.PI / 5;
      p += r(cx + R * Math.cos(a)) + ',' + r(cy + R * Math.sin(a)) + ' ' + r(cx + R * 0.5 * Math.cos(b)) + ',' + r(cy + R * 0.5 * Math.sin(b)) + ' ';
    }
    return p.trim();
  }
  /* soft, rounded points: friendlier than the sharp star */
  function star(cx, cy, R, fill, i) {
    return '<polygon class="rp-star" style="--i:' + (i || 0) + '" points="' + starPts(cx, cy, R * 0.86) + '" fill="' + fill + '" stroke="' + fill + '" stroke-width="' + r(R * 0.24) + '" stroke-linejoin="round"/>';
  }
  function stars(cx, cy, R, step, fill) {
    var s = '';
    for (var i = 0; i < 5; i++) s += star(cx + (i - 2) * step, cy, R, fill, i);
    return s;
  }
  /* the other plates: a picture on a round badge. 's' = drawn in lines, 'f' = filled, both on 24 x 24 */
  var ICON = {
    star: ['f', 'M12 2.8l2.8 6 6.5.8-4.8 4.4 1.3 6.5-5.8-3.2-5.8 3.2 1.3-6.5L2.7 9.6l6.5-.8z'],
    food: ['s', 'M6 3v7a3 3 0 0 0 6 0V3M9 3v18M18 21v-8h-3c0-5 1-8 3-10z'],
    list: ['s', 'M5.5 3h13v18h-13zM9 8h6M9 12h6M9 16h3.5'],
    day: ['s', 'M4 5.5h16v15H4zM4 10h16M8.5 3v4.5M15.5 3v4.5M9 15.2l2.2 2.2 4-4.2'],
    pay: ['s', 'M3 6h18v12H3zM3 10h18M7 15h4'],
    heart: ['f', 'M12 21s-8.5-5.4-8.5-11.3A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.5 2.7C20.5 15.6 12 21 12 21z'],
    web: ['s', 'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
    wifi: ['s', 'M3 9.5a14 14 0 0 1 18 0M6.5 13.2a9 9 0 0 1 11 0M10 16.8a4 4 0 0 1 4 0M12 20h.01']
  };
  function glyph(name, col) {
    var i = ICON[name] || ICON.web;
    return '<path d="' + i[1] + '" ' + (i[0] === 'f' ? 'fill="' + col + '"' : 'fill="none" stroke="' + col + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"') + '/>';
  }
  function icon(name, cx, cy, s, col) { return '<g transform="translate(' + r(cx - s / 2) + ' ' + r(cy - s / 2) + ') scale(' + Math.round(s / 24 * 1000) / 1000 + ')">' + glyph(name, col) + '</g>'; }
  function badge(name, cx, cy, R, fill, i) {
    return '<g class="rp-star" style="--i:' + (i || 0) + '"><circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(R) + '" fill="' + fill + '"/>' + icon(name, cx, cy, R * 1.2, lum(fill) > 0.42 ? NAVY : '#FFFFFF') + '</g>';
  }
  /* the row of stars, or the badge (big = its radius) with dots running out from it. left = it starts there, like the words under it */
  function mark(d, cx, cy, R, step, fill, big, left) {
    if (!d.icon) return stars(cx, cy, R, step, fill);
    var x = left ? left + big : cx, s = badge(d.icon, x, cy, big, fill, 2);
    for (var i = 1; i <= 3; i++) {
      var at = big * (0.95 + i * 0.5), dot = '" cy="' + r(cy) + '" r="' + r(big * (0.19 - i * 0.035)) + '" fill="' + fill + '"/>';
      s += '<circle cx="' + r(x + at) + dot + (left ? '' : '<circle cx="' + r(x - at) + dot);
    }
    return s;
  }
  /* the phone-tap mark: a dot and three waves */
  function waves(x, y, s, col) {
    var o = '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + r(s * 0.18) + '" fill="' + col + '"/>';
    for (var i = 1; i <= 3; i++) {
      var R = s * 0.34 * i;
      o += '<path class="rp-wave" style="--i:' + i + '" d="M' + r(x + R * 0.7) + ' ' + r(y - R * 0.71) + 'A' + r(R) + ' ' + r(R) + ' 0 0 1 ' + r(x + R * 0.7) + ' ' + r(y + R * 0.71) + '" fill="none" stroke="' + col + '" stroke-width="' + r(s * 0.15) + '" stroke-linecap="round"/>';
    }
    return o;
  }
  /* the camera's corners round a dot: for a code that has to be scanned */
  function corners(cx, cy, s, col) {
    var h = s / 2, k = s * 0.2, o = '';
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { o += 'M' + r(cx + c[0] * h) + ' ' + r(cy + c[1] * k) + 'V' + r(cy + c[1] * h) + 'H' + r(cx + c[0] * k); });
    return '<path d="' + o + '" fill="none" stroke="' + col + '" stroke-width="' + r(s * 0.13) + '" stroke-linecap="round" stroke-linejoin="round"/>' + rect(cx - s * 0.15, cy - s * 0.15, s * 0.3, s * 0.3, col, s * 0.05);
  }
  function tap(d, x, y, col, a, size) {
    size = size || 19;
    var label = d.scan ? 'Scan to join' : 'Tap or scan', tw = measure(label, size, 700), left = a === 'start' ? x : x - (tw + size * 1.7) / 2;
    return (d.scan ? corners(left + size * 0.55, y - size * 0.34, size, col) : waves(left + size * 0.2, y - size * 0.34, size * 0.92, col)) + tx(label, left + size * 1.7, y, { size: size, w: 700, fill: col, a: 'start' });
  }
  /* the code on its white card. No link yet = a frame that asks for one, never a code that looks real */
  function qr(x, y, s, d, rx) {
    var o = rect(x, y, s, s, '#FFFFFF', rx == null ? s * 0.09 : rx);
    if (!d.qr) {
      var p = s * 0.1;
      return o + '<rect x="' + r(x + p) + '" y="' + r(y + p) + '" width="' + r(s - p * 2) + '" height="' + r(s - p * 2) + '" rx="' + r(s * 0.05) + '" fill="#F3F5F9" stroke="#9AA6BC" stroke-width="2.5" stroke-dasharray="7 7"/>' +
        tx('Your QR code', x + s / 2, y + s / 2 - s * 0.02, { size: s * 0.1, w: 700, fill: NAVY, max: s * 0.72 }) +
        tx('appears here', x + s / 2, y + s / 2 + s * 0.1, { size: s * 0.1, w: 500, fill: '#55627A', max: s * 0.72 });
    }
    var n = d.qr.getModuleCount(), c = s / (n + 8), px = x + c * 4, py = y + c * 4, path = '';
    for (var row = 0; row < n; row++) {
      for (var col = 0; col < n; col++) {
        if (!d.qr.isDark(row, col)) continue;
        var run = 1;
        while (col + run < n && d.qr.isDark(row, col + run)) run++;
        path += 'M' + r(px + col * c) + ' ' + r(py + row * c) + 'h' + r(run * c) + 'v' + r(c) + 'h-' + r(run * c) + 'z';
        col += run - 1;
      }
    }
    return o + '<path class="rp-code" data-at="' + [px, py, c].join(' ') + '" d="' + path + '" fill="#0F1830" shape-rendering="crispEdges"/>';
  }
  /* uploaded logo, else the business name, else a faint prompt that does not print. chip = it sits on the main colour, so it
     gets a white card; a white logo is the other way round. left = it starts there, like the words under it. A name has more room
     than a logo: max wide, and on two lines no bigger than two */
  function logo(d, cx, cy, w, h, ink, chip, left, max, two) {
    if (d.logo) {
      if (d.shape) { w = Math.min(w, h * d.shape); if (left) cx = left + (chip ? 12 : 0) + w / 2; }
      var under = paints(d.main, d.pop).under, card = d.card || (!d.pale ? (chip ? '#FFFFFF' : '') : chip && under === d.main ? '' : under);
      return (card ? rect(cx - w / 2 - 12, cy - h / 2 - 8, w + 24, h + 16, card, 16) : '') +
        '<image href="' + d.logo + '" xlink:href="' + d.logo + '" x="' + r(cx - w / 2) + '" y="' + r(cy - h / 2) + '" width="' + r(w) + '" height="' + r(h) + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    var name = (d.business || '').trim();
    if (name) return named(name, left || cx, cy, { size: h * 0.56, two: two, max: max, fill: ink, a: left ? 'start' : 'middle' });
    return d.print ? '' : tx('Your business', left || cx, cy + h * 0.2, { size: h * 0.56, w: 700, fill: ink, a: left ? 'start' : 'middle', max: w, min: 12, o: 0.6 });
  }
  function initials(name) {
    var w = String(name || '').trim().split(/\s+/).filter(function (x) { return !/^(&|\+|-|–|and|of)$/i.test(x); });
    return ((w[0] || '').charAt(0) + (w[1] || '').charAt(0)).toUpperCase();
  }

  /* ---------- the designs ---------- */
  var DESIGNS = [
    { key: 'stars', label: 'Big stars', other: 'Big picture', draw: function (d, k) {
      return rect(0, 0, 480, 480, k.main) + '<circle cx="470" cy="10" r="150" fill="' + k.deep + '" opacity=".5"/><circle cx="0" cy="480" r="120" fill="' + k.deep + '" opacity=".5"/>' +
        logo(d, 240, 41, 260, 42, k.ink, true, 0, 424, 22) +
        mark(d, 240, d.icon ? 114 : 112, 34, 84, k.star, 35) +
        block(d.headline, 240, { top: 152, h: 76, size: 40, w: 800, fill: k.ink, max: 424, n: 2, a: 'middle', lh: 1.1 }) +
        qr(36, 240, 204, d, 24) +
        block(d.sub, 262, { top: 244, h: 112, size: 19, w: 500, fill: k.ink, max: 186, n: 4, a: 'start', lh: 1.26 }) +
        tap(d, 262, 392, k.ink, 'start', 21) +
        foot(d, 262, 432, { size: 14, w: 600, fill: k.ink, a: 'start', max: 186 }, { x: 240, y: 466, max: 424 });
    } },
    { key: 'bubble', label: 'Speech bubble', draw: function (d, k) {
      return rect(0, 0, 480, 480, k.main) +
        '<path d="M70 24H410a44 44 0 0 1 44 44V300a44 44 0 0 1-44 44H176L92 424q-8 7-10-4L74 344h-4a44 44 0 0 1-44-44V68a44 44 0 0 1 44-44Z" fill="#FFFFFF"/>' +
        block(d.headline, 54, { top: 48, h: 146, size: 38, w: 800, fill: k.strong, max: 186, n: 4, a: 'start', lh: 1.1 }) +
        mark(d, 129, 216, 14, 31, k.gold, 20, 54) +
        block(d.sub, 54, { top: 240, h: 76, size: 15, w: 500, fill: '#46536B', max: 186, n: 3, a: 'start', lh: 1.28 }) +
        qr(250, 48, 186, d, 16) +
        tap(d, 343, 268, k.strong, 'middle', 18) +
        foot(d, 343, 306, { size: 13, w: 600, fill: '#46536B', max: 186 }, { x: 245, y: 333, max: 372 }) +
        logo(d, 310, 414, 280, d.logo && d.shape < 1.4 ? 88 : 60, k.ink, true, 0, 280, 28);
    } },
    { key: 'blocks', label: 'Colour blocks', draw: function (d, k) {
      return rect(0, 0, 480, 200, k.main) + rect(0, 200, 176, 280, k.pop) + rect(176, 200, 304, 280, '#FFFFFF') +
        logo(d, 154, 33, 244, 34, k.ink, true, 32, d.icon ? 350 : 416, 18) +
        block(d.headline, 32, { top: 58, h: 106, size: 46, w: 800, fill: k.ink, max: 416, n: 2, a: 'start', lh: 1.06 }) +
        (d.icon ? badge(d.icon, 422, 42, 25, k.star, 2) : stars(94, 178, 11, 26, k.star)) +
        (d.scan ? corners(56, 262, 54, k.popInk) : waves(66, 262, 42, k.popInk)) +
        tx(d.scan ? 'Scan' : 'Tap', 28, 348, { size: 38, w: 800, fill: k.popInk, a: 'start' }) +
        tx(d.scan ? 'to join' : 'or scan', 28, 384, { size: 28, w: 700, fill: k.popInk, a: 'start' }) +
        block(d.sub, 28, { top: 396, h: 66, size: 13, w: 600, fill: k.popInk, max: 130, n: 4, a: 'start', lh: 1.25 }) +
        (d.icon ? line(d.foot, 32, 184, { size: 14, w: 600, fill: k.ink, a: 'start', max: 416, least: 11 }, 167, 29) : line(d.foot, 448, 183, { size: 14, w: 600, fill: k.ink, a: 'end', max: 276, least: 11 }, 167, 29)) +
        qr(200, 224, 256, d, 12);
    } },
    { key: 'card', label: 'Soft card', draw: function (d, k) {
      var name = (d.business || '').trim(), pill = Math.max(112, Math.min(204, 76 * (d.shape || 9)) + 36), two = measure(name, 12, 600) > 372, cy = two ? 70 : 77;   /* a very wide name takes two lines, and the circle makes room */
      return rect(0, 0, 480, 480, k.soft) + '<circle cx="60" cy="60" r="110" fill="' + k.main + '" opacity=".14"/><circle cx="440" cy="430" r="130" fill="' + k.main + '" opacity=".14"/>' +
        rect(40, 88, 400, 362, k.main, 34, ' opacity=".14" transform="translate(0 8)"') + rect(40, 80, 400, 362, '#FFFFFF', 34) +
        /* a logo gets a pill: a wide one would be lost in the circle */
        (d.logo ? rect(240 - pill / 2, 26, pill, 104, d.card || (d.pale ? k.under : '#FFFFFF'), 34, ' stroke="' + k.main + '" stroke-width="5"') + logo(d, 240, 78, 204, 76, k.strong, false)
          : '<circle cx="240" cy="' + cy + '" r="' + (two ? 44 : 56) + '" fill="#FFFFFF" stroke="' + k.main + '" stroke-width="5"/>' + (d.icon && !initials(name) ? icon(d.icon, 240, cy, 58, k.strong) : tx(initials(name) || '★', 240, cy + (two ? 12 : 16), { size: two ? 33 : 42, w: 800, fill: k.strong, max: 88 }))) +
        (d.logo ? '' : two ? block(name, 240, { top: 117, h: 37, size: 16, w: 600, fill: '#46536B', max: 372, n: 2, lh: 1.12, even: true }) : tx(name, 240, 152, { size: 16, w: 600, fill: '#46536B', max: 372 })) +
        block(d.headline, 240, { top: 156, h: 40, size: 31, w: 800, fill: k.strong, max: 360, n: 2, a: 'middle', lh: 1.12, even: true }) +
        line(d.sub, 240, 216, { size: 15, w: 500, fill: '#46536B', max: 372, least: 13 }, 196, 29) +
        qr(160, 226, 160, d, 10) +
        mark(d, 240, 402, 10, 25, k.gold, 13) +
        tx(d.foot, 240, 466, { size: 13, w: 600, fill: k.strong, max: 400 }) +
        tap(d, 240, 432, k.strong, 'middle', 15);
    } },
    { key: 'smile', label: 'Big smile', draw: function (d, k) {
      return rect(0, 0, 480, 480, k.main) +
        line(d.headline, 240, 58, { size: 38, w: 800, fill: k.ink, max: 430, least: 24 }, 14, 53) +
        line(d.sub, 240, 88, { size: 16, w: 500, fill: k.ink, max: 420, least: 13 }, 69, 34) +
        (d.icon ? badge(d.icon, 78, 190, 42, k.star, 1) + badge(d.icon, 402, 190, 42, k.star, 3) : star(78, 190, 44, k.star, 1) + star(402, 190, 44, k.star, 3)) +
        qr(144, 108, 192, d, 18) +
        '<path d="M50 268Q240 508 430 268" fill="none" stroke="' + k.star + '" stroke-width="20" stroke-linecap="round"/>' +
        tap(d, 240, 346, k.ink, 'middle', 21) +
        logo(d, 240, d.foot ? 428 : 438, 280, d.foot ? (d.logo ? 32 : 40) : 48, k.ink, true, 0, 420, 22) +
        tx(d.foot, 240, 467, { size: 12, w: 600, fill: k.ink, max: 420 });
    } },
    { key: 'ripple', label: 'Ripple', draw: function (d, k) {
      /* dark colours flip: the plate goes dark and the ripples take the second colour */
      var rings = '', ground = k.dark ? k.main : k.tint, wave = k.dark ? k.pop : k.main, type = k.dark ? '#FFFFFF' : k.strong;
      [300, 232, 164].forEach(function (R, i) { rings += '<circle class="rp-ring" style="--i:' + i + '" cx="342" cy="342" r="' + R + '" fill="' + wave + '" opacity="' + (k.dark ? 0.1 + i * 0.07 : 0.13 + i * 0.1) + '"/>'; });
      return rect(0, 0, 480, 480, ground) + rings +
        logo(d, 152, 48, 236, 42, type, k.dark, 34, 412, 21) +
        block(d.headline, 34, { top: 84, h: 136, size: 40, w: 800, fill: type, max: 260, n: 3, a: 'start', lh: 1.08 }) +
        mark(d, 112, d.icon ? 243 : 240, 13, 33, k.dark ? k.star : k.gold, 19, 34) +
        tap(d, 34, 298, type, 'start', 20) +
        block(d.sub, 34, { top: 312, h: 96, size: 15, w: 500, fill: k.dark ? '#FFFFFF' : NAVY, max: 182, n: 4, a: 'start', lh: 1.28 }) +
        foot(d, 34, 448, { size: 13, w: 700, fill: type, a: 'start', max: 190 }, { x: 34, y: 468, max: 412, a: 'start', fill: k.dark ? '#FFFFFF' : NAVY }) +
        qr(232, 232, 216, d, 24);
    } },
    { key: 'clean', label: 'Clean', draw: function (d, k) {
      return rect(0, 0, 480, 480, '#FFFFFF') + rect(0, 0, 480, 14, k.main) +
        logo(d, 240, 62, 300, 56, k.strong, false, 0, 420, 28) +
        mark(d, 240, 118, 13, 32, k.gold, 19) +
        line(d.headline, 240, 170, { size: 32, w: 800, fill: NAVY, max: 420, least: 17 }, 138, 42) +
        line(d.sub, 240, 198, { size: 15, w: 500, fill: '#46536B', max: 420, least: 12 }, 180, 28) +
        rect(142, 212, 196, 196, '#FFFFFF', 18, ' stroke="#E2E6EE" stroke-width="2"') + qr(146, 216, 188, d, 16) +
        tap(d, 240, 442, k.strong, 'middle', 18) +
        tx(d.foot, 240, 466, { size: 12, w: 600, fill: '#46536B', max: 400 });
    } }
  ];

  /* ---------- the file we print from ----------
     The same drawing on a canvas, so it can't differ from the picture they checked: true size with 3 mm more all round, dpi dots to the inch. A colour
     that runs to the edge of the plate runs on to the edge of the file. The code is black on white, and every square of it starts and ends on a whole
     dot: half a dot would print grey and blur it. Words are drawn at their full size, not scaled up. art(px) gives the logo as a picture, px dots wide or as near as it comes */
  var OVER = 3;
  function paint(key, d, cm, dpi, art) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), box = document.createElement('div'), k = cm / 480 * dpi / 2.54, off = OVER / 25.4 * dpi, side = Math.round((cm * 10 + OVER * 2) / 25.4 * dpi), whole = false;
    var at = function (v) { return Math.round(off + v * k); }, plain = function () { x.setTransform(1, 0, 0, 1, 0, 0); };
    var put = function (e) {
      if (e.nodeType !== 1) return;
      var t = e.nodeName, n = function (a) { return +e.getAttribute(a) || 0; }, X = n('x'), Y = n('y'), W = n('width'), H = n('height'), R = n('rx'), C = n('r'), move = e.getAttribute('transform'), i, j, m, q;
      x.save(); x.globalAlpha *= +(e.getAttribute('opacity') || 1); x.fillStyle = e.getAttribute('fill') || '#000000';
      if (move) move.replace(/(\w+)\(([-.\d]+) ?([-.\d]*)\)/g, function (all, how, a, b) { if (how === 'scale') x.scale(+a, +a); else x.translate(+a, +b); });
      if (t === 'g') for (i = 0; i < e.childNodes.length; i++) put(e.childNodes[i]);
      else if (t === 'text') {
        x.setTransform(1, 0, 0, 1, off + X * k, off + Y * k); x.font = e.getAttribute('font-weight') + ' ' + n('font-size') * k + 'px ' + FONT;
        x.textAlign = { start: 'left', end: 'right' }[e.getAttribute('text-anchor')] || 'center';
        if (n('textLength')) x.scale(n('textLength') * k / x.measureText(e.textContent).width, 1);
        x.fillText(e.textContent, 0, 0);
      } else if (t === 'image') { q = art(Math.min(W, H * (d.shape || 1)) * k); m = Math.min(W / q.width, H / q.height); x.drawImage(q, X + (W - q.width * m) / 2, Y + (H - q.height * m) / 2, q.width * m, q.height * m); }
      else if (e.getAttribute('data-at')) {
        q = e.getAttribute('data-at').split(' ').map(Number); plain(); x.fillStyle = '#000000'; m = d.qr.getModuleCount();
        for (i = 0; i < m; i++) for (j = 0; j < m; j++) if (d.qr.isDark(i, j)) x.fillRect(at(q[0] + j * q[2]), at(q[1] + i * q[2]), at(q[0] + (j + 1) * q[2]) - at(q[0] + j * q[2]), at(q[1] + (i + 1) * q[2]) - at(q[1] + i * q[2]));
        /* the corner of the code is black, white, black. A phone short of memory gives an empty picture and says nothing, and a browser that hides what it draws gives noise */
        whole = [0, 1, 2].every(function (i) { var p = x.getImageData(at(q[0] + (i + 0.5) * q[2]), at(q[1] + (i + 0.5) * q[2]), 1, 1).data; return p[3] > 200 && (i === 1 ? p[0] > 200 : p[0] < 60); });
      } else if (t === 'rect' && !R && !move) {
        plain(); i = X > 0 ? at(X) : 0; j = Y > 0 ? at(Y) : 0;
        x.fillRect(i, j, (X + W < 480 ? at(X + W) : side) - i, (Y + H < 480 ? at(Y + H) : side) - j);
      } else {
        m = new Path2D(t === 'path' ? e.getAttribute('d') : t === 'polygon' ? 'M' + e.getAttribute('points') + 'z' : t === 'circle' ? 'M' + (n('cx') - C) + ' ' + n('cy') + 'a' + [C, C, 0, 1, 0, C * 2, 0] + 'a' + [C, C, 0, 1, 0, -C * 2, 0] + 'z'
          : 'M' + (X + R) + ' ' + Y + 'h' + (W - R * 2) + 'a' + [R, R, 0, 0, 1, R, R] + 'v' + (H - R * 2) + 'a' + [R, R, 0, 0, 1, -R, R] + 'h' + (R * 2 - W) + 'a' + [R, R, 0, 0, 1, -R, -R] + 'v' + (R * 2 - H) + 'a' + [R, R, 0, 0, 1, R, -R] + 'z');
        if (e.getAttribute('fill') !== 'none') x.fill(m);
        if (n('stroke-width')) { x.strokeStyle = e.getAttribute('stroke'); x.lineWidth = n('stroke-width'); x.lineCap = e.getAttribute('stroke-linecap') || 'butt'; x.lineJoin = e.getAttribute('stroke-linejoin') || 'miter'; x.stroke(m); }
      }
      x.restore();
    };
    c.width = c.height = side; x.imageSmoothingQuality = 'high'; x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, side, side); x.setTransform(k, 0, 0, k, off, off);
    box.innerHTML = VERP.render(key, Object.assign({}, d, { print: true }));
    [].forEach.call(box.firstChild.childNodes, put);
    return whole ? c : null;
  }
  /* a PNG: no colour next to the edges of the code, as a JPG has. A browser leaves the dots to the inch out, so they are put in after its header, and it
     opens at its real size. Made in one go: toBlob waits for a quiet moment, and the button would keep them waiting */
  function png(c, dpi, name) {
    var b = atob(c.toDataURL('image/png').split(',')[1]), a = new Uint8Array(b.length), p = new Uint8Array(21), v = new DataView(p.buffer), n = -1, i, j, per = Math.round(dpi / 0.0254);
    if (b.length < 999) throw 0;
    for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    c.width = c.height = 0;   /* phones are slow to give the memory back */
    v.setUint32(0, 9); p.set([112, 72, 89, 115], 4); v.setUint32(8, per); v.setUint32(12, per); p[16] = 1;
    for (i = 4; i < 17; i++) { n ^= p[i]; for (j = 0; j < 8; j++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; }
    v.setUint32(17, ~n >>> 0);
    return new File([a.subarray(0, 33), p, a.subarray(33)], name + '.png', { type: 'image/png' });
  }
  /* 300 dots to the inch, or fewer when the phone can't hold a picture that big: then the file's name says how many. null = it can't at all */
  function file(key, d, cm, art, name) {
    for (var dpi = 300, c; dpi > 140; dpi = Math.round(dpi * 0.7)) {
      try { if ((c = paint(key, d, cm, dpi, art))) return png(c, dpi, name + (dpi < 300 ? '-' + dpi + '-dots-to-the-inch' : '')); } catch (e) {}
    }
    return null;
  }

  function find(key) {
    for (var i = 0; i < DESIGNS.length; i++) if (DESIGNS[i].key === key) return DESIGNS[i];
    return DESIGNS[0];
  }
  window.VERP = {
    DESIGNS: DESIGNS,
    find: find,
    file: file,
    OVER: OVER,
    /* what a look is called: 'Big stars' has none on a menu plate */
    label: function (key, plain) { var x = find(key); return plain && x.other || x.label; },
    icon: function (name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + glyph(name, 'currentColor') + '</svg>'; },
    render: function (key, d) {
      return '<svg viewBox="0 0 480 480" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="letter-spacing:0" aria-hidden="true">' + find(key).draw(d, paints(d.main, d.pop)) + '</svg>';
    }
  };
})();
