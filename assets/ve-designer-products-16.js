/* ============================================================
   VECTOR EDGE - BOARDS WITH YOUR OWN WORDS
   site-boards: a firm's name and number for a fence.
   price-lists: a barber's, salon's or café's prices.
   show-boards: a car or a bike with its facts and its story.
   One drawing, two uses: a design is a list of parts in cm. svg() puts them in the preview, jpg() paints
   the same list at true size for the file we print from, so what they saw is what we print.
   Load after ve-designer-products-7.js (the phone and website rules live there).
   ============================================================ */
(function () {
  'use strict';
  var VED = window.VED, D = VED.D, esc = D.esc, G = 'Signs and boards', WHITE = '#FFFFFF', DARK = '#111418';

  /* ---------- the parts ---------- */
  var box = function (x, y, w, h, f, r) { return { t: 'box', x: x, y: y, w: w, h: h, f: f, r: r || 0 }; };
  var path = function (d, f, s, sw) { return { t: 'path', d: d, f: f, s: s, sw: sw }; };   /* f = filled with, s = drawn round in, sw wide */
  var words = function (x, y, s, c, f, n, a) { return { t: 'words', x: x, y: y, s: s, c: c, f: f, n: n, a: a || 'middle' }; };   /* c = height of a capital, y = the line they stand on */
  var pic = function (i, x, y, w, h, keep) { return { t: 'pic', i: i, x: x, y: y, w: w, h: h, keep: keep }; };   /* keep = fills the space, and which part stays (xMidYMid…); without it all of it shows */

  /* the parts as SVG with their corner at x, y and k px to the cm */
  function svg(L, x, y, k) {
    var n = function (v) { return +v.toFixed(2); }, at = function (p) { return 'x="' + n(x + p.x * k) + '" y="' + n(y + p.y * k) + '" width="' + n(p.w * k) + '" height="' + n(p.h * k) + '"'; };
    return L.map(function (p) {
      if (p.t === 'box') return '<rect ' + at(p) + (p.r ? ' rx="' + n(p.r * k) + '"' : '') + ' fill="' + p.f + '"/>';
      if (p.t === 'path') return '<path transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + +k.toFixed(4) + ')" d="' + p.d + '" fill="' + (p.f || 'none') + '"' + (p.s ? ' stroke="' + p.s + '" stroke-width="' + p.sw + '"' : '') + '/>';
      if (p.t === 'clip') return '<svg ' + at(p) + ' viewBox="' + [x + p.x * k, y + p.y * k, p.w * k, p.h * k].map(n).join(' ') + '">' + svg(p.L, x, y, k) + '</svg>';   /* parts that may not come out of their space: only the drawn examples, so paint() has no need of it */
      if (p.t === 'pic') return '<image href="' + esc(p.i.url) + '" ' + at(p) + ' preserveAspectRatio="' + (p.keep ? p.keep + ' slice' : 'xMidYMid meet') + '"/>';
      return D.text(n(x + p.x * k), n(y + p.y * k), p.s, n(p.c / D.cap(p.n) * k), p.f, p.n, p.a);
    }).join('');
  }

  /* the same parts on a canvas, k px to the cm */
  function paint(c, L, k) {
    L.forEach(function (p) {
      var x = p.x * k, y = p.y * k, w = p.w * k, h = p.h * k, r = p.r * k, f, im, iw, ih, z, cw, ch;
      c.fillStyle = p.f || WHITE;
      if (p.t === 'box' && !r) c.fillRect(x, y, w, h);
      if (p.t === 'box' && r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }
      if (p.t === 'path') { f = new Path2D(p.d); c.save(); c.scale(k, k); if (p.f) c.fill(f); if (p.s) { c.strokeStyle = p.s; c.lineWidth = p.sw; c.stroke(f); } c.restore(); }
      if (p.t === 'words') { f = VED.FONTS[p.n]; c.font = f.w + ' ' + p.c / D.cap(p.n) * k + 'px ' + f.css; c.textAlign = { start: 'left', middle: 'center', end: 'right' }[p.a]; c.fillText(p.s, x, y); }
      if (p.t === 'pic' && (im = p.i.img)) {
        iw = im.naturalWidth || p.i.w; ih = im.naturalHeight || p.i.h; z = p.keep ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
        if (!p.keep) return c.drawImage(im, x + (w - iw * z) / 2, y + (h - ih * z) / 2, iw * z, ih * z);
        cw = w / z; ch = h / z;   /* the piece of the picture that shows */
        c.drawImage(im, (iw - cw) * (/xMin/.test(p.keep) ? 0 : /xMax/.test(p.keep) ? 1 : .5), (ih - ch) * (/YMin/.test(p.keep) ? 0 : /YMax/.test(p.keep) ? 1 : .5), cw, ch, x, y, w, h);
      }
    });
  }

  /* The file we print from: w x h cm at dpi dots to the inch, and 3 mm more all round, so a cut a hair off still has colour under it.
     draw(x, k) paints the design on x, k px to the cm; need = the words of each font in it, to load first. The magnets use it too.
     It is made in the customer's browser when they add the design. The dpi goes in the file's own header, so it opens at true size. The header holds whole numbers only, so the dpi is one: 103.7 would open
     4 mm short on a 120 cm board. A phone that can't hold a picture this big makes a coarser one, and then the
     file's name says how coarse. */
  VED.printJpg = function (need, draw, w, h, dpi, name) {
    var ready = Object.keys(need).map(function (f) { return document.fonts.load(f, need[f]).catch(function () {}); });
    var make = function (d) {
      d = Math.floor(d);
      return new Promise(function (done) {
        var W = Math.round(w / 2.54 * d), H = Math.round(h / 2.54 * d), e = Math.round(.3 / 2.54 * d), k = W / w, end = Math.min(H, Math.floor(h * k + .001)), c, x;   /* end: a last row of dots that is only half covered is filled up */
        var sheet = function (a, b) { var q = document.createElement('canvas'), z; q.width = a; q.height = b; z = q.getContext('2d'); z.imageSmoothingQuality = 'high'; z.fillStyle = WHITE; z.fillRect(0, 0, a, b); return z; };
        /* only the row or the column of dots that starts at l, t */
        var rim = function (a, b, l, t) { var z = sheet(a, b); z.translate(-l, -t); draw(z, k); return z.canvas; };
        x = sheet(W + 2 * e, H + 2 * e); c = x.canvas;
        x.save(); x.beginPath(); x.rect(e, e, W, H); x.clip(); x.translate(e, e); draw(x, k); x.restore();
        /* the 3 mm are the outermost dots of each side drawn outwards, so nothing in the design moves or changes size */
        x.imageSmoothingEnabled = false;
        x.drawImage(rim(1, H, 0, 0), 0, e, e, H); x.drawImage(rim(1, H, W - 1, 0), e + W, e, e, H);
        [[rim(W, 1, 0, 0), 0, e], [rim(W, 1, 0, end - 1), e + end, H - end + e]].forEach(function (r) {
          x.drawImage(r[0], e, r[1], W, r[2]); x.drawImage(r[0], 0, 0, 1, 1, 0, r[1], e, r[2]); x.drawImage(r[0], W - 1, 0, 1, 1, e + W, r[1], e, r[2]);
        });
        c.toBlob(function (b) { c.width = c.height = 0; done(b); }, 'image/jpeg', .95);   /* emptied at once: phones are slow to give the memory back */
      }).then(function (b) { return b || d < 60 ? { b: b, d: d } : make(d * .7); });
    };
    return Promise.all(ready).then(function () { return make(dpi); }).then(function (o) {
      return new Promise(function (done) {
        var r = new FileReader(); if (!o.b) return done(null);
        r.onload = function () {
          var u = new Uint8Array(r.result), d = o.d;
          if (u[2] === 255 && u[3] === 224 && u[6] === 74 && u[7] === 70) { u[13] = 1; u[14] = u[16] = d >> 8; u[15] = u[17] = d & 255; }   /* JFIF: 1 = dots to the inch, then across and down */
          done(new File([u], d < Math.floor(dpi) ? name.replace('.jpg', '-only-' + d + 'dpi.jpg') : name, { type: 'image/jpeg' }));
        };
        r.onerror = function () { done(null); }; r.readAsArrayBuffer(o.b);
      });
    });
  };
  /* its size as the order says it, d in cm */
  VED.printSize = function (d, say) { return d.map(function (v) { return Math.round(v * 10) + 6; }).join(' x ') + ', which is ' + (say || d.join(' x ') + ' cm') + ' + 3 mm all round'; };
  function jpg(L, w, h, dpi, name) {
    var need = {}; L.forEach(function (p) { if (p.t !== 'words') return; var f = VED.FONTS[p.n], t = f.w + ' 40px ' + f.css; need[t] = (need[t] || '') + p.s; });
    return VED.printJpg(need, function (x, k) { paint(x, L, k); }, w, h, dpi, name + '-plus-3mm-all-round.jpg');
  }

  /* ---------- setting words ---------- */
  var run = function (s, n) { return D.measure(s, n, 100) / (100 * D.cap(n)); };   /* how wide the words are when a capital is 1 cm tall */
  var on = function (c) { return D.lum(c) > 150 ? DARK : WHITE; };   /* the words on this colour */
  var clear = function (c, bg) { return Math.abs(D.lum(c) - D.lum(bg)) > 75 ? c : on(bg); };   /* this colour, unless it can't be read there */
  var tidy = function (v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); };

  /* one line in n lines, as even as they come */
  function fold(s, n, font) {
    var W = s.split(' '), wide = W.map(function (w) { return run(w, font); }), sp = run('n n', font) - run('nn', font), lo = Math.max.apply(null, wide), hi = run(s, font) + 1, i, best = [s];
    var wrap = function (m) { var out = [], at = 0; W.forEach(function (w, j) { if (out.length && at + sp + wide[j] <= m) { out[out.length - 1] += ' ' + w; at += sp + wide[j]; } else { out.push(w); at = wide[j]; } }); return out; };
    if (W.length < n) return best;
    for (i = 0; i < 18; i++) { var m = (lo + hi) / 2, L = wrap(m); if (L.length <= n) { best = L; hi = m; } else lo = m; }
    return best;
  }

  /* Rows of words in a space of w x h, as big as they fit. A row is { s: words, n: font, f: colour, k: how tall it wants to be beside
     the first row, of: at most this much of the first row, lines: may be set on so many lines }. A long row gets smaller and leaves
     its room to the others. Gives the parts, and how tall each row came out. */
  function stack(R, x, y, w, h, side, most) {
    R = R.filter(function (r) { return r.s; }); if (!R.length) return { parts: [], caps: [] };
    var best = null, n, L, z;
    var gap = function (a, b, same) { return same ? a * .46 : a * .3 + b * .38; };
    var lay = function (L) {
      var fit = L.map(function (r) { return w / run(r.s, r.n); }), lo = 0, hi = h * (most || .62), i, caps, all, hat;
      var first = L.filter(function (r) { return r.i === 0; }).reduce(function (m, r) { return Math.min(m, fit[L.indexOf(r)]); }, 1e9);   /* a name on two lines keeps one size */
      var size = function (u) {
        var top = Math.min(u, first);
        caps = L.map(function (r, j) { return r.i ? Math.min((r.k || 1) * u, fit[j], (r.of || .9) * top) : top; });
        hat = /[À-Ý]/.test(L[0].s) ? caps[0] * .3 : 0;   /* room for the accent on a capital */
        all = caps.reduce(function (t, c, j) { return t + c + (j ? gap(caps[j - 1], c, L[j].i === L[j - 1].i) : 0); }, hat);
        return all + (/[gjpqy,;()]/.test(L[L.length - 1].s) ? caps[caps.length - 1] * .3 : 0) <= h;   /* and for the tails on the last line */
      };
      for (i = 0; i < 26; i++) { var u = (lo + hi) / 2; if (size(u)) lo = u; else hi = u; }
      size(lo); return { L: L, caps: caps, all: all, hat: hat };
    };
    for (n = 1; n <= (R[0].lines || 1); n++) {
      L = []; R.forEach(function (r, i) { (i ? [r.s] : fold(r.s, n, r.n)).forEach(function (s) { L.push({ s: s, n: r.n, f: r.f, k: r.k, of: r.of, i: i }); }); });
      z = lay(L); if (!best || z.caps[0] > best.caps[0] * 1.12) best = z;   /* another line has to be worth it */
    }
    var at = y + (h - best.all) / 2 + best.hat;
    return { caps: best.caps, parts: best.L.map(function (r, i) {
      at += best.caps[i] + (i ? gap(best.caps[i - 1], best.caps[i], r.i === best.L[i - 1].i) : 0);
      return words(side === 'start' ? x : x + w / 2, at, r.s, best.caps[i], r.f, r.n, side || 'middle');
    }) };
  }

  /* What a 3 mm aluminium board of a cm² costs, the same wherever we sell one (site boards here, signs on posts in -18): the first
     2,500 cm² at the small sign rate, what is over that at less than half of it, and £2 for the holes or the channels */
  VED.aluBoard = function (a) { return Math.max(7, Math.min(a, 2500) * .035 + Math.max(0, a - 2500) * .015) + 2; };

  /* ================= Site boards =================
     A firm's name and number on a fence. Correx at the club sticker rate (ve-designer-products-8), aluminium at VED.aluBoard. */
  var OWNSIZE = 'Own size', MINE = 'My own artwork', CORREX = 'Correx', ALU = 'Aluminium 3 mm';
  var SITE = { '60 × 40 cm': [60, 40], '80 × 60 cm': [80, 60], 'A2': [59.4, 42], 'A3': [42, 29.7] };
  /* each look: its colours, its letters, and the words it opens with */
  var LOOK = {
    'Builder': { a: 'Navy', b: 'Safety Yellow', n: 'Barlow', name: 'KERVO Building', line: 'Extensions and loft conversions' },
    'Scaffolder': { a: 'Safety Yellow', b: 'Black', n: 'Archivo Black', name: 'KERVO Scaffolding', line: 'Domestic and commercial' },
    'Roofer': { a: 'Black', b: 'Orange', n: 'Oswald', name: 'KERVO Roofing', line: 'New roofs, repairs and gutters' },
    'Landscaper': { a: 'Green', b: 'Safety Yellow', n: 'Roboto Slab', name: 'KERVO Gardens', line: 'Patios, fencing and turf' },
    'Electrician': { a: 'Traffic Blue', b: 'Safety Yellow', n: 'Montserrat', name: 'KERVO Electrical', line: 'Rewires, lighting and car chargers' },
    'Sold or to let': { a: 'Signal Red', b: 'Navy', n: 'Poppins', name: 'KERVO Homes', line: 'Sales and lettings' }
  };
  var BIG = ['SOLD', 'FOR SALE', 'TO LET', 'LET AGREED', 'UNDER OFFER', 'Other words'];
  var AGENT = 'Sold or to let', PHONE = '07123 456 789', WEB = 'www.kervo.co.uk';
  var ready = function (s) { return s.look !== MINE; };
  /* nothing typed yet: the whole example shows. From the first letter on, only what is theirs */
  var fresh = function (s, api) { return !tidy(s.name) && !tidy(s.line) && !tidy(s.phone) && !tidy(s.web) && !api.file('logo'); };
  var short = function (v) { return tidy(v).replace(/^https?:\/\//i, '').replace(/\/$/, ''); };

  /* what a logo needs behind it to be seen there: '' = nothing. A see-through logo close to the colour of the board gets a white or a
     dark card; a picture on white gets a little more white round it */
  function card(f, under) {
    if (!f || !f.url) return '';
    if (f.tone != null) return Math.abs(f.tone - D.lum(under)) > 90 ? '' : f.tone > 140 ? DARK : WHITE;
    return under !== WHITE && VED.onWhite(f) ? WHITE : '';
  }
  /* the logo, the name and the trade line in a space on the colour under: the logo above the words or beside them, whichever leaves both the biggest */
  function firm(T, x, y, w, h, under, c1, c2, side) {
    var f = T.logo, R = [{ s: T.name, n: T.n, f: c1, lines: w / h > 3 ? 2 : 4 }, { s: T.line, n: 'Barlow', f: c2, k: .42, of: .62 }], best, bg = card(f, under), r = f && f.w ? f.w / f.h : 1.6, e = bg ? Math.min(w, h) * .035 : 0;
    if (!f) return stack(R, x, y, w, h, side, T.most).parts;
    [true, false].forEach(function (up) {
      var lh = up ? Math.min(h * .46 - 2 * e, (w * .85 - 2 * e) / r) : Math.min(h * .92 - 2 * e, (w * .36 - 2 * e) / r), lw = lh * r, ow = lw + 2 * e, oh = lh + 2 * e, g = Math.min(w, h) * (up ? .1 : .17);
      var z = up ? stack(R, x, y + oh + g, w, h - oh - g, side, T.most) : stack(R, x + ow + g, y, w - ow - g, h, side, T.most), v = z.caps[0] * Math.sqrt(lw * lh);
      /* beside each other the two are centred as one, so a short name doesn't drift away from its logo */
      var gap = up || side ? 0 : (w - ow - g - z.parts.reduce(function (m, p) { return Math.max(m, run(p.s, p.n) * p.c); }, 0)) / 2;
      if (!best || v > best.v) best = { v: v, x: up && !side ? x + (w - ow) / 2 : x + gap, y: up ? y : y + (h - oh) / 2, w: ow, h: oh, parts: z.parts };
    });
    if (bg) best.parts.unshift(box(best.x, best.y, best.w, best.h, bg, e * .5));
    return best.parts.concat(f.url ? pic(f, best.x + e, best.y + e, best.w - 2 * e, best.h - 2 * e) :
      [box(best.x, best.y, best.w, best.h, clear('#9AA4AE', under)), words(best.x + best.w / 2, best.y + best.h * .57, 'YOUR LOGO', Math.min(best.h * .16, best.w * .8 / run('YOUR LOGO', 'Barlow')), under, 'Barlow')]);   /* a PDF: we can't show it */
  }
  /* the phone number and the website */
  function reach(T, x, y, w, h, c1, c2, side) { return stack([{ s: T.phone, n: 'Barlow', f: c1 }, { s: T.web, n: 'Barlow', f: c2, k: T.phone ? .45 : 1 }], x, y, w, h, side, T.phone ? .8 : .5).parts; }

  /* ---------- the six looks ----------
     Each takes T (the words, the logo and the two colours a and b), the board W x H and p, the edge the words keep clear so they miss the holes.
     Wide = a long low board, tall = an upright one: the drawing moves to the side or to the top. */
  var DRAWN = {
    /* a block of colour over white, with a line between */
    'Builder': function (T, W, H, p) {
      var a = T.a, b = T.b, low = T.phone || T.web, e = Math.max(.6, Math.min(W, H) * .04), c = W * .56;
      if (low && W / H > 2.3) return [box(0, 0, W, H, WHITE), box(0, 0, c, H, a), box(c, 0, e, H, b)].concat(firm(T, p, p * .8, c - p * 1.8, H - p * 1.6, a, on(a), on(a)), reach(T, c + e + p * .7, p, W - c - e - p * 1.7, H - p * 2, clear(a, WHITE), DARK));
      c = H * (low ? .6 : .9);
      return [box(0, 0, W, H, WHITE), box(0, 0, W, c, a), box(0, c, W, e, b)].concat(firm(T, p, p * .9, W - p * 2, c - p * 1.8, a, on(a), on(a)), low ? reach(T, p, c + e + p * .55, W - p * 2, H - c - e - p * 1.35, clear(a, WHITE), DARK) : []);
    },
    /* tubes, boards and a brace down one side, the number in a bar along the bottom */
    'Scaffolder': function (T, W, H, p) {
      var a = T.a, b = T.b, low = T.phone || T.web, tall = W / H < 1.15, wide = W / H > 2.3, o = [box(0, 0, W, H, a)], bar = low && !wide ? H * (tall ? .24 : .3) : H * .07;
      var tubes = function (x, y, w, h, bays) {
        var t = Math.min(w / bays, h) * .06, d = '', planks = '', i, l;
        for (i = 0; i <= bays; i++) d += 'M' + (x + w * i / bays) + ' ' + y + 'v' + h;
        [.18, .5, .82].forEach(function (f) { l = y + h * f; d += 'M' + (x - t * 1.6) + ' ' + l + 'h' + (w + t * 3.2); planks += 'M' + x + ' ' + (l - t * 1.1) + 'h' + w; });
        for (i = 0; i < bays; i++) d += 'M' + (x + w * i / bays) + ' ' + (y + h * .82) + 'L' + (x + w * (i + 1) / bays) + ' ' + (y + h * .5);
        return [path(d, '', b, t), path(planks, '', b, t * 1.5)];
      };
      o.push(box(0, H - bar, W, bar, b));
      if (tall) { o = o.concat(tubes(W * .14, H * .74 - bar, W * .72, H * .26, 3)); return o.concat(firm(T, p, p * .9, W - p * 2, H * .74 - bar - p * 1.6, a, on(a), on(a)), low ? reach(T, p, H - bar + p * .5, W - p * 2, bar - p * 1.3, clear(a, b), on(b)) : []); }
      var sw = Math.min(W * .26, H * .75), sx = p + sw * .02;
      o = o.concat(tubes(sx, 0, sw * .86, H - bar, 1));
      var tx = sx + sw + p * .3, tw = W - tx - p;
      if (wide && low) return o.concat(firm(T, tx, p * .7, tw * .56, H - bar - p * 1.4, a, on(a), on(a)), reach(T, tx + tw * .62, p * .9, tw * .38, H - bar - p * 1.8, on(a), on(a)));
      return o.concat(firm(T, tx, p * .8, tw, H - bar - p * 1.6, a, on(a), on(a)), low ? reach(T, p, H - bar + p * .45, W - p * 2, bar - p * 1.2, clear(a, b), on(b)) : []);
    },
    /* a pitched roof with a chimney over the name */
    'Roofer': function (T, W, H, p) {
      var a = T.a, b = clear(T.b, T.a), wide = W / H > 2.3, r = wide ? H * .4 : Math.min(W * .34, H * .4), rise = r * .5, t = r * .13, cx = wide ? p + r * 1.02 : W / 2, y = wide ? (H - rise - r * .42) / 2 : p * .9, u = r * .3, o = [box(0, 0, W, H, a)];
      o.push(path('M' + (cx + r * .42) + ' ' + (y + rise * .1) + 'h' + r * .2 + 'v' + rise * .6 + 'h' + -r * .2 + 'z', b), path('M' + (cx - r) + ' ' + (y + rise + t * .5) + 'L' + cx + ' ' + (y + t * .7) + 'L' + (cx + r) + ' ' + (y + rise + t * .5), '', b, t));
      o.push(box(cx - u * .5, y + rise * .56, u * .44, u * .44, b), box(cx + u * .06, y + rise * .56, u * .44, u * .44, b), box(cx - u * .5, y + rise * .56 + u * .56, u * .44, u * .44, b), box(cx + u * .06, y + rise * .56 + u * .56, u * .44, u * .44, b));
      var L = wide ? cx + r * 1.02 + p * .8 : p, top = wide ? p * .8 : y + rise + t + p * .4, w = W - L - p, h = H - top - p * .8, low = T.phone || T.web;
      if (wide && low) return o.concat(firm(T, L, top, w * .56, h, a, on(a), on(a)), reach(T, L + w * .62, top, w * .38, h, b, on(a)));
      return low ? o.concat(firm(T, L, top, w, h * .53, a, on(a), on(a)), box(L, top + h * .59, w, Math.max(.25, t * .16), b), reach(T, L, top + h * .665, w, h * .335, b, on(a))) : o.concat(firm(T, L, top, w, h, a, on(a), on(a)));
    },
    /* hills, a tree and the sun under a white sky */
    'Landscaper': function (T, W, H, p) {
      var a = T.a, b = T.b, low = T.phone || T.web, wide = W / H > 2.3, g = H * (low ? wide ? .56 : .6 : .74), m = Math.min(W, H), q = function (x, y) { return W * x + ' ' + (g + H * y); }, sun = m * .13, end = g - p * .3 - m * .09, tx = W * .1, ty = g + H * .06, r = (ty - end) / 3.2;   /* end = where the words stop: the tree and the sun stay under it */
      if (wide && low) return [box(0, 0, W, H, WHITE), path('M' + W * .5 + ' ' + H * .3 + 'm' + -sun + ' 0a' + sun + ' ' + sun + ' 0 1 1 ' + sun * 2 + ' 0a' + sun + ' ' + sun + ' 0 1 1 ' + -sun * 2 + ' 0z', b),
        path('M0 ' + H * .9 + 'C' + W * .2 + ' ' + H * .8 + ' ' + W * .45 + ' ' + H + ' ' + W * .53 + ' ' + H * .55 + 'S' + W * .6 + ' 0 ' + W * .7 + ' 0H' + W + 'V' + H + 'H0z', a)].concat(firm(T, p, p * .8, W * .5 - p * 1.6 - sun, H * .76 - p, WHITE, clear(a, WHITE), DARK), reach(T, W * .64, p, W * .36 - p, H - p * 2, on(a), on(a)));
      var o = [box(0, 0, W, H, WHITE), path('M' + (W * .84 - sun) + ' ' + (g + H * .02) + 'a' + sun + ' ' + sun + ' 0 0 1 ' + sun * 2 + ' 0z', b),
        path('M' + q(0, .1) + 'C' + q(.2, -.04) + ' ' + q(.45, .1) + ' ' + q(.62, .03) + 'S' + q(.9, -.05) + ' ' + q(1, .02) + 'V' + H + 'H0z', a),
        path('M' + (tx - r * .16) + ' ' + ty + 'v' + -r * 1.2 + 'h' + r * .32 + 'v' + r * 1.2 + 'z', a), path('M' + (tx - r) + ' ' + (ty - r * 2) + 'a' + r + ' ' + r * 1.15 + ' 0 1 1 ' + r * 2 + ' 0a' + r + ' ' + r * 1.15 + ' 0 1 1 ' + -r * 2 + ' 0z', a)];
      return o.concat(firm(T, p, p * .8, W - p * 2, end - p * .8, WHITE, clear(a, WHITE), DARK), low ? reach(T, p, g + H * .1 + p * .1, W - p * 2, H * .9 - g - p * .8, on(a), on(a)) : []);
    },
    /* a bolt down the side and the number in a slanted bar */
    'Electrician': function (T, W, H, p) {
      var a = T.a, b = clear(T.b, T.a), low = T.phone || T.web, tall = W / H < 1.15, wide = W / H > 2.3, o = [box(0, 0, W, H, a)], bh, bw, bx, by;
      var bolt = function (x, y, w, h) { return path('M' + [[.66, 0], [.06, .58], [.45, .58], [.3, 1], [.94, .4], [.55, .4], [.82, 0]].map(function (c) { return (x + w * c[0]) + ' ' + (y + h * c[1]); }).join('L') + 'z', b); };
      if (tall) {
        bh = H * .26; o.push(bolt(W / 2 - bh * .33, p * .8, bh * .66, bh));
        by = p * .8 + bh; bx = H * (low ? .24 : 0);
        if (low) o.push(path('M0 ' + (H - bx) + 'L' + W + ' ' + (H - bx - W * .12) + 'V' + H + 'H0z', b));
        return o.concat(firm(T, p, by + p * .6, W - p * 2, H - by - bx - (low ? W * .12 : p) - p * 1.1, a, on(a), on(a)), low ? reach(T, p, H - bx + p * .4, W - p * 2, bx - p * 1.3, on(b), on(b)) : []);
      }
      bh = H - p * 1.5; bw = Math.min(bh * .6, W * .24); bh = Math.min(bh, bw / .52); bx = p * .9; by = (H - bh) / 2; o.push(bolt(bx, by, bw, bh));
      var L = bx + bw + p * .6, w = W - L - p, s = H * .3, z;
      if (wide && low) { z = L + w * .6; o.push(path('M' + z + ' 0H' + W + 'V' + H + 'H' + (z - H * .22) + 'z', b)); return o.concat(firm(T, L, p * .8, w * .6 - H * .22 - p * .5, H - p * 1.6, a, on(a), on(a)), reach(T, z + p * .4, p, W - z - p * 1.4, H - p * 2, on(b), on(b))); }
      if (low) { z = L - p * .2; o.push(path('M' + (z + s * .35) + ' ' + (H - s) + 'H' + W + 'V' + H + 'H' + z + 'z', b)); }
      return o.concat(firm(T, L, p * .9, w, H - (low ? s : p * .9) - p * 1.5, a, on(a), on(a)), low ? reach(T, z + s * .35 + p * .3, H - s + p * .45, W - z - s * .35 - p * 1.3, s - p * 1.2, on(b), on(b)) : []);
    },
    /* one big word on a block of colour, the agent's name above it and the number below */
    'Sold or to let': function (T, W, H, p) {
      var a = T.a, b = T.b, low = T.phone || T.web, tall = W / H < .95, c1 = clear(b, WHITE), y1 = H * (tall ? .27 : .3), y2 = H * (low ? tall ? .66 : .72 : 1), o = [box(0, 0, W, H, WHITE)], c;
      if (W / H > 2.3) { c = W * .46; return o.concat(box(0, 0, c, H, a), stack([{ s: T.big, n: 'Archivo Black', f: on(a), lines: 1 }], p, p * .8, c - p * 1.8, H - p * 1.6, '', .9).parts, firm(T, c + p * .8, p * .7, W - c - p * 1.8, H * (low ? .52 : 1) - p, WHITE, c1, DARK), low ? reach(T, c + p * .8, H * .56, W - c - p * 1.8, H * .44 - p * .8, clear(a, WHITE), DARK) : []); }
      return o.concat(box(0, y1, W, y2 - y1, a), stack([{ s: T.big, n: 'Archivo Black', f: on(a), lines: 2 }], p * .8, y1 + H * .035, W - p * 1.6, y2 - y1 - H * .07, '', .9).parts, firm(T, p, p * .6, W - p * 2, y1 - p, WHITE, c1, DARK), low ? reach(T, p, y2 + p * .55, W - p * 2, H - y2 - p * 1.25, c1, DARK) : []);
    }
  };
  /* the holes sit this far in from both edges, in cm. The words stay clear of them */
  function edge(d) { return Math.round(Math.max(1.5, Math.min(3, Math.min(d[0], d[1]) * .05)) * 10) / 10; }
  function bigWord(s) { return s.big === BIG[5] ? tidy(s.bigw) : s.big; }
  /* everything on the board as parts, in cm */
  function face(s, api, W, H) {
    var hex = function (k) { return VED.colour(s[k], 'print').hex; };
    return DRAWN[s.look]({ n: LOOK[s.look].n, a: hex('col'), b: hex('acc'), name: tidy(s.name), line: tidy(s.line), phone: tidy(s.phone), web: short(s.web), big: bigWord(s), logo: api && api.file('logo') }, W, H, edge([W, H]) + 1.2);
  }
  /* words on a dark strip along the foot of a photo-like picture */
  function tag(t) { var w = D.measure(t, 'Barlow', 13 * D.big) + 60; return '<rect x="' + (300 - w / 2) + '" y="' + (396 - 22 * D.big) + '" width="' + w + '" height="' + 22 * D.big + '" fill="#00205C" opacity=".85"/>' + D.note(t, 396 - 7 * D.big); }

  /* ---------- where it hangs ----------
     A plain fence at the board's own scale, k px to the cm: site mesh for Correx (wires 3.8 cm apart), timber for aluminium (boards 12 cm wide) */
  function fence(mesh, k, top) {   /* top = where the board starts: the fence's own tube runs above it */
    var o = '', x, i, t = 4 * k, w = 12 * k, c = ['#A87C50', '#B1855A', '#9E7348', '#AA7F54'];
    if (mesh) {
      x = 300 % (3.8 * k);
      return '<defs><linearGradient id="vsbsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C4D8E8"/><stop offset="1" stop-color="#EDF1F2"/></linearGradient><pattern id="vsbnet" x="' + x + '" width="' + 3.8 * k + '" height="' + 24 * k + '" patternUnits="userSpaceOnUse"><path d="M' + 1.9 * k + ' 0v' + 24 * k + 'M0 ' + 8 * k + 'h' + 3.8 * k + '" stroke="#77838E" stroke-width="' + .36 * k + '"/><path d="M' + 1.78 * k + ' 0v' + 24 * k + '" stroke="#E3E9EE" stroke-width="' + .1 * k + '"/></pattern></defs>' +
        '<rect width="600" height="400" fill="url(#vsbsky)"/><path d="M40 330V190l95-62 95 62v140z" fill="#C9B9AB"/><path d="M26 200l109-74 109 74" fill="none" stroke="#A39A94" stroke-width="13"/><path d="M78 330v-74h40v74zM154 246h42v38h-42z" fill="#A9B7C2"/><path d="M402 330V214h176v116z" fill="#D2C7BB"/><path d="M402 214h176M446 330V176M534 330V176M402 262h176" stroke="#AEB6BD" stroke-width="5"/>' +
        '<rect y="326" width="600" height="74" fill="#B4A890"/><rect width="600" height="400" fill="url(#vsbnet)"/><rect y="' + (top - 1.8 * k - t) + '" width="600" height="' + t + '" fill="#9AA6B1"/><rect y="' + (top - 1.8 * k - t * .82) + '" width="600" height="' + t * .24 + '" fill="#D9E0E6"/>';
    }
    for (i = 0, x = 300 - Math.ceil(300 / w) * w; x < 600; x += w, i++) o += '<rect x="' + x + '" width="' + w + '" height="400" fill="' + c[i % 4] + '"/><path d="M' + (x + w * .3) + ' 0q' + w * .1 + ' 200 ' + -w * .04 + ' 400M' + (x + w * .68) + ' 0q' + -w * .12 + ' 180 ' + w * .05 + ' 400" fill="none" stroke="#8A6239" stroke-opacity=".5"/><path d="M' + x + ' 0v400" stroke="#5E4024" stroke-width="' + Math.max(1.5, .5 * k) + '"/>';
    return o;
  }

  var L6 = Object.keys(LOOK), MAIN = { t: 'colour', palette: 'print', custom: true, when: ready };
  /* the example words of each look; the optional lines only while nothing of theirs is there */
  var ask = function (id, max, more, of) {
    return L6.reduce(function (all, L) { return all.concat([true, false].map(function (eg) {
      var st = { t: 'text', id: id, max: max, ph: of(L), when: function (s, api) { return s.look === L && fresh(s, api) === eg; } };
      if (eg || id === 'name') st.demo = of(L);
      return Object.assign(st, more);
    })); }, []);
  };
  VED.register('site-boards', {
    name: 'Builders’ site boards', group: G, anchor: 'board', tiers: 'sign', minTotal: 15, fills: 'art',
    facts: 'Your name and number on the fence · six ready looks, or your own artwork · light Correx for the length of a job, 3 mm aluminium to stay up · holes included · 60 × 40 cm from £15, five at £13.05 each', tile: 'Your name and number for a fence or a scaffold, on Correx or aluminium',
    steps: [
      { t: 'picker', id: 'look', label: 'Look', ask: 'Pick a look', v: L6[0], help: 'Change it any time: your words stay.', opts: function () {
        return L6.map(function (L) { return [L, '', '', '', svg(face({ look: L, name: 'KERVO', line: 'Name and number', phone: PHONE, web: '', col: LOOK[L].a, acc: LOOK[L].b, big: BIG[0] }, null, 60, 37), 4, 1, 1.53)]; }).concat([[MINE, '', '', '', '<rect x="4" y="1" width="92" height="57" fill="#fff"/><path d="M4 58V44l24-19 20 17 14-10 34 26z" fill="#9FB0C8"/><circle cx="72" cy="17" r="7" fill="#F5C501"/>']]);
      } },
      { t: 'chips', id: 'big', label: 'Big word', v: BIG[0], opts: BIG, when: function (s) { return s.look === AGENT; } },
      { t: 'text', id: 'bigw', label: 'Your big word', req: true, reqName: 'your big word', v: '', max: 18, ph: 'NEW HOMES', demo: 'NEW HOMES', when: function (s) { return s.look === AGENT && s.big === BIG[5]; } }
    ].concat(
      ask('name', 60, { label: 'Name', ask: 'Your name or your firm', req: true, reqName: 'your name or your firm', v: '' }, function (L) { return LOOK[L].name; }),
      ask('line', 70, { label: 'What you do', opt: true, v: '' }, function (L) { return LOOK[L].line; }),
      ask('phone', 20, { label: 'Phone number', opt: true, v: '' }, function () { return PHONE; }),
      ask('web', 60, { label: 'Website', opt: true, v: '' }, function () { return WEB; }), [
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', minpx: 400, when: ready, help: 'Goes on beside your name. A trade scheme’s badge only if you are a member.' },
      { t: 'upload', id: 'art', label: 'Artwork', req: true, cap: 'Upload artwork', prop: 'Artwork', pages: 'board', when: function (s) { return !ready(s); }, help: 'A picture or a PDF, set to the size you pick below. We email a proof.' },
      Object.assign({ id: 'col', label: 'Main colour', v: LOOK[L6[0]].a }, MAIN),
      Object.assign({ id: 'acc', label: 'Second colour', v: LOOK[L6[0]].b }, MAIN),
      { t: 'cards', id: 'size', label: 'Size', v: '60 × 40 cm', opts: function (s) { return [['60 × 40 cm', 'The usual size'], ['80 × 60 cm', 'Easier to spot'], ['A2', '59.4 × 42 cm'], ['A3', '42 × 29.7 cm'], [OWNSIZE, 'Up to 120 × 74 cm']]; } },
      { t: 'size', id: 'cz', label: 'Your size', slider: false, pairMax: VED.LIMITS.laminate, pairVerb: 'make online', fields: [{ k: 'w', l: 'Width', v: 100, min: 20, max: 120, why: 'the widest board we make online' }, { k: 'h', l: 'Height', v: 50, min: 20, max: 120, why: 'the tallest board we make online' }], when: function (s) { return s.size === OWNSIZE; } },
      { t: 'chips', id: 'way', label: 'Which way round', v: 'Wide', opts: ['Wide', 'Tall'], when: function (s) { return s.size !== OWNSIZE; } },
      { t: 'cards', id: 'mat', label: 'Board', v: CORREX, opts: [[CORREX, 'Light fluted plastic for the length of a job: months, not years. 4 holes for cable ties'], [ALU, 'Rigid and made for outdoors, for a board that stays up. 4 holes for screws']], help: 'Cable ties and screws are not included.' },
      { t: 'qty', v: 5, presets: [1, 2, 5, 10, 25] },
      { t: 'info', html: 'For private land, with the owner’s permission.' },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling and the number, and any logo is ours to use.', when: ready },
      { t: 'confirm', id: 'ok', text: VED.steps.ARTOK.text, when: function (s) { return !ready(s); } }
    ]),
    /* another look brings its own colours, unless they picked theirs */
    onSet: function (k, s) {
      if (k === 'look' && LOOK[s.look] && L6.some(function (L) { return LOOK[L].a === s.col && LOOK[L].b === s.acc; })) { s.col = LOOK[s.look].a; s.acc = LOOK[s.look].b; }
    },
    onFile: function (id, f, s) { if (id === 'art' && f.w !== f.h) s.way = f.w > f.h ? 'Wide' : 'Tall'; },
    dims: function (s) { if (s.size === OWNSIZE) return [s.cz_w, s.cz_h]; var d = SITE[s.size] || SITE['60 × 40 cm']; return s.way === 'Tall' ? [d[1], d[0]] : d; },
    unit: function (s) { var d = this.dims(s), a = d[0] * d[1]; return s.mat === CORREX ? Math.max(1.5, a * .006) : VED.aluBoard(a); },
    /* what the logo stands on: white on the garden and the agent's board, the main colour on the others, or its card */
    behind: function (s, api) { var u = ready(s) && !/Landscaper|Sold/.test(s.look) ? api.colour(s.col, 'print').hex : WHITE; return ready(s) && card(api.file('logo'), u) || u; },
    check: function (s, api) {
      var d = this.dims(s), lo = Math.min(d[0], d[1]), hi = Math.max(d[0], d[1]), out = [], small;
      if (hi > 120 || lo > VED.LIMITS.laminate || lo < 20 || hi < 30) out.push({ id: 'cz', near: true, level: 'error', msg: 'We make these from 30 × 20 to 120 × 74 cm. Change your size to fit, or ask us for a price.' });
      if (!ready(s)) { if (VED.soft(this, 'art', s, 60)) out.push(VED.SOFT); }
      else {
        if (tidy(s.phone) && !VED.ruleOk('phone', s.phone.replace('(0)', ''))) out.push({ id: 'phone', near: true, level: 'error', msg: 'That isn’t a full UK phone number. It should look like 020 7946 0000 or 07700 900123.' });   /* +44 (0)20 is how many firms write theirs */
        if (tidy(s.web) && !VED.ruleOk('web', s.web)) out.push({ id: 'web', near: true, level: 'error', msg: 'That isn’t a website address. It should look like yourfirm.co.uk.' });
        if (Math.abs(D.lum(api.colour(s.col, 'print').hex) - D.lum(api.colour(s.acc, 'print').hex)) < 30) out.push({ id: 'acc', near: true, level: 'warn', msg: 'Your two colours are close, so parts of the drawing won’t stand out. Pick a lighter or darker one.' });
        small = tidy(s.name) && face(s, api, d[0], d[1]).reduce(function (m, p) { return p.t === 'words' ? Math.min(m, p.c) : m; }, 99);
        if (small && small < 1) out.push({ level: 'warn', msg: 'Your smallest letters come out ' + Math.round(small * 10) + ' mm tall. Fewer words or a bigger board makes them bigger.' });
      }
      if (hi > 61 || lo > 46) out.push({ level: 'info', msg: 'This size goes by courier, not by post. Delivery costs the same.' });
      return out;
    },
    meta: function (s) { var d = this.dims(s); return d[0] + ' × ' + d[1] + ' cm · ' + s.mat + ' · 4 holes'; },
    props: function (s, api) {
      var d = this.dims(s), t = ready(s), c = function (k) { return api.colour(s[k], 'print').name; }, q = edge(d), f = api.file('logo');
      /* what it is made of first: the basket shows only the first lines and the ones to check */
      return { Material: s.mat === CORREX ? 'Correx board (fluted plastic)' : 'Aluminium board, 3 mm composite', 'Size (cm)': d[0] + ' wide x ' + d[1] + ' high', Look: s.look, 'Big word': t && s.look === AGENT ? bigWord(s) : '', Name: t ? tidy(s.name) : '', 'What they do': t ? tidy(s.line) : '', Phone: t ? tidy(s.phone) : '', Website: t ? short(s.web) : '', Colours: t ? 'main ' + c('col') + ', second ' + c('acc') : '',
        Holes: '4, one in each corner, ' + (s.mat === CORREX ? '6 mm for cable ties' : '5 mm for screws') + ', ' + q + ' cm in from both edges of the board', Corners: 'Square', 'Print size (mm)': t && !(f && !f.img) ? VED.printSize(d) : '' };
    },
    /* the board itself: words or artwork, then the holes. fix = how it hangs in the fence picture */
    board: function (s, api, r, fix) {
      var d = this.dims(s), k = r.k, f = api.file('art'), q = edge(d) * k, c = '#0A121D', o = '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#FFFFFF"/>';
      o += ready(s) ? svg(face(s, api, d[0], d[1]), r.x, r.y, k) : f && f.url ? '<g clip-path="url(#vsbclip)">' + D.image(f, r) + '</g>' : D.text(r.x + r.w / 2, r.y + r.h / 2 + r.h * .04, f ? 'YOUR PDF GOES HERE' : 'YOUR ARTWORK', D.fit('YOUR PDF GOES HERE', 'Barlow', r.w * .7, r.h * .2), '#75787B', 'Barlow');
      [[q, q, -1], [r.w - q, q, -1], [q, r.h - q, 1], [r.w - q, r.h - q, 1]].forEach(function (h) {
        var x = r.x + h[0], y = r.y + h[1], z = Math.max(2, .3 * k);
        o += fix && s.mat !== CORREX ? '<circle cx="' + x + '" cy="' + y + '" r="' + z * 1.5 + '" fill="#C6CDD6" stroke="#5B6470"/><path d="M' + (x - z) + ' ' + y + 'h' + z * 2 + 'M' + x + ' ' + (y - z) + 'v' + z * 2 + '" stroke="#5B6470"/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + z + '" fill="' + c + '" stroke="#8D97A3"/>';
        if (fix && s.mat === CORREX) o += '<path d="M' + x + ' ' + y + 'V' + (y + h[2] * (q + 1.1 * k)) + '" stroke="#15181D" stroke-width="' + Math.max(2, .5 * k) + '" stroke-linecap="round"/>';
      });
      return '<defs><clipPath id="vsbclip"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '"/></clipPath></defs>' + o;
    },
    eg: function (s, api) { return ready(s) ? fresh(s, api) || !tidy(s.name) || tidy(s.name) === LOOK[s.look].name : !api.file('art'); },
    photoLabel: 'On a fence', flatLabel: 'Flat, with its size',
    photo: function (s, api) {
      var d = this.dims(s), r = D.box(d[0], d[1], 430, 290, 300, 200), eg = this.eg(s, api);
      return '<svg viewBox="0 0 600 400" role="img" aria-label="Your board on a ' + (s.mat === CORREX ? 'site' : 'wooden') + ' fence, to scale">' + fence(s.mat === CORREX, r.k, r.y) + '<rect x="' + (r.x + 4) + '" y="' + (r.y + 6) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(10,18,29,.38)"/>' + this.board(s, api, r, true) + (eg ? tag('EXAMPLE ONLY · YOUR ' + (ready(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE') : '') + '</svg>';
    },
    draw: function (s, api) {
      var d = this.dims(s), r = D.box(d[0], d[1], 400, 260, 300, 178);
      return D.frame(false) + '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(0,0,0,.4)"/>' + this.board(s, api, r) + (this.eg(s, api) ? D.note('EXAMPLE ONLY · YOUR ' + (ready(s) ? 'WORDS GO' : 'ARTWORK GOES') + ' HERE', r.y - 12) : '') +
        D.known(4, r.x - 20, r.y + r.h, r.k) + D.dimH(r.x, r.x + r.w, r.y + r.h + 20, d[0] + ' CM') + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, d[1] + ' CM');
    },
    /* the words at true size, ready to print: 150 dots to the inch, fewer on a big board. Not with a PDF logo: we can't draw that in */
    printFiles: function (s, api) {
      var d = this.dims(s), f = api.file('logo'); if (!ready(s) || (f && !f.img)) return [];
      return jpg(face(s, api, d[0], d[1]), d[0], d[1], Math.min(150, Math.sqrt(16e6 / (d[0] * d[1])) * 2.54), 'site-board-' + d[0] + 'x' + d[1] + 'cm').then(function (file) { return [{ label: 'Print file', file: file }]; });
    }
  });

  /* ================= Boards with a list =================
     Prices (price-lists) and a car's facts (show-boards) share the four looks and the way a list is set.
     bg = the board, ink = the words; a = the main colour, b = the second one; n = letters of the heading, t = letters of the rows,
     car = letters of a car's name when n won't do: the numbers of Playfair are small and hang below the line, and a 911 is all numbers */
  VED.PALETTES.boards = VED.PALETTES.print.concat([{ name: 'Dark Green', hex: '#0F4A36', code: '', premium: false }, { name: 'Burgundy', hex: '#7A2230', code: '', premium: false }]);
  var STYLE = {
    'Classic': { bg: '#F6F1E4', ink: DARK, a: 'Navy', b: 'Burgundy', n: 'Playfair', t: 'Barlow', car: 'Roboto Slab', dots: true },
    'Showroom': { bg: WHITE, ink: DARK, a: 'Black', b: 'Traffic Blue', n: 'Montserrat', t: 'Poppins', side: 'start' },
    'Night': { bg: '#15181D', ink: WHITE, a: 'Signal Red', b: 'Safety Yellow', n: 'Anton', t: 'Oswald' },
    'Heritage': { bg: '#F1E7D0', ink: '#1B1B1B', a: 'Dark Green', b: 'Burgundy', n: 'Roboto Slab', t: 'Roboto Slab', dots: true }
  };
  var mix = function (a, b, t) { return '#' + [1, 3, 5].map(function (i) { return ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16)).slice(-2); }).join(''); };

  /* The empty board in its look: hh and fh = the height of its head and its foot, T.holes = how far in from the edges the holes are, 0 = none:
     the words stay clear of them. T.low = holes at the bottom too. Gives the parts, and the three places to fill: { x, y, w, h, under: the colour there, c: the colour of words on it } */
  function paper(T, W, H, hh, fh) {
    if (T.look === 'Heritage') fh *= 1.35;   /* its foot stands inside the frame */
    var y = STYLE[T.look], S = Math.sqrt(W * H), m = S * .045, u = S * .008, a = T.a, b = T.b, e = T.holes ? Math.max(m, T.holes + .9) : m, h = T.look === 'Heritage', o = h ? m * 1.7 : m, q = T.low ? Math.max(e, o) : o, L = [box(0, 0, W, H, y.bg)], bx = m, hd, ft;
    var ring = function (i, sw) { return path('M' + i + ' ' + i + 'H' + (W - i) + 'V' + (H - i) + 'H' + i + 'z', '', a, sw); };
    if (T.look === 'Classic') {
      L.push(box(0, 0, W, hh, a), box(0, hh, W, u * 1.3, b), box(0, H - (fh || u * 3), W, fh || u * 3, a));
      hd = { x: e, y: hh * .14, w: W - 2 * e, h: hh * .72, under: a, c: on(a) }; ft = { x: q, y: H - fh, w: W - 2 * q, h: fh, under: a, c: on(a) };
    } else if (T.look === 'Showroom') {
      L.push(box(m, hh - u * 1.8, W - 2 * m, u * 1.8, a), box(m, H - (fh || u * 3), W - 2 * m, u * .7, a));
      hd = { x: e, y: m * .8, w: W - 2 * e, h: hh - m * 1.5 - u * 1.8, under: y.bg, c: clear(a, y.bg) }; ft = { x: q, y: H - fh + u, w: W - 2 * q, h: fh - u, under: y.bg, c: y.ink };
    } else if (T.look === 'Night') {
      L.push(path('M0 0H' + W + 'V' + hh * .8 + 'L0 ' + hh + 'z', a), fh ? path('M0 ' + (H - fh * .78) + 'L' + W + ' ' + (H - fh) + 'V' + H + 'H0z', a) : box(0, H - u * 3, W, u * 3, a));
      hd = { x: e, y: hh * .1, w: W - 2 * e, h: hh * .68, under: a, c: on(a) }; ft = { x: q, y: H - fh * .78, w: W - 2 * q, h: fh * .78, under: a, c: on(a) };
    } else {
      var i = W / 2, d = u * 1.6, w = W * .3, r = T.holes ? u * 1.5 : m * .5; bx = o; e = Math.max(e, o);
      L.push(ring(r, u * 1.5), ring(r + u * 2.2, u * .5));   /* the holes go inside the frame */
      L.push(path('M' + (i - w) + ' ' + hh + 'H' + (i - d * 2) + 'M' + (i + d * 2) + ' ' + hh + 'H' + (i + w), '', b, u * .5), path('M' + (i - d) + ' ' + hh + 'l' + d + ' ' + -d + ' ' + d + ' ' + d + ' ' + -d + ' ' + d + 'z', b));
      hd = { x: e, y: m * 1.35, w: W - 2 * e, h: hh - m * 1.35 - u * 3.5, under: y.bg, c: clear(a, y.bg) }; ft = { x: q, y: H - fh, w: W - 2 * q, h: fh - m * .75, under: y.bg, c: clear(a, y.bg) };
    }
    var top = hh + m * (h ? 1.1 : .9), end = H - (fh || (h ? m * 1.1 : u * 3)) - m * .8; if (T.low) end = Math.min(end, H - T.holes - .8);
    return { L: L, m: m, u: u, S: S, head: hd, foot: ft, body: { x: bx, y: top, w: W - 2 * bx, h: end - top } };
  }

  /* the dots that lead from a row to its price, from a to b on the line y. They count back from the right edge, so all rows have them in
     line. One or two dots alone look like a stray full stop, so then there are none */
  function leader(a, b, end, y, c) {
    var sq = +(c * .13).toFixed(3), d = '', n = 0, i;
    for (i = end; i > a + c * .5; i -= c * .5) if (i < b - c * .5) { n++; d += 'M' + +(i - sq).toFixed(3) + ' ' + +(y - sq).toFixed(3) + 'h' + sq + 'v' + sq + 'h' + -sq + 'z'; }
    return n > 2 ? d : '';
  }

  /* The rows R = [{ s: 'Dry cut', p: '£18' }, …], without a p it is a heading, in the space z: one to three columns in the biggest letters
     that fit, one size for all. A long row may take a second line, but only when the letters gain from it. Gives the parts, and how tall
     the letters came out in cm */
  function listed(R, z, T, most) {
    var y = STYLE[T.look], show = T.look === 'Showroom', side = y.dots && T.look !== 'Classic', HK = show ? 1 : 1.2, N = R.length, S = Math.sqrt(z.w * z.h), best = null, at, L = [], line = '', dots = '', bars = [];
    if (!N) return { L: [], cap: 99 };
    /* every width is measured once, in letter heights: this runs again with each key they press */
    var M = R.map(function (r) { var h = !r.p, n = h ? y.n : y.t, W = r.s.split(' '); return { h: h, k: h ? HK : 1, n: n, p: r.p, W: W, w: W.map(function (x) { return run(x, n); }), all: run(r.s, n), s: r.s, sp: run('n n', n) - run('nn', n), pw: h ? (show ? .9 : 0) : run(r.p, y.t) + 1.2 }; });
    var wrap = function (m, max) { var out = [], at = 0; if (m.all <= max) return [m.s]; m.W.forEach(function (x, i) { if (out.length && at + m.sp + m.w[i] <= max) { out[out.length - 1] += ' ' + x; at += m.sp + m.w[i]; } else { out.push(x); at = m.w[i]; if (at > max) at = 1e9; } }); return at > 1e8 || out.length > 2 ? null : out; };
    /* all of it at letter height c, or null when it doesn't fit. two = long rows may take a second line, q = how open the rows stand,
       any = a column may start in the middle of a group, not only at a heading */
    var lay = function (cols, two, q, any, c) {
      var gut = cols > 1 ? Math.max(S * .06, c * 2) : 0, cw = (z.w - gut * (cols - 1)) / cols, P = [0], O = [], rows = [], got = null, i, j, l;
      for (i = 0; i < N; i++) {
        l = wrap(M[i], (cw / c - M[i].pw) / M[i].k); if (!l || (l.length > 1 && !two)) return null;
        O.push(!i ? 0 : M[i].h ? c * q * 1.9 : !M[i - 1].h ? c * q * 1.05 : show ? c * (.5 + .75 * q) : c * q * 1.2); rows.push({ m: M[i], l: l, tall: (1 + (l.length - 1) * 1.45) * M[i].k * c }); P.push(P[i] + O[i] + rows[i].tall);
      }
      /* where the other columns start: a heading is never left alone at the foot of one */
      var top = function (i) { return !M[i - 1].h && (any || M[i].h); }, keep = function (h, cuts) { if (h <= z.h && (!got || h < got.h)) got = { h: h, cuts: cuts }; };
      if (cols === 1) keep(P[N], []);
      else for (i = 1; i < N && P[i] <= z.h; i++) if (top(i)) {
        if (cols === 2) keep(Math.max(P[i], P[N] - P[i] - O[i]), [i]);
        else for (j = i + 1; j < N && P[j] - P[i] - O[i] <= z.h; j++) if (top(j)) keep(Math.max(P[i], P[j] - P[i] - O[i], P[N] - P[j] - O[j]), [i, j]);
      }
      return got && { rows: rows, cuts: got.cuts, h: got.h, cw: cw, gut: gut, O: O, c: c };
    };
    [1, 2, 3].forEach(function (cols) { if (cols > 1 && N < cols * 3 || cols > 2 && z.w < z.h * 1.5) return; [false, true].forEach(function (two) { [1, .7, .55].forEach(function (q) { [false, true].forEach(function (any) {
      var lo = 0, hi = most, i, m, f, got = null, v; if (cols < 2 && any) return;
      for (i = 0; i < 16; i++) { m = (lo + hi) / 2; if (f = lay(cols, two, q, any, m)) { got = f; lo = m; } else hi = m; }
      if (!got) return;
      /* one column of whole, open rows reads best: anything else has to give clearly bigger letters. Reaching 7 mm comes before all that */
      v = got.c * [1, .92, .88][cols - 1] * (q < .7 ? .7 : q < 1 ? .85 : 1) * (any ? .85 : 1) * (1 - .8 * got.rows.filter(function (r) { return r.l.length > 1; }).length / N) + (got.c >= .71 ? 10 : 0);
      if (!best || v > best.v) { best = got; best.v = v; }
    }); }); }); });
    if (!best) return { L: [], cap: 0 };
    /* the room left over goes between the rows, the rest above and below */
    var c = best.c, n = best.cuts.concat(N).reduce(function (m, b, i, E) { return Math.max(m, b - (i ? E[i - 1] : 0)); }, 0), more = Math.min((z.h - best.h) / Math.max(1, n - 1), c * .75), top = z.y + (z.h - best.h - more * (n - 1)) / 2, colP = clear(T.b, y.bg), colH = T.look === 'Night' ? colP : clear(T.a, y.bg), x = z.x;
    best.rows.forEach(function (r, j) {
      var next = best.cuts.indexOf(j) > -1, first = !j || next, k = r.m.k, w, over = best.O[j] + more;
      if (next) x += best.cw + best.gut;
      at = first ? top : at + over;
      if (!y.dots && !r.m.h && !first && !best.rows[j - 1].m.h) line += 'M' + x + ' ' + (at - over / 2) + 'h' + best.cw;
      if (r.m.h && show) bars.push(box(x, at - c * .5, best.cw, r.tall + c, T.a));
      r.l.forEach(function (s, i) {
        L.push(words(r.m.h && side ? x + best.cw / 2 : x + (r.m.h && show ? c * .5 : 0), at + k * c * (1 + i * 1.45), s, k * c, r.m.h ? show ? on(T.a) : colH : y.ink, r.m.n, r.m.h && side ? 'middle' : 'start'));
      });
      at += r.tall; w = run(r.l[r.l.length - 1], r.m.n) * k * c;
      if (r.m.h) {
        if (side && best.cw - w > c * 5) line += 'M' + x + ' ' + (at - k * c * .5) + 'h' + ((best.cw - w) / 2 - c * .8) + 'M' + (x + (best.cw + w) / 2 + c * .8) + ' ' + (at - k * c * .5) + 'h' + ((best.cw - w) / 2 - c * .8);
        if (T.look === 'Classic') line += 'M' + x + ' ' + (at + c * .45) + 'h' + best.cw;
        if (T.look === 'Night') bars.push(box(x, at + c * .42, best.cw, c * .13, T.a));
        return;
      }
      L.push(words(x + best.cw, at, r.m.p, c, colP, y.t, 'end'));
      if (y.dots) dots += leader(x + w, x + best.cw - (r.m.pw - 1.2) * c, x + best.cw, at, c);
    });
    if (line) bars.push(path(line, '', y.dots ? T.b : mix(y.bg, y.ink, .25), c * .06)); if (dots) bars.push(path(dots, mix(y.bg, y.ink, .55)));
    return { L: bars.concat(L), cap: c };
  }

  /* a heading with its logo in the head of the board, and one line in its foot. Gives the parts, and how tall the letters of each came out */
  function crown(T, p) {
    var y = STYLE[T.look], least = function (L) { return L.reduce(function (m, q) { return q.t === 'words' ? Math.min(m, q.c) : m; }, 99); }, h = firm({ logo: T.logo, name: T.head, line: '', n: y.n, most: .8 }, p.head.x, p.head.y, p.head.w, p.head.h, p.head.under, p.head.c, p.head.c, y.side), f = [], c;
    if (T.foot) { c = Math.min(p.foot.h * .46, p.foot.w / run(T.foot, 'Barlow')); f.push(words(y.side ? p.foot.x : p.foot.x + p.foot.w / 2, p.foot.y + p.foot.h / 2 + c / 2, T.foot, c, p.foot.c, 'Barlow', y.side || 'middle')); }
    return { L: h.concat(f), head: least(h), foot: least(f) };
  }

  /* ================= Price lists and menu boards ================= */
  /* One typed row: what it is and what it costs. "Dry cut: £18", "Dry cut £18", "Dry cut - £18", "Blow dry from £25", "Tea: 80p", "Latte 3.40".
     Without a price it is a heading for the rows under it */
  function priced(t) {
    var s = tidy(t).replace(/^[•*·–—-]+\s*/, ''), m, i, end = function (a, b) { return { s: a.replace(/[\s:;,.=–—-]+$/, ''), p: b.trim() }; };
    if (m = s.match(/^(.*?)((?:\b(?:from|only|now)\s+)?£\s*\d.*)$/i)) return end(m[1], m[2]);
    for (i = s.lastIndexOf(':'); i > 0 && /\d/.test(s.charAt(i - 1)) && /\d/.test(s.charAt(i + 1)); ) i = s.lastIndexOf(':', i - 1);   /* 9:30 is a time */
    if (i > 0 && tidy(s.slice(i + 1)) && tidy(s.slice(i + 1)).length <= 12) return end(s.slice(0, i), s.slice(i + 1));
    if (m = s.match(/^(.*\S)\s+[–—-]\s*((?:from\s+)?\d[\d.,\/ ]*p?|free)$/i) || s.match(/^(.*\S)\s+(\d{1,3}p)$/i) || s.match(/^(.*\S)\s+(\d{1,3}\.\d\d)$/)) if (!/\b(until|till?|from|at|to|after|before|by|open|opens|closes)$/i.test(m[1])) return end(m[1], m[2]);   /* open until 9.30 is a time */
    return { s: s.replace(/\s*:$/, ''), p: '' };
  }
  var rowsOf = function (t) { return String(t || '').split(/\r?\n/).map(priced).filter(function (r) { return r.s || r.p; }); };
  /* the boxes for long lists are tall enough to see the whole list. Only ours: the shared style sheet stays as it is */
  document.head.insertAdjacentHTML('beforeend', '<style>#ved-price-lists-rows,#ved-show-boards-facts{min-height:300px;line-height:1.5}.ved-steps .ved-step[data-step="space"]{display:none}</style>');

  var ONWALL = 'Board', INSIDE = 'On the window, inside', OUTSIDE = 'On the window, outside', PAL = 'boards';
  /* wide, high, how many rows it takes, and the price of the board: the same as a small sign without holes */
  var SHEET = { 'A4': [21, 29.7, 14, 21.85, 300], 'A3': [29.7, 42, 20, 43.75, 250], 'A2': [42, 59.4, 28, 87.5, 200] };   /* and the dots to the inch of its print file */
  var MENU = { head: 'KERVO Barbers', foot: 'Walk-ins welcome, closed Mondays', rows: 'Cuts\nDry cut: £18\nSkin fade: £22\nScissor cut: £24\nKids under 12: £14\nBeards\nBeard trim: £12\nHot towel shave: £20\nTogether\nCut and beard trim: £28\nWash, cut and style: £30' };
  /* the example words end in spaces nobody sees: so a customer who types the very same words doesn't get EXAMPLE ONLY across their own design */
  var EG = '\n  ';
  var noHoles = 'None', HOLES = [noHoles, '2 at the top', '4, one in each corner'];
  var looks = Object.keys(STYLE), LEAST = .7;   /* cm: the smallest letters we print on these */
  /* an optional line whose example shows only while nothing of theirs is there: two steps, one of them on the page */
  var twin = function (st, eg, fresh, more) { return [true, false].map(function (x) { return Object.assign({}, st, { ph: eg, demo: x ? eg : '', when: function (s, api) { return (!more || more(s, api)) && fresh(s, api) === x; } }); }); };
  var PICS = '.svg,.png,.jpg,.jpeg,.jfif,.webp', PICTYPES = 'PNG · JPG · SVG · max 20 MB';   /* no PDF here: we couldn't draw it in the file we print from */
  /* the last few drawings, so one key press draws the board once and not four times */
  var kept = [];
  function once(key, make) { var i, r; for (i = 0; i < kept.length; i++) if (kept[i][0] === key) return kept[i][1]; r = make(); kept.unshift([key, r]); kept.length = Math.min(kept.length, 8); return r; }
  var tones = function (s) { return { a: VED.colour(s.col, PAL).hex, b: VED.colour(s.acc, PAL).hex }; };
  var holesIn = function (n) { return n === HOLES[1] ? [[0, 0], [1, 0]] : n === HOLES[2] ? [[0, 0], [1, 0], [0, 1], [1, 1]] : []; };   /* the corners that get one; edge() says how far in */

  /* the whole price list as parts in cm. cap, head and foot = how tall the letters of the rows, the heading and the bottom line came out */
  function priceList(s, api) {
    var f = api.file('logo'), d = VED.products['price-lists'].dims(s), t = tones(s), T = { look: s.look, a: t.a, b: t.b, head: tidy(s.head), foot: tidy(s.foot), logo: f, holes: s.made === ONWALL && s.holes !== noHoles ? edge(d) : 0, low: s.made === ONWALL && s.holes === HOLES[2] };
    return once(JSON.stringify(['p', d, T.look, T.a, T.b, T.head, T.foot, f && f.url, T.holes, T.low, s.rows, document.fonts.status]), function () {
      var S = Math.sqrt(d[0] * d[1]), R = rowsOf(s.rows), p = paper(T, d[0], d[1], S * (f ? .215 : d[0] > d[1] ? .155 : .17), T.foot ? S * .08 : 0), c = crown(T, p), l = listed(R, p.body, T, Math.max(S * .031, Math.min(S * (R.length < 7 ? .072 : .052), c.head * .85)));   /* a short list may stand big, but never bigger than its heading */
      return { L: p.L.concat(c.L, l.L), cap: l.cap, head: c.head, foot: c.foot };
    });
  }
  /* a board in the preview: its parts, rounded corners when the board has them, and the holes */
  function plate(L, r, d, holes, round, id) {
    var k = r.k, q = edge(d), o = '<clipPath id="' + id + '"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" rx="' + (round ? .6 * k : 0) + '"/></clipPath><g clip-path="url(#' + id + ')">' + svg(L, r.x, r.y, k) + '</g>';
    holesIn(holes).forEach(function (h) { o += '<circle cx="' + (r.x + (h[0] ? d[0] - q : q) * k) + '" cy="' + (r.y + (h[1] ? d[1] - q : q) * k) + '" r="' + Math.max(1.6, .25 * k) + '" fill="#C6CDD6" stroke="#4A525C"/>'; });
    return o;
  }
  /* a painted wall with a light switch, 8.6 cm like every one in Britain, to give the size away */
  function wall(r) {
    var k = r.k, z = 8.6 * k, x = r.x + r.w + Math.min(9 * k, (600 - r.x - r.w - z) / 2), y = r.y + r.h - z * 1.3;
    return '<defs><linearGradient id="vplw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9D2CC"/><stop offset="1" stop-color="#A9B6AE"/></linearGradient></defs><rect width="600" height="400" fill="url(#vplw)"/>' +
      (x + z < 590 ? '<rect x="' + (x + 1.5) + '" y="' + (y + 2) + '" width="' + z + '" height="' + z + '" rx="' + z * .06 + '" fill="rgba(10,18,29,.25)"/><rect x="' + x + '" y="' + y + '" width="' + z + '" height="' + z + '" rx="' + z * .06 + '" fill="#F7F8F8"/><rect x="' + (x + z * .36) + '" y="' + (y + z * .3) + '" width="' + z * .28 + '" height="' + z * .4 + '" rx="' + z * .03 + '" fill="#fff" stroke="#C3C9CD"/><path d="M' + (x + z * .36) + ' ' + (y + z * .5) + 'h' + z * .28 + '" stroke="#C3C9CD"/>' : '');
  }
  /* a shop window from the street: a dark room behind the glass, the frame, and what the glass throws back */
  function pane(r, over) {
    var shine = '<path d="M-20 330L250 -20h90L70 400h-90zM300 400L560 40v90L372 400z" fill="#fff" opacity=".1"/>';
    return over ? shine : '<defs><linearGradient id="vplg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F7486"/><stop offset="1" stop-color="#37475A"/></linearGradient></defs><rect width="600" height="400" fill="url(#vplg)"/><path d="M60 400V250h150v150M400 400V210h120v190" fill="#2C3949" opacity=".55"/><circle cx="135" cy="70" r="26" fill="#F7E3A1" opacity=".5"/><circle cx="470" cy="70" r="26" fill="#F7E3A1" opacity=".5"/><path d="M135 0v46M470 0v46" stroke="#222C38" stroke-width="3"/><path d="M8 8h584v384H8z" fill="none" stroke="#1B222B" stroke-width="16"/>';
  }

  VED.register('price-lists', {
    name: 'Price lists and menu boards', group: G, anchor: 'board', tiers: 'sign',
    facts: 'Type your rows and prices, we set them out · four looks · a board for the wall, or a print for inside or outside the glass · A4 to A2 · an A3 board for £43.75', tile: 'Your own rows and prices on a board or in the window',
    steps: [
      { t: 'picker', id: 'look', label: 'Look', ask: 'Pick a look', v: looks[0], help: 'Change it any time: your words stay.', opts: function () {
        return looks.map(function (L) { return [L, '', '', '', once('mini' + L + document.fonts.status, function () { var T = { look: L, a: VED.colour(STYLE[L].a, PAL).hex, b: VED.colour(STYLE[L].b, PAL).hex, head: 'KERVO' }, p = paper(T, 24, 14.4, 4.4, 0); return svg(p.L.concat(crown(T, p).L, listed(rowsOf('Cuts\nDry cut: £18\nBeard trim: £12'), p.body, T, 1.5).L), 2, 1, 4); })]; });
      } },
      { t: 'text', id: 'head', label: 'Heading', ask: 'The heading', req: true, reqName: 'your heading', v: '', max: 40, ph: MENU.head, demo: MENU.head + EG },
      { t: 'area', id: 'rows', label: 'Rows', ask: 'Your rows and prices', req: true, reqName: 'your rows and prices', v: '', ph: MENU.rows, demo: MENU.rows + EG, help: 'One to a line, like Dry cut: £18. A line with no price is a heading.' }
    ].concat(twin({ t: 'text', id: 'foot', label: 'Bottom line', ask: 'A line at the bottom', opt: true, v: '', max: 44 }, MENU.foot, function (s, api) { return !tidy(s.head) && !tidy(s.rows) && !tidy(s.foot) && !api.file('logo'); }), [
      { t: 'upload', id: 'logo', label: 'Logo', opt: true, cap: 'Upload logo', prop: 'Logo', accept: PICS, types: PICTYPES, help: 'Goes beside or above the heading.' },
      { t: 'colour', id: 'col', label: 'Main colour', v: STYLE[looks[0]].a, palette: PAL, custom: true },
      { t: 'colour', id: 'acc', label: 'Second colour', v: STYLE[looks[0]].b, palette: PAL, custom: true },
      { t: 'picker', id: 'made', label: 'Made as', ask: 'Where does it go?', v: ONWALL, opts: [
        [ONWALL, 'For the wall: 3 mm aluminium, matt', '', '', '<rect x="4" y="1" width="92" height="57" fill="#B9C4BD"/><rect x="33" y="8" width="36" height="46" rx="2" fill="#0A121D" opacity=".3"/><rect x="31" y="6" width="36" height="46" rx="2" fill="#F6F1E4"/><path d="M31 8a2 2 0 0 1 2-2h32a2 2 0 0 1 2 2v7H31z" fill="#142E5C"/><path d="M36 22h16M36 28h13M36 34h17M36 40h12M36 46h15M57 22h5M57 28h5M57 34h5M57 40h5M57 46h5" stroke="#111418" stroke-width="2"/>'],
        [INSIDE, 'Cling film, no glue. Reads from the street', '', '', '<rect x="4" y="1" width="92" height="57" fill="#40536A"/><rect x="31" y="6" width="36" height="46" fill="#F6F1E4"/><path d="M31 6h36v9H31z" fill="#142E5C"/><path d="M36 22h16M36 28h13M36 34h17M36 40h12M36 46h15M57 22h5M57 28h5M57 34h5M57 40h5M57 46h5" stroke="#111418" stroke-width="2"/><path d="M4 50L46 1h20L16 58H4zM62 58L96 18v18L78 58z" fill="#fff" opacity=".28"/><path d="M5.5 2.5h89v54h-89z" fill="none" stroke="#1B222B" stroke-width="3"/>'],
        [OUTSIDE, 'White vinyl with a clear layer over the print', '', '', '<rect x="4" y="1" width="92" height="57" fill="#40536A"/><path d="M4 50L46 1h20L16 58H4zM62 58L96 18v18L78 58z" fill="#fff" opacity=".2"/><path d="M5.5 2.5h89v54h-89z" fill="none" stroke="#1B222B" stroke-width="3"/><rect x="33" y="8" width="36" height="46" fill="#0A121D" opacity=".35"/><rect x="31" y="6" width="36" height="46" fill="#F6F1E4"/><path d="M31 6h36v9H31z" fill="#142E5C"/><path d="M36 22h16M36 28h13M36 34h17M36 40h12M36 46h15M57 22h5M57 28h5M57 34h5M57 40h5M57 46h5" stroke="#111418" stroke-width="2"/><path d="M12 10l-3 7M22 24l-3 7M84 12l-3 7M90 30l-3 7M14 36l-3 7M80 44l-3 7" stroke="#CFE4F5" stroke-width="1.8"/>']
      ] },
      { t: 'cards', id: 'size', label: 'Size', v: 'A3', opts: Object.keys(SHEET).map(function (k) { return [k, SHEET[k][0] + ' × ' + SHEET[k][1] + ' cm, up to ' + SHEET[k][2] + ' rows']; }), help: 'The price includes setting out your rows.' },
      { t: 'chips', id: 'way', label: 'Which way round', v: 'Tall', opts: ['Tall', 'Wide'] },
      { t: 'chips', id: 'holes', label: 'Holes for screws', v: noHoles, opts: HOLES, when: function (s) { return s.made === ONWALL; }, help: 'Drilled 5 mm, no extra cost. Screws are not included.' },
      { t: 'qty', v: 1, presets: [1, 2, 5, 10] },
      { t: 'info', when: function (s) { return tidy(s.rows); }, html: function (s) {
        var d = VED.products['price-lists'].dims(s), on = s.near === 'y';
        return '<b>Check every price: we print what you type.</b> Allergens, and anything else you have to show, are yours to check.<br><button type="button" class="ved-chip" style="margin-top:10px" data-set="near" data-v="' + (on ? 'n' : 'y') + '" aria-expanded="' + on + '">' + (on ? 'Close it' : 'Read it up close') + '</button>' +
          (on ? '<svg viewBox="0 0 ' + d[0] * 20 + ' ' + d[1] * 20 + '" role="img" aria-label="Your price list, up close" style="display:block;width:100%;height:auto;margin-top:12px">' + svg(priceList(s, VED.api).L, 0, 0, 20) + '</svg>' : '');
      } },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling and every price.' }
    ]),
    onSet: function (k, s) { if (k === 'look' && looks.some(function (L) { return STYLE[L].a === s.col && STYLE[L].b === s.acc; })) { s.col = STYLE[s.look].a; s.acc = STYLE[s.look].b; } },
    /* what the logo stands on: the band of colour, the board itself, or its own card */
    behind: function (s, api) { var u = /Classic|Night/.test(s.look) ? tones(s).a : STYLE[s.look].bg; return card(api.file('logo'), u) || u; },
    dims: function (s) { var d = SHEET[s.size] || SHEET.A3; return s.way === 'Wide' ? [d[1], d[0]] : [d[0], d[1]]; },
    /* on glass: the window poster rates (ve-designer-products-1.js: £45 a m² cling, £38 outside and a fifth more laminated, £8 at least), and £8 once for setting the design */
    unit: function (s) {
      var d = SHEET[s.size] || SHEET.A3, u; if (s.made === ONWALL) { this.minTotal = 0; return d[3]; }
      u = Math.max(8, d[0] * d[1] / 10000 * (s.made === INSIDE ? 45 : 38 * 1.2)); this.minTotal = u + 8; return u;
    },
    check: function (s, api) {
      var R = rowsOf(s.rows), d = SHEET[s.size] || SHEET.A3, up = { A4: 'A3', A3: 'A2' }[s.size], out = [], p, t = tones(s), y = STYLE[s.look], f = api.file('logo'), bare, few, prices = R.filter(function (r) { return r.p; }).length, heads = R.length - prices;
      var go = up ? ' or <button type="button" class="ved-link" data-set="size" data-v="' + up + '">go up to ' + up + '</button>' : '', say = function (level, msg, id) { out.push({ id: id || 'rows', near: true, level: level, msg: msg }); };
      if (R.length) {
        p = priceList(s, api);
        bare = R.map(function (r, i) { return r.s ? 0 : i + 1; }).filter(Boolean)[0]; few = R.filter(function (r) { return !r.p && /\s\d+([.,]\d\d)?$/.test(r.s); })[0];
        if (bare) say('error', 'Row ' + bare + ' is only a price. Type what it is for in front of it, like Dry cut: £18.');
        else if (R.length > d[2]) say('error', 'That’s ' + R.length + ' rows, and ' + s.size + ' takes ' + d[2] + '. Take rows out' + (go || ', or split them over two boards') + '.');
        else if (p.cap < LEAST) say('error', 'Your rows come out ' + (p.cap ? 'only ' + Math.floor(p.cap * 10) + ' mm tall' : 'too long for this size') + ', and we print nothing under 7 mm. Shorten the longest row, take rows out' + go + '.');
        else if (prices) say('info', (prices === 1 ? '1 price' : prices + ' prices') + (heads ? ' and ' + (heads === 1 ? '1 heading' : heads + ' headings') : '') + '. The letters come out ' + Math.round(p.cap * 10) + ' mm tall.');
        if (!prices) say('warn', 'None of your rows has a price yet. Type it like Dry cut: £18.');
        else if (few) say('warn', '“' + D.esc(few.s) + '” has no £ in front of the number, so it shows as a heading. For a price, type it like Dry cut: £18.');
      }
      if (R.length || tidy(s.head) || tidy(s.foot)) p = p || priceList(s, api), ['head', 'foot'].forEach(function (k) { if (p[k] < LEAST) say('error', 'This line comes out only ' + Math.floor(p[k] * 10) + ' mm tall, and we print nothing under 7 mm. Make it shorter' + go + '.', k); });
      if (f && f.img && !f.vec && Math.max(f.w, f.h) < 400) say('warn', 'This logo is small (' + f.w + ' × ' + f.h + ' px), so it may look soft. A bigger picture or an SVG is safer.', 'logo');
      if (clear(t.b, y.bg) !== t.b) say('warn', api.colour(s.acc, PAL).name + ' is hard to read on this look, so your prices show in ' + (y.ink === WHITE ? 'white. Pick a lighter colour.' : 'black. Pick a darker colour.'), 'acc');
      if (!/Classic|Night/.test(s.look) && clear(t.a, y.bg) !== t.a) say('warn', api.colour(s.col, PAL).name + ' is hard to read on this look, so your heading shows in black. Pick a darker colour.', 'col');
      return out;
    },
    meta: function (s) { var d = this.dims(s); return d[0] + ' × ' + d[1] + ' cm · ' + { 'Board': '3 mm aluminium board', 'On the window, inside': 'cling, inside the glass', 'On the window, outside': 'vinyl, outside the glass' }[s.made]; },
    props: function (s, api) {
      var d = this.dims(s), b = s.made === ONWALL, c = function (k) { return api.colour(s[k], PAL).name; }, f = api.file('logo');
      return { Material: b ? 'Aluminium board, 3 mm composite' : s.made === INSIDE ? 'Window film for inside the glass (cling film, no glue)' : 'Window film for outside the glass (white vinyl)', Size: s.size + (s.way === 'Wide' ? ' wide' : ' tall'), 'Size (cm)': d[0] + ' wide x ' + d[1] + ' high', Holes: !b ? '' : s.holes === noHoles ? 'None' : s.holes + ', 5 mm, ' + edge(d) + ' cm in from both edges of the board',
        Print: b ? '' : s.made === INSIDE ? 'MIRRORED (reverse print), white behind. The print file is the right way round: mirror it' : 'Right way round on white', Laminate: b ? 'Matt' : s.made === INSIDE ? 'None' : 'Gloss', Corners: b ? 'Square' : '', 'Print size (mm)': f && !f.img ? '' : VED.printSize(d),
        Look: s.look, Colours: 'main ' + c('col') + ', second ' + c('acc'), Heading: tidy(s.head), Rows: rowsOf(s.rows).map(function (r) { return r.p ? r.s + ' ' + r.p : '[' + r.s + ']'; }).join(' | '), 'Bottom line': tidy(s.foot) };
    },
    eg: function (s) { return s.rows === MENU.rows + EG || s.head === MENU.head + EG; },
    photoLabel: 'In place', flatLabel: 'Flat, with its size',
    photo: function (s, api) {
      var d = this.dims(s), b = s.made === ONWALL, eg = this.eg(s), r = D.box(d[0], d[1], b ? 520 : 440, b ? eg ? 338 : 356 : 316, 300, eg ? 187 : 200), L = priceList(s, api).L;
      return '<svg viewBox="0 0 600 400" role="img" aria-label="Your price list ' + (b ? 'on a wall' : 'in a shop window') + ', to scale">' + (b ? wall(r) : pane(r)) + (s.made === INSIDE ? '' : '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(10,18,29,.35)"/>') + plate(L, r, d, b && s.holes, false, 'vplp') + (s.made === INSIDE ? pane(r, true) : '') + (eg ? tag('EXAMPLE ONLY · YOUR ROWS GO HERE') : '') + '</svg>';
    },
    draw: function (s, api) {
      var d = this.dims(s), b = s.made === ONWALL, r = D.box(d[0], d[1], 440, 300, 300, 190), eg = this.eg(s);
      return D.frame(false) + '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(0,0,0,.4)"/>' + plate(priceList(s, api).L, r, d, b && s.holes, false, 'vplf') + (eg ? D.note('EXAMPLE ONLY · YOUR ROWS GO HERE', r.y - 14) : '') +
        D.known(4, r.x - 20, r.y + r.h, r.k) + D.dimH(r.x, r.x + r.w, r.y + r.h + 20, d[0] + ' CM') + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, d[1] + ' CM');
    },
    printFiles: function (s, api) {
      var d = this.dims(s), f = api.file('logo'); if (f && !f.img) return [];
      return document.fonts.ready.then(function () { return jpg(priceList(s, api).L, d[0], d[1], SHEET[s.size][4], 'price-list-' + s.size + '-' + (s.way === 'Wide' ? 'wide' : 'tall') + '-' + d.join('x') + 'cm'); }).then(function (file) { return [{ label: 'Print file', file: file }]; });
    }
  });

  /* ================= Car and bike show boards =================
     Small sign rate (ve-designer-products-2.js), and £8 once for setting the design. Always an A size, lying down, with a photo:
     never the shape or the layout of a number plate */
  var TALE = 'Bought from the first owner and driven every summer since. The shell went back to bare metal in 2016 and was painted at home. The engine is the one it left the factory with, rebuilt twice.';
  /* what they show: the words and the drawing it opens with. The labels of the facts are what the button puts in the box */
  var KIND = {
    'Car': { name: 'KERVO 2000 GT', year: '1974', facts: 'Engine: 1,998 cc, twin carburettors\nGearbox: 5 speed\nPower: 145 bhp\nPaint: Signal red, 2019\nInterior: Original black vinyl\nBrakes: Vented front discs\nOwned since: 1998\nMiles: 61,400', more: ['Wheels', 'Restored', 'Shows'] },
    'Bike': { name: 'KERVO 750 Twin', year: '1978', facts: 'Engine: 748 cc, parallel twin\nPower: 52 bhp\nFrame: Powder coated black\nForks: Rebuilt 2021\nExhaust: Stainless, two into two\nBrakes: Twin front discs\nOwned since: 2004\nMiles: 28,700', more: ['Wheels', 'Paint', 'Shows'] },
    'Van or camper': { name: 'KERVO Camper', year: '1972', facts: 'Engine: 1,600 cc, air cooled\nGearbox: 4 speed\nPaint: Cream over green\nInterior: Oak units, bed for two\nRoof: Side lifting\nSleeps: Four\nOwned since: 2010\nConverted: 2012, at home', more: ['Wheels', 'Miles', 'Shows'] },
    'Something else': { name: 'KERVO 35', year: '1962', facts: 'What it is: Farm tractor\nEngine: 3 cylinder diesel\nPower: 35 hp\nPaint: Blue and grey\nOwned since: 2008\nRestored: 2014 to 2016', more: ['Found', 'Shows'] }
  };
  var KINDS = Object.keys(KIND), OWNER = 'Owned by Sam Taylor', LINK = 'www.kervo.co.uk/build', SCAN = 'Scan for the full build', noHole = 'No holes', twoHoles = 'Two at the top';
  /* the second colour of the Classic look stands on its navy band here, so it is a light one */
  var TWO = function (L) { return [STYLE[L].a, L === 'Classic' ? 'Safety Yellow' : STYLE[L].b]; };
  var KEEPS = { Left: 'xMinYMid', Right: 'xMaxYMid', Top: 'xMidYMin', Bottom: 'xMidYMax' };   /* the engine's own four, for "Which part to keep" */
  /* one fact to a line, "Engine: 1,998 cc" or "Engine - 1,998 cc", but "Restored 2016 - 2019" and "Compression 9.5:1" are one piece. A label
     with nothing after it drops out, and a line without a label runs from side to side */
  var factsOf = function (t) {
    return String(t || '').split(/\r?\n/).map(function (l) { var s = tidy(l).replace(/^[:\s]+/, ''), m = !/^[^:]*\d:\d/.test(s) && s.match(/^([^:]+?) ?:(?!\/\/) ?(.*)$/) || s.match(/^(\D{1,24}?) [-–—] (.+)$/); return m ? { s: m[2] ? m[1] : '', p: m[2] } : { s: s, p: '' }; }).filter(function (r) { return r.s; });
  };
  var link = function (v) { v = tidy(v); return !v || !VED.ruleOk('web', v) ? '' : /^https?:\/\//i.test(v) ? v : 'https://' + v; };

  /* a drawn car, bike, camper or tractor where their photo goes, in the space x, y, w, h: only ever an example, a photo is needed to order.
     Drawn on a field of 120 x 80 that fills the space */
  function sketch(kind, x, y, w, h) {
    var k = Math.max(w / 120, h / 80), ox = x + (w - 120 * k) / 2, oy = y + (h - 80 * k) / 2, L = [], red = '#B3202C', dk = '#191E24', gl = '#2A3A4E', chrome = '#D7DDE1';
    var n = function (v) { return +v.toFixed(3); }, p = function (d, f, s, sw) { L.push(path(d.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (_, a, b) { return n(ox + a * k) + ' ' + n(oy + b * k); }), f, s, sw && n(sw * k))); };
    var o = function (cx, cy, r, f) { L.push(box(ox + (cx - r) * k, oy + (cy - r) * k, 2 * r * k, 2 * r * k, f, r * k)); }, ring = function (cx, cy, r, sw, s) { var R = n(r * k); L.push(path('M' + n(ox + (cx - r) * k) + ' ' + n(oy + cy * k) + 'a' + R + ' ' + R + ' 0 1 0 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 0 ' + -2 * R + ' 0', '', s, n(sw * k))); };
    var wheel = function (cx, cy, r) { o(cx, cy, r, dk); o(cx, cy, r * .62, chrome); o(cx, cy, r * .42, '#8B959E'); o(cx, cy, r * .17, chrome); };
    L.push(box(x, y, w, h, '#BCD5E4'), box(x, y + h * .26, w, h * .3, '#D3E3EA'), box(x, oy + 44 * k, w, y + h - oy - 44 * k, '#83996C'), box(x, oy + 60 * k, w, y + h - oy - 60 * k, '#758B60'));
    p('M-20 46L-20 38Q-8 32 4 37Q14 30 27 36Q40 31 52 37Q66 32 78 36Q92 29 104 36Q116 31 140 38L140 46Z', '#5E7A5B');
    p('M10 66Q60 58 112 66Q60 74 10 66Z', '#5B6E4B');
    if (kind === 'Bike') {
      ring(30, 54, 11.4, 2.4, dk); ring(90, 54, 11.4, 2.4, dk); p('M30 43L30 65M19 54L41 54M22 46L38 62M38 46L22 62M90 43L90 65M79 54L101 54M82 46L98 62M98 46L82 62', '', chrome, .4);
      p('M43 33L55 57L75 57L81 40', '', dk, 2.2); p('M72 55L90 54', '', dk, 2.6); p('M79 40L89 53', '', chrome, 1.8); p('M30 54L42 29', '', chrome, 2.4); p('M41 30L47 25L53 26', '', dk, 1.7); o(30, 54, 2, dk); o(90, 54, 2.4, dk);
      p('M54 43L70 43L72 58L56 58Z', '#939DA6'); p('M55 46L70 46M55.5 49L70.5 49M56 52L71 52', '', '#5E6871', .9); p('M61 50Q55 60.5 64 60.5L100 58', '', chrome, 2.6);
      p('M18 45Q29 37 41 45', '', red, 1.8); p('M45 37Q50 29 62 31L72 35L71 40L50 41.5Z', red); p('M50 35Q55 31.5 64 34', '', '#E8A0A4', .8); p('M70 36Q80 32.5 95 35L98 37L93 40L72 41Z', dk); p('M95 37Q103 41 104 48', '', dk, 1.6); o(39, 33.5, 4, chrome); o(38.5, 33.5, 3, '#F5ECC6'); o(98.5, 38, 1.5, '#E4572E');
    } else if (kind === 'Van or camper') {
      p('M14 57L14 28Q14 19 23 19L98 19Q104 19 106 26L110 41L110 57Z', '#F4EDDA'); p('M14 57L14 40L109.7 40L110 41L110 57Z', '#2F6B57'); p('M14 40L109.7 40', '', chrome, 1.2);
      p('M20 25L38 25L38 36L20 36ZM43 25L61 25L61 36L43 36ZM66 25L84 25L84 36L66 36ZM89 25L99 25L103.5 36L89 36Z', gl, chrome, .8); p('M20 25L24 25L22 36L20 36ZM38 25L34 25L36 36L38 36ZM43 25L47 25L45 36L43 36ZM61 25L57 25L59 36L61 36Z', '#D9705F'); p('M63.5 21L63.5 55M86.5 21L86.5 55M40.5 40L40.5 55', '', '#1F4C3D', .5); p('M81 43.5L84.5 43.5M69 43.5L65.5 43.5', '', chrome, 1);
      o(32, 57, 10, '#173A2F'); o(92, 57, 10, '#173A2F'); wheel(32, 57, 8.5); wheel(92, 57, 8.5); p('M11 54.5L20 54.5M103 54.5L113 54.5', '', chrome, 2.6); o(108, 47, 2.4, '#F5ECC6'); o(15, 47, 1.6, '#E4572E');
    } else if (kind === 'Something else') {
      p('M46 38L46 21M44.5 21L49 19.5', '', dk, 2.2); p('M26 40Q26 36.5 30 36L68 34L68 54L26 54Z', '#2C6DA8'); p('M26 40L31 40L31 51L26 51Z', dk); p('M36 41L62 40M36 45L62 44.5M36 49L62 49', '', '#1E4E7C', .9); p('M36 54L36 60', '', dk, 4); p('M68 50L71 18L95 18L98 50Z', '', '#2C6DA8', 2.4); p('M66 16.5L98 16.5', '', '#2C6DA8', 3.4); p('M72.5 34L73.8 20L92.5 20L93.8 34Z', '#9FB9C9'); p('M77 36L79 27L86 27L87 36Z', dk); p('M64 40Q66 32 83 32Q101 32 102 46L64 50Z', '#2C6DA8'); p('M64 37L69 33', '', dk, 1.4);
      wheel(83, 50, 15); wheel(36, 58, 8); o(29, 38, 1.8, '#F5ECC6');
    } else {
      p('M12 55L12 47Q12 44 18 43L41 40L53 30.5Q55 29 59 29L76 29Q80 29 83 31.5L93 40L105 42Q110 43 110 48L110 55Z', red); p('M12 52L110 52L110 56L12 56Z', '#86161F'); p('M17 45.5L106 44.5', '', '#D9606A', .7);
      p('M46 40L56 32L67.5 32L67.5 40ZM70.5 40L70.5 32L77 32Q79.5 32 81.5 34L88 40Z', gl, chrome, .8); p('M57 39L62 33L64 33L59 39Z', '#4B6078'); p('M69 41L69 52M46 41Q44.5 47 46.5 52', '', '#86161F', .6); p('M72 43.5L76.5 43.5', '', chrome, 1);
      o(32, 56, 10, '#5C0E15'); o(90, 56, 10, '#5C0E15'); wheel(32, 56, 8.6); wheel(90, 56, 8.6); p('M9 50.5L18 50.5M103 50.5L113 50.5', '', chrome, 2.4); o(15.5, 46.5, 2.2, '#F5ECC6'); o(108, 46.5, 1.4, '#E4572E');
    }
    return L;
  }

  /* The facts R = [{ s: 'Engine', p: '1,998 cc' }, …] in the space z, one size for all, the biggest that fits: what it is on the left in the
     colour key, the words after it on the right. Facts run long, so the letters are narrow and long words take another line, and many short
     ones stand in two columns, but only when the letters gain from it. They start at the top or, with T.mid, stand level with that. Gives the
     parts, and how tall the letters came out */
  function facts(R, z, T, key, most) {
    var y = STYLE[T.look], n = 'Barlow', N = R.length, sp = run('n n', n) - run('nn', n), best = null, L = [], line = '', dots = '';
    var cut = function (s) { var W = s.split(' '); return { s: s, W: W, w: W.map(function (v) { return run(v, n); }), all: run(s, n) }; };
    var M = R.map(function (r) { return { s: cut(r.s), p: cut(r.p) }; });   /* measured once, in letter heights: this runs again with each key they press */
    var wrap = function (m, max) {
      var out = [], at = 1e9; max += .001; if (m.all <= max) return [m.s];
      m.W.forEach(function (v, i) { if (at + sp + m.w[i] <= max) { out[out.length - 1] += ' ' + v; at += sp + m.w[i]; } else { out.push(v); at = m.w[i]; } });
      return Math.max.apply(null, m.w) > max ? null : out;
    };
    /* all of it at letter height c with at most so many lines to a fact, or null when it doesn't fit. q = how open they stand */
    var lay = function (cols, lines, q, c) {
      var gut = cols > 1 ? c * 2.4 : 0, w = (z.w - gut) / cols, room = w / c, rows = [], sum = [0], cutAt = N, h, i, m, a, s, p, k;
      for (i = 0; i < N; i++) {
        m = M[i]; a = m.p.s ? Math.min(m.s.all, Math.max(room * .45, room - 1.2 - m.p.all)) : room; s = wrap(m.s, a); p = m.p.s ? wrap(m.p, room - a - 1.2) : []; if (!s || !p) return null;
        k = Math.max(s.length, p.length); if (k > lines) return null; rows.push({ s: s, p: p, tall: (1 + (k - 1) * 1.45) * c }); sum.push(sum[i] + rows[i].tall + c * q);
      }
      h = sum[N] - c * q;
      if (cols > 1) for (i = 1; i < N; i++) { k = Math.max(sum[i], sum[N] - sum[i]) - c * q; if (k < h) { h = k; cutAt = i; } }
      return h <= z.h ? { rows: rows, c: c, h: h, q: q, w: w, gut: gut, cut: cutAt } : null;
    };
    [[1, 1], [1, 2], [1, 3], [1, 4], [2, 1]].forEach(function (o) {
      var top = null; if (o[0] > 1 && N < 9) return;
      [1.15, .85, .6].forEach(function (q, j) {
        var lo = 0, hi = most, i, m, f, got = null; for (i = 0; i < 14; i++) { m = (lo + hi) / 2; if (f = lay(o[0], o[1], q, m)) { got = f; lo = m; } else hi = m; }
        if (got && (got.v = got.c * [1, .9, .8][j]) && (!top || got.v > top.v)) top = got;
      });
      if (top && (!best || top.v > best.v * (o[0] > 1 ? 1.05 : 1.35) || best.c < .5 && top.c > best.c)) best = top;
    });
    if (!best) return { L: [], cap: 0 };
    var c = best.c, long = Math.max(best.cut, N - best.cut), more = Math.min((z.h - best.h) / Math.max(1, long - 1), c * .75), all = best.h + more * (long - 1), over = c * best.q + more, top = Math.max(z.y, Math.min(z.y + z.h, T.mid + all / 2) - all), at = top, x = z.x;
    best.rows.forEach(function (r, i) {
      if (i === best.cut) { x += best.w + best.gut; at = top; }
      r.s.forEach(function (s, j) { L.push(words(x, at + c * (1 + j * 1.45), s, c, r.p.length ? key : y.ink, n, 'start')); });
      r.p.forEach(function (s, j) { L.push(words(x + best.w, at + c * (1 + j * 1.45), s, c, y.ink, n, 'end')); });
      if (y.dots && r.p.length && r.s.length === 1) dots += leader(x + run(r.s[0], n) * c, x + best.w - run(r.p[0], n) * c, x + best.w, at + c, c);
      at += r.tall + over; if (!y.dots && i < N - 1 && i !== best.cut - 1) line += 'M' + x + ' ' + (at - over / 2) + 'h' + best.w;
    });
    if (line) L.push(path(line, '', mix(y.bg, y.ink, .25), c * .06)); if (dots) L.push(path(dots, mix(y.bg, y.ink, .55)));
    return { L: L, cap: c };
  }

  /* the story in lines of width w, as big as fits in h. Gives the parts and how tall its letters came out */
  function tale(s, x, y, w, h, most, ink) {
    var W = tidy(s).split(' '), M = W.map(function (v) { return run(v, 'Barlow'); }), sp = run('n n', 'Barlow') - run('nn', 'Barlow'), c, L, at;
    for (c = most; c > .05; c *= .97) {
      L = []; at = 1e9;
      W.forEach(function (v, i) { if (at + sp + M[i] <= w / c) { L[L.length - 1] += ' ' + v; at += sp + M[i]; } else { L.push(v); at = M[i]; } });
      if ((L.length - 1) * c * 1.7 + c * 1.25 <= h && Math.max.apply(null, M) <= w / c) break;
    }
    return { cap: c, L: L.map(function (l, i) { return words(x, y + c + i * c * 1.7, l, c, ink, 'Barlow', 'start'); }) };
  }

  /* where everything goes on a board of W x H cm. The photo is 3 wide by 2 high with a story under it, else bigger and 4 by 3, the shape most phones take */
  function places(T, W, H) {
    var S = Math.sqrt(W * H), foot = T.owner || T.code, p = paper(T, W, H, S * .155, foot ? S * .085 : 0), z = p.body, g = S * .03, side = Math.min(z.w * (T.story ? .5 : .55), z.h * (T.story ? .72 * 1.5 : 4 / 3)), P = { p: p, S: S, g: g, foot: foot };
    P.photo = { x: z.x, y: z.y, w: side, h: T.story ? side / 1.5 : Math.min(z.h, side * .75) };
    P.facts = { x: z.x + side + g * 1.2, y: z.y, w: z.w - side - g * 1.2, h: z.h };
    if (T.code) { P.qr = H * .19; P.qx = z.x + z.w - P.qr; P.qy = H - P.qr - (T.look === 'Heritage' ? p.m * 1.25 : p.foot.h * .22); P.facts.h = P.qy - g * .8 - z.y; }
    if (!T.story) P.photo.y += Math.max(0, (T.code ? Math.min(z.h, P.facts.h) : z.h) - P.photo.h) / 2;   /* nothing under it: in the middle, and the facts level with it */
    return P;
  }
  function showBoard(T, W, H) {
    var P = places(T, W, H), p = P.p, y = STYLE[T.look], hf = y.car || y.n, hd = p.head, ft = p.foot, z = P.photo, L = [], out = { facts: 99, story: 99, name: 99, foot: 99 }, mid = T.look === 'Heritage', c, r, w, n, k, yc = clear(T.b, hd.under) === T.b ? T.b : hd.c, key = clear(T.b, y.bg) === T.b ? T.b : clear(T.a, y.bg);
    /* the name and the year share the head */
    c = T.year ? Math.min(hd.h * .6, hd.w * .24 / run(T.year, hf)) : 0; w = T.year ? run(T.year, hf) * c + P.S * .05 : 0;
    if (mid) {
      n = run(T.name, hf); r = T.year ? run(T.year, hf) + 1 : 0; c = Math.min(hd.h * .62, hd.w / (n + r)); k = hd.x + (hd.w - (n + r) * c) / 2;
      L.push(words(k, hd.y + hd.h / 2 + c / 2, T.name, c, hd.c, hf, 'start')); if (T.year) L.push(words(k + (n + r) * c, hd.y + hd.h / 2 + c / 2, T.year, c, yc, hf, 'end')); out.name = c;
    } else {
      r = stack([{ s: T.name, n: hf, f: hd.c, lines: 2 }], hd.x, hd.y, hd.w - w, hd.h, 'start', .66); out.name = Math.min.apply(null, r.caps); L = L.concat(r.parts);
      if (T.year) L.push(words(hd.x + hd.w, r.parts.length === 1 ? r.parts[0].y : hd.y + hd.h / 2 + c / 2, T.year, c, yc, hf, 'end'));
    }
    /* the photo, the story under it, the facts beside it */
    L = L.concat(T.photo ? pic(T.photo, z.x, z.y, z.w, z.h, T.keep) : { t: 'clip', x: z.x, y: z.y, w: z.w, h: z.h, L: sketch(T.kind, z.x, z.y, z.w, z.h) });
    if (T.story) { r = tale(T.story, z.x, z.y + z.h + P.g * .75, z.w, p.body.y + p.body.h - z.y - z.h - P.g * .75, P.S * .026, y.ink); L = L.concat(r.L); out.story = r.cap; }
    r = facts(T.facts, P.facts, { look: T.look, mid: T.story ? 0 : z.y + z.h / 2 }, key, P.S * .032); L = L.concat(r.L); out.facts = r.cap;
    /* the foot: whose it is, and the code with its words */
    w = T.code ? P.qx - P.g * .7 : ft.x + ft.w;
    if (T.owner) { c = Math.min(ft.h * .42, (T.code && T.scan ? ft.w * .42 : w - ft.x) / run(T.owner, 'Barlow')); out.foot = c; L.push(words(ft.x, ft.y + ft.h / 2 + c / 2, T.owner, c, ft.c, 'Barlow', 'start')); }
    if (T.code) {
      if (T.scan) { c = Math.min(ft.h * .42, (w - ft.x - (T.owner ? run(T.owner, 'Barlow') * c + P.g : 0)) / run(T.scan, 'Barlow')); out.foot = Math.min(out.foot, c); L.push(words(w, ft.y + ft.h / 2 + c / 2, T.scan, c, ft.c, 'Barlow', 'end')); }
      n = T.code.getModuleCount(); c = P.qr / (n + 8); out.module = c;   /* 4 modules of white all round, as a code needs */
      /* each row reaches a hair into the next, or the print file shows white lines between them */
      L.push(box(P.qx, P.qy, P.qr, P.qr, WHITE), path(VED.QR.path(T.code, P.qx + 4 * c, P.qy + 4 * c, c, DARK).match(/ d="([^"]*)"/)[1].split('v' + c.toFixed(3)).join('v' + (c * 1.04).toFixed(3)), '#000000'));
    }
    out.L = p.L.concat(L); return out;
  }

  /* what the drawing needs, out of the answers. Facts are needed, so while there are none the example's stand in */
  var lying = function (s) { var d = SHEET[s.size] || SHEET.A3; return [d[1], d[0]]; };
  function told(s, api) {
    var f = api.file('photo'), R = factsOf(s.facts), q = link(s.link), d = lying(s);
    return { look: s.look, a: VED.colour(s.col, PAL).hex, b: VED.colour(s.acc, PAL).hex, kind: s.kind, name: tidy(s.name), year: tidy(s.year), photo: f && f.url ? f : null, keep: KEEPS[s.keep] || 'xMidYMid', facts: R.length ? R : factsOf(KIND[s.kind].facts), story: tidy(s.story), owner: tidy(s.owner), code: q && VED.QR.make(q, 'M'), q: q, scan: tidy(s.scan), holes: s.holes === twoHoles ? edge(d) : 0 };
  }
  function shown(s, api) {
    var d = lying(s), T = told(s, api);
    return once(JSON.stringify(['s', d, T.look, T.a, T.b, T.kind, T.name, T.year, T.photo && T.photo.url, T.keep, T.facts, T.story, T.owner, T.code && T.q, T.scan, T.holes, document.fonts.status]), function () { return showBoard(T, d[0], d[1]); });
  }
  /* nothing of theirs yet: all of the example shows. From then on the lines they may leave out show only when they are filled in */
  var blank = function (s, api) { return !api.file('photo') && ['name', 'year', 'facts', 'story', 'owner', 'link'].every(function (k) { return !tidy(s[k]); }); };
  var kinds = function (id, st, eg) { return KINDS.map(function (K) { return Object.assign({ id: id, ph: KIND[K][id], demo: KIND[K][id] + EG, when: function (s) { return s.kind === K; } }, st); }); };

  VED.register('show-boards', {
    name: 'Car and bike show boards', group: 'Clubs and events', anchor: 'board', tiers: 'sign', fills: 'photo',
    facts: 'Your photo, the facts and the story on one board · for cars, bikes and campers · four looks · 3 mm aluminium, matt · A4 to A2 · an A3 board for £51.75', tile: 'Your photo, facts and story on a board to stand by your car or bike',
    steps: [
      { t: 'chips', id: 'kind', label: 'What is it', ask: 'What are you showing?', v: KINDS[0], opts: KINDS },
      { t: 'picker', id: 'look', label: 'Look', ask: 'Pick a look', v: looks[0], help: 'Change it any time: your words stay.', opts: function (s) {
        return looks.map(function (L) { return [L, '', '', '', once(['car', L, s.kind, document.fonts.status].join(), function () { return svg(showBoard({ look: L, a: VED.colour(TWO(L)[0], PAL).hex, b: VED.colour(TWO(L)[1], PAL).hex, kind: s.kind, name: 'KERVO', year: KIND[s.kind].year, facts: factsOf('Year: ' + KIND[s.kind].year + '\nMiles: 61,400\nPaint: 2019') }, 24, 14.4).L, 2, 1, 4); })]; });
      } }
    ].concat(
      kinds('name', { t: 'text', label: 'Name', ask: 'Its name, or make and model', req: true, reqName: 'its name', v: '', max: 40 }),
      [].concat.apply([], KINDS.map(function (K) { return twin({ t: 'text', id: 'year', label: 'Year', opt: true, v: '', max: 16 }, KIND[K].year, blank, function (s) { return s.kind === K; }); })), [
      { t: 'upload', id: 'photo', label: 'Photo', ask: 'Your photo', req: true, reqName: 'your photo', cap: 'Upload photo', prop: 'Photo', accept: '.jpg,.jpeg,.jfif,.png,.webp', types: 'JPG · PNG · max 20 MB', help: 'Side on or three quarters, with nothing in front of it, works best.' },
      { t: 'chips', id: 'ori', label: '', v: '', opts: [], when: function () { return false; } },   /* never shown: the engine puts its "Which part to keep" after it */
      /* takes that question's place while it isn't there. The page is redrawn place by place: without this, a photo that arrives while they
         type their facts would push the box away from under their fingers */
      { t: 'info', id: 'space', html: '', when: function (s, api) { return !VED.products['show-boards'].steps.filter(function (k) { return k.id === 'keep'; })[0].when(s, api); } }
      ], kinds('facts', { t: 'area', label: 'Facts', ask: 'The facts', req: true, reqName: 'the facts', v: '', help: 'One to a line, like Engine: 1,998 cc.' }),
      twin({ t: 'area', id: 'story', label: 'Story', ask: 'Its story', opt: true, v: '', help: 'A few lines, under the photo.' }, TALE, blank),
      twin({ t: 'text', id: 'owner', label: 'Owner', ask: 'Whose is it?', opt: true, v: '', max: 40 }, OWNER, blank),
      twin({ t: 'text', id: 'link', label: 'Link', ask: 'A link for a QR code', opt: true, v: '', max: 200, help: 'Your build thread, Instagram or YouTube. It goes on as a code people scan with their phone.' }, LINK, blank), [
      { t: 'text', id: 'scan', label: 'Words by the code', v: SCAN, max: 32, ph: SCAN, when: function (s) { return !!link(s.link); } },
      { t: 'colour', id: 'col', label: 'Main colour', v: TWO(looks[0])[0], palette: PAL, custom: true },
      { t: 'colour', id: 'acc', label: 'Second colour', v: TWO(looks[0])[1], palette: PAL, custom: true },
      { t: 'cards', id: 'size', label: 'Size', v: 'A3', opts: [['A4', '29.7 × 21 cm, for a bike or a table'], ['A3', '42 × 29.7 cm, for the windscreen or an easel'], ['A2', '59.4 × 42 cm, to stand in front of it']] },
      { t: 'chips', id: 'holes', label: 'Holes', v: noHole, opts: [noHole, twoHoles], help: 'Two 5 mm holes to hang it from. Screws and a stand are not included.' },
      { t: 'qty', v: 1, presets: [1, 2, 5] },
      { t: 'info', html: function (s) {
        var on = s.near === 'y', d = lying(s);
        return '<b>In the windscreen? Take it out before you drive.</b> Don’t lean it on the paint: an aluminium edge can scratch.<br><button type="button" class="ved-chip" style="margin-top:10px" data-set="near" data-v="' + (on ? 'n' : 'y') + '" aria-expanded="' + on + '">' + (on ? 'Close it' : 'Read it up close') + '</button>' +
          (on ? '<svg viewBox="0 0 ' + d[0] * 20 + ' ' + d[1] * 20 + '" role="img" aria-label="Your board, up close" style="display:block;width:100%;height:auto;margin-top:12px">' + svg(shown(s, VED.api).L, 0, 0, 20) + '</svg>' : '');
      } },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling, and the photo and any badge in it are mine to use.' }
    ]),
    onSet: function (k, s) { if (k === 'look' && looks.some(function (L) { return TWO(L)[0] === s.col && TWO(L)[1] === s.acc; })) { s.col = TWO(s.look)[0]; s.acc = TWO(s.look)[1]; } },
    /* the photo's place on the board, not the board: the engine works out from this what is trimmed off, and whether the photo is big enough */
    dims: function (s, api) { var d = lying(s), z = places(told(s, api || VED.api), d[0], d[1]).photo; return [z.w, z.h]; },
    unit: function (s) { var d = lying(s), u = d[0] * d[1] * .035 + (s.holes === twoHoles ? 2 : 0); this.minTotal = u + 8; return u; },
    check: function (s, api) {
      var out = [], say = function (id, level, msg) { out.push({ id: id, near: true, level: level, msg: msg }); }, up = { A4: 'A3', A3: 'A2' }[s.size], go = up ? ' or <button type="button" class="ved-link" data-set="size" data-v="' + up + '">go up to ' + up + '</button>' : '', o = shown(s, api), y = STYLE[s.look], t = told(s, api), mm = function (v) { return Math.floor(v * 10) + ' mm tall'; }, n;
      if (!tidy(s.facts)) say('facts', 'info', '<button type="button" class="ved-link" data-set="facts" data-v="' + D.esc(KIND[s.kind].facts.split('\n').map(function (l) { return l.split(':')[0] + ': '; }).concat(KIND[s.kind].more.map(function (l) { return l + ': '; })).join('\n')) + '">Put the labels in for me</button>. The ones you leave empty drop out.');
      else if (!factsOf(s.facts).length) say('facts', 'error', 'Type the words after the labels, like Engine: 1,998 cc. The ones you leave empty drop out.');
      else if (o.facts < .5) say('facts', 'error', 'Your facts come out ' + (o.facts ? 'only ' + mm(o.facts) : 'too long for this size') + '. Shorten the longest one, take some out' + go + '.');
      if (tidy(s.story) && o.story < .4) say('story', 'error', 'Your story comes out only ' + mm(o.story) + '. Make it shorter' + go + '.');
      if (tidy(s.link) && !t.q) say('link', 'error', 'That isn’t a web address. It should look like instagram.com/yourbuild.');
      else if (t.q && VED.QR.ok() && !t.code) say('link', 'error', 'That link is too long for a code. Use a shorter one.');
      else if (o.module < .06) say('link', 'warn', 'That’s a long link, so the squares of the code get small. A shorter link is easier to scan.');
      if ((tidy(s.owner) || t.q) && o.foot < .5) say(tidy(s.owner) ? 'owner' : 'scan', 'error', 'The words at the bottom come out only ' + mm(o.foot) + '. Make them shorter' + go + '.');
      if (VED.ruleOk('reg', s.name) && /^([A-Z]{2}\d{2} ?[A-Z]{3}|[A-Z]\d{1,3} ?[A-Z]{3}|[A-Z]{3} ?\d{1,3}[A-Z])$/i.test(tidy(s.name))) say('name', 'info', 'A registration is fine as the name of your board. The board can’t stand in for your number plate.');
      if (VED.soft(this, 'photo', s, 100)) say('photo', 'warn', 'This photo is small, so it will look soft. Use the original from your phone or camera if you have it' + (s.size === 'A4' ? '' : ', or pick a smaller size') + '.');
      n = api.colour(s.acc, PAL).name;
      if (clear(t.b, y.bg) !== t.b && (!t.year || clear(t.b, /Classic|Night/.test(s.look) ? t.a : y.bg) !== t.b) && !(s.look === looks[0] && s.acc === TWO(s.look)[1])) say('acc', 'warn', n + ' is hard to read on this look, so ' + (t.year ? 'the year and ' : '') + 'the labels show in another colour. Pick a ' + (y.ink === WHITE ? 'lighter' : 'darker') + ' one.');
      if (!/Classic|Night/.test(s.look) && clear(t.a, y.bg) !== t.a) say('col', 'warn', api.colour(s.col, PAL).name + ' is hard to read on this look, so the name shows in black. Pick a darker colour.');
      return out;
    },
    meta: function (s) { var d = lying(s); return d[0] + ' × ' + d[1] + ' cm · 3 mm aluminium board · matt'; },
    props: function (s, api) {
      var d = lying(s), t = told(s, api), c = function (k) { return api.colour(s[k], PAL).name; };
      return { Material: 'Aluminium board, 3 mm composite, printed on the face', Size: s.size + ' wide', 'Size (cm)': d[0] + ' wide x ' + d[1] + ' high', Holes: s.holes === twoHoles ? 'Two at the top, 5 mm, ' + edge(d) + ' cm in from both edges of the board' : 'None', Laminate: 'Matt', Corners: 'Rounded', 'Print size (mm)': VED.printSize(d), Look: s.look, Colours: 'main ' + c('col') + ', second ' + c('acc'),
        'What it is': s.kind, Name: t.name, Year: t.year, Facts: factsOf(s.facts).map(function (r) { return r.p ? r.s + ': ' + r.p : r.s; }).join(' | '), Story: t.story, Owner: t.owner, 'QR code opens': t.q, 'Words by the code': t.q ? t.scan : '' };
    },
    /* shop = 'y' draws the example without the strip across it: only for the picture on the shop's own tile */
    eg: function (s, api) { return s.shop !== 'y' && (!api.file('photo') || s.name === KIND[s.kind].name + EG || s.facts === KIND[s.kind].facts + EG || !factsOf(s.facts).length); },
    photoLabel: 'At a show', flatLabel: 'Flat, with its size',
    photo: function (s, api) {
      var d = lying(s), eg = this.eg(s, api), r = D.box(d[0], d[1], 400, 262, 300, 166), k = r.k, leg = Math.max(5, 2.2 * k), by = r.y + r.h;
      return '<svg viewBox="0 0 600 400" role="img" aria-label="Your board on an easel at a show, to scale"><defs><linearGradient id="vsws" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9CBE2"/><stop offset="1" stop-color="#E8F1F4"/></linearGradient><linearGradient id="vswg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8DA878"/><stop offset="1" stop-color="#6C8A58"/></linearGradient></defs><rect width="600" height="400" fill="url(#vsws)"/>' +
        '<path d="M0 214Q60 190 120 206T250 200T400 206T520 194T600 208V240H0z" fill="#7E9A86"/><rect y="226" width="600" height="174" fill="url(#vswg)"/><path d="M22 206v34M62 206v30M104 206v34M500 208v34M540 208v28M580 208v34" stroke="#E9EDEE" stroke-width="3"/><path d="M12 206Q48 198 63 172Q78 198 114 206V214H12zM490 208Q526 200 541 176Q556 200 592 208V216H490z" fill="#F6F4EE"/><path d="M46 206Q58 194 63 172Q68 194 80 206V214H46zM524 208Q536 197 541 176Q546 197 558 208V216H524z" fill="#D9705F"/>' +
        '<ellipse cx="300" cy="386" rx="' + (r.w * .52) + '" ry="9" fill="rgba(20,32,20,.28)"/><path d="M300 ' + (r.y - 10) + 'V372" stroke="#23282E" stroke-width="' + leg * .8 + '"/><path d="M' + (300 - r.w * .2) + ' ' + (r.y - 12) + 'L' + (300 - r.w * .4) + ' 388M' + (300 + r.w * .2) + ' ' + (r.y - 12) + 'L' + (300 + r.w * .4) + ' 388" stroke="#2F353C" stroke-width="' + leg + '" stroke-linecap="round"/><rect x="' + (300 - r.w * .44) + '" y="' + by + '" width="' + r.w * .88 + '" height="' + leg * .9 + '" rx="2" fill="#2F353C"/>' +
        '<rect x="' + (r.x + 3) + '" y="' + (r.y + 4) + '" width="' + r.w + '" height="' + (r.h - 3) + '" rx="' + .6 * k + '" fill="rgba(10,18,29,.35)"/>' + plate(shown(s, api).L, r, d, s.holes === twoHoles && HOLES[1], true, 'vswp') + (eg ? tag('EXAMPLE ONLY · YOUR PHOTO AND WORDS GO HERE') : '') + '</svg>';
    },
    draw: function (s, api) {
      var d = lying(s), r = D.box(d[0], d[1], 430, 290, 300, 186), eg = this.eg(s, api);
      return D.frame(false) + '<rect x="' + (r.x + 4) + '" y="' + (r.y + 5) + '" width="' + r.w + '" height="' + r.h + '" rx="' + .6 * r.k + '" fill="rgba(0,0,0,.4)"/>' + plate(shown(s, api).L, r, d, s.holes === twoHoles && HOLES[1], true, 'vswf') + (eg ? D.note('EXAMPLE ONLY · YOUR PHOTO AND WORDS GO HERE', r.y - 14) : '') +
        D.known(4, r.x - 16, r.y + r.h, r.k) + D.dimH(r.x, r.x + r.w, r.y + r.h + 20, d[0] + ' CM') + D.dimV(r.x + r.w + 18, r.y, r.y + r.h, d[1] + ' CM');
    },
    printFiles: function (s, api) {
      var d = lying(s), f = api.file('photo'); if (!f || !f.img || !factsOf(s.facts).length) return [];
      return document.fonts.ready.then(function () { return jpg(shown(s, api).L, d[0], d[1], SHEET[s.size][4], 'show-board-' + s.size + '-' + d.join('x') + 'cm'); }).then(function (file) { return [{ label: 'Print file', file: file }]; });
    }
  });
  ['site-boards', 'price-lists', 'show-boards'].forEach(VED.filled);

  /* the parts, the looks and the rules of these boards, for the signs in ve-designer-products-18.js */
  VED.BOARD = { box: box, path: path, words: words, pic: pic, svg: svg, jpg: jpg, run: run, on: on, clear: clear, tidy: tidy, mix: mix, fold: fold, stack: stack, card: card, firm: firm, reach: reach, drawn: DRAWN, tag: tag, short: short, link: link, once: once, twin: twin };
})();
