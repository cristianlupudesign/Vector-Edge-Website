/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 12: CLUBS AND EVENTS
   Kit names and numbers and numbered marshal vests, built with
   VED.SET (products-9). The last factory file, so the two families
   of Buildings and venues are registered at the end of it.
   Workwear rule: never name the decoration method.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, F = VED.SET, T = F.T, RUN = F.RUN, LIST = F.LIST, SAME = F.SAME;
  var G = 'Clubs and events';
  F.group(G, 'Cars and motorsport');
  var col = function (api, s, k, pal) { return api.colour(s[k], pal || 'print').hex; };
  VED.RULES.shirt = [function (v) { return /^\d{1,2}$/.test(v); }, 'a shirt number from 0 to 99'];

  var PRINTS = { t: 'confirm', id: 'ok', text: 'I’ve checked the spelling.' };
  /* The list steps every set has, with our own last line. Shirt and bib numbers are seldom a run, so a list shows the numbers themselves;
     while there is no list, the price is for the players in the example, or for one */
  var register = function (key, o) {
    var st = o.list.steps = F.listSteps(o), many = function (n) { return n + ' ' + o.word + (n === 1 ? '' : 's'); };
    st[st.length - 1] = { t: 'info', html: function (s, api) {
      var E = F.entries(o, s, api), N = E.map(function (e) { return e.c[0]; }).filter(Boolean), run = s.nums === RUN, eg = s.nums === LIST && st[0].v === LIST ? o.list.ph.split('\n').length : 1;
      if (!E.length) return run ? (String(s.from + s.to).trim() ? 'Check the first and the last number.' : 'Nothing in this order yet. The price below is for the example in the picture.') : 'Your list is empty. Until it is in, the price below is for ' + (eg > 1 ? 'the ' + many(eg) + ' in the example.' : 'one ' + o.word + '.');
      return '<b>' + many(E.length) + ' in this order</b>' + (N.length ? ': ' + api.esc(run && N.length > 1 ? N[0] + ' to ' + N[N.length - 1] : N.slice(0, 24).join(', ')) + (!run && N.length > 24 ? ' and ' + (N.length - 24) + ' more' : '') : '') + (E.length > 1 ? '. The price below is for all of them.' : '.');
    } };
    F.register(key, o);
    VED.products[key].meta = function (s, api) { return many(this.list(s, api).length || 1) + ' · ' + (o.brief ? o.brief(s, api) : o.sizeText(s, api)); };
  };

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
  /* What is white inside a logo, like the middle of an "O", stays when its white background is taken off: it is printed white, or left out so
     the shirt shows. Asked by the upload, but only when there is some and a shirt in the order isn't white */
  var WHITE = 'Print it white', OPEN = 'Leave it out', HOLE = '_in', idOf = function (s, api, p) { return p === CLUB ? 'crest' : p === SPB && (api.file('spb') || !also(s, SPF)) ? 'spb' : 'spf'; };
  var holed = function (s, api, id) { var L = logoOf(api.file(id)); return !!L && L.inside > .001 && squad(s, api).map(function (e) { return F.at(s, e).shirt; }).concat(squad(s, api).length ? [] : s.shirt).some(function (c) { return c !== 'White'; }); };
  var open = function (s, api, p) { var id = idOf(s, api, p); return s[id + HOLE] === OPEN && holed(s, api, id); };
  var artOf = function (s, api, p) { return logoOf(fileOf(s, api, p), open(s, api, p)); };
  var holeStep = function (id, p) { return { t: 'chips', id: id + HOLE, label: 'White inside the ' + (p === CLUB ? 'badge' : 'logo'), row: false, v: WHITE, opts: [WHITE, OPEN], when: function (s, api) { return also(s, p) && idOf(s, api, p) === id && holed(s, api, id); }, help: 'Leave it out and the shirt shows through there. The preview follows.' }; };
  /* A logo as it prints. The empty space round it goes, and a plain white background with it, or a red shirt gets a white box.
     Worked out once for each file, and kept small: it is in the basket's picture too. ink and rim = its colours and how much there is of
     each, in all of it and along its outer edge: white inside a badge is right on a white shirt, a white edge is lost there.
     bare = without the white that is shut in */
  var logoOf = function (f, bare) {
    if (!f || !f.img || !f.w) return null;
    var as = bare ? 'kitBare' : 'kit'; if (f[as]) return f[as];
    var L = f[as] = { url: f.url, w: f.w, h: f.h, ink: {}, rim: {}, all: 0, edge: 0, near: 0 };
    try {
      var cut = VEFiles.cutout(f.img, bare), off = cut && cut.white, pic = off ? cut.art : f.img, w = pic.naturalWidth || pic.width || f.w, h = pic.naturalHeight || pic.height || f.h;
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
      l /= k; t /= k; L.w = w = (r + 1) / k - l; L.h = h = (b + 1) / k - t; L.px = w * (off ? cut.up : 1); L.off = off; L.inside = off ? cut.inside : 0;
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
  /* the same colour to the eye, print on cloth */
  var same = function (a, b) { a = rgb(a); b = rgb(b); return Math.sqrt(a.reduce(function (t, v, i) { return t + (v - b[i]) * (v - b[i]); }, 0)) < 40; };
  /* The number on the shorts: as the shirt print, until that is the colour of the shorts. Then white or black by itself (auto) */
  var AS = 'Same as the shirt print', OTHER = 'Another colour';
  var shortsInk = function (s, api) {
    var n = s.shcol === AS ? s.ink : s.shcol === OTHER ? s.shink : s.shcol, on = SHIRT[s.shorts], auto = s.shcol === AS && same(api.colour(n, 'print').hex, on);
    if (auto) n = light(rgb(on)) > .4 ? 'Black' : 'White';
    return { name: n, hex: api.colour(n, 'print').hex, auto: auto };
  };
  /* for the order: the colour by name, and whose it is when the list has more than one */
  var shortsInks = function (s, api, E) {
    var N = {}; E.forEach(function (e) { var x = F.at(s, e), n; if (!has(x, 'Shorts number')) return; n = shortsInk(x, api).name; (N[n] = N[n] || []).push(e.c[0]); });
    var K = Object.keys(N); return K.length < 2 ? K[0] || shortsInk(s, api).name : K.map(function (n) { return n + ': ' + N[n].join(', '); }).join('; ');
  };
  var SW = 150, SH = 118, shortsNo = function (e, s, api) { return T(SW * .24, SH * .68, e.c[0] || '10', SW * .24, SH * .24, shortsInk(s, api).hex, s.font); };
  var SHIRTED = ['Back number', 'Name on back', 'Front number'];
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
    var L = artOf(s, api, p), z = printed(p, L, s.age), u = H * LOGO[s.age][5], w = z[0] * u, h = z[1] * u, r = { x: x - w / 2, y: top == null ? H * .27 - h / 2 : top, w: w, h: h }, ink = F.inkOn(SHIRT[s.shirt]);
    return L ? D.image(L, r) : '<rect x="' + r.x + '" y="' + r.y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + ink + '" stroke-width="' + H * .004 + '" stroke-dasharray="' + H * .014 + '" opacity=".8"/>' + T(x, r.y + h / 2, p === CLUB ? 'BADGE' : 'SPONSOR', w * .8, H * .026, ink, 'Barlow');
  };
  /* "28 x 5.6 cm", and both sizes when the list has adult and junior shirts */
  var sizeSays = function (p, s, api, E) {
    var L = artOf(s, api, p), A = E.map(function (e) { return F.at(s, e).age; }).filter(function (a, i, all) { return all.indexOf(a) === i; });
    return (A.length ? A : [s.age]).map(function (a) { return (L ? printed(p, L, a).map(function (n) { return Math.round(n * 10) / 10; }).join(' x ') + ' cm' : 'up to ' + LOGO[a][p === CLUB ? 4 : 0] + ' cm' + (p === CLUB ? '' : ' wide')) + (A.length > 1 ? ' on ' + a.toLowerCase() + ' shirts' : ''); }).join(', ') + (L && L.off ? ', white background taken off' : '') + (holed(s, api, idOf(s, api, p)) ? open(s, api, p) ? ', white inside it left out too, the shirt shows there' : ', white inside it printed white' : '');
  };
  var upTo = function (s, p) { var M = LOGO[s.age], q = M[p === SPF ? 2 : 3]; return 'It prints up to ' + M[0] + ' × ' + Math.round(M[1] / M[0] * 2) / 2 + ' cm, or up to ' + q + ' × ' + q + ' cm when it is square or round. '; };
  var logoStep = function (id, p, o) { return Object.assign({ t: 'upload', id: id, cut: true, row: false, cap: 'Upload logo', when: function (s) { return also(s, p); } }, o); };
  /* SMITH is our example, for as long as there is no player at all. One of theirs without a name gets none */
  var nameOf = function (e) { return e.c.length ? e.c[1] || '' : 'SMITH'; };
  /* the name and number printed on a shirt back, in a W x H box */
  var kitBack = function (e, s, api, W, H) {
    var ink = col(api, s, 'ink'), o = '';
    if (has(s, 'Name on back')) o += T(W / 2, H * .25, nameOf(e).toUpperCase(), W * .5, H * .075, ink, s.font);
    if (has(s, 'Back number')) o += T(W / 2, H * .55, e.c[0] || '10', W * .5, H * (s.age === 'Adult' ? .34 : .28), ink, s.font);
    if (also(s, SPB)) o += logoOn(SPB, s, api, W, H, W / 2, H * .76);
    return o;
  };
  /* the front carries the small chest number on the wearer's left. A club badge belongs there: then the number goes on the right */
  var kitFront = function (e, s, api, W, H) {
    return (has(s, 'Front number') ? T(W * (also(s, CLUB) ? .34 : .66), H * .27, e.c[0] || '10', W * .16, H * .09, col(api, s, 'ink'), s.font) : '') +
      (also(s, CLUB) ? logoOn(CLUB, s, api, W, H, W * .66) : '') + (also(s, SPF) ? logoOn(SPF, s, api, W, H, W / 2, H * .37) : '');
  };
  /* How tall each part prints, in cm to the nearest half: measured on the drawing itself, player by player, so what we say and what is
     drawn can't differ. A long name is drawn smaller to fit the shirt. WITH = how wide a shirt is drawn when the shorts stand beside it */
  var WITH = 186, tallOf = function (p, e, s, api) {
    var x = Object.assign({}, s, { pos: [p], spon: 'No sponsor', crested: 'No badge' }), no = p === 'Shorts number';
    F.tall = 0; no ? shortsNo(e, x, api) : (p === 'Front number' ? kitFront : kitBack)(e, x, api, KW, KH);
    return Math.round(F.tall / (KH * LOGO[x.age][5]) / (no ? WITH / KW : 1) * 2) / 2;
  };
  var talls = function (s, api, E) {
    var A = {}, both; if (!E.length) E = [{ c: [] }];
    E.forEach(function (e) { var x = F.at(s, e), P = A[x.age] = A[x.age] || {}; x.pos.forEach(function (p) { if (p === 'Name on back' && !nameOf(e)) return; var h = tallOf(p, e, x, api), m = P[p] = P[p] || [h, h]; m[0] = Math.min(m[0], h); m[1] = Math.max(m[1], h); }); });
    both = A.Adult && A.Junior;
    return ['Adult', 'Junior'].filter(function (a) { return A[a]; }).map(function (a) {
      var less = {}, t = Object.keys(KIT).filter(function (p) { return A[a][p]; }).map(function (p) { var m = A[a][p]; if (m[0] < m[1]) less[p === 'Name on back' ? 'long names' : 'wide numbers'] = 1; return p.toLowerCase() + ' ' + (m[0] < m[1] ? m[0] + ' to ' : '') + m[1] + ' cm'; }).join(', '), w = Object.keys(less).sort().reverse().join(' and ');
      return t && (both ? a + ': ' : '') + t + (w && ' (' + w + ' smaller)');
    }).filter(Boolean).join('; ');
  };
  /* ---------- the team sheet ----------
     A club's own list has its columns in any order, under other names, and nearly always a shirt size. sheet() turns it into the list our
     reader knows (Number, Name, Size, then whatever else is in it) before F.entries reads it. A plain list of numbers and names isn't touched.
     sizeOf: a size as people write it. t = what the order says, kid = junior, real = a shirt can be bought in it ("Adult" alone isn't one),
     r = its place from small to large. null when we can't read it. Excel turns 9-10 into 09-Oct by itself: here that is 9-10 again */
  var ADULTS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'], MONTHS = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec', WHO = '(?:(adults?|mens?|unisex|seniors?)|(juniors?|jnr|jr|youths?|kids?|child(?:rens?)?|boys?|girls?)|(ladies|womens?))';
  var FIRST = new RegExp('^' + WHO + '(?:[ -]+|$)'), LAST = new RegExp('[ -]+' + WHO + '$'), DAYMON = new RegExp('^(\\d{1,2})[ /-]?(' + MONTHS + ')[a-z]*$'), MONYEAR = new RegExp('^(' + MONTHS + ')[a-z]*[ /-](\\d{2})$');
  var readSize = function (t) {
    var kid = false, who = '', month = function (m) { return MONTHS.split('|').indexOf(m) + 1; }, m, n, a, b, y;
    t = t.replace(/^\s*size\b/, '').replace(/\s+/g, ' ').trim();
    if (/^(to follow|tbc|tba|\?+|-+|n\/?a|not sure)$/.test(t)) return { t: 'to follow', later: true };
    if (m = t.match(FIRST) || t.match(LAST)) { t = t.replace(m[0], '').trim(); kid = !!m[2]; who = m[3] ? 'Ladies ' : ''; if (!t) return who ? null : { t: kid ? 'Junior' : 'Adult', kid: kid }; }
    if (n = t.match(/^[yj][ -]?(x?[sml]|xl)$/) || t.match(/^(x?[sml])b$/)) { t = n[1]; kid = true; }   /* YM, and MB for medium boys */
    a = t.replace(/extra/g, 'x').replace(/x[ -](?=x)/g, 'x');
    n = /^(s|sml?|small)$/.test(a) ? 'S' : /^(m|med|medium)$/.test(a) ? 'M' : /^(l|lge?|lrg|large)$/.test(a) ? 'L' : /^x[ -]?(s|sml|small)$/.test(a) ? 'XS' : (n = a.match(/^(?:([2-5])[ -]?x|(x{1,5}))[ -]?(?:l|lge?|large)$/)) ? (+(n[1] || n[2].length) > 1 ? n[1] || n[2].length : '') + 'XL' : '';
    if (n) return { t: who + (kid ? 'Youth ' : '') + n, kid: kid, real: true, r: (kid ? 100 : who ? 300 : 200) + ADULTS.indexOf(n) };
    y = t.replace(/^(ages?|aged)[ -]*/, '').replace(/[ -]*(years?|yrs?|yo|y)( old)?$/, ''); a = b = 0;
    if (n = y.match(/^(\d{1,2}) ?(?:-|\/|to|&) ?(\d{1,2})$/) || y.match(/^(\d{1,2})[/-](\d{1,2})[/-]\d{2,4}$/)) { a = +n[1]; b = +n[2]; } else if (n = y.match(DAYMON)) { a = +n[1]; b = month(n[2]); } else if (n = y.match(MONYEAR)) { a = month(n[1]); b = +n[2]; }
    if (a > b) { n = a; a = b; b = n; }
    if (a && b < 18 && b > a && b - a < 3) return { t: a + '-' + b + ' yrs', kid: true, real: true, r: a };
    return (y !== t || kid) && /^\d{1,2}$/.test(y) && +y > 1 && +y < 18 ? { t: 'age ' + +y, kid: true, real: true, r: +y } : null;
  };
  /* "Adult (M)" and "M (38/40)" */
  var sizeOf = function (v) { v = String(v).toLowerCase().replace(/[’'"]/g, '').replace(/[–—]/g, '-').replace(/\./g, ' '); return readSize(v.replace(/[()]/g, ' ')) || readSize(v.replace(/\([^)]*\)/g, ' ')); };
  /* the names above a column that are ours, the best one first: the name for the shirt before a first name. Under a loose one, like
     "Shirt", what stands in the column tells what it is */
  var IS = {
    Number: [/^((squad|shirt|kit|jersey|player|back|team) )?(no|nos|nr|num|numbers?|#)( (on|for) .*)?$/],
    Name: [/^((names?|surname|print) )?(on|for) (the )?(back|shirts?|kit)$/, /^(shirt|kit|back|print|printed|squad) name$/, /^(surnames?|last ?name|family name)$/, /^((player|full) )?names?$|^players?( s)?( name)?$/, /^(?!.*(team|club|parent|first)).*\bname$/, /^(first ?name|forename|nickname)$/],
    Size: [/^((t |tee )?(shirt|kit|top|jersey) )?(sizes?|sizing)$/, /^(?!.*(short|sock|boot|shoe|glove)).*\bsiz(e|es|ing)\b/]
  }, LOOSE = /^((shirts?|kits?|tops?|jerseys?|strip|squad)|ages?( group)?|adult( or)? junior|)$/;
  var bare = function (t) { return String(t || '').replace(/^#\s*(?=\d)/, '').replace(/^(\d{1,2})(\.0?|\))$/, '$1'); }, isNo = function (t) { return /^\d{1,2}$/.test(bare(t)); }, under = function (R, j) { return R.map(function (r) { return r.c[j] || ''; }).filter(Boolean); };
  /* the column names of a row in our words, or null when it isn't a row of names. R = the rows under it, n = how many we know */
  var heads = function (r, R) {
    var w = r.map(function (c) { return c.toLowerCase().replace(/[^a-z0-9#]+/g, ' ').trim(); }), out = r.map(function (c, j) { return /^(number|name|size)$/.test(w[j]) ? c + ' (column ' + (j + 1) + ')' : c; }), got = {};
    if (r.some(isNo)) return null;
    Object.keys(IS).forEach(function (k) { IS[k].some(function (re) { var j = w.map(function (t, i) { return got.Number !== i && got.Name !== i && re.test(t); }).indexOf(true); if (j < 0) return false; out[j] = k; got[k] = j; return true; }); });
    if (!Object.keys(got).length) return null;
    w.forEach(function (t, j) {
      var V = under(R, j), k; if (!LOOSE.test(t) || got.Number === j || got.Name === j || got.Size === j || !V.length) return;
      k = !/^a/.test(t) && got.Number == null && V.every(isNo) ? 'Number' : got.Size == null && V.every(sizeOf) ? 'Size' : '';
      if (k) { out[j] = k; got[k] = j; } else if (t && V.every(function (v) { return Object.keys(SHIRT).some(function (c) { return c.toLowerCase() === v.toLowerCase(); }); })) out[j] = 'Shirt colour';
    });
    return { names: out, got: got, n: Object.keys(got).length };
  };
  /* sizes typed behind the names, "Smith XL": [name, size] for each. One S, M or L can be somebody's initial: only when every line ends in a size */
  var tails = function (N) {
    var Z = N.map(function (t) { for (var w = String(t).split(' '), n = Math.min(3, w.length - 1), z; n > 0; n--) { z = sizeOf(w.slice(-n).join(' ')); if (z && z.real) return [w.slice(0, -n).join(' ').replace(/ +[-–]$/, ''), z.t, !/^[SML]$/.test(z.t)]; } return null; });
    return (Z.length > 1 && Z.every(Boolean)) || Z.some(function (z) { return z && z[2]; }) ? Z : null;
  };
  /* { text: the list for our reader, at: the line each player stands on in theirs } */
  var sheet = function (raw) {
    if (sheet.was && sheet.was.raw === raw) return sheet.was;
    var N = sheet.was = { raw: raw, text: raw, at: [] }, R = [], B, H, Z, num = -1, siz = -1, rest = [], most, hit = 0, i, j;
    var q = function (t) { t = t || ''; return /[",;\t]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    var write = function (names, order) { N.text = [names].concat(B.map(function (r) { return r.c; })).map(function (c) { return order.map(function (j, i) { return q(i || j == null ? c[j] : bare(c[j])); }).join(','); }).join('\n'); N.at = B.map(function (r) { return r.n; }); return N; };
    String(raw || '').split(/\r?\n/).forEach(function (l, i) { var c = F.cells(l.trim()); if (c.some(Boolean)) R.push({ n: i + 1, c: c }); });
    N.at = R.map(function (r) { return r.n; });
    /* the row of names. Titles above it, like "Squad 2026", aren't players */
    for (i = 0; i < 4 && i < R.length - 1 && !B; i++) { H = heads(R[i].c, R.slice(i + 1)); if (H && (H.n > 1 || !i)) B = R.slice(i + 1); if (R[i].c.filter(Boolean).length > 1) break; }
    if (B) return write(H.names, [H.got.Number, H.got.Name, H.got.Size].concat(H.names.map(function (n, j) { return j; })).filter(function (j, i, all) { return j != null && all.indexOf(j) === i; }));
    /* no names on top: which column is which shows from what is in it. No commas either: "7 Nowak XL", "Nowak 7" */
    B = R.map(function (r) {
      var t = r.c[0], m = r.c.length < 2 && t.match(/^#?(\d{1,2})[.:)]?\s+(?:[-–]\s+)?(\S.*)$/), k = r.c.length < 2 && !m && t.match(/^(\D*[^\d\s])\s+(?:[-–]\s+)?#?(\d{1,2})(\s+\S.*)?$/);
      return { n: r.n, c: m ? [m[1], m[2]] : k ? [k[2], k[1] + (k[3] || '')] : r.c };
    });
    most = Math.max.apply(null, B.map(function (r) { return r.c.length; }).concat(0));
    for (j = 0; j < most; j++) { i = under(B, j).filter(isNo).length; if (i > hit && i * 2 >= B.length) { hit = i; num = j; } }
    if (num < 0) return N;
    for (j = most - 1; j >= 0 && siz < 0; j--) { var V = under(B, j), ok = V.map(sizeOf).filter(Boolean); if (j !== num && ok.length && ok.length * 2 >= V.length && (most > 2 || (ok.length > 1 && ok.length === V.length && ok.every(function (z) { return z.real; })))) siz = j; }
    for (j = 0; j < most; j++) if (j !== num && j !== siz && under(B, j).length) rest.push(j);
    if (rest.length > 1) return N;
    Z = siz < 0 && rest.length ? tails(B.map(function (r) { return r.c[rest[0]] || ''; })) : null;
    B = B.map(function (r, i) { var z = Z && Z[i]; return { n: r.n, c: [bare(r.c[num]), z ? z[0] : r.c[rest[0]] || '', z ? z[1] : siz < 0 ? '' : r.c[siz] || ''] }; });
    if (siz < 0 && !Z && R.every(function (r, i) { return r.c.length < 3 && r.c.join(' ') === B[i].c.join(' ').trim(); })) return N;
    return write(['Number', 'Name', 'Size'], siz < 0 && !Z ? [0, 1] : [0, 1, 2]);
  };
  /* Only a team sheet goes through sheet() before the reader every list has, and then each player gets the size on their line: fit = what
     sizeOf made of it, no = one we can't read. Adult or junior goes with the size */
  var plain = F.entries;
  F.entries = function (o, s, api) {
    var up = s.nums === F.UP, f = up && api.file('listfile'), N, E; if (!o.sheet || (up ? !f || !f.text : s.nums !== LIST)) return plain(o, s, api);
    N = sheet(up ? f.text : s.list); E = plain(o, Object.assign({}, s, { nums: LIST, list: N.text }), api);
    if (!o.memoRows.sized) {
      o.memoRows.sized = true;
      o.memoRows.forEach(function (e, i) {
        e.line = N.at[N.at.length - o.memoRows.length + i];
        e.raw = (e.raw || []).filter(function (r) { var z; if (r[0].id !== 'fit') return true; z = sizeOf(r[1]); if (!z) { e.no = r[1]; delete e.over.fit; return true; } e.fit = z; r[1] = e.over.fit = z.t; if (z.kid != null) e.over.age = z.kid ? 'Junior' : 'Adult'; return true; });
      });
    }
    return E;
  };
  /* the sizes in the list: on = there are some, none = the players without one, says = "3 x M, 5 x L" */
  var sizesIn = function (E) {
    var C = {}, later = 0, none = E.filter(function (e) { if (e.fit && e.fit.real) { (C[e.fit.t] = C[e.fit.t] || [e.fit.r, 0])[1]++; return false; } if (e.fit && e.fit.later) { later++; return false; } return !e.no; }), K = Object.keys(C).sort(function (a, b) { return C[a][0] - C[b][0]; });
    return { on: K.length > 0, none: none, says: K.map(function (k) { return C[k][1] + ' x ' + k; }).concat(later ? later + ' to follow' : []).join(', ') };
  };
  var squad = function (s, api) { return VED.products['kit-numbers'].list(s, api); };
  /* the players who get a shirt from us. A list can have a column for that too, so it may be some of them */
  var ours = function (s, E) { return E.filter(function (e) { return buys(F.at(s, e)); }); }, weBuy = function (s, api) { var E = squad(s, api); return E.length ? ours(s, E).length > 0 : buys(s); }, inList = function (s, api) { return sizesIn(ours(s, squad(s, api))).on; };
  /* "Adult", or "5 adult, 4 junior" when the list has both */
  var agesOf = function (s, E) { var n = { Adult: 0, Junior: 0 }; E.forEach(function (e) { n[F.at(s, e).age]++; }); return n.Adult && n.Junior ? n.Adult + ' adult, ' + n.Junior + ' junior, by the size in the list' : n.Junior ? 'Junior' : E.length ? 'Adult' : s.age; };
  /* ---------- sizes typed in their own box ----------
     How many shirts "3 x M, 5 x L", "M: 3" or "Smith M" on each line is. "3XL" can be one shirt or three in L, "4 M" four in M or number 4's
     size, so the answer is a list of what it can be. Empty = some of it can't be read; [0] = nothing to count, like "to follow" or "all M".
     ids = the numbers in the squad */
  var WORDS = /\b(shirts?|of|off|in|each|sizes?|players?|no|nos|nr|numbers?|adults?|men|mens?|unisex|seniors?|juniors?|youths?|kids?|child(?:rens?)?|boys?|girls?|ladies|women|womens?)\b|[:=#]/g;
  var UNSURE = /\b(all|both|every\w*|rest|others?|remaining|else|team|squad|subs|mostly|about|around|roughly|approx\w*|probably|maybe|some|mix\w*|total|or)\b/;
  var counts = function (t, ids) {
    var key = t + '|' + ids.join(), real = function (x) { var z = sizeOf(x); return !!z && z.real; }, add = function (A, B) { var o = []; A.forEach(function (a) { B.forEach(function (b) { if (o.indexOf(a + b) < 0) o.push(a + b); }); }); return o; };
    if (counts.was && counts.was[0] === key) return counts.was[1];
    var x = String(t).toLowerCase().replace(/[’'"]/g, '').replace(/[–—]/g, '-').replace(/×/g, ' * ').replace(/ x /g, ' * '), out = [0];
    'one two three four five six seven eight nine ten eleven twelve'.split(' ').forEach(function (n, i) { x = x.replace(new RegExp('\\b' + n + '\\b', 'g'), i + 1); });
    var one = function (x) { var o = real(x) ? [1] : [], m = x.match(/^(\d{1,3}) ?[x*]? ?(\S.*)$/), k = x.match(/^(.*\S) ?[x*-]? ?(\d{1,3})$/); if (m && (real(m[2]) || real(x.replace(/^\d+ ?/, '')))) o.push(+m[1]); if (k && (real(k[1]) || real(k[1].replace(/ ?[x*-]$/, '')))) o.push(+k[2]); return o; };
    /* one part: every way to cut its words up into sizes with or without a number. Else a name with a size behind it, "2 goalkeepers XL" too */
    var part = function (p) {
      var w = p.split(' '), W = [], i, n, who; W[w.length] = [0];
      for (i = w.length - 1; i >= 0; i--) for (W[i] = [], n = 1; n < 8 && i + n <= w.length; n++) W[i] = add([0], W[i].concat(W[i + n].length ? add(one(w.slice(i, i + n).join(' ')), W[i + n]) : []));
      for (i = 1; i < w.length && !W[0].length; i++) { who = w.slice(0, i).join(' ').match(/^(?:(\d{1,2}) )?\D*[^\d\s.-]{2}\D*$/); if (who && real(w.slice(i).join(' '))) return who[1] ? [1, +who[1]] : [1]; }
      return W[0];
    };
    var read = function (x) {
      var out = [0], nos = [], n = 0;
      x.split('\n').forEach(function (l) {
        /* 7, Smith, M on one line */
        var c = l.split(/[,;\t]/).map(function (p) { return p.trim(); }).filter(Boolean), row = c.length > 1 && c.length < 4 && real(c[c.length - 1]) && c.slice(0, -1).every(function (p) { return !one(p).length; }) && c.slice(0, -1).some(function (p) { return /[^\d\s.-]{2}/.test(p); });
        if (row) { out = add(out, [1]); n++; return; }
        l.split(/[,;+&\t]|\band\b| \/ /).map(function (p) { return p.replace(WORDS, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim(); }).filter(Boolean).forEach(function (p) {
          var m = p.match(/^(\d{1,2}) ?-? ?(\D.*|\d{1,2}\D.*)$/); if (m && ids.indexOf(m[1]) > -1 && nos.indexOf(m[1]) < 0 && real(m[2])) nos.push(m[1]); n++; out = add(out, part(p));
        });
      });
      /* a size behind each shirt number: "1 M, 4 L, 7 XL" */
      return n && nos.length === n ? out.concat(n) : out;
    };
    if (x.length > 3000) out = [];
    else if (/\b(to follow|tbc|tba|later|e-?mail|dont know|not sure|will (send|let|confirm))\b/.test(x) || (/^\s*(all|both|every\w*) /.test(x) && real(x.replace(/^\s*\w+ (in |the same )?/, '')))) out = [0];
    else if (UNSURE.test(x)) out = [];
    else { out = read(x); if (/\(\s*\d{1,2}\s*\)/.test(x)) out = out.concat(read(x.replace(/\(\s*(\d{1,2})\s*\)/g, ' $1 '))); }   /* "M (5)" is five, "M (38)" one */
    counts.was = [key, out]; return out;
  };
  /* on the order: who brings the shirts */
  var whose = function (s, E) {
    var n = ours(s, E).length, mail = ' (we email you the address after you order)';
    return n && n < E.length ? 'We supply ' + n + ', you send us ' + (E.length - n) + mail + '. The list says which' : (E.length ? n : buys(s)) ? 'Supply the shirts too' : 'Send us your kit' + mail;
  };
  register('kit-numbers', {
    sheet: true, name: 'Shirt names and numbers', group: G, word: 'player',
    facts: 'Names and numbers for the whole squad from your team sheet · back, front and shorts · sponsor and club badge · we prefer you send us your kit',
    tile: 'Squad names and numbers, sponsor and club badge',
    top: [
      { t: 'info', html: '<b>We prefer you send us your kits.</b> Your own shirts come out best, because the colour, cut and fabric are exactly your club’s. Shirts we supply are plain stand-ins and may not match your kit.' },
      { t: 'cards', id: 'supply', label: 'Shirts', v: 'Send us your kit', opts: [['Send us your kit', 'Best result. You post us your shirts and we post them back with the names and numbers on. We email you the address after you order'], ['Supply the shirts too', 'Plain shirts in your colour. Tell us the sizes']] },
      { t: 'area', id: 'sizes', label: 'Shirt sizes', v: '', ph: 'Smith M\nPatel L\nNowak XL', req: true, reqName: 'the shirt sizes. Don’t know them yet? Type “to follow”', when: function (s, api) { return weBuy(s, api) && !inList(s, api); }, help: 'A size for each player, or how many of each: 3 × M, 5 × L. Or put the size behind each name in your list: 1, SMITH, M. Don’t know them yet? Type “to follow” and email them to us.' },
      { t: 'info', label: 'Shirt sizes', when: inList, html: function (s, api) { return '<b>' + sizesIn(ours(s, squad(s, api))).says.replace(/ x /g, ' × ') + '</b>, from your list.'; } }
    ],
    list: { modes: [LIST, RUN], cols: ['Number', 'Name'], rules: ['shirt', 'name'], need: [true, false], label: 'Squad', ph: '1, SMITH\n4, PATEL\n7, NOWAK\n10, JONES\n11, OKAFOR', n0: '1', nn: '16',
      /* on the order: a name that isn't there is said, so nobody thinks it got lost */
      say: function (e, st) { return e.c[1] || st.nums === RUN || !has(st, 'Name on back') ? e.c.filter(Boolean) : [e.c[0], 'no name'].concat(e.c.slice(2)); },
      listHelp: 'One player per line: number, name and, if you like, the shirt size: 1, SMITH, M. Or copy your team sheet straight from your spreadsheet, with its column names on top.' },
    mid: [
      { t: 'text', id: 'fit', label: 'Size', v: '', eg: 'M', when: function (s) { return !!s.fit; } },   /* only in a list: the page itself never asks it */
      { t: 'chips', id: 'pos', label: 'On each shirt', multi: true, v: ['Back number', 'Name on back'], opts: Object.keys(KIT), help: function (s) { return 'The front number is a small one on the chest' + (also(s, CLUB) ? ', on the right side because the badge is on the left' : '') + '.'; } },
      { t: 'chips', id: 'spon', label: 'Sponsor', row: false, v: 'No sponsor', opts: ['No sponsor'].concat(Object.keys(ON)), help: 'The same on every shirt. On the back it goes under the number. Only a sponsor or a badge, no names or numbers? Get a free mockup and price.' },
      logoStep('spf', SPF, { label: 'Front sponsor’s logo', prop: 'Front sponsor logo', help: function (s) { return upTo(s, SPF) + 'Only with the sponsor’s permission.'; } }),
      holeStep('spf', SPF),
      logoStep('spb', SPB, { label: 'Back sponsor’s logo', prop: 'Back sponsor logo', when: function (s) { return also(s, SPB) && !also(s, SPF); }, help: function (s) { return upTo(s, SPB) + 'Only with the sponsor’s permission.'; } }),
      logoStep('spb', SPB, { label: 'Another logo on the back', prop: 'Back sponsor logo', opt: true, when: function (s) { return s.spon === BOTH; }, help: 'Leave this empty and the front sponsor goes on the back too.' }),
      holeStep('spb', SPB),
      { t: 'chips', id: 'crested', label: 'Club badge', row: false, v: 'No badge', opts: ['No badge', 'On the left chest'], help: 'Left as you wear it. The same on every shirt.' },
      logoStep('crest', CLUB, { label: 'Your badge', cap: 'Upload badge', prop: 'Club badge file', help: function (s) { return 'It prints up to ' + LOGO[s.age][4] + ' cm wide or tall. Only your own club’s badge, or one you have permission to use.'; } }),
      holeStep('crest', CLUB),
      { t: 'text', id: 'fabric', label: 'What are the shirts made of?', opt: true, row: false, v: '', max: 40, ph: '100% polyester', when: function (s) { return !buys(s) && extras(s).length > 0; }, help: 'It is on the label inside. Please send one spare or old shirt as well, so we can try the print on that first.' },
      { t: 'chips', id: 'age', label: 'Adult or junior', row: false, v: 'Adult', opts: ['Adult', 'Junior'], when: function (s, api) { var E = squad(s, api); return !E.length || E.some(function (e) { return !(e.over && e.over.age); }); }, help: function (s, api) { return 'Adult back numbers are up to 25 cm tall, junior up to 20 cm.' + (squad(s, api).some(function (e) { return e.over && e.over.age; }) ? ' This is for the players without a size in your list. The others follow their size.' : ''); } },
      { t: 'font', id: 'font', label: 'Font', v: 'Anton' },
      { t: 'info', when: function (s) { return s.pos.length > 0; }, html: function (s, api) { return '<b>How tall it prints:</b> ' + talls(s, api, squad(s, api)).replace(/; Junior/, '.<br>Junior') + '.'; } },
      { t: 'chips', id: 'shirt', label: 'Shirt colour', v: 'Red', opts: Object.keys(SHIRT) },
      { t: 'chips', id: 'shorts', label: 'Shorts colour', v: 'Black', opts: Object.keys(SHIRT), when: function (s) { return has(s, 'Shorts number'); }, help: 'The colour of your own shorts, so the number shows up on them.' }
    ],
    colours: [['ink', 'Name and number colour', 'White', 'print', null, ['White', 'White', 'Safety Yellow']]],
    end: [{ t: 'chips', id: 'shcol', label: 'Shorts number colour', row: false, v: AS, opts: [AS, 'White', 'Black', OTHER], when: function (s) { return has(s, 'Shorts number'); } },
      { t: 'colour', id: 'shink', label: 'Colour of the shorts number', palette: 'print', row: false, v: 'White', when: function (s) { return has(s, 'Shorts number') && s.shcol === OTHER; } }],
    dims: function () { return [KW, KH]; }, bg: function () { return 'none'; }, shape: function () { return 'none'; },
    unit: function (s) { return s.pos.reduce(function (t, p) { return t + KIT[p]; }, 0) + extras(s).reduce(function (t, p) { return t + ALSO[p]; }, 0) + (s.supply === 'Supply the shirts too' ? 12 : 0); },
    check: function (s, api, E) {
      var out = s.pos.length ? [] : [{ level: 'error', msg: 'Pick at least one name or number.' }], list = s.nums === F.UP ? 'listfile' : 'list', B = ours(s, E), Z = sizesIn(B), run = s.nums === RUN, lines = function (A) { var n = A.slice(0, 5).map(function (e) { return e.line; }), last = A.length > 5 ? A.length - 5 + ' more' : n.pop(); return 'Line' + (n.length ? 's ' + n.join(', ') + ' and ' : ' ') + last; }, shirts = E.map(function (e) { return F.at(s, e).shirt; }).concat(E.length ? [] : s.shirt).filter(function (c, i, all) { return all.indexOf(c) === i; });
      /* a size we can't read: a shirt from us can't be bought then. On their own shirts it only tells adult from junior */
      var odd = E.filter(function (e) { return e.no; }), stop = B.some(function (e) { return e.no; });
      if (odd.length) out.push({ id: list, near: true, level: stop ? 'error' : 'warn', msg: odd.slice(0, 3).map(function (e) { return 'Line ' + e.line + ': we can’t read the size “' + api.esc(e.no) + '”.'; }).join(' ') + (odd.length > 3 ? ' And ' + (odd.length - 3) + ' more.' : '') + (stop ? '' : ' We print ' + (odd.length > 1 ? 'those' : 'that one') + ' as ' + s.age.toLowerCase() + '.') + ' Write XS to 5XL, an age like 9-10, Youth M, or just Adult or Junior.' });
      /* shirts from us: a size for each of them, in the list or in the box */
      if (Z.on && Z.none.length) out.push({ id: list, near: true, level: 'error', msg: lines(Z.none) + (Z.none.length > 1 ? ' have' : ' has') + ' no shirt size. Add it behind the name, like 1, SMITH, M, or write “to follow” there.' });
      if (B.length && !Z.on && String(s.sizes).trim()) {
        var n = counts(s.sizes, B.map(function (e) { return e.c[0]; })).slice().sort(function (a, b) { return Math.abs(a - B.length) - Math.abs(b - B.length); })[0], many = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
        if (n == null) out.push({ id: 'sizes', near: true, level: 'warn', msg: 'We can’t count these by ourselves. Please check that there is a size for ' + (B.length > 1 ? 'each of the ' + B.length + ' shirts.' : 'your shirt.') });
        else if (n && n !== B.length) out.push({ id: 'sizes', near: true, level: 'error', msg: 'You gave ' + many(n, 'size') + ' for ' + many(B.length, 'shirt') + '. ' + (n < B.length ? 'Add the other ' + (B.length - n) + (run ? '.' : ', or put a size next to each name.') : 'Take ' + (n - B.length) + ' off, or ' + (run ? 'make the numbered run longer.' : 'add the missing players to your list.')) });
      }
      /* we sell shirts, not shorts */
      if (has(s, 'Shorts number') && (B.length || !E.length && buys(s))) out.push({ id: 'pos', near: true, level: 'info', msg: 'We supply the shirts, not the shorts. Send us your own shorts for their numbers. We email you the address after you order.' });
      /* names picked, but not given: they pay for them, and the picture only shows the first player */
      var names = E.filter(function (e) { return has(F.at(s, e), 'Name on back'); }), none = names.filter(function (e) { return !nameOf(e); });
      if (none.length && none.length === names.length) out.push({ id: 'pos', near: true, level: 'warn', msg: (run ? 'A numbered run has no names, so none get printed. <button type="button" class="ved-link" data-set="nums" data-v="' + LIST + '">Type your list</button>' : 'Your list has no names, so none get printed. Add them behind the numbers, like 1, SMITH') + ', or take “Name on back” off.' });
      else if (none.length) out.push({ id: list, near: true, level: 'info', msg: lines(none) + (none.length > 1 ? ' have no name, so none gets printed on those shirts.' : ' has no name, so none gets printed on that shirt.') });
      /* white names on a white shirt, on the page's own colours or a row's: the same colour can't be ordered, one near it gets a remark */
      var worn = (E.length ? E : [{ c: [] }]).map(function (e) { return { s: F.at(s, e), at: e.over && (e.over.ink || e.over.shirt || e.over.shorts) ? 'Line ' + e.line + ': ' : '' }; });
      var say2 = function (X, id, level, msg) { if (X[0]) out.push({ id: id, near: true, level: level, msg: X[0].at + msg(X[0].s) }); return !!X[0]; };
      var tops = worn.filter(function (x) { return SHIRTED.some(function (p) { return has(x.s, p); }); }), legs = worn.filter(function (x) { return has(x.s, 'Shorts number'); }), shid = s.shcol === OTHER ? 'shink' : 'shcol';
      say2(tops.filter(function (x) { return same(col(api, x.s, 'ink'), SHIRT[x.s.shirt]); }), 'ink', 'error', function (x) { return x.ink + ' names and numbers don’t show on a ' + x.shirt.toLowerCase() + ' shirt. Pick another colour for them. Is the back of the shirt another colour? Then choose that as the shirt colour.'; }) ||
        say2(tops.filter(function (x) { return lost(rgb(col(api, x.s, 'ink')), SHIRT[x.s.shirt]); }), 'ink', 'warn', function (x) { return x.ink + ' names and numbers will be hard to see on the ' + x.shirt.toLowerCase() + ' shirt. Pick a lighter or darker colour.'; });
      say2(legs.filter(function (x) { return same(shortsInk(x.s, api).hex, SHIRT[x.s.shorts]); }), shid, 'error', function (x) { return shortsInk(x, api).name + ' numbers don’t show on ' + x.shorts.toLowerCase() + ' shorts. Pick another colour for them.'; }) ||
        say2(legs.filter(function (x) { return lost(rgb(shortsInk(x.s, api).hex), SHIRT[x.s.shorts]); }), shid, 'warn', function (x) { return shortsInk(x, api).name + ' numbers will be hard to see on the ' + x.shorts.toLowerCase() + ' shorts. Pick a lighter or darker colour.'; });
      say2(legs.filter(function (x) { return shortsInk(x.s, api).auto; }), 'shcol', 'info', function (x) { return 'The shirt print is the colour of the ' + x.shorts.toLowerCase() + ' shorts, so we print the number on the shorts in ' + shortsInk(x, api).name.toLowerCase() + '.'; });
      extras(s).forEach(function (p) {
        var id = p === CLUB ? 'crest' : p === SPF ? 'spf' : 'spb', f = api.file(id), L = f && artOf(s, api, p), cm = L && printed(p, L, s.age), say = function (level, msg) { out.push({ id: id, near: true, level: level, msg: msg }); };
        if (!f && (p !== SPB || !also(s, SPF))) out.push({ id: id, level: 'error', msg: 'Upload ' + (p === CLUB ? 'your club badge' : p === SPF ? 'the front sponsor’s logo' : 'the back sponsor’s logo') + ' to continue.' });
        if (!L) return;
        if (L.off) say('info', 'We take the plain white background off, so no white box gets printed. Not right in the preview? Tell us in the notes.');
        if (L.box) say('warn', 'This picture has a solid background, so it prints as a box. If you don’t want that, upload a PNG with a clear background or tell us in the notes.');
        else shirts.forEach(function (c) { var n = sunk(L, SHIRT[c]); if (n > .12) say('warn', (n > .9 ? 'This is almost the same colour as the ' + c.toLowerCase() + ' shirt, so it won’t show.' : 'Part of this is close to the colour of the ' + c.toLowerCase() + ' shirt and will be hard to see.') + ' Upload a lighter or darker version.'); });
        if (!f.vec && L.px < cm[0] * 28.5) say('warn', 'This logo is only ' + Math.round(L.px) + ' px wide, so it may look soft when it is printed ' + Math.round(cm[0]) + ' cm wide. A bigger picture or a PDF is safer.');
      });
      return out;
    },
    sizeText: function (s, api) { var a = agesOf(s, squad(s, api)); return (/,/.test(a) ? 'adult and junior' : a.toLowerCase()) + ' sizing'; },
    note: function (s) { var n = s.pos.concat(extras(s)), t = n.join(' + ').toUpperCase(); return n.length > s.pos.length && t.length > 70 ? n.length + ' PRINTS ON EACH SHIRT' : t; },
    props: function (s, api, E) { var B = ours(s, E), Z = sizesIn(B); return { Shirts: whose(s, E), 'On each shirt': s.pos.join(', '), 'Front number': also(s, CLUB) && has(s, 'Front number') ? 'On the right chest as worn, the badge is on the left' : '',
      'Sponsor on the front': also(s, SPF) ? sizeSays(SPF, s, api, E) : '', 'Sponsor on the back': also(s, SPB) ? sizeSays(SPB, s, api, E) + (api.file('spb') ? '' : ', the same logo as on the front') : '', 'Club badge': also(s, CLUB) ? sizeSays(CLUB, s, api, E) + ', left chest as worn' : '', 'Shirts made of': !buys(s) && extras(s).length ? s.fabric : '', Sizing: agesOf(s, E), 'Print heights': talls(s, api, E), Font: s.font, 'Shirt colour': s.shirt, Shorts: has(s, 'Shorts number') && (B.length || !E.length && buys(s)) ? 'You send us your own shorts (we email you the address after you order)' : '', 'Shorts colour': has(s, 'Shorts number') ? s.shorts : '', 'Shorts number colour': has(s, 'Shorts number') ? shortsInks(s, api, E) : '', 'Shirt sizes': (E.length ? B.length : buys(s)) ? (Z.on ? Z.says + ' (each player’s size is in the list)' : s.sizes) : '' }; },
    confirm: PRINTS,
    face: function (e, s, api, W, H) { return garment(shirtPath(W, H, .1), SHIRT[s.shirt], W) + kitBack(e, s, api, W, H); },
    /* back and front of the first player side by side, shorts beside them when they carry a number */
    scene: function (E, s, api, c) {
      var e = E[0] || { c: [] }, st = F.at(s, e), sh = has(st, 'Shorts number'), w = sh ? WITH : 262, h = w * KH / KW, k = w / KW, sw = SW, sh2 = SH, y = sh ? 78 : 42, gap = (600 - w * 2 - (sh ? sw : 0)) / (sh ? 4 : 3), o = '';
      var name = function (x) { return [x.c[0], x.c[1]].filter(Boolean).join(' '); };
      var shirt = function (x, label, path, print) { return D.note(label, y - 8 + 0, c.light, x + w / 2) + '<g transform="translate(' + x + ' ' + y + ') scale(' + k.toFixed(5) + ')">' + garment(path, SHIRT[st.shirt], KW) + print + '</g>'; };
      o += shirt(gap, 'BACK', shirtPath(KW, KH, .1), kitBack(e, st, api, KW, KH)) + shirt(gap * 2 + w, 'FRONT', shirtPath(KW, KH, .18), kitFront(e, st, api, KW, KH));
      if (sh) { var x = gap * 3 + w * 2, y2 = y + 30; o += D.note('SHORTS', y2 - 8, c.light, x + sw / 2) + '<g transform="translate(' + x + ' ' + y2 + ')">' + garment(shortsPath(sw, sh2), SHIRT[st.shorts], sw) + shortsNo(e, st, api) + '</g>'; }
      return o + (E.length > 1 ? D.note('FIRST ' + name(E[0]) + ' · LAST ' + name(E[E.length - 1]), 390 - 16 * D.big, c.light) : '');
    },
    /* shirt and shorts, back and front, one photo. Plain white in the PSD: tint = shirt, plane 0 = shorts, plane 1 = collar and cuffs, 2-4 = prints
       (5 is the back of the shorts: the number they pay for is on the front). near = px to the unit: the shorts stand a little nearer than the shirt */
    photo: function (s, api) {
      var P = VED.SCENES['kit-full'].planes, e = VED.products['kit-numbers'].list(s, api)[0] || { c: [] }, st = F.at(s, e), box = function (i, c) { return '<rect width="' + P[i].aw + '" height="' + P[i].ah + '" fill="' + c + '"/>'; };
      var print = function (fn) { return '<g transform="translate(' + (300 - KW * .8) + ' 30) scale(1.6)">' + fn(e, st, api, KW, KH) + '</g>'; };
      var near = function (i) { return (P[i].quad[2] - P[i].quad[0]) / P[i].aw; }, m = 1.6 * KW / WITH * near(2) / near(4);
      return { html: D.scene('kit-full', [box(0, SHIRT[st.shorts]), box(1, SHIRT[st.shirt]), print(kitBack), print(kitFront), has(st, 'Shorts number') ? T(135, 300, e.c[0] || '10', SW * .24 * m, SH * .24 * m, shortsInk(st, api).hex, st.font) : ''], { tint: SHIRT[st.shirt] }) };
    }
  });

  /* ---------- Numbered marshal and steward vests ----------
     PHOTO HOOK: add a 'marshal-vests' scene to VED.SCENES and the In place tab appears. The vest is
     then the photo's own and only the print below is drawn on it. */
  var VEST = { 'Yellow': '#E8F21A', 'Orange': '#FF7A1A' };
  var vestPrint = function (e, s, api, W, H) { var ink = col(api, s, 'ink'); return T(W / 2, H * .32, s.role, W * .56, H * .07, ink, 'Archivo Black') + T(W / 2, H * .5, e.c[0] || '', W * .4, H * .16, ink, 'Archivo Black') + T(W / 2, H * .63, s.event, W * .56, H * .025, ink, 'Barlow'); };
  /* the sizes in words, for the one line the order has for them: as typed in their box, as in the list, or what we send when they are blank */
  var vestSizes = function (o, s, api) {
    var t = String(s.sizes).split('\n').map(function (l) { return l.trim(); }).filter(Boolean).join(', '), E = F.entries(o, s, api), n = E.filter(function (e) { return e.c[2]; }).length;
    return t || (!n ? '' : n < E.length ? 'As in the list, L where it is blank' : 'As in the list');
  };
  register('marshal-vests', {
    name: 'Marshal and steward vests', group: G, word: 'vest',
    facts: 'Hi-vis vests with the role across the back and a number for each marshal · numbered in order or from your rota · vests supplied',
    tile: 'Numbered hi-vis vests for marshals and stewards',
    top: [
      { t: 'text', id: 'role', label: 'Role on the back', v: 'MARSHAL', max: 14 },
      { t: 'text', id: 'event', label: 'Event or club', opt: true, v: '', max: 28, ph: 'Ruislip 10K' },
      { t: 'chips', id: 'vest', label: 'Vest colour', v: 'Yellow', opts: Object.keys(VEST) },
      { t: 'area', id: 'sizes', label: 'Sizes', v: '', ph: '10 × L\n6 × XL\n4 × M', help: 'How many of each size, or put each size in your list. Leave blank and we send L, one size up for a jacket underneath.' }
    ],
    list: { modes: [RUN, LIST, SAME], label: 'Numbers', cols: ['Number', 'Name', 'Size'], rules: ['num', 'name'], need: [true, false, false], n0: '1', nn: '20', ph: '1, Dave, L\n2, Sue, M\n3, Raj, XL',
      say: function (e) { return [e.c[0], e.c[1], e.c[2] && 'Size: ' + e.c[2]].filter(Boolean); } },
    colours: [['ink', 'Print colour', 'Navy']],
    dims: function () { return [460, 520]; }, bg: function () { return 'none'; }, shape: function () { return 'none'; },
    unit: function () { return 11; }, minTotal: 20, tiers: 'sign',
    /* "10 × L, 6 XL" or "L: 10, XL: 6": the sizes have to come to the number of vests. Anything else they type is left alone */
    check: function (s, api, E) {
      var t = String(s.sizes).toUpperCase(), Z = '(\\d?X{0,3}[SL]|M|SMALL|MEDIUM|LARGE)\\b', gap = '\\s*[:=×X*]?\\s+', first = new RegExp('^\\W*' + Z).test(t), n = 0;
      t.replace(new RegExp(first ? Z + gap + '(\\d+)' : '(\\d+)' + gap + Z, 'g'), function (all, a, b) { n += +(first ? b : a); });
      var say = 'Your sizes come to ' + n + ', but you are ordering ' + E.length + ' vest' + (E.length === 1 ? '' : 's') + '. Change one so they match.';   /* under the sizes, and again above the button: the numbers come after the sizes */
      /* the sizes in the list: "L/XL" is a size too, anything that isn't one stops here */
      var given = E.filter(function (e) { return e.c[2]; }), odd = given.filter(function (e) { return !e.c[2].split('/').every(function (v) { var z = sizeOf(v); return z && (z.real || z.later); }); });
      return (n && n !== E.length ? [{ id: 'sizes', near: true, level: 'warn', msg: say }, { level: 'warn', msg: say }] : [])
        .concat(given.length && t.trim() ? [{ id: 'sizes', near: true, level: 'warn', msg: 'Your list has sizes too. Keep them in one place, here or in your list.' }] : [])
        .concat(odd.length ? [{ id: s.nums === F.UP ? 'listfile' : 'list', near: true, level: 'error', msg: odd.slice(0, 3).map(function (e) { return 'Line ' + e.line + ': we can’t read the size “' + api.esc(e.c[2]) + '”.'; }).join(' ') + (odd.length > 3 ? ' And ' + (odd.length - 3) + ' more.' : '') + ' Write it like M or 2XL, or leave it out and we send L.' }] : [])
        .concat(lost(rgb(col(api, s, 'ink')), VEST[s.vest]) ? [{ id: 'ink', near: true, level: 'warn', msg: s.ink + ' print will be hard to see on the ' + s.vest.toLowerCase() + ' vest. Pick a darker colour.' }] : []);
    },
    sizeText: function (s, api) { return vestSizes(this, s, api) || 'All L, one size up for a jacket underneath'; },
    brief: function (s, api) { var z = vestSizes(this, s, api) || 'all L'; return s.vest.toLowerCase() + ' · ' + (/^As in/.test(z) || z.length > 40 ? 'your sizes' : z); },
    props: function (s) { return { Role: s.role, Event: s.event, 'Vest colour': s.vest }; },
    face: function (e, s, api, W, H) {
      var v = VEST[s.vest], o = '<path d="M' + W * .28 + ' ' + H * .02 + 'L' + W * .42 + ' ' + H * .02 + 'Q' + W * .5 + ' ' + H * .14 + ' ' + W * .58 + ' ' + H * .02 + 'L' + W * .72 + ' ' + H * .02 + 'L' + W * .76 + ' ' + H * .26 + 'Q' + W * .84 + ' ' + H * .3 + ' ' + W * .84 + ' ' + H * .4 + 'V' + H * .98 + 'H' + W * .16 + 'V' + H * .4 + 'Q' + W * .16 + ' ' + H * .3 + ' ' + W * .24 + ' ' + H * .26 + 'Z" fill="' + v + '" stroke="rgba(0,0,0,.25)" stroke-width="' + W * .006 + '"/>';
      o += '<rect x="' + W * .16 + '" y="' + H * .7 + '" width="' + W * .68 + '" height="' + H * .05 + '" fill="#C9CED4"/><rect x="' + W * .16 + '" y="' + H * .82 + '" width="' + W * .68 + '" height="' + H * .05 + '" fill="#C9CED4"/>';
      return o + vestPrint(e, s, api, W, H);
    },
    confirm: PRINTS,
    photo: { scene: 'marshal-vests', bare: true, fit: 1, face: vestPrint, tint: function (s) { return s.vest === 'Orange' ? VEST.Orange : ''; } }
  });

  /* a run nobody typed is not an order: these open with an example in the picture too, and ask for the first and the last one (F.ask, products-10) */
  ['marshal-vests', 'club-stickers'].forEach(function (k) { F.ask(k, { from: 'your first number', to: 'your last number' }); });
  ['fleet-numbers', 'drive-stickers', 'vehicle-check-qr'].forEach(function (k) { F.ask(k, { from: 'your first fleet number', to: 'your last fleet number' }); });
  F.links('vehicle-check-qr'); F.links('drive-stickers', function (s) { return s.qr !== 'No QR' && !F.isCut(s); });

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
      ['Rooms, units and bays', 'bay-numbers', 'Doors, lockers, sheds, gates and parking bays'],
      ['Postboxes', 'postbox-labels', 'Number and name labels'],
      ['Hot desks', 'hot-desk-numbers', 'Desk numbers with a check-in QR code'],
      ['Seats and rows', 'seat-numbers', 'Halls, theatres and stands'],
      ['Office doors', 'door-name-signs', 'Room, name and role, classrooms too'],
      ['Floors and flats', 'wayfinding-signs', 'Floor numbers and left or right flat signs'],
      ['Fire doors', 'fire-door-tags', 'Numbered tags with an inspection QR code'],
      ['Warehouse racking', 'warehouse-locations', 'Aisle, bay and level labels']
    ]
  });
  VED.family('venue-qr', {
    name: 'QR signs for tables and machines', group: GB, ask: 'What should the code do?',
    facts: 'A QR code on every table or machine, with its number on the sticker · your colours, or your own design on the table codes',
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
