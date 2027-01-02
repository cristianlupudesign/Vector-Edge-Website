/* ============================================================
   VECTOR EDGE - VEHICLE DESIGNER: SIDE LAYOUTS PER VEHICLE
   Each vehicle's side panel has its own map (V.SIDES), measured on its PSD photo + guide with
   tests/defender-src/panel-grid.py (panel px of that vehicle's design area):
     nose / tail / top (highest paintable) / belt (window line) / sill   body lines
     archF / archR = [x0, x1, top y]                                      wheel arches
     title / sub / lines / stripe / mark / big                             where things go:
       title  one-line name band     sub     services / tagline line
       lines  contact block          stripe  band along the sill between the arches
       mark   logo spot              big     one large statement (number, huge name)
       mid    [x, w] for lettering set in the middle, where title, sub and lines are not equally wide
       noseTo how far a colour field at the nose may come
     bandX  where a vertical colour band reads best (a door's leading edge / B-pillar)
   The zones keep clear of handles, rails, vents and glass on that vehicle, so every design
   composes itself to the vehicle instead of one sticker scaled to fit.
   V.SIDE[k](S, G) returns the side elements for design k (same element model as
   ve-4x4-designs.js). Defender sideB (other side) is mirrored from sideA in buildPanels.
   ============================================================ */
(function (V) {
  var H = V.H, text = H.text, rect = H.rect, poly = H.poly, el = H.el, logo = H.logo, up = H.up;

  V.SIDES = {
    defender: { panel: 'sideA', nose: 30, tail: 4340, top: 585, belt: 585, sill: 1245, archF: [279, 1235, 838], archR: [3176, 4234, 809], bandX: 1440,
      /* the black trim behind the front arch: seen from the back corner it hides the door up to x 1630 at the top. The rear arch starts at 3180 by the sill */
      title: { x: 1640, y: 600, w: 1900, h: 122 }, sub: { x: 1640, y: 812, w: 1790, h: 66 }, lines: { x: 1640, y: 892, w: 1530, h: 222 }, mid: [1640, 1530], noseTo: 1360,
      stripe: { x: 1290, y: 1130, w: 1840, h: 108 }, mark: { x: 3600, y: 600, w: 700, h: 190 }, big: { x: 1640, y: 812, w: 1640, h: 300 },
      num: { x: 1588, y: 815, w: 380, h: 300 }, rallyX: 2700, beltY: 597 },
    'van-s': { panel: 'side-van-s', nose: 30, tail: 4600, top: 220, belt: 770, sill: 1440, archF: [563, 1304, 1037], archR: [3616, 4283, 1052], bandX: 2420,
      title: { x: 2490, y: 300, w: 1780, h: 220 }, sub: { x: 2490, y: 540, w: 1780, h: 80 }, lines: { x: 2490, y: 650, w: 1780, h: 300 },
      stripe: { x: 1360, y: 1305, w: 2210, h: 120 }, mark: { x: 1400, y: 940, w: 880, h: 330 }, big: { x: 2490, y: 300, w: 1780, h: 600 },
      num: { x: 2520, y: 650, w: 380, h: 300 }, rallyX: 1380, beltY: 782 },
    'van-m': { panel: 'side-van-m', nose: 30, tail: 4650, top: 690, belt: 690, sill: 1495, archF: [545, 1311, 1084], archR: [3476, 4241, 1046], bandX: 1190,
      title: { x: 1190, y: 800, w: 2310, h: 170 }, sub: { x: 1190, y: 985, w: 2310, h: 72 }, lines: { x: 1360, y: 1070, w: 2140, h: 265 },
      stripe: { x: 1360, y: 1360, w: 2080, h: 125 }, mark: { x: 3640, y: 190, w: 740, h: 400 }, big: { x: 1190, y: 800, w: 2310, h: 420 },
      num: { x: 1360, y: 1000, w: 380, h: 330 }, rallyX: 2800, beltY: 702 },
    'van-l': { panel: 'side-van-l', nose: 15, tail: 4586, top: 100, belt: 1000, sill: 1385, archF: [408, 1019, 1296], archR: [3465, 4077, 1267], bandX: 1800,
      title: { x: 1950, y: 390, w: 2250, h: 240 }, sub: { x: 1950, y: 650, w: 2250, h: 92 }, lines: { x: 2090, y: 1005, w: 1320, h: 245 },
      stripe: { x: 1080, y: 1265, w: 2350, h: 112 }, mark: { x: 720, y: 1115, w: 920, h: 250 }, big: { x: 1950, y: 380, w: 2250, h: 480 },
      num: { x: 760, y: 1110, w: 360, h: 260 }, rallyX: 3480, beltY: 760 }
  };

  /* ---------- zone helpers ---------- */
  function Z(z, fx, fy, fw, fh) { return { x: z.x + fx * z.w, y: z.y + fy * z.h, w: fw * z.w, h: fh * z.h }; }
  function T(z, str, o) { return text(z.x, z.y, z.w, z.h, str, o); }
  function R(z, colour) { return rect(z.x, z.y, z.w, z.h, colour); }
  function P(z, pts, colour) { return poly(z.x, z.y, z.w, z.h, pts, colour); }
  function M(G, z) { return G.mid ? { x: G.mid[0], y: z.y, w: G.mid[1], h: z.h } : z; }
  function LG(S, z, ph) { return logo(S, z.x, z.y, z.w, z.h, ph); }
  function sq(z, f) { var s = Math.min(z.w, z.h) * (f || 1); return { x: z.x + (z.w - s) / 2, y: z.y + (z.h - s) / 2, w: s, h: s }; }
  function overlapsY(a, b) { return a.y < b.y + b.h && b.y < a.y + a.h; }
  function rightOf(z, x0) { return x0 > z.x ? { x: x0, y: z.y, w: z.x + z.w - x0, h: z.h } : z; }
  function rows(z, n, i, gap) { var g = gap === undefined ? .18 : gap, h = z.h / (n + (n - 1) * g); return { x: z.x, y: z.y + i * h * (1 + g), w: z.w, h: h }; }
  /* an empty line leaves no gap, and the others keep their size */
  function contactRows(S, z, list, o) {
    return list.filter(function (r) { return r[1]; }).map(function (r, i) { var b = rows(z, list.length, i, .22); return H.iconLine(b.x, b.y, b.w, b.h, r[0], r[1], o); });
  }
  function rowsOf(S) { return [['☎', S.phone], ['✉', S.email], ['⌂', S.web]]; }
  /* body between the arches, from the window line (or roof on panel vans) to the sill */
  function low(G) { return G.top < G.belt ? (G.top + G.belt) / 2 : G.belt; }   /* top of the 'lower body' */
  function body(G, fromTop) { var t = fromTop ? G.top : low(G); return { x: G.nose, y: t, w: G.tail - G.nose, h: G.sill - t }; }
  function between(G) { return { x: G.archF[1] + 40, w: G.archR[0] - G.archF[1] - 80 }; }
  /* sweep edge: y at fraction fx along the body, rising from a (nose) to b (tail) of belt->sill */
  function sweepPts(G, a, b, extra) {
    var Hb = G.sill - low(G), y0 = G.sill - a * Hb, y1 = G.sill - b * Hb, top = Math.min(y0, y1) - (extra || 0), bot = G.sill + 40;
    return { z: { x: G.nose - 20, y: top, w: G.tail - G.nose + 40, h: bot - top }, y0: (y0 - top) / (bot - top), y1: (y1 - top) / (bot - top) };
  }
  function mascotMark(colour) { return function (ctx, W, Hh) { H.boltMark(ctx, W, Hh, colour); }; }
  function boltIcon(colour) { return function (ctx, W, Hh) { H.lightning(ctx, Math.min(W, Hh * .7), Hh, colour); }; }
  function circleMark(S, F, fill) {
    return function (ctx, W, Hh) { var r = Math.min(W, Hh) * .46; ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(W / 2, Hh / 2, r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 ' + r + 'px ' + F; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(up(S.name.charAt(0)), W / 2, Hh / 2 + r * .06); };
  }
  function lockup(S, z, F, colour, mark, o) {   /* logo square + name in one band */
    var m = { x: z.x, y: z.y, w: z.h * 1.05, h: z.h };
    return [LG(S, m, mark), T({ x: z.x + z.h * 1.2, y: z.y, w: z.w - z.h * 1.2, h: z.h }, up(S.name), Object.assign({ two: 1, font: F, colour: colour, weight: '800' }, o || {}))];
  }

  /* free x range at the nose / tail between y0..y1, given the text zones a design uses */
  function freeX(G, used, y0, y1) {
    var mn = Infinity, mx = -Infinity;
    used.forEach(function (z) { if (z && z.y < y1 && y0 < z.y + z.h) { mn = Math.min(mn, z.x); mx = Math.max(mx, z.x + z.w); } });
    return { nx: mn === Infinity ? G.archF[1] : Math.min(mn - 70, G.noseTo || mn), rx: mx === -Infinity ? G.archR[0] : mx + 70 };
  }
  /* colour field at the tail (or nose): full height on panel vans when it fits, else the lower body */
  function endZone(G, used, end, full) {
    var tries = full ? [G.top, low(G)] : [low(G)], z = null;
    for (var i = 0; i < tries.length; i++) {
      var y0 = tries[i], y1 = G.sill + 30, f = freeX(G, used, y0, y1);
      z = end === 'tail' ? { x: f.rx, y: y0, w: G.tail + 30 - f.rx, h: y1 - y0 } : { x: G.nose - 30, y: y0, w: f.nx - G.nose + 30, h: y1 - y0 };
      if (z.w >= 300) break;
    }
    return z.w >= 350 ? z : null;   /* never a thin sliver */
  }
  function anyEnd(G, used, end, full) { var z = endZone(G, used, end, full); return z ? { z: z, end: end } : (z = endZone(G, used, end === 'tail' ? 'nose' : 'tail', false)) ? { z: z, end: end === 'tail' ? 'nose' : 'tail' } : null; }
  /* angled flash + a parallel accent stripe ahead of it */
  function flash(G, used, end, c1, c2, full, strict) {
    var z0 = strict && endZone(G, used, end, full), e = strict ? (z0 ? { z: z0, end: end } : null) : anyEnd(G, used, end, full);
    if (!e) return [];
    var z = e.z, tail = e.end === 'tail', out = [P(z, tail ? [[.55, 0], [1.02, 0], [1.02, 1], [.15, 1]] : [[-.02, 0], [.45, 0], [.85, 1], [-.02, 1]], c1)];
    if (c2) out.push(P(z, tail ? [[.36, 0], [.47, 0], [.07, 1], [-.04, 1]] : [[.53, 0], [.64, 0], [1.04, 1], [.93, 1]], c2));
    return out;
  }
  function chevronEnd(G, used, end, c1, c2, full) {
    var e = anyEnd(G, used, end, full);
    if (!e) return [];
    /* fleet-style rear chevrons: fixed-width diagonal bars, whatever the panel size */
    return [el(e.z.x, e.z.y, e.z.w, e.z.h, function (ctx, W, Hh) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, Hh); ctx.clip();
      ctx.fillStyle = c2; ctx.fillRect(0, 0, W, Hh);
      var bw = 150, slope = Hh * .6;
      ctx.fillStyle = c1;
      for (var x = -slope - bw * 2; x < W + slope; x += bw * 2) { ctx.beginPath(); ctx.moveTo(x, Hh); ctx.lineTo(x + bw, Hh); ctx.lineTo(x + bw + slope, 0); ctx.lineTo(x + slope, 0); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }, true)];
  }
  function TX(G) { return [G.title, G.sub, G.lines]; }

  var SIDE = {};
  SIDE.mascot = function (S, G) {
    var c = S.col[0], F = S.font, fl = S.col[1];
    var soc = [['◎', S.insta], ['f', S.fb], ['♪', S.tiktok]].filter(function (r) { return r[1]; });
    var B = G.big, nb = Z(B, 0, 0, 1, .46);
    return [P(Z(nb, -.02, -.04, 1.04, 1.08), [[.07, 0], [1, 0], [.93, 1], [0, 1]], fl),
      P(Z(nb, -.1, .2, .07, .6), [[.4, 0], [1, 0], [.6, 1], [0, 1]], fl),
      T(Z(nb, .06, .06, .88, .88), up(S.name), { two: 1, font: F, colour: c, skew: -.18, align: 'center' }),
      T(Z(B, .15, .52, .7, .12), S.web, { font: F, colour: c, align: 'center' }),
      LG(S, sq(G.mark, .95), mascotMark(c))]
      .concat(soc.length ? contactRows(S, Z(B, .36, .68, .28, .3), soc, { font: F, colour: c, iconBg: c, weight: '400' }) : [])
      .concat(flash(G, [B, G.mark], 'tail', c, fl, true));
  };
  SIDE['volt-service'] = function (S, G) {
    var F = S.font, t = G.top, h = G.sill - t + 40, bw = Math.min(h * .42, 420), x0 = G.bandX;
    var txt = x0 + bw * 1.55 + 40;
    return [poly(x0, t - 20, bw, h, [[.3, 0], [1, 0], [.7, 1], [0, 1]], S.col[0]),
      el(x0 + bw * .55, t + h * .06, bw * .95, h * .82, function (ctx, W, Hh) { H.lightning(ctx, W, Hh, S.col[1]); }, true),
      T(rightOf(G.title, txt), up(S.name), { two: 1, font: F, colour: S.col[2], weight: '800' }),
      T(rightOf(G.sub, txt), up(S.services), { font: F, colour: S.col[2], weight: '600' })]
      .concat(contactRows(S, Z(rightOf(G.lines, txt), 0, 0, 1, .82), [['☎', S.phone], ['⌂', S.web]], { font: F, colour: S.col[2], iconBg: S.col[0] }))
      .concat(flash(G, TX(G).concat([{ x: x0 - 150, y: t - 20, w: txt - x0 + 150, h: h }]), 'tail', S.col[0], S.col[1], true, true));
  };
  SIDE.greenblade = function (S, G) {
    var F = S.font, s1 = sweepPts(G, .26, .52, 70), s2 = sweepPts(G, .2, .46);
    var bt = M(G, between(G)), Hb = G.sill - low(G), ty = G.sill - .2 * Hb;
    return [P(s1.z, [[0, s1.y0 - .14], [1, s1.y1 - .1], [1, s1.y1 - .02], [0, s1.y0 - .06]], S.col[1]),
      P(s2.z, [[0, s2.y0], [1, s2.y1], [1, 1], [0, 1]], S.col[0]),
      T(M(G, G.title), up(S.name), { two: 1, font: F, colour: S.col[2], weight: '800', align: 'center' }),
      T(Z(M(G, G.sub), .12, 0, .76, 1), S.services, { font: F, colour: S.col[2], weight: '600', align: 'center' }),
      T({ x: bt.x + bt.w * .06, y: ty - Hb * .08, w: bt.w * .88, h: Math.min(Hb * .11, 120) }, H.contact(S), { font: F, colour: S.col[3], weight: '800', align: 'center' })];
  };
  SIDE['volt-link'] = function (S, G) {
    var F = S.font, c = S.col[0], L = G.lines;
    return lockup(S, G.title, F, c, boltIcon(S.col[1]), { skew: -.12 }).concat([
      T(Z(G.sub, .0, 0, .8, 1), up(S.services), { font: F, colour: c, weight: '600' }),
      P(Z(L, .38, .05, .6, .9), [[.3, 0], [1, 0], [.82, 1], [.66, 1], [.79, .22], [.38, .22], [.12, 1], [0, 1]], c),
      T(Z(L, 0, .25, .34, .4), S.phone, { font: F, colour: c, weight: '700' })])
      .concat(flash(G, TX(G), 'tail', c, S.col[1], true));
  };
  SIDE.reflective = function (S, G) {
    var F = S.font, c = S.col[2];
    return [H.chevrons(G.stripe.x, G.stripe.y, G.stripe.w, G.stripe.h, S.col[0], S.col[1]),
      LG(S, M(G, G.title), H.word(S, { font: F, colour: c, weight: '400', size: G.title.h * .62 })),
      T(Z(M(G, G.sub), .1, 0, .8, 1), S.web, { font: F, colour: c, align: 'center', weight: '400' }),
      T(Z(M(G, G.lines), .25, .05, .5, .32), S.phone, { font: F, colour: c, align: 'center', weight: '400' })]
      .concat(chevronEnd(G, TX(G), 'tail', S.col[0], S.col[1], false));
  };
  SIDE.camo = function (S, G) {
    var F = S.font, b = body(G, true);
    return [H.camo(b.x, b.y, b.w, b.h, [S.col[0], S.col[1], S.col[2]], 7),
      H.chevrons(G.stripe.x, G.stripe.y, G.stripe.w, G.stripe.h * .85, '#CC2229', '#FFFFFF'),
      H.rrect(G.title.x + G.title.w * .14, G.title.y - G.title.h * .06, G.title.w * .72, G.title.h * 1.12, S.col[4] || '#FFFFFF', G.title.h * .12),
      LG(S, Z(G.title, .18, .04, .64, .92), H.word(S, { font: F, colour: S.col[3], weight: '400', size: G.title.h * .57 }))];
  };
  SIDE.contact = function (S, G) {
    var F = S.font, o = { font: F, colour: S.col[0], iconBg: S.col[1] }, used = TX(G), t = M(G, G.title);
    return flash(G, used, 'tail', S.col[1], S.col[1], true).concat(flash(G, used, 'nose', S.col[1], null, false))
      .concat([T(Z(t, .1, .05, .9, .9), up(S.name), { two: 1, font: F, colour: S.col[0], weight: '800', align: 'right' }),
        rect(t.x + t.w * .55, t.y + t.h * 1.02, t.w * .45, Math.max(10, t.h * .06), S.col[1])])
      .concat(contactRows(S, Z(G.lines, .45, 0, .55, .95), rowsOf(S), o));
  };
  SIDE['logo-services'] = function (S, G) {
    var F = S.font, c = S.col[0];
    return lockup(S, G.title, F, c, circleMark(S, F, S.col[1])).concat([
      T(G.sub, S.services, { font: F, colour: c, weight: '600' }),
      T(Z(G.lines, 0, .05, 1, .3), H.contact(S), { font: F, colour: c, weight: '700' }),
      rect(G.stripe.x - 200, G.stripe.y + G.stripe.h * .55, G.stripe.w + 400, G.stripe.h * .14, S.col[1])])
      .concat(flash(G, TX(G), 'tail', S.col[1], c, true));
  };
  SIDE['dynamic-slash'] = function (S, G) {
    var F = S.font, b = body(G), x0 = G.archR[0] - (G.archR[0] - G.archF[1]) * .45, z = { x: x0, y: b.y + b.h * .3, w: G.tail - x0, h: b.h * .7 + 30 };
    return [P(z, [[.25, .4], [.5, 0], [.68, 0], [.43, .4], [.2, 1], [0, 1]], S.col[0]),
      P(z, [[.5, .55], [.76, .18], [1, .18], [1, .42], [.8, 1], [.36, 1]], S.col[1]),
      P(z, [[.76, 0], [1, 0], [1, .1], [.84, .1]], S.col[2]),
      T(Z(G.title, 0, 0, G.title.y + G.title.h < z.y ? 1 : .6, 1), up(S.name), { two: 1, font: F, colour: S.col[3], weight: '800' }),
      T(Z(G.sub, 0, 0, .5, 1), S.phone, { font: F, colour: S.col[3], weight: '800' }),
      T(Z(G.lines, 0, .02, .6, .26), S.web, { font: F, colour: S.col[3], weight: '600' })]
      .concat(H.bulletList(S, G.lines.x, G.lines.y + G.lines.h * .36, G.lines.w * .4, G.lines.h * .18, { font: F, colour: S.col[3], weight: '600' }).slice(0, 3));
  };
  SIDE['neon-vector'] = function (S, G) {
    var F = S.font, st = G.stripe, o = { font: F, colour: S.col[2], iconBg: S.col[0], iconFg: '#121215' };
    return lockup(S, G.title, F, S.col[1], boltIcon(S.col[1])).concat([
      T(Z(G.sub, 0, 0, .8, 1), up(S.services), { font: F, colour: S.col[1], weight: '600' }),
      H.stroke(st.x - 100, st.y - 10, st.w + 200, st.h, [[0, 1], [.55, 1], [.6, .15], [.95, .15], [1, 0]], S.col[0], 16),
      H.stroke(G.title.x - 60, G.title.y - 20, G.title.w * .7, G.title.h * 1.3, [[0, 1], [.04, 0], [1, 0]], S.col[0], 12)])
      .concat(contactRows(S, Z(G.lines, 0, .05, .55, .9), rowsOf(S), o));
  };
  SIDE['pro-brand'] = function (S, G) {
    var F = S.font, st = G.stripe, t = M(G, G.title), b = M(G, G.sub);
    return [T(Z(G.lines, .02, .08, .96, .84), up(S.name), { two: 1, font: F, colour: S.col[0], align: 'center', weight: '400' }),
      rect(G.nose + 100, st.y + st.h * .35, G.tail - G.nose - 200, st.h * .38, S.col[0]),
      T(Z(t, .1, .05, .86, .45), up(S.services), { font: F, colour: S.col[1], align: 'right', weight: '400' }),
      T(Z(t, .43, .55, .53, .45), S.phone, { font: F, colour: S.col[0], align: 'right', weight: '400' }),
      T(Z(b, .3, 0, .66, 1), S.web, { font: F, colour: S.col[1], align: 'right', weight: '400' })]
      .concat(flash(G, [G.title, G.sub, G.lines], 'nose', S.col[0], null, false));
  };
  SIDE['service-core'] = function (S, G) {
    var F = S.font, o = { font: F, colour: S.col[0], iconBg: S.col[1] }, L = G.lines, tb = Z(G.title, -.02, -.08, 1.04, 1.16);
    return [P(tb, [[.02, 0], [1, 0], [.98, 1], [0, 1]], S.col[1]),
      T(Z(G.title, .03, .1, .94, .8), up(S.services || S.name), { two: 1, font: F, colour: S.col[2], align: 'center', weight: '800' })]
      .concat(S.services || S.logo ? lockup(S, Z(G.sub, 0, 0, 1, 1), F, S.col[0], boltIcon(S.col[1])) : [])
      .concat(contactRows(S, Z(L, 0, .05, 1, .7), [['☎', S.phone], ['⌂', S.web]], o))
      .concat(flash(G, [tb, G.sub, L], 'tail', S.col[0], S.col[1], true));
  };
  SIDE['service-list'] = function (S, G) {
    var F = S.font, c = S.col[1], MS = "'Montserrat',sans-serif", L = G.lines;
    return [T(M(G, G.title), up(S.name), { two: 1, font: F, colour: S.col[0], align: 'center', weight: '600' }),
      T(Z(L, 0, .02, .5, .42), S.phone, { font: F, colour: c, weight: '600' }),
      T(Z(L, 0, .52, .5, .2), S.web, { font: MS, colour: c, weight: '600' })]
      .concat(H.bulletList(S, L.x + L.w * .6, L.y, L.w * .4, L.h / 4.6, { font: MS, colour: c, weight: '600' }).slice(0, 4))
      .concat(flash(G, TX(G), 'tail', S.col[0], S.col[0], true)).concat(flash(G, TX(G), 'nose', S.col[0], null, false));
  };
  SIDE['trade-drop'] = function (S, G) {
    var F = S.font, c = S.col[0], y0 = Math.max(low(G), G.top < G.belt ? G.sub.y + G.sub.h + 40 : 0);
    var b = { y: y0, h: G.sill - y0 }, bx = G.archR[0] + 20;
    var dropMark = function (ctx, W, Hh) { H.drop(ctx, Math.min(W, Hh * .7), Hh, c); };
    return [poly(bx, b.y - 10, b.h * .55, b.h + 40, [[.55, 0], [1, 0], [.45, 1], [0, 1]], S.col[1]),
      el(bx - b.h * .38, b.y + b.h * .3, b.h * .32, b.h * .5, function (ctx, W, Hh) { H.drop(ctx, W, Hh, c); }, true)]
      .concat(lockup(S, Z(G.title, 0, 0, .75, 1), F, c, dropMark))
      .concat([T(Z(G.sub, 0, 0, .65, 1), up(S.services), { font: F, colour: c, weight: '600' }),
        T(Z(G.lines, 0, .04, .6, .36), S.phone, { font: F, colour: c, weight: '800' }),
        T(Z(G.lines, 0, .5, .6, .28), S.web, { font: F, colour: c, weight: '600' })]);
  };
  SIDE['vector-rush'] = function (S, G) {
    var F = S.font, len = G.tail - G.nose, out = [], y0 = G.top < G.belt ? G.sub.y + G.sub.h + 40 : G.belt;
    var b = { y: y0, h: G.sill - y0 };
    [[.04, 0], [.16, 1], [.26, 0], [.68, 1], [.78, 0], [.88, 1], [.95, 0]].forEach(function (s, i) {
      out.push(poly(G.nose + len * s[0], b.y + b.h * .05, b.h * .5, b.h * .95, [[.75, 0], [1, 0], [.25, 1], [0, 1]], S.col[s[1]]));
      if (i % 2) out.push(poly(G.nose + len * s[0] + b.h * .25, b.y + b.h * .3, b.h * .32, b.h * .55, [[.8, 0], [1, 0], [.2, 1], [0, 1]], S.col[1 - s[1]]));
    });
    return out.concat([T(Z(M(G, G.title), .1, 0, .8, 1), up(S.name), { two: 1, font: F, colour: S.col[2], align: 'center', weight: '400', skew: -.15 }),
      T(Z(M(G, G.sub), .1, 0, .8, 1), H.contact(S), { font: F, colour: S.col[0], align: 'center', weight: '400' })]);
  };
  SIDE.rally = function (S, G) {
    var F = S.font, num = S.num, b = body(G, true), x0 = G.rallyX;
    var L = G.lines, rz = sq(G.num, .92), under = G.sill - rz.y - rz.h - 30, tz = overlapsY(G.title, G.num) ? rightOf(G.title, G.num.x + G.num.w + 60) : G.title;
    return [poly(x0, b.y - 20, b.h * 1.1, b.h + 40, [[.45, 0], [.75, 0], [.3, 1], [0, 1]], S.col[0]),
      poly(x0, b.y - 20, b.h * 1.1, b.h + 40, [[.8, 0], [.9, 0], [.45, 1], [.35, 1]], S.col[1])].concat(!num ? [] : el(rz.x, rz.y, rz.w * 1.2, rz.h, function (ctx, W, Hh) {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, Hh); ctx.lineWidth = Hh * .04; ctx.strokeStyle = S.col[2]; ctx.strokeRect(Hh * .02, Hh * .02, W - Hh * .04, Hh - Hh * .04);
        ctx.fillStyle = S.col[2]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; H.fitFont(ctx, num, F, '400', Hh * .8, W * .85); ctx.fillText(num, W / 2, Hh / 2 + Hh * .03);
      }), [
      T(Z(tz, 0, 0, .65, 1), up(S.name), { two: 1, font: F, colour: S.col[2], weight: '400', skew: -.15 }),
      T(under > 40 ? { x: rz.x, y: rz.y + rz.h + 20, w: Math.min(1150, (x0 > rz.x ? x0 : G.title.x + G.title.w) - rz.x - 40), h: Math.min(70, under) } : Z(G.sub, 0, 0, .65, 1), S.web, { font: F, colour: S.col[2], weight: '400' })]);
  };
  SIDE['hi-vis'] = function (S, G) {
    var F = S.font, st = G.stripe;
    return [H.battenburg(G.nose + 80, st.y, G.tail - G.nose - 160, st.h, S.col[3], S.col[1]),
      T(M(G, G.title), up(S.services || S.name), { two: 1, font: F, colour: S.col[2], align: 'center', weight: '700' }),
      T(Z(M(G, G.sub), .05, -.1, .9, 1.2), S.services ? up(S.name) : '', { font: F, colour: S.col[2], align: 'center', weight: '700' }),
      T(Z(M(G, G.lines), .3, .05, .4, .4), S.phone, { font: F, colour: S.col[2], align: 'center', weight: '700' })]
      .concat(chevronEnd(G, TX(G), 'tail', S.col[0], S.col[1], true));
  };
  SIDE['gold-sweep'] = function (S, G) {
    var F = S.font, c = S.col[2], x0 = G.archF[1] - 60, Hb = G.sill - low(G), y0 = G.sill - Hb * .62;
    return [H.wave(x0, y0, G.tail - x0, G.sill - y0 + 30, S.col[0], .62),
      el(x0, y0 - 40, G.tail - x0, G.sill - y0 + 10, function (ctx, W, Hh) { ctx.strokeStyle = S.col[1]; ctx.lineWidth = Math.max(14, Hh * .045); ctx.beginPath(); ctx.moveTo(0, Hh); ctx.bezierCurveTo(W * .35, Hh, W * .55, Hh * .6, W, 0); ctx.stroke(); }, true),
      T(Z(G.title, 0, 0, .75, 1), up(S.name), { two: 1, font: F, colour: c, weight: '800', skew: -.08 }),
      T(Z(G.sub, 0, 0, .7, 1), S.services, { font: F, colour: S.col[1], weight: '600' }),
      T(Z(G.lines, 0, 0, .4, .3), S.phone, { font: F, colour: c, weight: '800' }),
      T(Z(G.lines, 0, .36, .75, .22), S.web, { font: F, colour: c, weight: '600' })];
  };
  SIDE['corner-wave'] = function (S, G) {
    var F = S.font, c = S.col[2], t = G.top, x1 = G.archR[0] - (G.archR[0] - G.archF[1]) * .25;
    return [H.wave(x1, t, G.tail - x1 + 20, G.sill - t + 30, S.col[1], .2), H.wave(x1 + (G.tail - x1) * .2, t + (G.sill - t) * .2, (G.tail - x1) * .8 + 20, (G.sill - t) * .8 + 30, S.col[0], .3),
      H.wave(G.nose - 20, G.sill - (G.sill - low(G)) * .45, G.archF[1] - G.nose, (G.sill - low(G)) * .45 + 30, S.col[0], .45),
      T(Z(G.title, 0, 0, .85, 1), up(S.name), { two: 1, font: F, colour: c, weight: '800' }),
      T(Z(G.sub, 0, 0, .8, 1), S.services, { font: F, colour: S.col[1], weight: '700' }),
      T(Z(G.lines, 0, 0, .4, .3), S.phone, { font: F, colour: c, weight: '800' }),
      T(Z(G.lines, 0, .36, .75, .22), S.web, { font: F, colour: c, weight: '600' })];
  };
  SIDE.pinstripe = function (S, G) {
    var F = S.font, st = G.stripe, y1 = st.y + st.h * .3, kx = G.archR[0] - 120, kw = G.tail - kx, rise = Math.min(G.sill - low(G), 520) * .7;
    return [rect(G.nose + 120, y1, kx - G.nose - 120, st.h * .16, S.col[0]),
      rect(G.nose + 120, st.y + st.h * .58, kx - G.nose - 120, st.h * .07, S.col[1]),
      /* the stripes kick up over the rear arch to the tail */
      poly(kx, y1 - rise, kw, rise + st.h * .16, [[0, 1 - st.h * .16 / (rise + st.h * .16)], [1, 0], [1, .07], [0, 1]], S.col[0]),
      poly(kx, st.y + st.h * .58 - rise * 1.05, kw, rise * 1.05 + st.h * .07, [[0, 1 - st.h * .07 / (rise * 1.05 + st.h * .07)], [1, 0], [1, .035], [0, 1]], S.col[1]),
      T(Z(G.mark, .05, .25, .9, .5), S.name, { two: 1, font: F, colour: S.col[0], weight: '700', align: 'center' }),
      T({ x: st.x + st.w * .2, y: st.y - st.h * .6, w: st.w * .6, h: st.h * .45 }, S.web, { font: F, colour: S.col[0], align: 'center', weight: '600' })];
  };
  SIDE['badge-box'] = function (S, G) {
    var F = S.font, sb = Z(M(G, G.sub), .12, -.15, .76, 1.5);
    return [T(M(G, G.title), S.name, { two: 1, font: F, colour: S.col[0], align: 'center', weight: '800' }),
      T(Z(M(G, G.lines), .05, .1, .9, .3), H.contact(S), { font: F, colour: S.col[0], align: 'center', weight: '700' })]
      .concat(!S.services ? [] : [H.rrect(sb.x, sb.y, sb.w, sb.h, S.col[0], sb.h * .3),
        T(Z(sb, .05, .14, .9, .72), S.services, { font: F, colour: S.col[1], align: 'center', weight: '800' })])
      .concat(flash(G, [G.title, sb, G.lines], 'tail', S.col[0], S.col[0], true));
  };
  SIDE['belt-band'] = function (S, G) {
    var F = S.font, Hb = G.sill - G.belt, y = G.beltY, h = Math.min(150, Math.max(115, Hb * .17)), py = y + h + Math.max(60, Hb * .12);
    return [rect(G.nose, y, G.tail - G.nose, h, S.col[0]), rect(G.nose, y + h + Hb * .06, G.tail - G.nose, Hb * .035, S.col[0]),
      T(M(G, { x: G.archF[1], y: y + h * .08, w: G.archR[0] - G.archF[1], h: h * .84 }), up(S.name), { two: 1, font: F, colour: S.col[1], align: 'center', weight: '600' }),
      T(M(G, { x: G.archF[1], y: py, w: G.archR[0] - G.archF[1], h: Math.min(110, G.sill - py - 60) }), S.phone, { font: F, colour: S.col[0], align: 'center', weight: '600' })];
  };
  SIDE['big-phone'] = function (S, G) {
    var F = S.font;
    var sep = !overlapsY(G.title, G.big);
    var nm = sep ? Z({ x: G.big.x, y: G.title.y, w: G.big.w, h: G.title.h }, .1, .1, .8, .8) : Z(G.big, .15, 0, .7, .26), ph = sep ? Z(G.big, 0, .02, 1, .62) : Z(G.big, 0, .3, 1, .46);
    var wb = sep ? Z(G.big, .1, .7, .8, .2) : Z(G.big, .1, .8, .8, .14);
    return [P(Z(ph, .04, .9, .92, .1), [[.01, 0], [1, 0], [.99, 1], [0, 1]], S.col[1]),
      T(nm, up(S.name), { two: 1, font: F, colour: S.col[1], align: 'center', weight: '400' }),
      T(Z(ph, 0, 0, 1, .86), S.phone, { font: F, colour: S.col[0], align: 'center', weight: '400' }),
      T(wb, S.web, { font: F, colour: S.col[1], align: 'center', weight: '400' })]
      .concat(flash(G, [G.title, G.big, G.lines], 'tail', S.col[1], S.col[0], true));
  };
  V.SIDE = SIDE;

  /* ---------- van bonnet / rear doors (new camera views of the vans) ----------
     Built from the design's own colours: lettering = the slot named Lettering / Name / Number,
     accent = the first other slot. Rear doors (guide of 427084098): handle around x .7-.8, y .69;
     the colour band sits low, the text block high, clear of the handle and the plate lamp. */
  function letterSlot(d) { for (var i = 0; i < d.cols.length; i++) if (/letter|name|number|text/i.test(d.cols[i][0])) return i; return 0; }
  V.ENDS = function (d, S, kind, size) {
    var W = size[0], Hh = size[1], li = letterSlot(d), lc = S.col[li], ac = S.col[li === 0 ? 1 : 0] || lc, F = S.font;
    if (kind === 'bonnet') {
      var L = d.lip || ['name', li], str = S[L[0]];
      return [text(W * .14, Hh * .5, W * .72, Hh * .22, L[0] === 'name' ? up(str) : str, { two: L[0] === 'name', font: F, colour: S.col[L[1]] || lc, align: 'center', weight: '800' })];
    }
    if (kind === 'rear') {
      /* fleet layouts get rear chevrons across the bottom of the doors */
      var band = (d.k === 'hi-vis' || d.k === 'reflective') ? H.chevrons(0, Hh * .74, W, Hh * .26, S.col[0], S.col[1]) : rect(0, Hh * .8, W, Hh * .075, ac);
      return [band,
        text(W * .08, Hh * .14, W * .84, Hh * .13, up(S.name), { two: 1, font: F, colour: lc, align: 'center', weight: '800' }),
        text(W * .12, Hh * .31, W * .76, Hh * .06, S.services.split(/[,;]+/).slice(0, 3).join('  ·  '), { font: F, colour: lc, align: 'center', weight: '600' }),
        text(W * .12, Hh * .45, W * .76, Hh * .1, S.phone, { font: F, colour: lc, align: 'center', weight: '800' }),
        text(W * .2, Hh * .57, W * .6, Hh * .055, S.web, { font: F, colour: lc, align: 'center', weight: '600' })];
    }
    return [];
  };
})(window.VED4);
