/* ============================================================
   RACING NUMBERS DESIGNER (key 'racing-numbers')
   Competition / track-day numbers shown on the customer's own vehicle:
   on the front doors of the side-view photo and on the bonnet of the
   plan view (ve-designer-stripes-car.js). Sized to the vehicle, no sizes
   shown (same rule as the stripes). Cut vinyl: number colour, background
   colour and a second colour (outline / shadow / ring / band / header).
   20 styles in four looks (Classic, Retro, Modern, Rally & racing), the
   new ones drawn from his reference images 2026-09-28 (Porsche heritage
   roundel, McLaren knockout, Nike offset, TRD sunset bands, Milltek giant
   italic, GT-R arrow panel, E36 race plate, rally plate, Mustang panel).
   Not the Vector Edge 'race-numbers' designer in products-4, which draws
   a flat number without a car.
   PRICING in `unit` is a first pass - review before go-live.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, CAR = VED.CAR, G = 'Cars and motorsport';
  var prem = function (c) { return c.premium ? 1.5 : 1; };
  var n1 = function (v) { return Math.round(v * 10) / 10; };
  var SUNSET = ['#F2B418', '#E8641C', '#C8202F'];   /* fixed retro bands: yellow, orange, red */
  var kid = 0;   /* unique ids for knockout masks */

  /* n name · d description · look · shape · fx number effect · bg has a background · two uses the second colour
     hdr has panel text · w width in heights (for fitting) · k price factor · lean forced italics */
  var LOOKS = ['Classic', 'Retro', 'Modern', 'Rally & racing'];
  var S = function (n, d, look, shape, fx, o) { o = o || {}; return { n: n, d: d, look: look, shape: shape, fx: fx, bg: !!o.bg, two: !!o.two, three: !!o.three, hdr: !!o.hdr, w: o.w || 1, k: o.k || 1, lean: !!o.lean, set: o.set || '', row: o.row || '', roles: o.roles || {} }; };
  var STYLES = [
    S('Classic roundel', 'A solid circle behind the number', 'Classic', 'circle', 'plain', { bg: 1 }),
    S('Outlined roundel', 'A roundel, the number outlined in the second colour', 'Classic', 'circle', 'outline', { bg: 1, two: 1 }),
    S('Square panel', 'A square number board', 'Classic', 'square', 'plain', { bg: 1 }),
    S('Rounded panel', 'A number board with rounded corners', 'Classic', 'rounded', 'plain', { bg: 1 }),
    S('Plain number', 'Just the digits, straight on the paint', 'Classic', 'none', 'plain', { w: 2.2 }),
    S('Outlined number', 'The digits outlined in the second colour', 'Classic', 'none', 'outline', { two: 1, w: 2.2 }),
    S('Shadow number', 'The digits with a drop shadow in the second colour', 'Classic', 'none', 'shadow', { two: 1, w: 2.2 }),
    S('Heritage roundel', 'A big roundel with your text running along the sill, in the style of the classic 1960s racers', 'Retro', 'heritage', 'plain', { bg: 1, two: 1, hdr: 1, w: 1.1, k: 1.3 }),
    S('Ringed roundel', 'A roundel with a ring in the second colour, the vintage Le Mans look', 'Retro', 'ring', 'plain', { bg: 1, two: 1 }),
    S('Oval', 'A wide oval, good for three digits', 'Retro', 'oval', 'plain', { bg: 1, w: 1.4 }),
    S('Sunset stripes', '1970s yellow, orange and red bands behind an outlined number', 'Retro', 'sunset', 'outline', { two: 1, w: 2.6, k: 1.3 }),
    S('Offset block', 'Bold digits on a thick offset block in the second colour', 'Retro', 'none', 'offset', { two: 1, w: 2.2, k: 1.1 }),
    S('Retro lines', 'Digits drawn in parallel lines, straight from the 1970s', 'Retro', 'set', 'plain', { set: 'retro-lines', w: 2.3, k: 1.2 }),
    S('Giant italic', 'Huge leaning digits across the doors', 'Modern', 'giant', 'plain', { w: 3.1, k: 1.6, lean: 1 }),
    S('Knockout roundel', 'The number cut out of the roundel, so your paint shows through', 'Modern', 'knockout', 'plain', { bg: 1, lean: 1 }),
    S('Modern board', 'A number board with an inner frame and a bar in the second colour', 'Modern', 'board', 'plain', { bg: 1, two: 1, w: 1.05, k: 1.1 }),
    S('Arrow panel', 'A long panel pointing forward', 'Modern', 'arrow', 'plain', { bg: 1, w: 2.6, k: 1.4 }),
    S('Slanted panel', 'A panel leaning forward, for a sense of speed', 'Modern', 'slant', 'plain', { bg: 1, w: 1.5 }),
    S('Moto bevel', 'Sharp motorsport digits with a shadow and an outline', 'Modern', 'set', 'plain', { set: 'moto-bevel', row: 'italic', two: 1, three: 1, w: 2.5, k: 1.5, lean: 1, roles: { two: 'shadow', three: 'outline' } }),
    S('Superbike', 'Angular superbike digits with a shadow and an outline', 'Modern', 'set', 'plain', { set: 'superbike', two: 1, three: 1, w: 2.5, k: 1.5, roles: { two: 'inner outline', three: 'outer outline' } }),
    S('Glitch', 'Digits with sliced glitch edges in two colours', 'Modern', 'set', 'plain', { set: 'glitch', two: 1, three: 1, w: 2.3, k: 1.4, roles: { two: 'first glitch edge', three: 'second glitch edge' } }),
    S('Rally plate', 'A rally door plate with a header band for your text', 'Rally & racing', 'rally', 'plain', { bg: 1, two: 1, hdr: 1, w: 1.5, k: 1.25 }),
    S('Race plate', 'A framed number board with your text on top', 'Rally & racing', 'race', 'plain', { bg: 1, two: 1, hdr: 1, w: 1, k: 1.15 }),
    S('Panel roundel', 'A roundel on a band in the second colour, with speed slashes', 'Rally & racing', 'panel', 'plain', { bg: 1, two: 1, w: 3.4, k: 1.4 }),
    S('Speed slashes', 'Leaning digits with slashes trailing behind', 'Rally & racing', 'slashes', 'plain', { two: 1, w: 3, k: 1.2, lean: 1 }),
    S('Checkered', 'Race digits with chequered-flag cut-outs', 'Rally & racing', 'set', 'plain', { set: 'checkered', w: 2.4, k: 1.2 })
  ];
  var style = function (s) { return STYLES.filter(function (x) { return x.n === s.style; })[0] || STYLES[0]; };
  var hasBg = function (s) { return style(s).bg; };
  var needs2 = function (s) { return style(s).two; };
  var hasHdr = function (s) { return style(s).hdr; };
  var needs3 = function (s) { return style(s).three; };
  var isSet = function (s) { return !!style(s).set; };
  var setItalic = function (st) { var ns = (VED.NUMSETS || {})[st.set]; return !!(ns && ns.italic); };
  var POS = ['Both doors', 'Both doors and bonnet', 'Bonnet only'];
  var SETS = { 'Both doors': 2, 'Both doors and bonnet': 3, 'Bonnet only': 1 };
  var onDoors = function (s) { return s.pos !== 'Bonnet only'; };
  var bonnetView = function (s) { return s.pos === 'Bonnet only' || (s.pos === 'Both doors and bonnet' && s.view === 'Bonnet view'); };

  var rect = function (x, y, w, h, fill, extra) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + fill + '"' + (extra || '') + '/>'; };
  var path = function (pts, fill) { return '<path d="M' + pts.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'Z" fill="' + fill + '"/>'; };
  var skew = function (on, cx, cy, inner) { return on ? '<g transform="translate(' + n1(cx) + ' ' + n1(cy) + ') skewX(-11) translate(' + n1(-cx) + ' ' + n1(-cy) + ')">' + inner + '</g>' : inner; };

  /* the customer's number drawn from one of his digit sets (VED.NUMSETS, vectors from his EPS
     sheets): cap = digit height px, maxW = width limit px. Characters the set has no glyph for
     (letters) fall back to the font in the number colour. */
  function setDigits(st, o, cap, maxW, cx, cy) {
    var ns = (VED.NUMSETS || {})[st.set]; if (!ns) return '';
    var ital = st.row === 'italic' || (st.row !== 'upright' && o.lean && ns.italic), G = (ital && ns.italic) || ns.upright, gap = ital ? ns.gapI : ns.gap;
    var ch = String(o.num || '?').split(''), fpx = 100 / D.cap(o.font), units = 0;
    var ws = ch.map(function (c) { return G[c] ? G[c].w : D.measure(c, o.font, fpx); });
    ws.forEach(function (w, i) { units += w + (i ? gap : 0); });
    var k = Math.min(cap / 100, maxW / Math.max(units, 1)), x = -units / 2, body = '', col = { num: o.c, two: o.c2, three: o.c3 };
    ch.forEach(function (c, i) {
      if (G[c]) body += '<g transform="translate(' + n1(x) + ' 0)">' + G[c].l.map(function (l) { return '<path d="' + l[1] + '" fill="' + col[l[0]] + '"' + (l[2] ? ' fill-rule="evenodd"' : '') + '/>'; }).join('') + '</g>';
      else body += D.text(n1(x + ws[i] / 2), 100, c, n1(fpx), o.c, o.font);
      x += ws[i] + gap;
    });
    var inner = '<g transform="translate(' + n1(cx) + ' ' + n1(cy - 50 * k) + ') scale(' + (Math.round(k * 10000) / 10000) + ')">' + body + '</g>';
    return (o.lean && !ns.italic && st.row !== 'italic') ? skew(true, cx, cy, inner) : inner;
  }

  /* the number board, centred on cx, cy, H px tall. o: num, font, lean, c (number), c2 (second), c3 (third), bg, hdr */
  function badge(st, o, H, cx, cy) {
    var num = o.num, font = o.font, lean = o.lean || st.lean, c = o.c, c2 = o.c2, bg = o.bg, out = '', W = H * st.w, top = cy - H / 2;
    /* the digits: cap height, width limit, centre; extra = svg attributes (outline) */
    var digits = function (cap, maxW, x, y, fill, extra) {
      var px = Math.min(cap / D.cap(font), D.fit(num || ' ', font, maxW * (lean ? .92 : 1), 999)), base = y + D.cap(font) * px / 2;
      return { px: px, w: D.measure(num || ' ', font, px), svg: D.text(n1(x), n1(base), num, n1(px), fill, font, 'middle', extra || ''), base: base };
    };
    var outline = function (px, col, k) { return 'stroke="' + col + '" stroke-width="' + n1(px * (k || .09)) + '" stroke-linejoin="round" paint-order="stroke"'; };
    var hdrText = function (y, cap, maxW, fill) { var t = String(o.hdr || '').toUpperCase(); if (!t) return ''; var px = Math.min(cap / D.cap('Barlow'), D.fit(t, 'Barlow', maxW, 999)); return D.text(n1(cx), n1(y + D.cap('Barlow') * px / 2), t, n1(px), fill, 'Barlow', 'middle', 'letter-spacing="' + n1(px * .06) + '"'); };
    var d, sh = st.shape;

    if (sh === 'circle' || sh === 'ring' || sh === 'heritage') {
      var r = sh === 'heritage' ? H * .55 : H / 2;
      out += '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r) + '" fill="' + bg + '"/>';
      if (sh === 'ring') out += '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(H * .43) + '" fill="none" stroke="' + c2 + '" stroke-width="' + n1(H * .06) + '"/>';
      d = digits(H * (sh === 'ring' ? .46 : sh === 'heritage' ? .62 : .56), H * (sh === 'ring' ? .62 : sh === 'heritage' ? .8 : .7), cx, cy, c);
      if (st.fx === 'outline') d = digits(H * .56, H * .7, cx, cy, c, outline(d.px, c2));
      return out + skew(lean, cx, cy, d.svg);
    }
    if (sh === 'knockout') {
      var id = 'vedko' + (kid++); d = digits(H * .66, H * .9, cx, cy, '#000');
      return '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="' + n1(cx - H) + '" y="' + n1(cy - H) + '" width="' + n1(H * 2) + '" height="' + n1(H * 2) + '"><circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(H / 2) + '" fill="#fff"/>' + skew(true, cx, cy, d.svg) + '</mask><circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(H / 2) + '" fill="' + bg + '" mask="url(#' + id + ')"/>';
    }
    if (sh === 'square' || sh === 'rounded') { out += rect(cx - W / 2, top, W, H, bg, sh === 'rounded' ? ' rx="' + n1(H * .16) + '"' : ''); return out + skew(lean, cx, cy, digits(H * .56, W * .8, cx, cy, c).svg); }
    if (sh === 'oval') { out += '<ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(W / 2) + '" ry="' + n1(H / 2) + '" fill="' + bg + '"/>'; return out + skew(lean, cx, cy, digits(H * .56, W * .8, cx, cy, c).svg); }
    if (sh === 'slant') { var k = H * .22, w2 = H * .65; out += path([[cx - w2 + k, top], [cx + w2 + k, top], [cx + w2 - k, top + H], [cx - w2 - k, top + H]], bg); return out + skew(lean, cx, cy, digits(H * .56, H * 1.05, cx, cy, c).svg); }
    if (sh === 'none') {
      d = digits(H * .74, W, cx, cy, c, st.fx === 'outline' ? outline(1, c2) : '');
      if (st.fx === 'outline') d = digits(H * .74, W, cx, cy, c, outline(d.px, c2));
      if (st.fx === 'shadow') return skew(lean, cx, cy, D.text(n1(cx + d.px * .06), n1(d.base + d.px * .06), num, n1(d.px), c2, font) + d.svg);
      if (st.fx === 'offset') { var off = d.px * .07; return skew(lean, cx, cy, D.text(n1(cx + off), n1(d.base + off), num, n1(d.px), c2, font, 'middle', outline(d.px, c2, .16)) + digits(H * .74, W, cx, cy, c, outline(d.px, c2, .06)).svg); }
      return skew(lean, cx, cy, d.svg);
    }
    if (sh === 'sunset') {
      var bh = H * .12, gap = H * .035, y0 = cy + H * .06 - (bh * 3 + gap * 2) / 2;
      SUNSET.forEach(function (col, i) { out += rect(cx - W / 2, y0 + i * (bh + gap), W, bh, col); });
      d = digits(H * .74, W * .72, cx, cy, c); d = digits(H * .74, W * .72, cx, cy, c, outline(d.px, c2, .1));
      return out + skew(lean, cx, cy, d.svg);
    }
    if (sh === 'giant') return skew(true, cx, cy, digits(H * 1.1, W, cx, cy, c).svg);
    if (sh === 'set') return setDigits(st, o, H * .8, W, cx, cy);
    if (sh === 'board') {
      var bw = W, ins = H * .07;
      out += rect(cx - bw / 2, top, bw, H, bg, ' rx="' + n1(H * .1) + '"') + rect(cx - bw / 2 + ins, top + ins, bw - ins * 2, H - ins * 2, 'none', ' rx="' + n1(H * .05) + '" stroke="' + c2 + '" stroke-width="' + n1(H * .025) + '"');
      out += rect(cx - bw * .25, cy + H * .27, bw * .5, H * .05, c2);
      return out + skew(lean, cx, cy - H * .05, digits(H * .5, bw * .72, cx, cy - H * .05, c).svg);
    }
    if (sh === 'arrow') {
      var hh = H * .42, a = H * .35;
      out += path([[cx - W / 2, cy], [cx - W / 2 + a, cy - hh], [cx + W / 2, cy - hh], [cx + W / 2 - a * .7, cy], [cx + W / 2, cy + hh], [cx - W / 2 + a, cy + hh]], bg);
      return out + skew(lean, cx, cy, digits(H * .56, W * .56, cx, cy, c).svg);
    }
    if (sh === 'rally') {
      var rx = H * .08, band = H * .26;
      out += rect(cx - W / 2, top, W, H, bg, ' rx="' + n1(rx) + '"') + rect(cx - W / 2, top, W, band, c2, ' rx="' + n1(rx) + '"') + rect(cx - W / 2, top + band * .5, W, band * .5, c2);
      out += hdrText(top + band / 2, band * .52, W * .88, bg);
      return out + skew(lean, cx, cy + band / 2, digits(H * .5, W * .84, cx, cy + band / 2, c).svg);
    }
    if (sh === 'race') {
      var sw = H * .05;
      out += rect(cx - W / 2 + sw / 2, top + sw / 2, W - sw, H - sw, bg, ' stroke="' + c2 + '" stroke-width="' + n1(sw) + '"');
      out += hdrText(top + H * .16, H * .1, W * .8, c2);
      return out + skew(lean, cx, cy + H * .1, digits(H * .52, W * .8, cx, cy + H * .1, c).svg);
    }
    if (sh === 'panel') {
      var ph = H * .72, x1 = cx - H * 1.05, x2 = cx + H * 1.25, sl = H * .2;
      out += rect(x1, cy - ph / 2, x2 - x1, ph, c2);
      for (var i = 0; i < 3; i++) { var sx = x2 + H * .1 + i * H * .22; out += path([[sx + sl, cy - ph / 2], [sx + sl + H * .12, cy - ph / 2], [sx + H * .12, cy + ph / 2], [sx, cy + ph / 2]], c2); }
      out += '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(H / 2) + '" fill="' + bg + '"/>';
      return out + skew(lean, cx, cy, digits(H * .5, H * .7, cx, cy, c).svg);
    }
    if (sh === 'slashes') {
      var dx = cx - H * .5; d = digits(H * .72, H * 1.8, dx, cy, c);
      var bx = dx + d.w / 2 + H * .12, bh2 = d.px * D.cap(font), s2 = bh2 * .19, bars = '';
      for (var j = 0; j < 4; j++) { var bw2 = H * (.16 - j * .03); bars += path([[bx + s2, cy - bh2 / 2], [bx + s2 + bw2, cy - bh2 / 2], [bx - s2 + bw2, cy + bh2 / 2], [bx - s2, cy + bh2 / 2]], c2); bx += bw2 + H * .08; }
      return skew(true, dx, cy, d.svg) + bars;
    }
    return out;
  }

  /* door placement in cm on the car: centred between sill and window line; wide styles move
     to the middle of the wheelbase and shrink to stay clear of both arches */
  function door(sp, st) {
    var room = sp.wr - sp.wf - sp.r * 2 - 20, h = Math.min(50, (sp.belt - sp.sill) * .7, room / st.w);
    return { x: sp.wf + (sp.wr - sp.wf) * (st.w > 2 ? .5 : .4), y: (sp.sill + sp.belt) / 2 + 2, h: h };
  }
  var thumb = function (st) {
    var H = Math.min(46, 88 / st.w);
    return badge(st, { num: '27', font: 'Archivo Black', lean: false, c: 'currentColor', c2: 'currentColor" opacity=".45', bg: 'currentColor" fill-opacity=".16', c3: 'currentColor" opacity=".7', hdr: 'RACING' }, H, 50 - (st.shape === 'panel' ? H * .55 : 0), 30);
  };

  VED.register('racing-numbers', {
    name: 'Racing numbers', group: G, anchor: 'cut', tiers: 'none', minTotal: 15,
    remember: ['veh_body', 'veh_make', 'veh_model', 'veh_year', 'paint'],   /* the customer's car, shared with racing stripes */
    facts: 'Cut vinyl race numbers on your vehicle · ' + STYLES.length + ' styles · roundels, plates, panels and digit sets · doors and bonnet · your name',
    tile: 'Race and track-day numbers shown on your car',
    steps: [
      { t: 'vehicle', id: 'veh', label: 'Your car', eg: ['Ford', 'Fiesta ST', '2019'], help: 'The body type sets the size of the numbers and the price. The rest is so we can check the size and the place on that exact car.' },
      { t: 'chips', id: 'pos', label: 'Numbers on', v: POS[0], opts: POS, help: function (s) { return s.pos === 'Bonnet only' ? 'One number for the bonnet, reading from the front.' : 'Supplied as a pair, one for each side' + (s.pos === POS[1] ? ', plus one for the bonnet.' : '.'); } },
      { t: 'chips', id: 'view', label: 'Preview', v: 'Side view', opts: ['Side view', 'Bonnet view'], when: function (s) { return s.pos === POS[1]; } },
      /* one style list (his call, 2026-09-28): the looks stay in STYLES only to keep them ordered */
      { t: 'picker', id: 'style', label: 'Style', v: STYLES[0].n, opts: function () {
        return STYLES.map(function (st) { return [st.n, '', '', '', thumb(st)]; });
      }, help: function (s) { return style(s).d + '.'; } },
      { t: 'text', id: 'num', label: 'Your number', v: '27', max: 3, ph: '27', req: true, reqName: 'your number' },
      { t: 'text', id: 'hdr', label: 'Panel text', v: 'RACING', max: 16, ph: 'RACING · TEAM · EVENT', when: hasHdr, help: function (s) { return style(s).shape === 'heritage' ? 'Runs along the sill under the number, in the second colour.' : style(s).shape === 'rally' ? 'In the header band of the plate.' : 'Across the top of the board, in the second colour.'; } },
      { t: 'font', id: 'font', label: 'Font', v: 'Archivo Black', when: function (s) { return !isSet(s); } },
      { t: 'chips', id: 'lean', label: 'Digits', v: 'Upright', opts: ['Upright', 'Leaning'], when: function (s) { var st = style(s); return !st.lean && !st.row && (!st.set || setItalic(st)); } },
      { t: 'colour', id: 'paint', label: 'Your vehicle’s colour', palette: 'paint', custom: true, v: 'Blue', help: 'Pick the nearest colour, or the rainbow square for any colour. For the preview only.' },
      { t: 'colour', id: 'col', label: 'Number colour', v: 'Black', when: function (s) { return style(s).shape !== 'knockout'; } },
      { t: 'colour', id: 'bg', label: 'Background colour', v: 'White', when: hasBg, help: function (s) { return style(s).shape === 'knockout' ? 'The number is cut out of the roundel and shows your paint.' : ''; } },
      { t: 'colour', id: 'col2', label: 'Second colour', v: 'Red', when: needs2, help: function (s) {
        var st0 = style(s), sh = st0.shape; if (st0.roles.two) return 'The colour of the ' + st0.roles.two + '.'; return sh === 'ring' ? 'The colour of the ring.' : sh === 'heritage' ? 'The colour of the sill text and line.' : sh === 'rally' ? 'The colour of the header band.' : sh === 'race' ? 'The colour of the frame and the text.' : sh === 'board' ? 'The colour of the inner frame and the bar.' : sh === 'panel' ? 'The colour of the band and the slashes.' : sh === 'slashes' ? 'The colour of the slashes.' : sh === 'sunset' ? 'The colour of the outline. The bands are cut in yellow, orange and red.' : style(s).fx === 'shadow' ? 'The colour of the shadow.' : style(s).fx === 'offset' ? 'The colour of the block.' : 'The colour of the outline.'; } },
      { t: 'colour', id: 'col3', label: 'Third colour', v: 'Red', when: needs3, help: function (s) { return 'The colour of the ' + (style(s).roles.three || 'third layer') + '.'; } },
      { t: 'text', id: 'drv', label: 'Driver name', opt: true, v: '', max: 20, ph: 'J. SMITH', when: onDoors, help: 'Cut in the number colour, under the number on each door.' },
      { t: 'chips', id: 'finish', label: 'Finish', v: 'Gloss', opts: ['Gloss', 'Matt'] },
      { t: 'qty', v: 1 },
      { t: 'confirm', id: 'ok', text: 'The car is right, and my number and text are spelled correctly. I know the numbers are supplied to fit myself.' }
    ],
    onSet: function (k, s) {
      if (k === 'pos') s.view = s.pos === 'Bonnet only' ? 'Bonnet view' : 'Side view';
      if (k === 'style' && needs3(s) && s.col2 === s.col3) s.col2 = s.col === 'Black' ? 'White' : 'Black';
    },
    unit: function (s, api) {
      var st = style(s), sp = CAR.spec(s.veh_body), per = door(sp, STYLES[0]).h > 40 ? 16 : 13, m = st.shape === 'knockout' ? 1 : prem(api.colour(s.col));
      if (st.bg) m = Math.max(m, prem(api.colour(s.bg)));
      if (st.two) m = Math.max(m, prem(api.colour(s.col2)));
      if (st.three) m = Math.max(m, prem(api.colour(s.col3)));
      return per * (st.bg ? 1.5 : 1) * (st.two ? 1.4 : 1) * (st.three ? 1.25 : 1) * st.k * m * SETS[s.pos] + (onDoors(s) && String(s.drv).trim() ? 8 : 0);
    },
    check: function (s, api) {
      var st = style(s), paint = api.colour(s.paint, 'paint').hex;
      if (st.shape === 'knockout') return Math.abs(D.lum(paint) - D.lum(api.colour(s.bg).hex)) < 25 ? [{ level: 'warn', msg: 'The roundel is very close to your car’s colour, so the cut-out number will barely show. Try a contrasting roundel colour.' }] : [];
      if (st.set && /[^0-9]/.test(String(s.num || ''))) return [{ level: 'info', msg: 'This style is a digit set: letters are cut in a plain font. For letters in the same style, message us.' }];
      var c = api.colour(s.col).hex, behind = st.bg ? api.colour(s.bg).hex : paint;
      return Math.abs(D.lum(behind) - D.lum(c)) < 25 ? [{ level: 'warn', msg: 'The number colour is very close to the colour behind it, so it will be hard to read. Try a contrasting colour.' }] : [];
    },
    meta: function (s) {
      var car = VED.vehicle(s);
      return (car ? car + ' · ' : '') + s.veh_body + ' · #' + (s.num || '?') + ' · ' + s.style + ' · ' + s.pos.toLowerCase();
    },
    props: function (s, api) {
      var st = style(s), c = api.colour(s.col), c2 = api.colour(s.col2), b = api.colour(s.bg), nm = onDoors(s) ? String(s.drv).trim() : '';
      return { Reg: VED.reg(s.veh_reg), Make: s.veh_make, Model: s.veh_model, Year: s.veh_year, 'Body type': s.veh_body, Number: s.num, Style: s.style,
        'Panel text': st.hdr ? s.hdr : '', 'Numbers on': s.pos + ' (' + SETS[s.pos] + (SETS[s.pos] > 1 ? ' numbers)' : ' number)'), Sizing: 'To the vehicle',
        Font: st.set ? '' : s.font, Digits: st.lean ? 'Leaning' : s.lean, 'Number colour': st.shape === 'knockout' ? 'Cut out (shows the paint)' : c.name + ' ' + c.code,
        'Background colour': st.bg ? b.name + ' ' + b.code : '', 'Second colour': st.two ? c2.name + ' ' + c2.code : '',
        'Band colours': st.shape === 'sunset' ? 'Yellow, orange, red' : '', 'Third colour': st.three ? api.colour(s.col3).name + ' ' + api.colour(s.col3).code : '',
        'Digit set': st.set ? (VED.NUMSETS && VED.NUMSETS[st.set] ? VED.NUMSETS[st.set].name : st.set) + (st.row === 'italic' || (s.lean === 'Leaning' && setItalic(st)) ? ' italic' : '') : '', 'Driver name': nm, Finish: s.finish, 'Car colour (preview only)': s.paint };
    },
    draw: function (s, api) {
      if (CAR.prefetch) CAR.prefetch(s.veh_body);
      if (VED.loadFonts) VED.loadFonts();   /* the number is always text */
      var st = style(s), paint = api.colour(s.paint, 'paint').hex, num = String(s.num || '').trim() || '?';
      var bo = { num: num, font: s.font, lean: s.lean === 'Leaning', c: api.colour(s.col).hex, c2: api.colour(s.col2).hex, bg: api.colour(s.bg).hex, c3: api.colour(s.col3).hex, hdr: s.hdr };
      var o = D.frame(false), note = (s.veh_body + (VED.vehicle(s) ? ' · cut for your ' + VED.vehicle(s) : ' · tell us your car and we size the numbers to it')).toUpperCase();
      if (!bonnetView(s)) {
        var g = CAR.side(s.veh_body, paint, 'vednum'), sp = g.sp, d = door(sp, st), H = d.h * g.k, cx = g.X(d.x), cy = g.Y(d.y), v = badge(st, bo, H, cx, cy), nm = String(s.drv || '').trim().toUpperCase();
        if (st.shape === 'heritage' && String(s.hdr || '').trim()) {   /* the sill script: a short bar, then the text running back */
          var sy = g.Y(sp.sill + 9), sc = 6.5 * g.k, x0 = g.X(sp.wf + sp.r + 8), bar = 26 * g.k, t = String(s.hdr).toUpperCase(), room = g.X(sp.wr - sp.r - 8) - x0 - bar - sc;
          var tpx = Math.min(sc / D.cap('Barlow'), D.fit(t, 'Barlow', room / 1.25, 999));
          v += rect(x0, sy - sc / 2, bar, sc, bo.c2) + D.text(n1(x0 + bar + sc * .8), n1(sy + sc / 2), t, n1(tpx), bo.c2, 'Barlow', 'start', 'letter-spacing="' + n1(tpx * .25) + '"');
        }
        if (nm) { var npx = D.fit(nm, 'Barlow', H * 1.4, H * .34); v += D.text(n1(cx), n1(Math.min(cy + H / 2 + D.cap('Barlow') * npx + H * .07, g.Y(sp.sill + (st.shape === 'heritage' ? 16 : 2)))), nm, n1(npx), bo.c, 'Barlow'); }
        o += g.under + '<g mask="url(#' + g.mask + ')"><g id="' + g.sid + '">' + v + '</g></g>' + g.over;
        return o + D.note(s.pos === POS[1] ? 'DOOR NUMBERS · SWITCH THE PREVIEW TO SEE THE BONNET' : note, 26);
      }
      var tv = CAR.top(s.veh_body, paint, false, 'vednum'), bk = tv.bonk || .72, x = tv.fx(bk + (1 - bk) * .52), Hb = Math.min(50, tv.len * (1 - bk) * .72, tv.wid * .9 / Math.max(1, st.w));
      var vb = '<g transform="rotate(-90 ' + n1(x) + ' ' + n1(tv.cy) + ')">' + badge(st, bo, Hb, x, tv.cy) + '</g>';
      if (tv.mask) o += tv.under + '<g mask="url(#' + tv.mask + ')"><g id="' + tv.sid + '">' + vb + '</g></g>' + tv.over;
      else o += tv.under + '<defs><clipPath id="vednumc">' + tv.shell + '</clipPath></defs><g clip-path="url(#vednumc)">' + vb + '</g>' + tv.over;
      return o + D.note('BONNET NUMBER · READS FROM THE FRONT · SIZED TO YOUR ' + s.veh_body.toUpperCase(), 26);
    }
  });
})(window.VED);
