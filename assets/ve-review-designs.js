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
  function wrap(str, size, wt, max) {
    var words = String(str).split(/\s+/), rows = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (cur && measure(t, size, wt) > max) { rows.push(cur); cur = words[i]; } else cur = t;
    }
    if (cur) rows.push(cur);
    return rows;
  }
  /* a paragraph: shrinks until it fits o.n lines and the box, sits centred in it from o.top, o.h tall */
  function block(str, x, o) {
    if (!str) return '';
    var size = o.size, wt = o.w || 600, min = size * 0.6, leading = o.lh || 1.16, rows = wrap(str, size, wt, o.max);
    while ((rows.length > o.n || rows.length * size * leading > o.h) && size > min) { size -= 1; rows = wrap(str, size, wt, o.max); }
    if (rows.length > o.n) rows = rows.slice(0, o.n - 1).concat(rows.slice(o.n - 1).join(' '));
    var lh = size * leading, y = o.top + (o.h - rows.length * lh) / 2 + size * 0.86, s = '';
    for (var i = 0; i < rows.length; i++) s += tx(rows[i], x, y + i * lh, { size: size, w: wt, fill: o.fill, a: o.a, max: o.max, o: o.o });
    return s;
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
    return o + '<path class="rp-code" d="' + path + '" fill="#0F1830" shape-rendering="crispEdges"/>';
  }
  /* uploaded logo, else the business name, else a faint prompt that does not print. chip = it sits on the main colour, so it
     gets a white card; a white logo is the other way round. left = it starts there, like the words under it */
  function logo(d, cx, cy, w, h, ink, chip, left) {
    if (d.logo) {
      if (d.shape) { w = Math.min(w, h * d.shape); if (left) cx = left + (chip ? 12 : 0) + w / 2; }
      var under = paints(d.main, d.pop).under, card = d.card || (!d.pale ? (chip ? '#FFFFFF' : '') : chip && under === d.main ? '' : under);
      return (card ? rect(cx - w / 2 - 12, cy - h / 2 - 8, w + 24, h + 16, card, 16) : '') +
        '<image href="' + d.logo + '" xlink:href="' + d.logo + '" x="' + r(cx - w / 2) + '" y="' + r(cy - h / 2) + '" width="' + r(w) + '" height="' + r(h) + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    var name = (d.business || '').trim();
    return tx(name || 'Your business', left || cx, cy + h * 0.2, { size: h * 0.56, w: 700, fill: ink, a: left ? 'start' : 'middle', max: w, min: 12, o: name ? 0 : 0.6 });
  }
  function initials(name) {
    var w = String(name || '').trim().split(/\s+/).filter(function (x) { return !/^(&|\+|-|–|and|of)$/i.test(x); });
    return ((w[0] || '').charAt(0) + (w[1] || '').charAt(0)).toUpperCase();
  }

  /* ---------- the designs ---------- */
  var DESIGNS = [
    { key: 'stars', label: 'Big stars', other: 'Big picture', draw: function (d, k) {
      return rect(0, 0, 480, 480, k.main) + '<circle cx="470" cy="10" r="150" fill="' + k.deep + '" opacity=".5"/><circle cx="0" cy="480" r="120" fill="' + k.deep + '" opacity=".5"/>' +
        logo(d, 240, 41, 260, 42, k.ink, true) +
        mark(d, 240, d.icon ? 114 : 112, 34, 84, k.star, 35) +
        block(d.headline, 240, { top: 152, h: 76, size: 40, w: 800, fill: k.ink, max: 424, n: 2, a: 'middle', lh: 1.1 }) +
        qr(36, 240, 204, d, 24) +
        block(d.sub, 262, { top: 244, h: 112, size: 19, w: 500, fill: k.ink, max: 186, n: 4, a: 'start', lh: 1.26 }) +
        tap(d, 262, 392, k.ink, 'start', 21) +
        tx(d.foot, 262, 432, { size: 14, w: 600, fill: k.ink, a: 'start', max: 186 });
    } },
    { key: 'bubble', label: 'Speech bubble', draw: function (d, k) {
      return rect(0, 0, 480, 480, k.main) +
        '<path d="M70 24H410a44 44 0 0 1 44 44V300a44 44 0 0 1-44 44H176L92 424q-8 7-10-4L74 344h-4a44 44 0 0 1-44-44V68a44 44 0 0 1 44-44Z" fill="#FFFFFF"/>' +
        block(d.headline, 54, { top: 48, h: 146, size: 38, w: 800, fill: k.strong, max: 186, n: 4, a: 'start', lh: 1.1 }) +
        mark(d, 129, 216, 14, 31, k.gold, 20, 54) +
        block(d.sub, 54, { top: 240, h: 84, size: 15, w: 500, fill: '#46536B', max: 186, n: 3, a: 'start', lh: 1.28 }) +
        qr(250, 48, 186, d, 16) +
        tap(d, 343, 268, k.strong, 'middle', 18) +
        tx(d.foot, 343, 306, { size: 13, w: 600, fill: '#46536B', max: 186 }) +
        logo(d, 310, 414, 280, d.logo && d.shape < 1.4 ? 88 : 60, k.ink, true);
    } },
    { key: 'blocks', label: 'Colour blocks', draw: function (d, k) {
      return rect(0, 0, 480, 200, k.main) + rect(0, 200, 176, 280, k.pop) + rect(176, 200, 304, 280, '#FFFFFF') +
        logo(d, 154, 33, 244, 34, k.ink, true, 32) +
        block(d.headline, 32, { top: 58, h: 106, size: 46, w: 800, fill: k.ink, max: 416, n: 2, a: 'start', lh: 1.06 }) +
        (d.icon ? badge(d.icon, 422, 42, 25, k.star, 2) : stars(94, 178, 11, 26, k.star)) +
        (d.scan ? corners(56, 262, 54, k.popInk) : waves(66, 262, 42, k.popInk)) +
        tx(d.scan ? 'Scan' : 'Tap', 28, 348, { size: 38, w: 800, fill: k.popInk, a: 'start' }) +
        tx(d.scan ? 'to join' : 'or scan', 28, 384, { size: 28, w: 700, fill: k.popInk, a: 'start' }) +
        block(d.foot || d.sub, 28, { top: 396, h: 66, size: 13, w: 600, fill: k.popInk, max: 130, n: 3, a: 'start', lh: 1.25 }) +
        qr(200, 224, 256, d, 12);
    } },
    { key: 'card', label: 'Soft card', draw: function (d, k) {
      var name = (d.business || '').trim(), pill = Math.max(112, Math.min(204, 76 * (d.shape || 9)) + 36);
      return rect(0, 0, 480, 480, k.soft) + '<circle cx="60" cy="60" r="110" fill="' + k.main + '" opacity=".14"/><circle cx="440" cy="430" r="130" fill="' + k.main + '" opacity=".14"/>' +
        rect(40, 88, 400, 362, k.main, 34, ' opacity=".14" transform="translate(0 8)"') + rect(40, 80, 400, 362, '#FFFFFF', 34) +
        /* a logo gets a pill: a wide one would be lost in the circle */
        (d.logo ? rect(240 - pill / 2, 26, pill, 104, d.card || (d.pale ? k.under : '#FFFFFF'), 34, ' stroke="' + k.main + '" stroke-width="5"') + logo(d, 240, 78, 204, 76, k.strong, false)
          : '<circle cx="240" cy="80" r="56" fill="#FFFFFF" stroke="' + k.main + '" stroke-width="5"/>' + (d.icon && !initials(name) ? icon(d.icon, 240, 80, 58, k.strong) : tx(initials(name) || '★', 240, 96, { size: 42, w: 800, fill: k.strong }))) +
        tx(d.logo ? '' : name, 240, 152, { size: 16, w: 600, fill: '#46536B', max: 340 }) +
        block(d.headline, 240, { top: 154, h: 44, size: 31, w: 800, fill: k.strong, max: 360, n: 1, a: 'middle' }) +
        tx(d.sub, 240, 216, { size: 15, w: 500, fill: '#46536B', max: 360 }) +
        qr(160, 226, 160, d, 10) +
        mark(d, 240, 402, 10, 25, k.gold, 13) +
        tx(d.foot, 240, 466, { size: 13, w: 600, fill: k.strong, max: 400 }) +
        tap(d, 240, 432, k.strong, 'middle', 15);
    } },
    { key: 'smile', label: 'Big smile', draw: function (d, k) {
      return rect(0, 0, 480, 480, k.main) +
        tx(d.headline, 240, 58, { size: 38, w: 800, fill: k.ink, max: 430, min: 18 }) +
        tx(d.sub, 240, 88, { size: 16, w: 500, fill: k.ink, max: 420 }) +
        (d.icon ? badge(d.icon, 78, 190, 42, k.star, 1) + badge(d.icon, 402, 190, 42, k.star, 3) : star(78, 190, 44, k.star, 1) + star(402, 190, 44, k.star, 3)) +
        qr(144, 108, 192, d, 18) +
        '<path d="M50 268Q240 508 430 268" fill="none" stroke="' + k.star + '" stroke-width="20" stroke-linecap="round"/>' +
        tap(d, 240, 346, k.ink, 'middle', 21) +
        logo(d, 240, d.foot ? 428 : 438, 280, d.foot ? 40 : 48, k.ink, true) +
        tx(d.foot, 240, 470, { size: 12, w: 600, fill: k.ink, max: 300 });
    } },
    { key: 'ripple', label: 'Ripple', draw: function (d, k) {
      /* dark colours flip: the plate goes dark and the ripples take the second colour */
      var rings = '', ground = k.dark ? k.main : k.tint, wave = k.dark ? k.pop : k.main, type = k.dark ? '#FFFFFF' : k.strong;
      [300, 232, 164].forEach(function (R, i) { rings += '<circle class="rp-ring" style="--i:' + i + '" cx="342" cy="342" r="' + R + '" fill="' + wave + '" opacity="' + (k.dark ? 0.1 + i * 0.07 : 0.13 + i * 0.1) + '"/>'; });
      return rect(0, 0, 480, 480, ground) + rings +
        logo(d, 152, 48, 236, 42, type, k.dark, 34) +
        block(d.headline, 34, { top: 84, h: 136, size: 40, w: 800, fill: type, max: 260, n: 3, a: 'start', lh: 1.08 }) +
        mark(d, 112, d.icon ? 243 : 240, 13, 33, k.dark ? k.star : k.gold, 19, 34) +
        tap(d, 34, 298, type, 'start', 20) +
        block(d.sub, 34, { top: 312, h: 96, size: 15, w: 500, fill: k.dark ? '#FFFFFF' : NAVY, max: 182, n: 4, a: 'start', lh: 1.28 }) +
        tx(d.foot, 34, 448, { size: 13, w: 700, fill: type, a: 'start', max: 190 }) +
        qr(232, 232, 216, d, 24);
    } },
    { key: 'clean', label: 'Clean', draw: function (d, k) {
      return rect(0, 0, 480, 480, '#FFFFFF') + rect(0, 0, 480, 14, k.main) +
        logo(d, 240, 62, 300, 56, k.strong, false) +
        mark(d, 240, 118, 13, 32, k.gold, 19) +
        tx(d.headline, 240, 170, { size: 32, w: 800, fill: NAVY, max: 420, min: 16 }) +
        tx(d.sub, 240, 198, { size: 15, w: 500, fill: '#46536B', max: 400 }) +
        rect(142, 212, 196, 196, '#FFFFFF', 18, ' stroke="#E2E6EE" stroke-width="2"') + qr(146, 216, 188, d, 16) +
        tap(d, 240, 442, k.strong, 'middle', 18) +
        tx(d.foot, 240, 466, { size: 12, w: 600, fill: '#46536B', max: 400 });
    } }
  ];

  function find(key) {
    for (var i = 0; i < DESIGNS.length; i++) if (DESIGNS[i].key === key) return DESIGNS[i];
    return DESIGNS[0];
  }
  window.VERP = {
    DESIGNS: DESIGNS,
    find: find,
    /* what a look is called: 'Big stars' has none on a menu plate */
    label: function (key, plain) { var x = find(key); return plain && x.other || x.label; },
    icon: function (name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + glyph(name, 'currentColor') + '</svg>'; },
    render: function (key, d) {
      return '<svg viewBox="0 0 480 480" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true">' + find(key).draw(d, paints(d.main, d.pop)) + '</svg>';
    }
  };
})();
