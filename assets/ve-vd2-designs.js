/* ============================================================
   VECTOR EDGE - VAN DESIGNER v2: DESIGNS (decal kits)
   His rules (2026-10-24): kits are DECALS (lettering, logo, small marks) plus BOTTOM STRIPES only,
   never wrap-style panels (no flashes, sweeps, waves or colour fields), and no element ever
   overlaps another (the layout engine splits a stripe around anything in its way, V.clearOf).
   A design is a style, not content: how the shared elements are arranged (align, where the logo
   goes, contact as rows / one line / big phone, text weights) and which bottom stripe it has.
   Every design uses the same colour roles, so picks carry across designs:
     letter (lettering)  accent (icons, tagline, details)  graphic (stripe)  graphic2 (second stripe colour)
   stripe: {style, span: full | between (the arches), k: share of the vehicle's stripe band height}
   extras: the order the QR code, accreditations and highlight roundel claim the free spots; where a
   vehicle has room for only some, the first ones win and the page says what did not fit.
   styles: solid twin pins twoTone taper angled dashed chevron battenburg checker dots speed tricolour shardline
   ============================================================ */
(function (V) {
  var H = V.H, el = H.el, M = V.MARKS;

  /* ---------- bottom stripe styles: draw(ctx, W, H, C) in the stripe's own box ---------- */
  function bar(ctx, y, h, W, c) { ctx.fillStyle = c; ctx.fillRect(0, y, W, h); }
  function tiles(kind, k) {
    return function (x, W, h, C) {
      var tw = h * k, n = Math.max(1, Math.floor(W / (tw * 1.15))), step = W / n;
      for (var i = 0; i < n; i++) { x.save(); x.translate(i * step + (step - tw) / 2, 0); V.ACCENT_DRAW[kind](x, tw, h, C, { band: true }); x.restore(); }
    };
  }
  V.STRIPES = {
    solid: function (x, W, h, C) { bar(x, 0, h, W, C.graphic); },
    twin: function (x, W, h, C) { bar(x, 0, h * .58, W, C.graphic); bar(x, h * .78, h * .22, W, C.graphic2); },
    pins: function (x, W, h, C) { bar(x, 0, h * .16, W, C.graphic); bar(x, h * .42, h * .16, W, C.graphic2); bar(x, h * .84, h * .16, W, C.graphic); },
    twoTone: function (x, W, h, C) { bar(x, 0, h * .5, W, C.graphic); bar(x, h * .5, h * .5, W, C.graphic2); },
    taper: function (x, W, h, C) {   /* thickens towards the back, three speed cuts at the end */
      var e = Math.min(W * .1, h * 6);
      x.fillStyle = C.graphic; x.beginPath(); x.moveTo(0, h * .72); x.lineTo(W - e, 0); x.lineTo(W - e, h); x.lineTo(0, h); x.closePath(); x.fill();
      for (var i = 0; i < 3; i++) { var sx = W - e + e * (i / 3) + e * .06; x.beginPath(); x.moveTo(sx + h * .5, 0); x.lineTo(sx + h * .5 + e * .16, 0); x.lineTo(sx + e * .16, h); x.lineTo(sx, h); x.closePath(); x.fill(); }
    },
    angled: function (x, W, h, C) {   /* bar with raked ends */
      x.fillStyle = C.graphic; x.beginPath(); x.moveTo(h * .8, 0); x.lineTo(W, 0); x.lineTo(W - h * .8, h); x.lineTo(0, h); x.closePath(); x.fill();
    },
    dashed: function (x, W, h, C) { x.fillStyle = C.graphic; for (var s = 0; s < W; s += h * 4.4) x.fillRect(s, 0, Math.min(h * 3.4, W - s), h); },
    chevron: function (x, W, h, C) { H.chevrons(0, 0, W, h, C.graphic, C.graphic2).draw(x, W, h); },
    battenburg: function (x, W, h, C) { H.battenburg(0, 0, W, h, C.graphic, C.graphic2).draw(x, W, h); },
    /* racing chequer, two rows */
    checker: function (x, W, h, C) {
      var s = h / 2; x.fillStyle = C.graphic;
      for (var c = 0; c * s < W; c++) for (var r = 0; r < 2; r++) if ((c + r) % 2 === 0) x.fillRect(c * s, r * s, Math.min(s, W - c * s), s);
    },
    /* halftone dots growing towards the back: cut-vinyl dots, solid bar at the end */
    dots: function (x, W, h, C) {
      x.fillStyle = C.graphic; var solid = W * .22, step = h * .9;
      for (var cx = step / 2; cx < W - solid; cx += step) { var r = h * .46 * Math.pow(cx / (W - solid), 1.4); if (r > h * .04) { x.beginPath(); x.arc(cx, h / 2, r, 0, Math.PI * 2); x.fill(); } }
      x.fillRect(W - solid, 0, solid, h);
    },
    /* three colour bands with cut gaps between them (classic touring-car stripe) */
    tricolour: function (x, W, h, C) { var t = h * .28, g = h * .08; bar(x, 0, t, W, C.graphic2); bar(x, t + g, t, W, C.graphic); bar(x, 2 * (t + g), h - 2 * (t + g), W, C.accent); },
    /* slivers, pointed at the front, thick at the back, two colours */
    shardline: function (x, W, h, C) {
      var L = h * 7, step = L * 1.08;
      for (var i = 0, s = 0; s < W; i++, s += step) {
        var e = Math.min(s + L, W); x.fillStyle = i % 2 ? C.graphic2 : C.graphic; x.beginPath();
        x.moveTo(s, h * .75); x.lineTo(e, 0); x.lineTo(e - L * .08, h); x.closePath(); x.fill();
      }
    },
    /* the race kits' decal groups repeated along the band, each one a separate decal */
    flameline: tiles('flames', 4.5), tornline: tiles('torn', 5), boltline: tiles('bolts', 4),
    /* three speed lines starting further back each */
    speed: function (x, W, h, C) {
      var t = h * .22;
      x.fillStyle = C.graphic; x.fillRect(0, 0, W, t);
      x.fillStyle = C.graphic2; x.fillRect(W * .18, (h - t) / 2, W * .82, t);
      x.fillStyle = C.graphic; x.fillRect(W * .36, h - t, W * .64, t);
    }
  };
  /* ---------- race liveries (2026-10-26, his note "make them look more like the images") ----------
     One big graphic along the whole side, like his race-car pictures, drawn in side units over the
     lower body A = {x, y, w, h} (nose to tail, the 75 cm above the sill). The layout engine cuts it
     into pieces at every door gap and crease: only what falls on a free flat panel or in the stripe
     band is cut (V.liveryEls), so each piece is one decal on one flat panel.
     Boxes: [shape, x, y, w, h] as shares of A, drawn with the accent shapes (ve-vd2-parts.js). */
  function diag(n, x0, w, thick) {   /* parallel diagonal bars across a share of the side */
    return function (ctx, A, C) {
      var sl = A.h * .55, step = A.w * w / n;
      for (var i = 0; i < n; i++) {
        var x = A.x + A.w * x0 + i * step, t = step * (i % 2 ? thick * .45 : thick);
        ctx.fillStyle = i % 3 === 1 ? C.graphic2 : C.graphic; ctx.beginPath();
        ctx.moveTo(x + sl, A.y); ctx.lineTo(x + sl + t, A.y); ctx.lineTo(x + t, A.y + A.h); ctx.lineTo(x, A.y + A.h); ctx.closePath(); ctx.fill();
      }
    };
  }
  function stars(list) {
    return function (ctx, A, C) {
      ctx.fillStyle = C.letter;
      list.forEach(function (s) {
        var x = A.x + A.w * s[0], y = A.y + A.h * s[1], r = A.h * s[2]; ctx.beginPath();
        for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .22 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
        ctx.closePath(); ctx.fill();
      });
    };
  }
  /* shapes over the lower body, from the sill up: x in hundredths of the vehicle's length, v the same unit upwards */
  function cuts(col, lists) {
    return function (ctx, A, C) {
      if (A.flat) return;   /* a box side has shapes of its own (flatOr) */
      var u = A.w / 100; ctx.fillStyle = C[col];
      lists.forEach(function (l) { ctx.beginPath(); l.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](A.x + p[0] * u, A.y + A.h - (p[1] - (p[1] > 7.9 ? A.drop || 0 : 0)) * u); }); ctx.closePath(); ctx.fill(); });
    };
  }
  function flatOr(shapes) {
    return function (ctx, A, C) {
      if (!A.flat) return;
      var u = A.w / 100, v = Math.min(u, A.h / 15.6);
      shapes.forEach(function (q) { ctx.fillStyle = C[q[0]]; ctx.beginPath(); q[1].forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](A.x + p[0] * u, A.y + A.h - p[1] * v); }); ctx.closePath(); ctx.fill(); });
    };
  }
  V.LIVERY = {
    /* the Bolt kit: one thick slanted frame low on the side, open at the sill (V.SIDES[..].frame says where) */
    frame: [function (ctx, A, C) {
      var f = A.frame || { x: A.x + A.w * .04, y: A.y, w: Math.min(A.w * .5, A.h * 3.2), h: A.h };
      ctx.fillStyle = C.graphic; ctx.beginPath(); V.framePath(ctx, f.x, f.y, f.w, f.h, f.h * .2, .5); ctx.fill();
    }],
    /* the Stealth kit: sharp shards along the sill, over the front wing and up to the back */
    stealth: [flatOr([['graphic', [[0, 0], [5, 3.2], [7.5, 1.5], [20, 6.4], [17, 2.6], [37, 8], [33.5, 3.2], [56, 5.4], [52, 2.1], [75, 3.6], [82, 0]]], ['graphic2', [[60, 1.3], [77, 8.6], [75, 5.4], [90, 13.5], [86, 7.6], [100, 15.5], [100, 4.4], [88, 2.8], [91, .8]]]]), cuts('graphic', [[[28, 0], [33, 2.6], [34.6, 1.1], [44, 3.5], [42, 1.3], [52, 2.6], [50, .8], [61, 2.1], [66, 0]], [[67, 9.6], [74, 12.6], [73, 11], [84, 13.6], [81.5, 11.4], [99, 13], [99, 10.4], [84, 9.6], [88, 8.6], [76, 9.6], [78, 8]]]),
      cuts('graphic2', [[[6, 9.6], [16, 12.3], [14.5, 10.8], [26, 13.3], [24, 11.2], [31, 12], [21, 8.9], [23, 8.3]], [[55, .6], [63, 4.6], [62, 3.2], [67.5, 6.4], [64.5, 2.2]]])],
    shards: [['shards', .06, .42, .48, .56], ['shards', .4, .1, .5, .55], ['shards', .62, .6, .34, .36],
      stars([[.2, .38, .04], [.47, .12, .035], [.63, .55, .03], [.82, .1, .04], [.33, .9, .025]])],
    torn: [['torn', .03, .4, .55, .6], ['torn', .42, .1, .55, .6], ['torn', .7, .55, .3, .4]],
    bolts: [['bolts', .03, .44, .42, .52], ['bolts', .3, .08, .42, .52], ['bolts', .56, .48, .42, .5]],
    flames: [['flames', .02, .1, .66, .86]],
    stripes: [diag(9, .5, .45, .38)],
    sweep: [function (ctx, A, C) {   /* a long raked sweep low along the body with a fine line under it */
      var y = A.y + A.h * .58, h = A.h * .16, x0 = A.x + A.w * .1, x1 = A.x + A.w * .9, sl = h * 1.4;
      ctx.fillStyle = C.graphic; ctx.beginPath(); ctx.moveTo(x0 + sl, y); ctx.lineTo(x1, y); ctx.lineTo(x1 - sl, y + h); ctx.lineTo(x0, y + h); ctx.closePath(); ctx.fill();
      ctx.fillRect(x0 + A.w * .08, y + h * 1.45, A.w * .55, h * .3);
    }, diag(4, .03, .1, .5)],
    tornRear: [['torn', .55, .25, .42, .62]],
    belt: [function (ctx, A, C) { var t = A.h * .05, y = A.y + A.h * .1; [C.graphic2, C.graphic, C.accent].forEach(function (c, i) { ctx.fillStyle = c; ctx.fillRect(A.x, y + i * t * 1.3, A.w, t); }); }]
  };
  /* ---------- his own artwork from Illustrator (2026-10-26) ----------
     D.livery = 've-vd2-art-<name>.svg' (a theme asset) drawn on the master template: 5000 x 1600 mm,
     nose at the left edge, sill line along the bottom (docs/illustrator-guides). Every vehicle gets
     it scaled by its length and stood on its sill, so shapes keep their proportions. The four
     marker colours become the customer's picks; any other colour stays as drawn. Groups/layers
     named GUIDE..., images, text and anything hidden are ignored. */
  V.ART_W = 5000; V.ART_H = 1600;
  var MARK = { 'rgb(255, 0, 0)': 'graphic', 'rgb(0, 0, 255)': 'graphic2', 'rgb(0, 255, 0)': 'accent', 'rgb(255, 0, 255)': 'letter' };
  V.ART = {};
  function n(el, a) { return parseFloat(el.getAttribute(a)) || 0; }
  function pathOf(el) {
    var t = el.tagName.toLowerCase();
    if (t === 'path') return el.getAttribute('d') || '';
    if (t === 'rect') {
      var x = n(el, 'x'), y = n(el, 'y'), w = n(el, 'width'), h = n(el, 'height'), rx = Math.min(n(el, 'rx') || n(el, 'ry'), w / 2), ry = Math.min(n(el, 'ry') || rx, h / 2);
      if (!rx) return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'Z';
      return 'M' + (x + rx) + ' ' + y + 'h' + (w - 2 * rx) + 'a' + rx + ' ' + ry + ' 0 0 1 ' + rx + ' ' + ry + 'v' + (h - 2 * ry) + 'a' + rx + ' ' + ry + ' 0 0 1 ' + -rx + ' ' + ry +
        'h' + (2 * rx - w) + 'a' + rx + ' ' + ry + ' 0 0 1 ' + -rx + ' ' + -ry + 'v' + (2 * ry - h) + 'a' + rx + ' ' + ry + ' 0 0 1 ' + rx + ' ' + -ry + 'Z';
    }
    if (t === 'circle' || t === 'ellipse') {
      var cx = n(el, 'cx'), cy = n(el, 'cy'), ex = t === 'circle' ? n(el, 'r') : n(el, 'rx'), ey = t === 'circle' ? ex : n(el, 'ry');
      return 'M' + (cx - ex) + ' ' + cy + 'a' + ex + ' ' + ey + ' 0 1 0 ' + 2 * ex + ' 0a' + ex + ' ' + ey + ' 0 1 0 ' + -2 * ex + ' 0Z';
    }
    if (t === 'polygon' || t === 'polyline') return 'M' + (el.getAttribute('points') || '').trim() + (t === 'polygon' ? 'Z' : '');
    if (t === 'line') return 'M' + n(el, 'x1') + ' ' + n(el, 'y1') + 'L' + n(el, 'x2') + ' ' + n(el, 'y2');
    return '';
  }
  V.parseArt = function (txt) {
    var doc = new DOMParser().parseFromString(txt, 'image/svg+xml'), svg = document.importNode(doc.documentElement, true), host = document.createElement('div');
    host.style.cssText = 'position:absolute;left:-10000px;top:0;width:1000px;height:320px;overflow:hidden;';
    svg.setAttribute('width', '1000'); svg.setAttribute('height', '320'); svg.setAttribute('preserveAspectRatio', 'none');
    host.appendChild(svg); document.body.appendChild(host);
    var vb = svg.viewBox.baseVal, out = [];
    var to = new DOMMatrix().scale(V.ART_W / vb.width, V.ART_H / vb.height).translate(-vb.x, -vb.y).multiply(svg.getScreenCTM().inverse());
    Array.prototype.forEach.call(svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line'), function (el) {
      for (var p = el.parentNode; p && p !== svg; p = p.parentNode) {
        var tag = (p.tagName || '').toLowerCase(), id = (p.getAttribute && p.getAttribute('id')) || '';
        if (tag === 'defs' || tag === 'clippath' || tag === 'mask' || tag === 'symbol' || /^guide/i.test(id)) return;
      }
      var cs = getComputedStyle(el), d = pathOf(el);
      if (!d || cs.display === 'none' || cs.visibility === 'hidden') return;
      var fill = cs.fill && cs.fill !== 'none' ? cs.fill : null, stroke = cs.stroke && cs.stroke !== 'none' ? cs.stroke : null;
      if (!fill && !stroke) return;
      out.push({ p: new Path2D(d), m: to.multiply(el.getScreenCTM()), fill: fill, rule: cs.fillRule === 'evenodd' ? 'evenodd' : 'nonzero', stroke: stroke, sw: parseFloat(cs.strokeWidth) || 0 });
    });
    host.remove();
    return out;
  };
  V.loadArt = function (url, name) {
    if (!V.ART[name]) {
      var rec = V.ART[name] = { shapes: null };
      rec.p = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) { rec.shapes = V.parseArt(t); return rec; });
    }
    return V.ART[name].p;
  };
  V.drawArt = function (ctx, name, A, C) {
    var rec = V.ART[name], k = A.w / V.ART_W;
    if (!rec || !rec.shapes) return;
    ctx.save(); ctx.translate(A.x, A.y + A.h - V.ART_H * k); ctx.scale(k, k);
    rec.shapes.forEach(function (s) {
      ctx.save(); ctx.transform(s.m.a, s.m.b, s.m.c, s.m.d, s.m.e, s.m.f);
      if (s.fill) { ctx.fillStyle = MARK[s.fill] ? C[MARK[s.fill]] : s.fill; ctx.fill(s.p, s.rule); }
      if (s.stroke && s.sw) { ctx.strokeStyle = MARK[s.stroke] ? C[MARK[s.stroke]] : s.stroke; ctx.lineWidth = s.sw; ctx.stroke(s.p); }
      ctx.restore();
    });
    ctx.restore();
  };
  V.drawLivery = function (ctx, kind, A, C) {
    if (/\.svg$/i.test(kind)) { V.drawArt(ctx, kind, A, C); return; }
    V.LIVERY[kind].forEach(function (b) {
      if (typeof b === 'function') { b(ctx, A, C); return; }
      ctx.save(); ctx.translate(A.x + b[1] * A.w, A.y + b[2] * A.h); V.ACCENT_DRAW[b[0]](ctx, b[3] * A.w, b[4] * A.h, C, {}); ctx.restore();
    });
  };

  /* a design's own text area: the vehicle's block, trimmed (never below 60% wide / 55% tall) */
  function block(G) { return V.sideBlock(G); }
  function cut(B, o) {
    var b = Object.assign({}, B);
    if (o.x0 != null && o.x0 > b.x) { b.w -= o.x0 - b.x; b.x = o.x0; }
    if (o.x1 != null) b.w = Math.min(b.w, o.x1 - b.x);
    if (o.y0 != null && o.y0 > b.y) { b.h -= o.y0 - b.y; b.y = o.y0; }
    if (o.y1 != null) b.h = Math.min(b.h, o.y1 - b.y);
    b.w = Math.min(Math.max(b.w, B.w * .6), B.x + B.w - b.x); b.h = Math.max(b.h, B.h * .55);
    return b;
  }

  var R2 = [['graphic', 'Stripe'], ['graphic2', 'Second stripe colour'], ['letter', 'Lettering'], ['accent', 'Icons & tagline']];
  var R1 = [['graphic', 'Stripe'], ['letter', 'Lettering'], ['accent', 'Icons & tagline']];

  /* the nine named kits first, then 29: 21 (2026-10-25, his note: "too many look the same"): 4 clean basics, 2 fleet kits and 15 with
     their own signature: a lettering treatment (block, two-tone, outline, pill, bar, box), a decal
     accent (slashes, side bar, brackets) or a stripe (chequer, dots, speed, rise), often on a
     coloured van. Ideas from his jobs and the album library; no client names or artwork. */
  /* what a design costs on a vehicle. level 'lines': the same small kit on any of them. level 'small': less vinyl, the steps between the vehicles stay */
  V.kitPrice = function (D, v) {
    if (!v.price) return v.price;
    return D && D.level === 'lines' ? 49 : D && D.level === 'small' ? v.price - 70 : v.price;
  };
  var X = ['qr', 'badges', 'promo', 'slashes'];
  V.VD2_DESIGNS = [
    /* ---- the nine named kits of the shop (1 January 2027), drawn again so that each one fits every vehicle ----
       kit: shown first. on: the lines it starts with. only: a small kit has these lines and no others. level: its own price step (V.kitPrice) */
    { k: 'neon-line', kit: true, on: ['logo', 'name', 'services', 'phone', 'web', 'email', 'social'], extras: ['qr', 'badges', 'promo'], n: 'Neon Line', d: 'Contact lines inside a slanted frame, social handle in a second one', paint: 'Black', font: "'Archivo',sans-serif",
      cols: { letter: 'Yellow', accent: 'Light Blue', graphic: 'Light Blue', graphic2: 'Yellow' }, roles: [['letter', 'Lettering & bolt'], ['graphic', 'Frame'], ['graphic2', 'Second frame'], ['accent', 'Diamond & icons']],
      align: 'left', logo: 'lockup', mark: M.volt, icons: false, grow: 2.2, name: { weight: '800' }, sub: { caps: true, weight: '600', k: 1.3 }, textWeight: '600', contactFrame: 'graphic', socialFrame: 'graphic2' },
    { k: 'precision', kit: true, on: ['logo', 'name', 'services', 'list', 'phone', 'web'], extras: ['qr', 'badges', 'promo'], n: 'Precision', d: 'What you do in one big line, name and contact under it, red details', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Black', accent: 'Red', graphic: 'Red', graphic2: 'Black' }, roles: [['letter', 'Lettering'], ['accent', 'Logo, icons & dots']],
      align: 'left', logo: 'lockup', mark: M.ribbon, headline: { k: .8, up: true }, name: { weight: '700', k: .85, caps: false }, dots: 'accent', contactK: 1.5 },
    { k: 'stealth', kit: true, on: ['name', 'services', 'phone', 'web', 'qr'], extras: ['qr', 'badges', 'promo'], livery: 'stealth', overCreases: true, n: 'Stealth', d: 'Half the name in a box, sharp shards along the sill and the wings', paint: 'Black', font: "'Archivo Black',sans-serif",
      cols: { letter: 'White', accent: 'Yellow', graphic: 'Yellow', graphic2: 'Light Blue' }, roles: [['letter', 'Name'], ['accent', 'Box, icons & tagline'], ['graphic', 'Shards'], ['graphic2', 'Second shard colour']],
      align: 'left', logo: 'mark', mark: M.volt, name: { weight: '400', boxed: ['accent'] }, sub: { role: 'accent' }, textRole: 'accent', textWeight: '400' },
    { k: 'mascot', kit: true, on: ['logo', 'name', 'web', 'social'], extras: ['qr', 'badges', 'promo'], n: 'Mascot', d: 'Your mascot large at the back, the name climbing up to it', paint: 'Black', font: "'Archivo Black',sans-serif",
      cols: { letter: 'White', accent: 'Silver', graphic: 'White', graphic2: 'Black' }, roles: [['letter', 'Lettering'], ['accent', 'Mascot & icons']],
      align: 'left', logo: 'end', mark: M.wolf, iconRole: 'letter', name: { weight: '400', rise: .085, k: 2 }, textWeight: '400' },
    { k: 'bolt', kit: true, on: ['logo', 'name', 'services', 'phone', 'web'], extras: ['qr', 'badges', 'promo'], livery: 'frame', overCreases: true, keepFrame: true, n: 'Bolt', d: 'Name up high, one thick slanted frame low across the doors', paint: 'White', font: "'Archivo',sans-serif",
      cols: { letter: 'Dark Blue', accent: 'Yellow', graphic: 'Dark Blue', graphic2: 'Yellow' }, roles: [['letter', 'Lettering & bolt'], ['graphic', 'Frame'], ['accent', 'Diamond & icons']],
      align: 'left', logo: 'lockup', mark: M.volt, grow: 2.2, contact: 'inline', contactK: 1.3, name: { weight: '800' }, sub: { caps: true, weight: '600', k: 1.3 }, textWeight: '600' },
    { k: 'clean-line', kit: true, on: ['logo', 'name', 'services', 'web', 'phone'], extras: ['qr', 'badges', 'promo'], n: 'Clean Line', d: 'Tall narrow lettering, your website large, nothing else', paint: 'White', font: "'Barlow Condensed',sans-serif",
      cols: { letter: 'Black', accent: 'Brilliant Blue', graphic: 'Brilliant Blue', graphic2: 'Dark Grey' }, roles: [['letter', 'Lettering'], ['graphic2', 'Name'], ['accent', 'Logo & line']],
      align: 'left', logo: 'lockup', mark: M.cut, contact: 'big', big: 'web', icons: false, grow: 2.2, name: { role: 'graphic2', font: "'Montserrat',sans-serif", weight: '600' }, sub: { caps: true, weight: '700', k: 1.5 }, stripe: { style: 'solid', span: 'full', k: .1 } },
    { k: 'pro', kit: true, on: ['logo', 'name', 'services', 'phone', 'web', 'qr'], extras: ['qr', 'badges', 'promo'], n: 'Pro', d: 'Round lettering in the middle, logo above, room for a QR code', paint: 'White', font: "'Nunito',sans-serif",
      cols: { letter: 'Dark Green', accent: 'Dark Green', graphic: 'Dark Green', graphic2: 'Dark Grey' }, roles: [['letter', 'Name & lettering'], ['accent', 'Logo & icons'], ['graphic2', 'Tagline']],
      align: 'center', logo: 'above', mark: M.leaf, name: { caps: false, weight: '800', k: 1.15 }, sub: { role: 'graphic2', caps: true, weight: '700' }, qrIn: 'spot' },
    { k: 'volt', kit: true, only: ['logo', 'name', 'services'], level: 'small', on: ['logo', 'name', 'services'], extras: [], n: 'Volt', d: 'Logo, name and one line. No phone number, no website', paint: 'White', font: "'Archivo',sans-serif",
      cols: { letter: 'Black', accent: 'Brimstone Yellow', graphic: 'Black', graphic2: 'Black' }, roles: [['letter', 'Lettering & bolt'], ['accent', 'Diamond']],
      align: 'left', logo: 'lockup', mark: M.volt, grow: 2.2, name: { weight: '800' }, sub: { caps: true, weight: '600', k: 1.3 } },
    { k: 'minimal', kit: true, only: ['name', 'services', 'phone', 'web', 'email'], most: 3, level: 'lines', on: ['name', 'phone', 'web'], extras: [], plain: 92, n: 'Minimal', d: 'Three lines of plain lettering on each side and the back', paint: 'White', font: "'Archivo',sans-serif",
      cols: { letter: 'Black', accent: 'Black', graphic: 'Black', graphic2: 'Black' }, roles: [['letter', 'Lettering']],
      align: 'left', logo: 'none', textWeight: '600' },
    /* ---- clean basics ---- */
    { k: 'classic', extras: ['qr', 'badges', 'promo'], n: 'Classic Lettering', d: 'Logo beside the name, tagline, contact and services, one bottom stripe', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Dark Blue', accent: 'Orange', graphic: 'Orange', graphic2: 'Dark Blue' }, roles: R1,
      align: 'left', logo: 'lockup', mark: M.badge, sub: { role: 'accent' }, stripe: { style: 'solid', span: 'full', k: .4 } },
    { k: 'contact-only', extras: ['qr', 'badges', 'promo'], n: 'Contact Lettering', d: 'Just the essentials in clean black lettering', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Black', accent: 'Black', graphic: 'Black', graphic2: 'Black' }, roles: [['letter', 'Lettering'], ['accent', 'Icons']],
      align: 'left', logo: 'lockup', mark: M.badge, icons: false, name: { k: .8 } },
    { k: 'script', extras: ['badges', 'qr', 'promo'], n: 'Script Signature', d: 'Your name in flowing script, spaced capitals, fine twin pinstripe', paint: 'White', font: "'Pacifico',cursive",
      cols: { letter: 'Dark Green', accent: 'Grey', graphic: 'Dark Green', graphic2: 'Grey' }, roles: [['letter', 'Name & lettering'], ['accent', 'Tagline & icons'], ['graphic', 'Pinstripe'], ['graphic2', 'Second pinstripe']],
      align: 'left', logo: 'lockup', mark: M.badge, name: { caps: false, weight: '400', k: 1.15 }, sub: { role: 'accent', caps: true, weight: '600' }, textWeight: '600', stripe: { style: 'twin', span: 'full', k: .3 } },
    { k: 'trade-simple', extras: ['list', 'qr', 'badges', 'promo'], n: 'Trade Simple', d: 'Silver van, logo up high, services in their own spot, contact lines', paint: 'Silver', font: "'Montserrat',sans-serif",
      cols: { letter: 'Black', accent: 'Black', graphic: 'Black', graphic2: 'Black' }, roles: [['letter', 'Lettering'], ['accent', 'Icons']],
      align: 'left', logo: 'mark', mark: M.badge, listSpot: true },
    /* ---- fleet ---- */
    { k: 'fleet-chevron', extras: ['badges', 'qr', 'promo'], n: 'Fleet Chevron', d: 'Chevron strip along the bottom, fleet lettering', paint: 'White', font: "'Archivo Black',sans-serif",
      cols: { letter: 'Black', accent: 'Red', graphic: 'Red', graphic2: 'White' }, roles: [['graphic', 'Chevrons'], ['graphic2', 'Chevron ground'], ['letter', 'Lettering'], ['accent', 'Icons']],
      align: 'center', logo: 'above', mark: M.shield, name: { weight: '400' }, textWeight: '400', stripe: { style: 'chevron', span: 'between', k: .9 } },
    { k: 'hi-vis', extras: ['badges', 'qr', 'promo'], n: 'Hi-Vis Strip', d: 'Battenburg strip along the bottom: recovery, security, highways', paint: 'White', font: "'Archivo Black',sans-serif",
      cols: { letter: 'Dark Blue', accent: 'Blue', graphic: 'Fluor. Yellow', graphic2: 'Blue' }, roles: [['graphic', 'Hi-vis'], ['graphic2', 'Blocks'], ['letter', 'Lettering'], ['accent', 'Icons']],
      align: 'center', logo: 'above', mark: M.shield, name: { weight: '400' }, textWeight: '400', contact: 'inline', stripe: { style: 'battenburg', span: 'full', k: .9 } },
    /* ---- stand-out kits ---- */
    { k: 'block-banner', extras: X, n: 'Block Banner', d: 'Name knocked out of a slanted yellow block on a dark van, angled slashes', paint: 'Dark Grey', font: "'Archivo Black',sans-serif",
      cols: { letter: 'White', accent: 'Yellow', graphic: 'Yellow', graphic2: 'Black' }, roles: [['accent', 'Name block & icons'], ['graphic2', 'Name lettering'], ['letter', 'Lettering'], ['graphic', 'Stripe & slashes']],
      align: 'left', logo: 'lockup', mark: M.bolt, name: { role: 'graphic2', block: 'accent', weight: '400' }, sub: { role: 'accent', caps: true }, stripe: { style: 'angled', span: 'between', k: .45 } },
    { k: 'two-tone-speed', extras: X, n: 'Two-Tone Speed', d: 'Slanted two-colour name, speed-line stripe, slashes at the back', paint: 'White', font: "'Russo One',sans-serif",
      cols: { letter: 'Dark Blue', accent: 'Orange', graphic: 'Orange', graphic2: 'Dark Blue' }, roles: R2,
      align: 'left', logo: 'lockup', mark: M.bolt, name: { weight: '400', skew: -.14, split: 'accent', k: 1.1 }, textWeight: '400', stripe: { style: 'speed', span: 'full', k: .9 } },
    { k: 'headline-bar', extras: ['qr', 'badges', 'promo'], n: 'Headline Bar', d: 'Your trade knocked out of a bold bar, name and services with square icons', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Black', accent: 'Red', graphic: 'Red', graphic2: 'White' }, roles: [['graphic', 'Headline bar & stripe'], ['graphic2', 'Headline lettering'], ['letter', 'Lettering'], ['accent', 'Name & icons']],
      align: 'left', logo: 'lockup', mark: M.badge, headline: { k: .8, bar: 'graphic', on: 'graphic2' }, name: { role: 'accent' }, iconShape: 'square', stripe: { style: 'solid', span: 'full', k: .3 } },
    { k: 'call-box', extras: ['promo', 'qr', 'badges'], n: 'Call Box', d: 'The phone number in a bold outlined box, impossible to miss', paint: 'White', font: "'Anton',sans-serif",
      cols: { letter: 'Black', accent: 'Red', graphic: 'Red', graphic2: 'Black' }, roles: [['accent', 'Box, name & icons'], ['letter', 'Lettering'], ['graphic', 'Stripe']],
      align: 'center', logo: 'mark', mark: M.badge, contact: 'big', phoneBox: 'accent', name: { role: 'accent', weight: '400' }, textWeight: '400', stripe: { style: 'solid', span: 'between', k: .3 } },
    { k: 'tail-slashes', extras: ['slashes', 'qr', 'badges', 'promo'], n: 'Tail Slashes', d: 'Blue van, white lettering, bold yellow slashes at the back', paint: 'Blue', font: "'Exo 2',sans-serif",
      cols: { letter: 'White', accent: 'Yellow', graphic: 'Yellow', graphic2: 'White' }, roles: [['graphic', 'Slashes & stripe'], ['graphic2', 'Second slash colour'], ['letter', 'Lettering'], ['accent', 'Icons & tagline']],
      align: 'left', logo: 'lockup', mark: M.lightning, name: { skew: -.1 }, sub: { role: 'accent' }, stripe: { style: 'twin', span: 'full', k: .55 } },
    { k: 'chequered', extras: X, n: 'Chequered', d: 'Black van, chequered racing strip, slanted lettering', paint: 'Black', font: "'Russo One',sans-serif",
      cols: { letter: 'White', accent: 'Red', graphic: 'White', graphic2: 'Red' }, roles: [['graphic', 'Chequer & slashes'], ['letter', 'Lettering'], ['accent', 'Name & icons']],
      align: 'left', logo: 'lockup', mark: M.bolt, name: { weight: '400', skew: -.12, split: 'accent' }, textWeight: '400', stripe: { style: 'checker', span: 'full', k: .8 } },
    { k: 'dot-fade', extras: ['qr', 'badges', 'promo'], n: 'Dot Fade', d: 'Halftone dots growing to a solid bar, clean modern lettering', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Dark Blue', accent: 'Light Blue', graphic: 'Light Blue', graphic2: 'Dark Blue' }, roles: R1,
      align: 'left', logo: 'lockup', mark: M.badge, sub: { role: 'accent' }, name: { split: 'accent' }, stripe: { style: 'dots', span: 'full', k: 1 } },
    { k: 'bracket', extras: ['qr', 'badges', 'promo'], n: 'Corner Brackets', d: 'Dark van, lettering framed by heavy yellow corner brackets', paint: 'Dark Grey', font: "'Exo 2',sans-serif",
      cols: { letter: 'White', accent: 'Brimstone Yellow', graphic: 'Brimstone Yellow', graphic2: 'White' }, roles: [['graphic', 'Brackets & stripe'], ['letter', 'Lettering'], ['accent', 'Icons']],
      align: 'left', logo: 'lockup', mark: M.badge, frame: 'graphic', stripe: { style: 'solid', span: 'between', k: .25 } },
    { k: 'accent-bar', extras: ['qr', 'badges', 'promo'], n: 'Accent Bar', d: 'A thick upright bar beside big, tall lettering', paint: 'White', font: "'Oswald',sans-serif",
      cols: { letter: 'Black', accent: 'Orange', graphic: 'Orange', graphic2: 'Black' }, roles: R1,
      align: 'left', logo: 'lockup', mark: M.badge, sideBar: 'accent', name: { k: 1.3 }, sub: { role: 'accent', caps: true }, stripe: { style: 'solid', span: 'full', k: .35 } },
    { k: 'mascot-badge', extras: ['qr', 'badges', 'promo'], n: 'Name Pill', d: 'Big logo beside a name on a red pill, bold services, slogan strip', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Black', accent: 'Red', graphic: 'Dark Blue', graphic2: 'White' }, roles: [['accent', 'Name pill & icons'], ['graphic2', 'Name lettering'], ['letter', 'Lettering'], ['graphic', 'Strip']],
      align: 'left', logo: 'column', mark: M.shield, name: { pill: 'accent', role: 'graphic2' }, sub: { caps: true, weight: '800' }, stripe: { style: 'solid', span: 'full', k: .5 } },
    { k: 'gold-rise', extras: ['qr', 'badges', 'promo'], n: 'Gold Line', d: 'Black van, centred logo, a gold twin line along the bottom', paint: 'Black', font: "'Exo 2',sans-serif",
      cols: { letter: 'White', accent: 'Gold', graphic: 'Gold', graphic2: 'White' }, roles: R2,
      align: 'center', logo: 'above', mark: M.lightning, sub: { role: 'accent' }, stripe: { style: 'twin', span: 'full', k: .6 } },
    { k: 'neon', extras: ['qr', 'badges', 'promo'], n: 'Bright Pinstripes', d: 'Black van, bright lettering, a neon side bar and pinstripes', paint: 'Black', font: "'Orbitron',sans-serif",
      cols: { letter: 'White', accent: 'Light Blue', graphic: 'Light Blue', graphic2: 'Light Blue' }, roles: [['graphic', 'Neon lines'], ['letter', 'Lettering'], ['accent', 'Bar, icons & tagline']],
      align: 'left', logo: 'lockup', mark: M.lightning, sideBar: 'accent', sub: { role: 'accent' }, stripe: { style: 'pins', span: 'full', k: .55 } },
    { k: 'qr-panel', extras: ['qr', 'badges', 'promo'], qrIn: 'spot', qrPanel: 'accent', n: 'QR Panel', d: 'A big QR code on a green panel, “scan for a quote”, headline lettering', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Dark Green', accent: 'Green', graphic: 'Green', graphic2: 'Dark Green' }, roles: R1,
      align: 'left', logo: 'lockup', mark: M.badge, headline: { k: .8 }, sub: { role: 'accent' }, stripe: { style: 'solid', span: 'full', k: .45 } },
    { k: 'big-name', extras: ['list', 'qr', 'promo', 'badges'], listSpot: true, qrIn: 'spot', n: 'Big Name', d: 'Dark blue van, the name as big as the panel takes', paint: 'Dark Blue', font: "'Anton',sans-serif",
      cols: { letter: 'White', accent: 'Orange', graphic: 'Orange', graphic2: 'White' }, roles: R1,
      align: 'left', logo: 'mark', mark: M.badge, name: { weight: '400', k: 1.7, split: 'accent' }, textWeight: '400', contact: 'inline', stripe: { style: 'angled', span: 'between', k: .4 } },
    { k: 'bold-outline', extras: ['qr', 'badges', 'promo'], n: 'Bold Outline', d: 'Yellow van, heavy outlined name, big contact line', paint: 'Yellow', font: "'Archivo Black',sans-serif",
      cols: { letter: 'Black', accent: 'White', graphic: 'Black', graphic2: 'White' }, roles: [['letter', 'Name & lettering'], ['accent', 'Outline & icons'], ['graphic', 'Stripe & slashes']],
      align: 'left', logo: 'lockup', mark: M.badge, name: { weight: '400', stroke: 'accent' }, textWeight: '800', contact: 'inline', iconRole: 'letter', stripe: { style: 'solid', span: 'between', k: .35 } },

    /* ---- race-style (2026-10-26, from his race and drift livery pictures) ----
       Cut-vinyl versions, his choices: the big side graphic (V.LIVERY) may run over creases and body
       lines (overCreases), cut at every door gap and round the lettering, which it never touches. The race / fleet number
       element shows big on number kits once it is switched on. No names, logos or numbers copied. */
    { k: 'shard-sweep', extras: ['qr', 'badges', 'promo'], livery: 'shards', overCreases: true, n: 'Shard Sweep', d: 'Black van, blue and grey shards sweeping along the side, sparkle stars', paint: 'Black', font: "'Exo 2',sans-serif",
      cols: { letter: 'White', accent: 'Light Blue', graphic: 'Brilliant Blue', graphic2: 'Grey' }, roles: [['graphic', 'Shards & stripe'], ['graphic2', 'Second shard colour'], ['letter', 'Lettering & stars'], ['accent', 'Icons & tagline']],
      align: 'left', logo: 'lockup', mark: M.bolt, name: { skew: -.1, weight: '800' }, sub: { role: 'accent' } },
    { k: 'torn-flame', extras: ['qr', 'badges', 'promo'], livery: 'torn', overCreases: true, n: 'Torn Flame', d: 'Dark blue van, big jagged pink and blue flame shards from the wheels back', paint: 'Dark Blue', font: "'Russo One',sans-serif",
      cols: { letter: 'White', accent: 'Light Pink', graphic: 'Pink', graphic2: 'Light Blue' }, roles: [['graphic', 'Flame shards'], ['graphic2', 'Second shard colour'], ['letter', 'Lettering'], ['accent', 'Icons & tagline']],
      align: 'left', logo: 'lockup', mark: M.bolt, name: { weight: '400' }, textWeight: '400', sub: { role: 'accent' } },
    { k: 'bolt-strike', extras: ['qr', 'badges', 'promo'], livery: 'bolts', overCreases: true, n: 'Bolt Strike', d: 'Black van, big pink and violet lightning bolts along the side', paint: 'Black', font: "'Exo 2',sans-serif",
      cols: { letter: 'White', accent: 'Pink', graphic: 'Pink', graphic2: 'Violet' }, roles: [['graphic', 'Bolts'], ['graphic2', 'Second bolt colour'], ['letter', 'Lettering'], ['accent', 'Name & icons']],
      align: 'left', logo: 'lockup', mark: M.lightning, name: { role: 'accent', skew: -.12, weight: '800' }, sub: { caps: true } },
    { k: 'hot-rod', extras: ['qr', 'badges', 'promo'], livery: 'flames', overCreases: true, n: 'Hot Rod Flames', d: 'Classic red and yellow flames licking back from the front, name in outlined script', paint: 'White', font: "'Pacifico',cursive",
      cols: { letter: 'Black', accent: 'Red', graphic: 'Red', graphic2: 'Golden Yellow' }, roles: [['graphic', 'Flames'], ['graphic2', 'Flame centres'], ['letter', 'Lettering'], ['accent', 'Outline & icons']],
      align: 'left', logo: 'lockup', mark: M.badge, name: { caps: false, weight: '400', k: 1.15, stroke: 'graphic2' }, sub: { role: 'accent', caps: true, weight: '600' }, textWeight: '600' },
    { k: 'race-number', extras: ['qr', 'badges', 'promo', 'arrows'], livery: 'sweep', overCreases: true, number: 'block', n: 'Race Number', d: 'Silver van, a long blue sweep, your number knocked out of a slanted block, arrows', paint: 'Silver', font: "'Russo One',sans-serif",
      cols: { letter: 'Black', accent: 'Brilliant Blue', graphic: 'Brilliant Blue', graphic2: 'White' }, roles: [['accent', 'Number block & icons'], ['graphic2', 'Number'], ['graphic', 'Arrows & stripe'], ['letter', 'Lettering']],
      align: 'left', logo: 'lockup', mark: M.bolt, name: { skew: -.12, weight: '400' }, textWeight: '400' },
    { k: 'number-roundel', extras: ['qr', 'badges', 'promo'], livery: 'stripes', overCreases: true, number: 'roundel', n: 'Number Roundel', d: 'Red van, your number on a white roundel, white diagonal stripes over the back half', paint: 'Red', font: "'Archivo Black',sans-serif",
      cols: { letter: 'White', accent: 'Black', graphic: 'White', graphic2: 'White' }, roles: [['graphic2', 'Roundel'], ['graphic', 'Pinstripes'], ['letter', 'Lettering'], ['accent', 'Icons']],
      align: 'left', logo: 'lockup', mark: M.badge, name: { weight: '400' }, textWeight: '400', iconRole: 'accent' },
    { k: 'heritage', extras: ['qr', 'badges', 'promo'], livery: 'belt', overCreases: true, n: 'Heritage Stripes', d: 'White van, navy, red and orange touring-car stripes along the body and the bottom', paint: 'White', font: "'Archivo Black',sans-serif",
      cols: { letter: 'Dark Blue', accent: 'Orange', graphic: 'Red', graphic2: 'Dark Blue' }, roles: [['graphic2', 'Top stripe'], ['graphic', 'Middle stripe'], ['accent', 'Bottom stripe & icons'], ['letter', 'Lettering']],
      align: 'left', logo: 'lockup', mark: M.badge, name: { weight: '400' }, textWeight: '400', sub: { role: 'accent', caps: true }, stripe: { style: 'tricolour', span: 'full', k: 1 } },
    { k: 'touring', extras: ['qr', 'badges', 'promo'], livery: 'tornRear', overCreases: true, n: 'Touring Car', d: 'Huge red name with a row of crosses, pink and blue flame shards at the back', paint: 'White', font: "'Montserrat',sans-serif",
      cols: { letter: 'Black', accent: 'Red', graphic: 'Pink', graphic2: 'Light Blue' }, roles: [['accent', 'Name & icons'], ['letter', 'Crosses & lettering'], ['graphic', 'Stripe'], ['graphic2', 'Second stripe colour']],
      align: 'left', logo: 'lockup', mark: M.badge, name: { role: 'accent', weight: '800', k: 1.3 }, crosses: 'letter', stripe: { style: 'twoTone', span: 'between', k: .6 } }
  ];
})(window.VED4);
