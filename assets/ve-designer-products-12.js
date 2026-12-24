/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 12: CLUBS AND EVENTS
   Kit names and numbers and numbered marshal vests, built with
   VED.SET (products-9). The last factory file, so the two families
   of Buildings and venues are registered at the end of it.
   Workwear rule: never name the decoration method.
   PRICING is a first pass - review before go-live.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, F = VED.SET, T = F.T, RUN = F.RUN, LIST = F.LIST, SAME = F.SAME;
  var G = 'Clubs and events';
  F.group(G, 'Cars and motorsport');
  var col = function (api, s, k, pal) { return api.colour(s[k], pal || 'print').hex; };
  VED.RULES.shirt = [function (v) { return /^\d{1,2}$/.test(v); }, 'a shirt number from 0 to 99'];

  /* ---------- Kit names and numbers ----------
     The stage shows the back, the front and, when picked, the shorts, drawn as stand-ins until real
     mockups arrive. PHOTO HOOK: `photo` below is what the In place tab draws (a scene in
     VED.SCENES, the back of a shirt today). Front and shorts scenes plug in the same way. */
  var SHIRT = { 'Red': '#C8102E', 'Blue': '#1E63C4', 'Navy': '#142E5C', 'Black': '#1C2128', 'White': '#F2F4F7', 'Green': '#1F8A4C', 'Yellow': '#F5C501', 'Claret': '#6E1F23' };
  var KIT = { 'Back number': 4, 'Name on back': 3, 'Front number': 2.5, 'Shorts number': 2.5 };
  var KW = 460, KH = 520;
  var shirtPath = function (W, H, neck) { return 'M' + W * .3 + ' ' + H * .02 + 'Q' + W * .5 + ' ' + H * neck + ' ' + W * .7 + ' ' + H * .02 + 'L' + W * .98 + ' ' + H * .14 + 'L' + W * .9 + ' ' + H * .34 + 'L' + W * .8 + ' ' + H * .3 + 'V' + H * .98 + 'H' + W * .2 + 'V' + H * .3 + 'L' + W * .1 + ' ' + H * .34 + 'L' + W * .02 + ' ' + H * .14 + 'Z'; };
  var shortsPath = function (W, H) { return 'M' + W * .06 + ' ' + H * .04 + 'H' + W * .94 + 'L' + W + ' ' + H * .92 + 'H' + W * .56 + 'L' + W * .5 + ' ' + H * .42 + 'L' + W * .44 + ' ' + H * .92 + 'H0Z'; };
  var garment = function (d, fill, W) { return '<path d="' + d + '" fill="' + fill + '" stroke="rgba(0,0,0,.25)" stroke-width="' + W * .006 + '"/>'; };
  var has = function (s, p) { return s.pos.indexOf(p) > -1; };
  var buys = function (s) { return s.supply === 'Supply the shirts too'; };
  /* ---------- a sponsor and the club's badge ----------
     The prices are the workwear editor's own for those places: £6 for up to 28 x 8 cm, £4 on the chest. A square or round sponsor gets
     the same amount of print in its own shape, so up to 15 x 15 cm; on the back, under the number, there is room for 10. Smaller on a
     junior shirt, as the numbers are. LOGO = widest sponsor in cm, its area, tallest on the front and on the back, the badge; the last
     number is one cm on the drawing, as a share of the shirt */
  var SPF = 'Sponsor on the front', SPB = 'Sponsor on the back', CLUB = 'Club badge', ALSO = {};
  var LOGO = { Adult: [28, 224, 15, 10, 8, .34 / 25], Junior: [22, 144, 12, 8, 6.5, .28 / 20] };
  ALSO[SPF] = 6; ALSO[SPB] = 6; ALSO[CLUB] = 4;
  var BOTH = 'Front and back', ON = { 'On the front': [SPF], 'On the back': [SPB] }; ON[BOTH] = [SPF, SPB];
  var extras = function (s) { return (ON[s.spon] || []).concat(s.crested === 'On the left chest' ? CLUB : []); };
  var also = function (s, p) { return extras(s).indexOf(p) > -1; };
  /* no other logo for the back? Then the front one goes there too */
  var fileOf = function (s, api, p) { return api.file(p === CLUB ? 'crest' : p === SPF ? 'spf' : 'spb') || (p === SPB && also(s, SPF) ? api.file('spf') : null); };
  var light = function (c) { var f = c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2] + .05; };
  /* A logo as it prints. The empty space round it goes, and a plain white background with it, or a red shirt gets a white box.
     Worked out once for each file, and kept small: it is in the basket's picture too. ink and rim = its colours and how much there is of
     each, in all of it and along its outer edge: white inside a badge is right on a white shirt, a white edge is lost there */
  var logoOf = function (f) {
    if (!f || !f.img || !f.w) return null;
    if (f.kit) return f.kit;
    var L = f.kit = { url: f.url, w: f.w, h: f.h, ink: {}, rim: {}, all: 0, edge: 0, near: 0 };
    try {
      var cut = VEFiles.cutout(f.img), off = cut && cut.white, pic = off ? cut.art : f.img, w = pic.naturalWidth || pic.width || f.w, h = pic.naturalHeight || pic.height || f.h;
      var k = 900 / Math.max(w, h), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), c = document.createElement('canvas'), x = c.getContext('2d'), d, i, q, g, l = W, t = H, r = 0, b = 0;
      c.width = W; c.height = H; x.drawImage(pic, 0, 0, W, H); d = x.getImageData(0, 0, W, H).data;
      var on = function (n) { return d[n * 4 + 3] > 120; }, bare = function (i, far) { var g = i % W, y = (i - g) / W; return g < far || g >= W - far || y < far || y >= H - far || !on(i - far) || !on(i + far) || !on(i - far * W) || !on(i + far * W); };
      for (i = 0; i < W * H; i++) if (on(i)) {
        g = i % W; if (g < l) l = g; if (g > r) r = g; b = (i - g) / W; if (b < t) t = b;
        q = (d[i * 4] >> 4 << 8) | (d[i * 4 + 1] >> 4 << 4) | d[i * 4 + 2] >> 4; L.ink[q] = (L.ink[q] || 0) + 1; L.all++;
        if (bare(i, 12)) { L.near++; if (!bare(i, 5)) { L.rim[q] = (L.rim[q] || 0) + 1; L.edge++; } }
      }
      if (!L.all) return L;
      L.box = !off && [0, W - 1, W * (H - 1), W * H - 1].every(on);
      l /= k; t /= k; L.w = w = (r + 1) / k - l; L.h = h = (b + 1) / k - t; L.px = w * (off ? cut.up : 1); L.off = off;
      k = 360 / Math.max(w, h); if (!f.vec) k = Math.min(1, k);
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); x.drawImage(pic, l, t, w, h, 0, 0, c.width, c.height);
      L.url = c.toDataURL('image/png');
    } catch (e) {}
    return L;
  };
  /* a colour that can't be seen on another one: near it, or pale on pale */
  var rgb = function (hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); }); };
  var lost = function (c, hex) {
    var g = rgb(hex), a = light(c), b = light(g), far = Math.sqrt(c.reduce(function (t, v, i) { return t + (v - g[i]) * (v - g[i]); }, 0));
    return Math.max(a, b) / Math.min(a, b) < 1.5 && (far < 150 || Math.min(a, b) > .5);
  };
  /* how much of a logo is lost on a shirt, 0 to 1. Some of it only counts when its outer edge goes too (thin letters are all edge) */
  var sunk = function (L, hex) {
    var part = function (H, all) { return all ? Object.keys(H).reduce(function (n, k) { return n + (lost([k >> 8, k >> 4 & 15, k & 15].map(function (v) { return v * 16 + 8; }), hex) ? H[k] : 0); }, 0) / all : 0; }, n = part(L.ink, L.all);
    return n > .9 || L.edge < L.near * .25 || part(L.rim, L.edge) > .1 ? n : 0;
  };
  /* width and height in cm of what prints */
  var printed = function (p, L, age) {
    var M = LOGO[age], a = L ? L.w / L.h : p === CLUB ? 1 : 3.5, h = p === CLUB ? Math.min(M[4], M[4] / a) : Math.min(M[p === SPF ? 2 : 3], Math.sqrt(M[1] / a), M[0] / a);
    return [h * a, h];
  };
  var logoOn = function (p, s, api, W, H, x, top) {
    var L = logoOf(fileOf(s, api, p)), z = printed(p, L, s.age), u = H * LOGO[s.age][5], w = z[0] * u, h = z[1] * u, r = { x: x - w / 2, y: top == null ? H * .27 - h / 2 : top, w: w, h: h }, ink = F.inkOn(SHIRT[s.shirt]);
    return L ? D.image(L, r) : '<rect x="' + r.x + '" y="' + r.y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + ink + '" stroke-width="' + H * .004 + '" stroke-dasharray="' + H * .014 + '" opacity=".8"/>' + T(x, r.y + h / 2, p === CLUB ? 'BADGE' : 'SPONSOR', w * .8, H * .026, ink, 'Barlow');
  };
  /* "28 x 5.6 cm", and both sizes when the list has adult and junior shirts */
  var sizeSays = function (p, s, api, E) {
    var L = logoOf(fileOf(s, api, p)), A = E.map(function (e) { return F.at(s, e).age; }).filter(function (a, i, all) { return all.indexOf(a) === i; });
    return (A.length ? A : [s.age]).map(function (a) { return (L ? printed(p, L, a).map(function (n) { return Math.round(n * 10) / 10; }).join(' x ') + ' cm' : 'up to ' + LOGO[a][p === CLUB ? 4 : 0] + ' cm' + (p === CLUB ? '' : ' wide')) + (A.length > 1 ? ' on ' + a.toLowerCase() + ' shirts' : ''); }).join(', ') + (L && L.off ? ', white background taken off' : '');
  };
  var upTo = function (s, p) { var M = LOGO[s.age], q = M[p === SPF ? 2 : 3]; return 'It prints up to ' + M[0] + ' × ' + Math.round(M[1] / M[0] * 2) / 2 + ' cm, or up to ' + q + ' × ' + q + ' cm when it is square or round. '; };
  var logoStep = function (id, p, o) { return Object.assign({ t: 'upload', id: id, cut: true, row: false, cap: 'Upload logo', when: function (s) { return also(s, p); } }, o); };
  /* the name and number printed on a shirt back, in a W x H box */
  var kitBack = function (e, s, api, W, H) {
    var ink = col(api, s, 'ink'), o = '';
    if (has(s, 'Name on back')) o += T(W / 2, H * .25, (e.c[1] || 'SMITH').toUpperCase(), W * .5, H * .075, ink, s.font);
    if (has(s, 'Back number')) o += T(W / 2, H * .55, e.c[0] || '10', W * .5, H * (s.age === 'Adult' ? .34 : .28), ink, s.font);
    if (also(s, SPB)) o += logoOn(SPB, s, api, W, H, W / 2, H * .76);
    return o;
  };
  /* the front carries the small chest number on the wearer's left. A club badge belongs there: then the number goes on the right */
  var kitFront = function (e, s, api, W, H) {
    return (has(s, 'Front number') ? T(W * (also(s, CLUB) ? .34 : .66), H * .27, e.c[0] || '10', W * .16, H * .09, col(api, s, 'ink'), s.font) : '') +
      (also(s, CLUB) ? logoOn(CLUB, s, api, W, H, W * .66) : '') + (also(s, SPF) ? logoOn(SPF, s, api, W, H, W / 2, H * .37) : '');
  };
  F.register('kit-numbers', {
    name: 'Kit names and numbers', group: G, word: 'player',
    facts: 'Names and numbers for the whole squad from your team sheet · back, front and shorts · sponsor and club badge · we prefer you send us your kit',
    tile: 'Squad names and numbers, sponsor and club badge',
    top: [
      { t: 'info', html: '<b>We prefer you send us your kits.</b> Your own shirts come out best, because the colour, cut and fabric are exactly your club’s. Shirts we supply are plain stand-ins and may not match your kit.' },
      { t: 'cards', id: 'supply', label: 'Shirts', v: 'Send us your kit', opts: [['Send us your kit', 'Best result. We add names and numbers to shirts you post or drop off'], ['Supply the shirts too', 'Plain shirts in your colour. Tell us the sizes']] },
      { t: 'area', id: 'sizes', label: 'Shirt sizes', v: '', ph: 'Smith M\nPatel L\nNowak XL', req: true, reqName: 'the shirt sizes. Don’t know them yet? Type “to follow”', when: buys, help: 'A size for each player, or how many of each: 3 × M, 5 × L. Don’t know them yet? Type “to follow” and email them to us.' }
    ],
    list: { modes: [LIST, RUN], cols: ['Number', 'Name'], rules: ['shirt', 'name'], need: [true, false], label: 'Squad', ph: '1, SMITH\n4, PATEL\n7, NOWAK\n10, JONES\n11, OKAFOR', n0: '1', nn: '16' },
    mid: [
      { t: 'chips', id: 'pos', label: 'On each shirt', multi: true, v: ['Back number', 'Name on back'], opts: Object.keys(KIT), help: function (s) { return 'The front number is a small one on the chest' + (also(s, CLUB) ? ', on the right side because the badge is on the left' : '') + '.'; } },
      { t: 'chips', id: 'spon', label: 'Sponsor', row: false, v: 'No sponsor', opts: ['No sponsor'].concat(Object.keys(ON)), help: 'The same on every shirt. On the back it goes under the number. Only a sponsor or a badge, no names or numbers? Get a free mockup and price.' },
      logoStep('spf', SPF, { label: 'Front sponsor’s logo', prop: 'Front sponsor logo', help: function (s) { return upTo(s, SPF) + 'Only with the sponsor’s permission.'; } }),
      logoStep('spb', SPB, { label: 'Back sponsor’s logo', prop: 'Back sponsor logo', when: function (s) { return also(s, SPB) && !also(s, SPF); }, help: function (s) { return upTo(s, SPB) + 'Only with the sponsor’s permission.'; } }),
      logoStep('spb', SPB, { label: 'Another logo on the back', prop: 'Back sponsor logo', opt: true, when: function (s) { return s.spon === BOTH; }, help: 'Leave this empty and the front sponsor goes on the back too.' }),
      { t: 'chips', id: 'crested', label: 'Club badge', row: false, v: 'No badge', opts: ['No badge', 'On the left chest'], help: 'Left as you wear it. The same on every shirt.' },
      logoStep('crest', CLUB, { label: 'Your badge', cap: 'Upload badge', prop: 'Club badge file', help: function (s) { return 'It prints up to ' + LOGO[s.age][4] + ' cm wide or tall. Only your own club’s badge, or one you have permission to use.'; } }),
      { t: 'text', id: 'fabric', label: 'What are the shirts made of?', opt: true, row: false, v: '', max: 40, ph: '100% polyester', when: function (s) { return !buys(s) && extras(s).length > 0; }, help: 'It is on the label inside. Please send one spare or old shirt as well, so we can try the print on that first.' },
      { t: 'chips', id: 'age', label: 'Size', v: 'Adult', opts: ['Adult', 'Junior'], help: 'Adult back numbers are 25 cm tall, junior 20 cm.' },
      { t: 'font', id: 'font', label: 'Font', v: 'Anton' },
      { t: 'chips', id: 'shirt', label: 'Shirt colour', v: 'Red', opts: Object.keys(SHIRT) },
      { t: 'chips', id: 'shorts', label: 'Shorts colour', v: 'Black', opts: Object.keys(SHIRT), when: function (s) { return has(s, 'Shorts number'); }, help: 'Only for the preview, so the number shows up right.' }
    ],
    colours: [['ink', 'Name and number colour', 'White', 'print', null, ['White', 'White', 'Safety Yellow']]],
    dims: function () { return [KW, KH]; }, bg: function () { return 'none'; }, shape: function () { return 'none'; },
    unit: function (s) { return s.pos.reduce(function (t, p) { return t + KIT[p]; }, 0) + extras(s).reduce(function (t, p) { return t + ALSO[p]; }, 0) + (s.supply === 'Supply the shirts too' ? 12 : 0); },
    check: function (s, api, E) {
      var out = s.pos.length ? [] : [{ level: 'error', msg: 'Pick at least one name or number.' }], shirts = E.map(function (e) { return F.at(s, e).shirt; }).concat(E.length ? [] : s.shirt).filter(function (c, i, all) { return all.indexOf(c) === i; });
      /* white names on a white shirt, on the page's own colours or a row's */
      var gone = E.map(function (e) { return F.at(s, e); }).filter(function (x) { return lost(rgb(col(api, x, 'ink')), SHIRT[x.shirt]); })[0];
      if (gone) out.push({ id: 'ink', near: true, level: 'warn', msg: gone.ink + ' names and numbers will be hard to see on the ' + gone.shirt.toLowerCase() + ' shirt. Pick a lighter or darker colour.' });
      extras(s).forEach(function (p) {
        var id = p === CLUB ? 'crest' : p === SPF ? 'spf' : 'spb', f = api.file(id), L = logoOf(f), cm = L && printed(p, L, s.age), say = function (level, msg) { out.push({ id: id, near: true, level: level, msg: msg }); };
        if (!f && (p !== SPB || !also(s, SPF))) out.push({ id: id, level: 'error', msg: 'Upload ' + (p === CLUB ? 'your club badge' : p === SPF ? 'the front sponsor’s logo' : 'the back sponsor’s logo') + ' to continue.' });
        if (!L) return;
        if (L.off) say('info', 'We take the plain white background off, so no white box gets printed. Not right in the preview? Tell us in the notes.');
        if (L.box) say('warn', 'This picture has a solid background, so it prints as a box. If you don’t want that, upload a PNG with a clear background or tell us in the notes.');
        else shirts.forEach(function (c) { var n = sunk(L, SHIRT[c]); if (n > .12) say('warn', (n > .9 ? 'This is almost the same colour as the ' + c.toLowerCase() + ' shirt, so it won’t show.' : 'Part of this is close to the colour of the ' + c.toLowerCase() + ' shirt and will be hard to see.') + ' Upload a lighter or darker version.'); });
        if (!f.vec && L.px < cm[0] * 28.5) say('warn', 'This logo is only ' + Math.round(L.px) + ' px wide, so it may look soft when it is printed ' + Math.round(cm[0]) + ' cm wide. A bigger picture or a PDF is safer.');
      });
      return out;
    },
    sizeText: function (s) { return s.age.toLowerCase() + ' sizing'; },
    note: function (s) { var n = s.pos.concat(extras(s)), t = n.join(' + ').toUpperCase(); return n.length > s.pos.length && t.length > 70 ? n.length + ' PRINTS ON EACH SHIRT' : t; },
    props: function (s, api, E) { return { Shirts: s.supply, 'On each shirt': s.pos.join(', '), 'Front number': also(s, CLUB) && has(s, 'Front number') ? 'On the right chest as worn, the badge is on the left' : '',
      'Sponsor on the front': also(s, SPF) ? sizeSays(SPF, s, api, E) : '', 'Sponsor on the back': also(s, SPB) ? sizeSays(SPB, s, api, E) + (api.file('spb') ? '' : ', the same logo as on the front') : '', 'Club badge': also(s, CLUB) ? sizeSays(CLUB, s, api, E) + ', left chest as worn' : '', 'Shirts made of': !buys(s) && extras(s).length ? s.fabric : '', Sizing: s.age, Font: s.font, 'Shirt colour': s.shirt, 'Shorts colour': has(s, 'Shorts number') ? s.shorts : '', 'Shirt sizes': buys(s) ? s.sizes : '' }; },
    face: function (e, s, api, W, H) { return garment(shirtPath(W, H, .1), SHIRT[s.shirt], W) + kitBack(e, s, api, W, H); },
    /* back and front of the first player side by side, shorts beside them when they carry a number */
    scene: function (E, s, api, c) {
      var e = E[0] || { c: [] }, st = F.at(s, e), sh = has(st, 'Shorts number'), w = sh ? 186 : 262, h = w * KH / KW, k = w / KW, sw = 150, sh2 = 118, y = sh ? 78 : 42, gap = (600 - w * 2 - (sh ? sw : 0)) / (sh ? 4 : 3), o = '';
      var name = function (x) { return [x.c[0], x.c[1]].filter(Boolean).join(' '); };
      var shirt = function (x, label, path, print) { return D.note(label, y - 8 + 0, c.light).replace('x="300"', 'x="' + (x + w / 2) + '"') + '<g transform="translate(' + x + ' ' + y + ') scale(' + k.toFixed(5) + ')">' + garment(path, SHIRT[st.shirt], KW) + print + '</g>'; };
      o += shirt(gap, 'BACK', shirtPath(KW, KH, .1), kitBack(e, st, api, KW, KH)) + shirt(gap * 2 + w, 'FRONT', shirtPath(KW, KH, .18), kitFront(e, st, api, KW, KH));
      if (sh) { var x = gap * 3 + w * 2, y2 = y + 30; o += D.note('SHORTS', y2 - 8, c.light).replace('x="300"', 'x="' + (x + sw / 2) + '"') + '<g transform="translate(' + x + ' ' + y2 + ')">' + garment(shortsPath(sw, sh2), SHIRT[st.shorts], sw) + T(sw * .24, sh2 * .68, e.c[0] || '10', sw * .24, sh2 * .24, col(api, st, 'ink'), st.font) + '</g>'; }
      return o + (E.length > 1 ? D.note('FIRST ' + name(E[0]) + ' · LAST ' + name(E[E.length - 1]), 374, c.light) : '');
    },
    /* shirt and shorts, back and front, one photo. Plain white in the PSD: tint = shirt, plane 0 = shorts, plane 1 = collar and cuffs, 2-5 = prints */
    photo: function (s, api) {
      var P = VED.SCENES['kit-full'].planes, e = VED.products['kit-numbers'].list(s, api)[0] || { c: [] }, st = F.at(s, e), ink = col(api, st, 'ink'), box = function (i, c) { return '<rect width="' + P[i].aw + '" height="' + P[i].ah + '" fill="' + c + '"/>'; };
      var print = function (fn) { return '<g transform="translate(' + (300 - KW * .8) + ' 30) scale(1.6)">' + fn(e, st, api, KW, KH) + '</g>'; };
      var shorts = function (x) { return has(st, 'Shorts number') ? T(x, 300, e.c[0] || '10', 130, 96, ink, st.font) : ''; };
      return { html: D.scene('kit-full', [box(0, SHIRT[st.shorts]), box(1, SHIRT[st.shirt]), print(kitBack), print(kitFront), shorts(135), shorts(470)], { tint: SHIRT[st.shirt] }) };
    }
  });

  /* ---------- Numbered marshal and steward vests ----------
     PHOTO HOOK: add a 'marshal-vests' scene to VED.SCENES and the In place tab appears. The vest is
     then the photo's own and only the print below is drawn on it. */
  var VEST = { 'Yellow': '#E8F21A', 'Orange': '#FF7A1A' };
  var vestPrint = function (e, s, api, W, H) { var ink = col(api, s, 'ink'); return T(W / 2, H * .32, s.role, W * .56, H * .07, ink, 'Archivo Black') + T(W / 2, H * .5, e.c[0] || '', W * .4, H * .16, ink, 'Archivo Black') + T(W / 2, H * .63, s.event, W * .56, H * .025, ink, 'Barlow'); };
  F.register('marshal-vests', {
    name: 'Marshal and steward vests', group: G, word: 'vest',
    facts: 'Hi-vis vests with the role across the back and a number for each marshal · numbered in order or from your rota · vests supplied',
    tile: 'Numbered hi-vis vests for marshals and stewards',
    top: [
      { t: 'text', id: 'role', label: 'Role on the back', v: 'MARSHAL', max: 14 },
      { t: 'text', id: 'event', label: 'Event or club', opt: true, v: '', max: 28, ph: 'Ruislip 10K' },
      { t: 'chips', id: 'vest', label: 'Vest colour', v: 'Yellow', opts: Object.keys(VEST) },
      { t: 'area', id: 'sizes', label: 'Sizes', v: '', ph: '10 × L\n6 × XL\n4 × M', help: 'How many of each size. Leave blank and we send one size up for a jacket underneath (L).' }
    ],
    list: { modes: [RUN, LIST, SAME], label: 'Numbers', cols: ['Number', 'Name'], rules: ['num', 'name'], need: [true, false], n0: '1', nn: '20', ph: '1, Dave\n2, Sue\n3, Raj' },
    colours: [['ink', 'Print colour', 'Navy']],
    dims: function () { return [460, 520]; }, bg: function () { return 'none'; }, shape: function () { return 'none'; },
    unit: function () { return 11; }, minTotal: 20, tiers: 'sign',
    /* "10 × L, 6 XL" or "L: 10, XL: 6": the sizes have to come to the number of vests. Anything else they type is left alone */
    check: function (s, api, E) {
      var t = String(s.sizes).toUpperCase(), Z = '(\\d?X{0,3}[SL]|M|SMALL|MEDIUM|LARGE)\\b', gap = '\\s*[:=×X*]?\\s+', first = new RegExp('^\\W*' + Z).test(t), n = 0;
      t.replace(new RegExp(first ? Z + gap + '(\\d+)' : '(\\d+)' + gap + Z, 'g'), function (all, a, b) { n += +(first ? b : a); });
      var say = 'Your sizes come to ' + n + ', but you are ordering ' + E.length + ' vest' + (E.length === 1 ? '' : 's') + '. Change one so they match.';   /* under the sizes, and again above the button: the numbers come after the sizes */
      return (n && n !== E.length ? [{ id: 'sizes', near: true, level: 'warn', msg: say }, { level: 'warn', msg: say }] : [])
        .concat(lost(rgb(col(api, s, 'ink')), VEST[s.vest]) ? [{ id: 'ink', near: true, level: 'warn', msg: s.ink + ' print will be hard to see on the ' + s.vest.toLowerCase() + ' vest. Pick a darker colour.' }] : []);
    },
    sizeText: function (s) { return s.vest.toLowerCase() + ' vest'; },
    props: function (s) { return { Role: s.role, Event: s.event, 'Vest colour': s.vest, Sizes: s.sizes }; },
    face: function (e, s, api, W, H) {
      var v = VEST[s.vest], o = '<path d="M' + W * .28 + ' ' + H * .02 + 'L' + W * .42 + ' ' + H * .02 + 'Q' + W * .5 + ' ' + H * .14 + ' ' + W * .58 + ' ' + H * .02 + 'L' + W * .72 + ' ' + H * .02 + 'L' + W * .76 + ' ' + H * .26 + 'Q' + W * .84 + ' ' + H * .3 + ' ' + W * .84 + ' ' + H * .4 + 'V' + H * .98 + 'H' + W * .16 + 'V' + H * .4 + 'Q' + W * .16 + ' ' + H * .3 + ' ' + W * .24 + ' ' + H * .26 + 'Z" fill="' + v + '" stroke="rgba(0,0,0,.25)" stroke-width="' + W * .006 + '"/>';
      o += '<rect x="' + W * .16 + '" y="' + H * .7 + '" width="' + W * .68 + '" height="' + H * .05 + '" fill="#C9CED4"/><rect x="' + W * .16 + '" y="' + H * .82 + '" width="' + W * .68 + '" height="' + H * .05 + '" fill="#C9CED4"/>';
      return o + vestPrint(e, s, api, W, H);
    },
    photo: { scene: 'marshal-vests', bare: true, fit: 1, face: vestPrint, tint: function (s) { return s.vest === 'Orange' ? VEST.Orange : ''; } }
  });

  /* ---------- Buildings and venues: two products on the hub ----------
     Every member is registered by now and keeps its own key, so ?p=<member> and the old page
     handles open that member inside its family. Glow markers (products-14) stays its own product in
     the same group: the section loads 13 and 14 before 9 so it exists here. */
  var GB = 'Buildings and venues';
  VED.family('building-signs', {
    name: 'Building numbers and signs', group: GB, ask: 'What are you numbering or signing?',
    facts: 'Numbers, names and signs for homes, flats, offices, venues and warehouses · one piece or a whole building, from a run or your own list · your shape, colours and font',
    tile: 'Door numbers, room signs, floor signs, seat and racking labels',
    members: [
      ['Door numbers', 'flat-door-numbers', 'Homes and flats, on a plate or cut vinyl'],
      ['Rooms, lockers, units and parking bays', 'bay-numbers', 'Walls, doors, sheds, gates and bays'],
      ['Postboxes', 'postbox-labels', 'Number and name labels'],
      ['Hot desks', 'hot-desk-numbers', 'Desk numbers with a check-in QR code'],
      ['Seats and rows', 'seat-numbers', 'Halls, theatres and stands'],
      ['Office and classroom doors', 'door-name-signs', 'Room, name and role'],
      ['Floors and flats', 'wayfinding-signs', 'Floor numbers and left or right flat signs'],
      ['Fire doors', 'fire-door-tags', 'Numbered tags with an inspection QR code'],
      ['Warehouse racking', 'warehouse-locations', 'Aisle, bay and level labels']
    ]
  });
  VED.family('venue-qr', {
    name: 'QR signs for venues', group: GB, ask: 'What should the code do?',
    facts: 'A real QR code on every table or machine, each one with its own number in the link · your colours, or your own design on the table codes',
    tile: 'QR codes for ordering at the table and reporting faults',
    members: [
      ['Order at the table', 'table-qr', 'Cafés, pubs and restaurants'],
      ['Report a fault', 'fault-qr', 'Machines, vending and hire kit']
    ]
  });
  if (VED.products['glow-markers']) { VED.products['glow-markers'].group = GB; VED.order.splice(VED.order.indexOf('glow-markers'), 1); VED.order.push('glow-markers'); }
  /* the last motorsport product went in this round */
  if (VED.GROUPS && VED.GROUPS.indexOf('Cars and motorsport') > -1) VED.GROUPS.splice(VED.GROUPS.indexOf('Cars and motorsport'), 1);
})(window.VED);
