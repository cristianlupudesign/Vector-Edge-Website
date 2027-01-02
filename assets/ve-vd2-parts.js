/* ============================================================
   VECTOR EDGE - VAN DESIGNER v2: DECAL PARTS
   The drawable pieces every design shares: icons, one line of text, the logo (or a placeholder
   mark), a real QR code, the accreditation badge row, the highlight roundel and a services list.
   Each returns an element {x, y, w, h, draw(ctx, w, h)} in panel units (the V.H model).
   Needs ve-4x4-designs.js (V.H) first; QR codes need qrcode-generator (loaded by the template).
   ============================================================ */
(function (V) {
  var H = V.H, el = H.el, up = H.up;
  function lum(hex) { var h = hex.replace('#', ''); return (parseInt(h.substr(0, 2), 16) * .299 + parseInt(h.substr(2, 2), 16) * .587 + parseInt(h.substr(4, 2), 16) * .114) / 255; }
  function ink(bg) { return lum(bg) > .6 ? '#121215' : '#FFFFFF'; }
  V.lum = lum; V.ink = ink;

  /* ---------- icons (vector, so they look the same in every browser) ---------- */
  function icon(ctx, k, cx, cy, r, bg, fg, shape) {
    ctx.save();
    ctx.fillStyle = bg; ctx.beginPath();
    if (shape === 'square') { var q0 = r * .92, rr0 = r * .22; ctx.moveTo(cx - q0 + rr0, cy - q0); ctx.arcTo(cx + q0, cy - q0, cx + q0, cy + q0, rr0); ctx.arcTo(cx + q0, cy + q0, cx - q0, cy + q0, rr0); ctx.arcTo(cx - q0, cy + q0, cx - q0, cy - q0, rr0); ctx.arcTo(cx - q0, cy - q0, cx + q0, cy - q0, rr0); }
    else ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fg; ctx.strokeStyle = fg; ctx.lineWidth = r * .14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var s = r * .5;
    if (k === 'phone') {
      ctx.translate(cx, cy); ctx.rotate(-.75);
      ctx.beginPath(); ctx.moveTo(-s * .95, -s * .35); ctx.quadraticCurveTo(0, -s * .9, s * .95, -s * .35);
      ctx.lineTo(s * .95, s * .05); ctx.lineTo(s * .45, s * .1); ctx.lineTo(s * .38, -s * .18); ctx.quadraticCurveTo(0, -s * .32, -s * .38, -s * .18);
      ctx.lineTo(-s * .45, s * .1); ctx.lineTo(-s * .95, s * .05); ctx.closePath(); ctx.fill();
    } else if (k === 'web') {
      ctx.beginPath(); ctx.arc(cx, cy, s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, s * .42, s, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - s, cy); ctx.lineTo(cx + s, cy); ctx.stroke();
    } else if (k === 'mail') {
      ctx.strokeRect(cx - s, cy - s * .65, s * 2, s * 1.3);
      ctx.beginPath(); ctx.moveTo(cx - s, cy - s * .65); ctx.lineTo(cx, cy + s * .12); ctx.lineTo(cx + s, cy - s * .65); ctx.stroke();
    } else if (k === 'insta') {
      var q = s * .95, rr = q * .45;
      ctx.beginPath(); ctx.moveTo(cx - q + rr, cy - q); ctx.arcTo(cx + q, cy - q, cx + q, cy + q, rr); ctx.arcTo(cx + q, cy + q, cx - q, cy + q, rr);
      ctx.arcTo(cx - q, cy + q, cx - q, cy - q, rr); ctx.arcTo(cx - q, cy - q, cx + q, cy - q, rr); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, q * .45, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + q * .55, cy - q * .55, q * .1, 0, Math.PI * 2); ctx.fill();
    } else if (k === 'fb') {
      ctx.font = '800 ' + r * 1.25 + 'px Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('f', cx + r * .05, cy + r * .1);
    } else if (k === 'tiktok') {
      ctx.beginPath(); ctx.moveTo(cx + s * .05, cy - s * .9); ctx.lineTo(cx + s * .05, cy + s * .35); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx - s * .3, cy + s * .4, s * .36, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + s * .05, cy - s * .9); ctx.quadraticCurveTo(cx + s * .2, cy - s * .35, cx + s * .75, cy - s * .35); ctx.stroke();
    } else if (k === 'tick') {
      ctx.lineWidth = r * .2; ctx.beginPath(); ctx.moveTo(cx - s * .7, cy + s * .02); ctx.lineTo(cx - s * .15, cy + s * .55); ctx.lineTo(cx + s * .75, cy - s * .55); ctx.stroke();
    }
    ctx.restore();
  }
  V.icon = icon;

  function rrPath(ctx, x, y, w, h, R) {
    ctx.beginPath(); ctx.moveTo(x + R, y); ctx.arcTo(x + w, y, x + w, y + h, R); ctx.arcTo(x + w, y + h, x, y + h, R); ctx.arcTo(x, y + h, x, y, R); ctx.arcTo(x, y, x + w, y, R); ctx.closePath();
  }
  V.rrPath = rrPath;
  /* one line of text with optional icons in front, aligned in its box. Treatments (each one decal):
     o.pill   on a rounded banner          o.block  knocked out of a slanted colour block
     o.bar    knocked out of a straight bar the full width of its box
     o.box    inside a thick outlined box  o.split  the words after the first in a second colour
     o.stroke outlined lettering           o.skew   slanted
     o.boxed  {from, bg, fg}: the letters from there on knocked out of a box ("YOUR [LOGO]")
     o.rise   the line climbs towards the back of the vehicle, letters upright
     o.dots   a list on one line, with dots of this colour between the things */
  var scratch = null;
  function widest(ctx, t, o) { return Math.max.apply(null, t.split('\n').map(function (l) { return unit(ctx, l, o); })); }
  function unit(ctx, t, o) { if (V.quickFit) return V.quickFit.wide(ctx, t, o.font, o.weight || '700'); ctx.font = (o.weight || '700') + ' 100px ' + o.font; return ctx.measureText(t).width / 100; }   /* width of a text set at size 1 */
  function bits(t) { return t.split(/\s*·\s*/); }
  V.line = function (x, y, w, h, icons, str, o) {
    var bx = o.boxed, ba = bx ? str.slice(0, bx.from).trim() : '', bb = bx ? str.slice(bx.from) : '';
    /* the three whose width and height hang together: worked out in one go */
    function special(ctx, W, Hh) {
      var q, size, t = o.like || str;
      if (o.rise) { q = widest(ctx, t, o); size = Math.min(W / q, Hh / (.8 + (t.split('\n').length - 1) * .98 + o.rise * q)); q = widest(ctx, str, o); }
      else if (o.dots) { q = bits(str).reduce(function (a, b) { return a + unit(ctx, b, o); }, 0) + (bits(str).length - 1) * .8; size = Math.min(W / q, Hh * .74); }
      else { q = (ba ? unit(ctx, ba, o) + .3 : 0) + unit(ctx, bb, o) + .44; size = Math.min(W / q, Hh * .8); }
      ctx.font = (o.weight || '700') + ' ' + size + 'px ' + o.font;
      return { iw: 0, sl: 0, pad: 0, size: size, tot: q * size };
    }
    function fit(ctx, W, Hh, how) {
      if (o.rise || o.dots || bx) return special(ctx, W, Hh);
      var iw = icons.length ? icons.length * Hh * 1.08 + Hh * .2 : 0, weight = o.weight || '700';
      var sl = o.block ? Hh * .32 : 0, pad = o.pill ? Hh * .55 : o.block || o.bar ? Hh * .42 : o.box ? Hh * .3 : 0, shrink = o.pill ? .8 : o.block || o.bar ? .74 : o.box ? .7 : 1;
      return { iw: iw, sl: sl, pad: pad, size: (how || H.fitFont)(ctx, o.like || str, o.font, weight, Hh * (o.k || .74) * shrink, Math.max(10, W - iw - pad * 2 - sl)) };
    }
    var e = el(x, y, w, h, function (ctx, W, Hh) {
      var f = fit(ctx, W, Hh), iw = f.iw, sl = f.sl, pad = f.pad, size = f.size;
      if (f.tot) { draw3(ctx, W, Hh, f); return; }
      var tw = ctx.measureText(str).width, tot = iw + tw;
      var x0 = o.align === 'center' ? (W - tot) / 2 : o.align === 'right' ? W - tot - pad - sl : pad + sl * .6;
      ctx.save();
      var px = x0 - pad - sl * .5, pw = tot + pad * 2;
      if (o.pill) { ctx.fillStyle = o.pill; rrPath(ctx, x0 - pad, 0, tot + pad * 2, Hh, Hh / 2); ctx.fill(); }
      if (o.block) { ctx.fillStyle = o.block; ctx.beginPath(); ctx.moveTo(px + sl, 0); ctx.lineTo(px + pw + sl, 0); ctx.lineTo(px + pw, Hh); ctx.lineTo(px, Hh); ctx.closePath(); ctx.fill(); }
      if (o.bar) { ctx.fillStyle = o.bar; ctx.fillRect(0, 0, W, Hh); }
      if (o.box) { var lw = Hh * .08; ctx.strokeStyle = o.box; ctx.lineWidth = lw; rrPath(ctx, x0 - pad + lw / 2, lw / 2, tot + pad * 2 - lw, Hh - lw, Hh * .22); ctx.stroke(); }
      if (o.skew) { ctx.translate(0, Hh); ctx.transform(1, 0, o.skew, 1, 0, 0); ctx.translate(0, -Hh); }
      icons.forEach(function (k, i) { icon(ctx, k, x0 + Hh * (.46 + i * 1.08), Hh / 2, Hh * .46, o.iconBg, o.iconFg, o.iconShape); });
      ctx.fillStyle = o.colour; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      var ty = Hh / 2 + size * .04, tx = x0 + iw;
      /* outlined lettering (a second vinyl colour cut slightly larger behind the letters) */
      if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = size * .16; ctx.lineJoin = 'round'; ctx.strokeText(str, tx, ty); }
      var sp = o.split ? str.indexOf(' ') : -1;
      if (sp > 0) { var a = str.slice(0, sp); ctx.fillText(a, tx, ty); ctx.fillStyle = o.split; ctx.fillText(str.slice(sp), tx + ctx.measureText(a).width, ty); }
      else ctx.fillText(str, tx, ty);
      ctx.restore();
    });
    function draw3(ctx, W, Hh, f) {
      var size = f.size, x0 = o.align === 'center' ? (W - f.tot) / 2 : o.align === 'right' ? W - f.tot : 0;
      ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.colour;
      if (o.rise) {
        ctx.transform(1, -o.rise, 0, 1, x0, Hh / 2 + o.rise * f.tot / 2);
        str.split('\n').forEach(function (l, i, a) {
          var y = size * (.04 + (i - (a.length - 1) / 2) * .98), x = o.align === 'right' ? f.tot - ctx.measureText(l).width : o.align === 'center' ? (f.tot - ctx.measureText(l).width) / 2 : 0;
          if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = size * .16; ctx.lineJoin = 'round'; ctx.strokeText(l, x, y); }
          ctx.fillText(l, x, y);
        });
      } else if (o.dots) {
        bits(str).forEach(function (b, i) {
          if (i) { ctx.fillStyle = o.dots; ctx.beginPath(); ctx.arc(x0 + size * .4, Hh / 2 + size * .06, size * .11, 0, 7); ctx.fill(); x0 += size * .8; ctx.fillStyle = o.colour; }
          ctx.fillText(b, x0, Hh / 2 + size * .04); x0 += ctx.measureText(b).width;
        });
      } else {
        if (ba) { ctx.fillText(ba, x0, Hh / 2 + size * .04); x0 += ctx.measureText(ba).width + size * .3; }
        ctx.fillStyle = bx.bg; ctx.fillRect(x0, Hh / 2 - size * .52, ctx.measureText(bb).width + size * .44, size * 1.04);
        ctx.fillStyle = bx.fg; ctx.fillText(bb, x0 + size * .22, Hh / 2 + size * .04);
      }
      ctx.restore();
    }
    e.say = str.replace(/\n/g, ' ');
    /* the font size it will be cut at (panel units), for comparing layouts */
    e.fs = function () { scratch = scratch || document.createElement('canvas').getContext('2d'); return fit(scratch, w, h, V.quickFit).size; };   /* V.quickFit: while hundreds of layouts are compared */
    /* the part of the box the lettering (and its bar, pill or box) actually covers */
    e.ink = function () {
      if (o.bar) return { x: x, y: y, w: w, h: h };
      scratch = scratch || document.createElement('canvas').getContext('2d');
      var f = fit(scratch, w, h, V.quickFit), tot = f.tot || f.iw + (V.quickFit ? f.size * V.quickFit.wide(scratch, str, o.font, o.weight || '700') : scratch.measureText(str).width) + h * Math.abs(o.skew || 0);
      var x0 = o.align === 'center' ? (w - tot) / 2 : o.align === 'right' ? w - tot - f.pad - f.sl : f.pad + f.sl * .6;
      var a = Math.max(0, x0 - f.pad - f.sl), b = Math.min(w, x0 + tot + f.pad + f.sl);
      return { x: x + a, y: y, w: b - a, h: h };
    };
    return e;
  };

  /* ---------- placeholder marks (until a logo is uploaded) ---------- */
  V.markLetter = function (S) { return up(((S.E.name && S.E.name.v) || 'Y').trim()[0] || 'Y'); };
  V.MARKS = {
    badge: function (ctx, s, C, S) {
      ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(s / 2, s / 2, s * .47, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink(C.accent); ctx.font = '800 ' + s * .5 + 'px ' + S.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(V.markLetter(S), s / 2, s * .53);
    },
    bolt: function (ctx, s, C) { H.boltMark(ctx, s, s, C.accent); },
    lightning: function (ctx, s, C) { ctx.save(); ctx.translate(s * .15, 0); H.lightning(ctx, s * .7, s, C.accent); ctx.restore(); },
    drop: function (ctx, s, C) { ctx.save(); ctx.translate(s * .18, 0); H.drop(ctx, s * .64, s, C.accent); ctx.restore(); },
    shield: function (ctx, s, C) {
      ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(s * .5, 0); ctx.lineTo(s * .92, s * .14); ctx.lineTo(s * .86, s * .6);
      ctx.quadraticCurveTo(s * .76, s * .86, s * .5, s); ctx.quadraticCurveTo(s * .24, s * .86, s * .14, s * .6); ctx.lineTo(s * .08, s * .14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ink(C.accent); ctx.beginPath(); ctx.moveTo(s * .5, s * .2); ctx.lineTo(s * .58, s * .42); ctx.lineTo(s * .8, s * .42); ctx.lineTo(s * .62, s * .55); ctx.lineTo(s * .69, s * .77);
      ctx.lineTo(s * .5, s * .63); ctx.lineTo(s * .31, s * .77); ctx.lineTo(s * .38, s * .55); ctx.lineTo(s * .2, s * .42); ctx.lineTo(s * .42, s * .42); ctx.closePath(); ctx.fill();
    }
  };
  /* the marks of the named kits (1 January 2027), each in one or two colours and made of plain cut shapes */
  /* a tall diamond, the bolt in the colour of the lettering */
  V.MARKS.volt = function (ctx, s, C) {
    poly(ctx, s, [[50, 0], [84, 50], [50, 100], [16, 50]], C.accent);
    poly(ctx, s, [[58, 18], [30, 55], [47, 55], [40, 83], [71, 44], [53, 44]], C.letter);
  };
  V.MARKS.volt.a = .7;
  /* three leaves from one point */
  V.MARKS.leaf = function (ctx, s, C) {
    ctx.save(); ctx.scale(s / 100, s / 100); ctx.fillStyle = C.accent;
    [0, 122, 238].forEach(function (a) {
      var q = Math.asin(21 / 31);
      ctx.save(); ctx.translate(50, 55); ctx.rotate(a * Math.PI / 180); ctx.beginPath(); ctx.moveTo(0, -4); ctx.arc(0, -33, 20, q, Math.PI - q, true); ctx.closePath(); ctx.fill(); ctx.restore();
    });
    ctx.restore();
  };
  /* a circle cut in three */
  V.MARKS.cut = function (ctx, s, C) {
    ctx.save(); ctx.scale(s / 100, s / 100); ctx.fillStyle = C.accent;
    ctx.beginPath(); ctx.arc(45, 50, 45, Math.PI / 2, Math.PI * 1.5); ctx.lineTo(45, 39); ctx.lineTo(29, 39); ctx.lineTo(29, 52); ctx.lineTo(45, 52); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(54, 5); ctx.arc(54, 50, 45, -Math.PI / 2, -.16); ctx.lineTo(54, 42.8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(54, 52); ctx.lineTo(98, 52); ctx.arc(54, 50, 45, .045, Math.PI / 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  /* a ribbon folded twice, a thin gap at each fold */
  V.MARKS.ribbon = function (ctx, s, C) {
    [[[2, 94], [20, 94], [44, 6], [26, 6]], [[47, 6], [48, 6], [72, 94], [54, 94], [38.5, 37.2]], [[75, 94], [76, 94], [100, 6], [82, 6], [66.5, 62.8]]].forEach(function (l) { poly(ctx, s, l, C.accent); });
  };
  /* a wolf's head, looking at you: the eyes, ears and nose are left open, so the paint shows through */
  var WOLF = { l: [[50, 30], [41, 25], [36, 24], [20, 2], [14, 26], [13, 38], [4, 50], [13, 54], [7, 66], [18, 70], [17, 81], [30, 82], [38, 92], [45, 98], [50, 99]],
    cut: [[[22, 12], [20, 29], [31, 27]], [[24, 48], [42, 57], [36, 61], [28, 57]], [[41, 64], [34, 73], [43, 88], [45, 80], [42, 73]], [[50, 35], [46, 49], [50, 61], [54, 49]], [[43, 77], [57, 77], [54, 84], [50, 87], [46, 84]], [[42, 91], [50, 94], [58, 91], [50, 97]]] };
  function flip(l) { return l.map(function (p) { return [100 - p[0], p[1]]; }); }
  V.MARKS.wolf = function (ctx, s, C) {
    var head = WOLF.l.concat(flip(WOLF.l).reverse()), cuts = WOLF.cut.concat(WOLF.cut.slice(0, 3).map(flip));
    ctx.save(); ctx.scale(s / 100, s / 100); ctx.fillStyle = C.accent; ctx.beginPath();
    [head].concat(cuts).forEach(function (l) { l.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); ctx.closePath(); });
    ctx.fill('evenodd'); ctx.restore();
  };
  function poly(ctx, s, l, col) { ctx.fillStyle = col; ctx.beginPath(); l.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](p[0] * s / 100, p[1] * s / 100); }); ctx.closePath(); ctx.fill(); }
  /* the marks in words: short for the question in step 03, whole for the order (the circle gets its letter there) */
  [['badge', 'letter', 'in a circle'], ['volt', 'bolt', 'lightning bolt in a diamond'], ['leaf', 'leaves', 'three leaves'], ['cut', 'circle', 'circle cut in three'], ['ribbon', 'ribbon', 'folded ribbon'], ['wolf', 'wolf', 'wolf\u2019s head'], ['bolt', 'bolt', 'lightning bolt in a diamond'], ['lightning', 'bolt', 'lightning bolt'], ['drop', 'water drop', 'water drop'], ['shield', 'shield', 'shield with a star']]
    .forEach(function (m) { V.MARKS[m[0]].say = m.slice(1); });
  /* the customer's logo (keeps its own colours), else the design's placeholder mark */
  V.logoEl = function (S, D, b, align) {
    var e = el(b.x, b.y, b.w, b.h, function (ctx, W, Hh) {
      if (S.logo) {
        var r = Math.min(W / S.logo.width, Hh / S.logo.height), lw = S.logo.width * r, lh = S.logo.height * r;
        ctx.drawImage(S.logo, align === 'left' ? 0 : align === 'right' ? W - lw : (W - lw) / 2, (Hh - lh) / 2, lw, lh);
        return;
      }
      /* a mark drawn narrower than it is high (D.mark.a): the empty sides of its square don't count */
      var a = D.mark && D.mark.a || 1, s = Math.min(W / a, Hh), x0 = align === 'left' ? 0 : align === 'right' ? W - s * a : (W - s * a) / 2;
      ctx.save(); ctx.translate(x0 - s * (1 - a) / 2, (Hh - s) / 2);
      (D.mark || V.MARKS.badge)(ctx, s, S.C, S);
      ctx.restore();
    });
    /* the part of its box it really covers */
    e.real = function () {
      var a = S.logo ? S.logo.width / S.logo.height : D.mark && D.mark.a || 1, h = Math.min(b.h, b.w / a), w = h * a;
      return { x: align === 'left' ? b.x : align === 'right' ? b.x + b.w - w : b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w: w, h: h };
    };
    return e;
  };
  V.logoAspect = function (S, D) { return !S.logo && D && D.mark && D.mark.a ? D.mark.a : S.logo ? Math.max(.6, Math.min(3.2, S.logo.width / S.logo.height)) : 1; };

  /* ---------- QR code: a printed decal on a white backing, caption underneath ---------- */
  var qcache = {};
  V.qrLink = function (S) {
    var v = (S.E.qr && S.E.qr.v) || (S.E.web && S.E.web.v) || 'yoursite.co.uk';
    return /^https?:\/\//i.test(v) ? v : 'https://' + v.replace(/^\/+/, '');
  };
  /* panel: the code on a colour panel with a heading ("SCAN FOR A QUOTE") instead of a caption */
  V.qrEl = function (S, b, panel) {
    var s = Math.min(b.w, b.h), x = b.x + (b.w - s) / 2, y = b.y + (b.h - s) / 2;
    return el(x, y, s, s, function (ctx, W) {
      var R = W * .08, cap = W * .14, data = V.qrLink(S);
      if (panel) {
        ctx.fillStyle = panel; rrPath(ctx, 0, 0, W, W, R); ctx.fill();
        ctx.fillStyle = ink(panel); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        H.fitFont(ctx, (S.E.qr && S.E.qr.cap) || 'SCAN FOR A QUOTE', 'Arial,sans-serif', '800', W * .1, W * .86); ctx.fillText((S.E.qr && S.E.qr.cap) || 'SCAN FOR A QUOTE', W / 2, W * .1);
        var q2 = W * .74, o2 = (W - q2) / 2, y2 = W * .2;
        ctx.fillStyle = '#FFFFFF'; rrPath(ctx, o2, y2, q2, q2, R * .6); ctx.fill();
        ctx.save(); ctx.translate(o2, y2); ctx.scale(q2 / W, q2 / W); cap = 0;
        drawCode(ctx, W, data, W * .07); ctx.restore();
        return;
      }
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(R, 0); ctx.arcTo(W, 0, W, W, R); ctx.arcTo(W, W, 0, W, R); ctx.arcTo(0, W, 0, 0, R); ctx.arcTo(0, 0, W, 0, R); ctx.closePath(); ctx.fill();
      drawCode(ctx, W, data, W * .05, cap);
      ctx.fillStyle = '#121215'; ctx.font = '800 ' + cap * .62 + 'px Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((S.E.qr && S.E.qr.cap) || 'SCAN TO BOOK', W / 2, W - cap * .62);
    });
  };
  function drawCode(ctx, W, data, oy, cap) {
    {
      var area = W - (cap || 0) - W * .08 - (cap ? 0 : W * .06), ox = (W - area) / 2;
      ctx.fillStyle = '#121215';
      if (typeof window.qrcode === 'function') {
        var q = qcache[data];
        if (!q) { try { q = window.qrcode(0, 'M'); q.addData(data); q.make(); qcache[data] = q; } catch (e) { q = null; } }
        if (q) { var n = q.getModuleCount(), m = area / n; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(ox + c * m, oy + r * m, m + .5, m + .5); }
      } else {   /* placeholder until the library loads */
        ctx.strokeStyle = '#121215'; ctx.lineWidth = area * .06; [[0, 0], [1, 0], [0, 1]].forEach(function (p) { ctx.strokeRect(ox + p[0] * area * .7 + area * .03, oy + p[1] * area * .7 + area * .03, area * .24, area * .24); });
      }
    }
  }

  /* ---------- angled slashes: a group of bold cut-vinyl bars for a free spot ---------- */
  V.slashesEl = function (b, C, cap) {
    var h = Math.min(b.h, cap), w = Math.min(b.w, h * 2.2), x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2;
    return el(x, y, w, h, function (ctx, W, Hh) {
      var n = 4, sl = Hh * .55, bw = (W - sl) / (n * 1.55 - .55);
      for (var i = 0; i < n; i++) {
        var x0 = i * bw * 1.55, hh = Hh * (.55 + .15 * i);
        ctx.fillStyle = i % 2 ? C.graphic2 : C.graphic; ctx.beginPath();
        ctx.moveTo(x0 + sl * hh / Hh, Hh - hh); ctx.lineTo(x0 + bw + sl * hh / Hh, Hh - hh); ctx.lineTo(x0 + bw, Hh); ctx.lineTo(x0, Hh); ctx.closePath(); ctx.fill();
      }
    }, true);
  };

  /* ---------- a slanted open frame: a bar on top and two legs that lean the same way, cut in one piece ----------
     lean: how far the legs go forward, as a share of the height. cells: where the vinyl is, so the lines inside are not in its way */
  V.framePath = function (ctx, x, y, w, h, t, lean) {
    var l = lean * h, q = t * Math.sqrt(1 + lean * lean), d = l * t / h;
    [[l, 0], [w, 0], [w - l, h], [w - l - q, h], [w - d - q, t], [l - d + q, t], [q, h], [0, h]].forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](x + p[0], y + p[1]); });
    ctx.closePath();
  };
  V.openFrame = function (x, y, w, h, t, lean, colour) {
    var e = el(x, y, w, h, function (ctx) { ctx.fillStyle = colour; ctx.beginPath(); V.framePath(ctx, 0, 0, w, h, t, lean); ctx.fill(); }), l = lean * h, q = t * Math.sqrt(1 + lean * lean), n = 10;
    e.cells = [{ x: x + l, y: y, w: w - l, h: t }];
    for (var i = 0; i < n; i++) [0, w - l - q].forEach(function (x0) { e.cells.push({ x: x + x0 + l * (1 - (i + 1) / n), y: y + h * i / n, w: q + l / n, h: h / n }); });
    e.role = 'frame';
    return e;
  };

  /* ---------- livery accents (2026-10-26, from his race-car references; styles only) ----------
     Each is ONE group of cut-vinyl decals filling a free flat panel, pointing to the back of the
     vehicle (sides run front = left). kind: shards (slivers + sparkle stars), torn (jagged flame
     shards), bolts (lightning), flames (hot-rod), arrows, pinstripes (diagonal group). */
  V.ACCENTS = ['slashes', 'shards', 'torn', 'bolts', 'flames', 'arrows', 'pinstripes'];
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .22 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.closePath(); ctx.fill();
  }
  var DRAW = {
    shards: function (ctx, W, Hh, C, o) {
      var n = 5, t = Hh / n;
      for (var i = 0; i < n; i++) {
        var len = W * [.95, .7, .86, .55, .78][i], yc = t * (i + .5), x0 = W - len, rise = Hh * .1;
        ctx.fillStyle = i % 2 ? C.graphic2 : C.graphic; ctx.beginPath();
        ctx.moveTo(x0, yc + rise / 2); ctx.lineTo(W, yc - t * .5 - rise / 2); ctx.lineTo(W - len * .1, yc + t * .38 - rise / 2); ctx.closePath(); ctx.fill();
      }
      if (o.stars) { ctx.fillStyle = C[o.stars]; [[.2, .2, .09], [.5, .75, .06], [.78, .15, .07]].forEach(function (s) { star(ctx, W * s[0], Hh * s[1], Hh * s[2]); }); }
    },
    /* blades from a point at the front, serrated top edge with spikes leaning back */
    torn: function (ctx, W, Hh, C) {
      [[0, 0, .85, .46, 'graphic'], [.15, .52, .85, .46, 'graphic2']].forEach(function (f) {
        var x0 = W * f[0], y0 = Hh * f[1], L = W * f[2], th = Hh * f[3], n = 4;
        ctx.fillStyle = C[f[4]]; ctx.beginPath(); ctx.moveTo(x0, y0 + th * .95);
        for (var k = 1; k <= n; k++) {   /* spikes growing towards the back, raked back */
          var bx = x0 + L * (.12 + .2 * (k - 1)), tip = .55 - k * .13;
          ctx.lineTo(bx, y0 + th * (.78 - k * .07)); ctx.lineTo(bx + L * .16, y0 + th * tip); ctx.lineTo(bx + L * .11, y0 + th * (.74 - k * .07));
        }
        ctx.lineTo(x0 + L, y0 + th * .35); ctx.quadraticCurveTo(x0 + L * .55, y0 + th * 1.05, x0, y0 + th * .95); ctx.closePath(); ctx.fill();
      });
    },
    /* lightning bolts lying along the panel, pointed at both ends */
    bolts: function (ctx, W, Hh, C) {
      [[0, 0, .7, .48, 'graphic'], [.3, .52, .7, .48, 'graphic2']].forEach(function (b) {
        var x0 = W * b[0], y0 = Hh * b[1], L = W * b[2], h = Hh * b[3];
        function p(u, v) { return [x0 + u * L, y0 + v * h]; }
        ctx.fillStyle = C[b[4]]; ctx.beginPath();
        [[0, 1], [.46, .18], [.4, .55], [1, 0], [.58, .82], [.64, .45]].forEach(function (q, i) { var pt = p(q[0], q[1]); ctx[i ? 'lineTo' : 'moveTo'](pt[0], pt[1]); });
        ctx.closePath(); ctx.fill();
      });
    },
    /* hot-rod flames: tongues licking back from the front, curled tips, second colour inside */
    flames: function (ctx, W, Hh, C, o) {
      /* from a base height yb at the front, fanning out to a tip height ye, the tip curling up */
      function tongue(yb, ye, L, th, col) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, yb - th / 2);
        ctx.bezierCurveTo(L * .3, yb - th * .6, L * .5, ye - th * .2, L * .8, ye - th * .15);
        ctx.quadraticCurveTo(L * .95, ye - th * .25, L, ye - th * .7);
        ctx.quadraticCurveTo(L * .9, ye + th * .15, L * .68, ye + th * .22);
        ctx.bezierCurveTo(L * .45, ye + th * .3, L * .25, yb + th * .6, 0, yb + th / 2); ctx.closePath(); ctx.fill();
      }
      var band = o && o.band, T = band ? [[.45, .32, .98], [.6, .78, .7]] : [[.36, .16, .95], [.45, .42, .74], [.55, .66, .88], [.64, .88, .6]], th = Hh * (band ? .36 : .2);
      ctx.fillStyle = C.graphic; ctx.beginPath(); ctx.ellipse(0, Hh * .5, W * .12, Hh * (band ? .4 : .3), 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
      T.forEach(function (t) { tongue(Hh * t[0], Hh * t[1], W * t[2], th, C.graphic); });
      ctx.fillStyle = C.graphic2; ctx.beginPath(); ctx.ellipse(0, Hh * .5, W * .07, Hh * (band ? .22 : .17), 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
      T.forEach(function (t) { tongue(Hh * t[0], Hh * (t[0] + (t[1] - t[0]) * .6), W * t[2] * .5, th * .45, C.graphic2); });
    },
    arrows: function (ctx, W, Hh, C) {
      var n = 3, s = Math.min(Hh, W / (n * 1.1)), y = (Hh - s) / 2;
      for (var i = 0; i < n; i++) {
        var x = W - (i + 1) * s * 1.05;
        ctx.fillStyle = i ? C.graphic2 : C.graphic; ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + s * .45, y); ctx.lineTo(x + s, y + s / 2); ctx.lineTo(x + s * .45, y + s); ctx.lineTo(x, y + s); ctx.lineTo(x + s * .55, y + s / 2); ctx.closePath(); ctx.fill();
      }
    },
    pinstripes: function (ctx, W, Hh, C) {
      var sl = Hh * .7;
      [[0, .2, 'graphic'], [.3, .07, 'graphic2'], [.43, .07, 'graphic']].forEach(function (p) {
        var x = (W - sl) * p[0] / .5, w = (W - sl) * p[1] / .5;
        ctx.fillStyle = C[p[2]]; ctx.beginPath(); ctx.moveTo(x + sl, 0); ctx.lineTo(x + sl + w, 0); ctx.lineTo(x + w, Hh); ctx.lineTo(x, Hh); ctx.closePath(); ctx.fill();
      });
    }
  };
  V.ACCENT_DRAW = DRAW;   /* also tiled along the bottom band (stripe styles in ve-vd2-designs.js) */
  /* the group in a free panel: shards, flames and bolts take its width (box shorter side capped at
     55 cm), arrows and pinstripes a compact group */
  V.accentEl = function (kind, b, C, cap, o) {
    var h = Math.min(b.h, cap), w = kind === 'pinstripes' ? Math.min(b.w, h * 1.5) : kind === 'arrows' ? Math.min(b.w, h * 3.3) : b.w;
    var e = el(b.x + (kind === 'pinstripes' || kind === 'arrows' ? (b.w - w) / 2 : 0), b.y + (b.h - h) / 2, w, h, function (ctx, W, Hh) { DRAW[kind](ctx, W, Hh, C, o || {}); }, true);
    e.role = kind;
    return e;
  };
  /* race / fleet number: on a roundel, knocked out of a slanted block, or on a tag: a code like KV-1042, or a strip too low for a roundel */
  function numberOf(S) { return String((S.E.number && S.E.number.v) || '27').slice(0, 8); }
  V.longNumber = function (S) { return numberOf(S).length > 4; };
  V.tagShape = function (S) { return Math.max(1.7, numberOf(S).length * .42 + .7); };   /* width / height */
  V.numberEl = function (S, b, C, F, style) {
    var str = numberOf(S), block = style === 'block', tag = !block && (style === 'tag' || V.longNumber(S)), shape = block ? 2.4 : tag ? V.tagShape(S) : 1;
    var h = Math.min(b.h, b.w / shape), w = Math.min(b.w, h * shape);
    var e = el(b.x + (b.w - w) / 2, b.y + (b.h - h) / 2, w, h, function (ctx, W, Hh) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (block) {
        var sl = Hh * .35; ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(sl, 0); ctx.lineTo(W, 0); ctx.lineTo(W - sl, Hh); ctx.lineTo(0, Hh); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.translate(0, Hh); ctx.transform(1, 0, -.22, 1, 0, 0); ctx.translate(0, -Hh);
        ctx.fillStyle = C.graphic2; H.fitFont(ctx, str, F, '800', Hh * .82, W * .72);
        ctx.fillText(str, Math.min(W / 2 + Hh * .12, W - Hh * .42 - ctx.measureText(str).width / 2), Hh / 2 + Hh * .04); ctx.restore();   /* a long one moves left, so its end stays on the block */
        return;
      }
      ctx.fillStyle = C.graphic2;
      if (tag) { rrPath(ctx, 0, 0, W, Hh, Hh / 2); ctx.fill(); ctx.fillStyle = ink(C.graphic2); var fs = H.fitFont(ctx, str, F, '800', Hh * .68, W - Hh * .7); ctx.fillText(str, W / 2, Hh / 2 + fs * .05); return; }
      ctx.beginPath(); ctx.arc(W / 2, W / 2, W / 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink(C.graphic2); H.fitFont(ctx, str, F, '800', W * .56, W * .7); ctx.fillText(str, W / 2, W / 2 + W * .03);
    }, false);
    e.role = 'number';
    return e;
  };
  /* a row of crosses under the name */
  V.crossesEl = function (x, y, w, h, colour, align) {
    var n = 5, s = h, tw = n * s * 1.45 - s * .45, x0 = align === 'center' ? x + (w - tw) / 2 : align === 'right' ? x + w - tw : x;
    return el(x0, y, Math.min(tw, w), h, function (ctx, W, Hh) {
      ctx.strokeStyle = colour; ctx.lineWidth = Hh * .22; ctx.lineCap = 'butt';
      for (var i = 0; i < n; i++) { var cx = i * Hh * 1.45; if (cx + Hh > W + .5) break; ctx.beginPath(); ctx.moveTo(cx + Hh * .12, Hh * .12); ctx.lineTo(cx + Hh * .88, Hh * .88); ctx.moveTo(cx + Hh * .88, Hh * .12); ctx.lineTo(cx + Hh * .12, Hh * .88); ctx.stroke(); }
    });
  };

  /* ---------- accreditation badges: uploaded logos first, then text badges ---------- */
  V.badgeItems = function (S) {
    var imgs = (S.badgeImgs || []).map(function (im) { return { img: im }; });
    var txt = String((S.E.badges && S.E.badges.v) || 'Fully insured, Free quotes').split(/[,\n]+/).map(function (t) { return t.trim(); }).filter(Boolean).map(function (t) { return { t: t }; });
    return imgs.concat(txt).slice(0, 5);
  };
  /* badges keep a 2.6 : 1 shape so their text stays readable; 1-3 rows, whichever gives the
     tallest badges in the spot */
  V.badgesEl = function (S, b, C, F, align) {
    var items = V.badgeItems(S), n = items.length || 1, best = null;
    for (var r = 1; r <= Math.min(3, n); r++) {
      var c = Math.ceil(n / r), hb = Math.min(b.h / (r + (r - 1) * .25), b.w / (c * 2.6 + (c - 1) * .25));
      if (!best || hb > best.hb) best = { r: r, c: c, hb: hb };
    }
    var hb = Math.min(best.hb, b.maxH || Infinity), bw = hb * 2.6, gap = hb * .25, tot = best.c * bw + (best.c - 1) * gap, th = best.r * hb + (best.r - 1) * gap;
    var x0 = align === 'left' ? b.x : align === 'right' ? b.x + b.w - tot : b.x + (b.w - tot) / 2, y0 = b.y + (b.h - th) / 2;
    return el(x0, y0, tot, th, function (ctx) {
      items.forEach(function (it, i) {
        var row = Math.floor(i / best.c), inRow = Math.min(best.c, n - row * best.c), col = i % best.c;
        var x = (tot - (inRow * bw + (inRow - 1) * gap)) / 2 + col * (bw + gap), Hh = hb;
        ctx.save(); ctx.translate(0, row * (hb + gap));
        if (it.img) { var r = Math.min(bw / it.img.width, Hh / it.img.height); ctx.drawImage(it.img, x + (bw - it.img.width * r) / 2, (Hh - it.img.height * r) / 2, it.img.width * r, it.img.height * r); ctx.restore(); return; }
        var lw = Hh * .06, R = Hh * .22;
        ctx.strokeStyle = C.accent; ctx.lineWidth = lw; ctx.beginPath();
        ctx.moveTo(x + R, lw / 2); ctx.arcTo(x + bw - lw / 2, lw / 2, x + bw - lw / 2, Hh - lw / 2, R); ctx.arcTo(x + bw - lw / 2, Hh - lw / 2, x + lw / 2, Hh - lw / 2, R);
        ctx.arcTo(x + lw / 2, Hh - lw / 2, x + lw / 2, lw / 2, R); ctx.arcTo(x + lw / 2, lw / 2, x + bw, lw / 2, R); ctx.closePath(); ctx.stroke();
        icon(ctx, 'tick', x + Hh * .42, Hh / 2, Hh * .26, C.accent, ink(C.accent));
        /* up to two lines of text beside the tick */
        var words = up(it.t).split(' '), tx = x + Hh * .78, tw = bw - Hh * .9, lines = [words.join(' ')];
        if (words.length > 1) { var half = Math.ceil(words.length / 2); lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')]; }
        ctx.fillStyle = C.letter; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        var fs = Hh * (lines.length > 1 ? .26 : .34);
        lines.forEach(function (l) { fs = Math.min(fs, H.fitFont(ctx, l, F, '800', fs, tw)); });
        ctx.font = '800 ' + fs + 'px ' + F;
        lines.forEach(function (l, j) { ctx.fillText(l, tx, Hh / 2 + (j - (lines.length - 1) / 2) * fs * 1.15); });
        ctx.restore();
      });
    });
  };

  /* ---------- highlight roundel ("24/7 call-out", "Free quotes") ---------- */
  V.promoEl = function (S, b, C, F) {
    var s = Math.min(b.w, b.h), x = b.x + (b.w - s) / 2, y = b.y + (b.h - s) / 2, str = up((S.E.promo && S.E.promo.v) || 'Free quotes');
    return el(x, y, s, s, function (ctx, W) {
      ctx.fillStyle = C.accent; ctx.beginPath();
      for (var i = 0; i < 32; i++) { var a = i / 32 * Math.PI * 2, r = W / 2 * (i % 2 ? .9 : 1); ctx[i ? 'lineTo' : 'moveTo'](W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      var words = str.split(' '), lines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : words.length === 2 ? words : [str];
      ctx.fillStyle = ink(C.accent); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var fs = W * (lines.length > 1 ? .22 : .26);
      lines.forEach(function (l) { fs = Math.min(fs, H.fitFont(ctx, l, F, '800', fs, W * .68)); });
      ctx.font = '800 ' + fs + 'px ' + F;
      lines.forEach(function (l, j) { ctx.fillText(l, W / 2, W / 2 + (j - (lines.length - 1) / 2) * fs * 1.1); });
    });
  };

  /* ---------- services list: ticked rows, one or two columns ---------- */
  V.listItems = function (S) {
    return String((S.E.list && S.E.list.v) || 'Extensions, Loft conversions, Kitchens, Bathrooms').split(/[,\n]+/).map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 8);
  };
  V.listEls = function (S, b, o) {
    var items = V.listItems(S), cols = items.length > 4 && b.w > b.h * 4 ? 2 : 1, per = Math.ceil(items.length / cols);
    var rh = Math.min(b.h / (per + (per - 1) * .3), o.rowH || Infinity), cw = b.w / cols, out = [];
    items.forEach(function (t, i) {
      var c = Math.floor(i / per), r = i % per;
      out.push(V.line(b.x + c * cw, b.y + r * rh * 1.3, cw - (cols > 1 ? rh * .6 : 0), rh, ['tick'], t, o));
    });
    return out;
  };
})(window.VED4);
