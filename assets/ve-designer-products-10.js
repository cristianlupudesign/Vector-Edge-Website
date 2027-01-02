/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 10: BUILDINGS AND VENUES
   Numbered sets for homes, blocks of flats, offices, schools,
   venues and warehouses. Built with VED.SET (products-9). On the
   hub they are one product, Building numbers and signs: the family
   is registered in products-12, once every member exists.
   Every one sells a single piece too: the "single" tier set starts
   at a one-off price (minEach) and drops steeply with quantity.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, F = VED.SET, T = F.T, RUN = F.RUN, LIST = F.LIST;
  var G = 'Buildings and venues';
  F.group(G, 'Signs and boards');
  VED.TIERS = VED.TIERS || {};
  VED.TIERS.single = [{ min: 1, mult: 1 }, { min: 2, mult: .7 }, { min: 5, mult: .5 }, { min: 10, mult: .38 }, { min: 25, mult: .3 }, { min: 50, mult: .24 }, { min: 100, mult: .19 }, { min: 250, mult: .15 }];
  var col = function (api, s, k, pal) { return api.colour(s[k], pal || 'print').hex; };
  var arrow = function (x, y, size, dir, fill) { return D.arrow(x, y, size, dir, fill); };
  /* the same few choices on every member, so the family feels like one product */
  var fontStep = function (v) { return { t: 'font', id: 'font', label: 'Font', v: v || 'Archivo Black' }; };
  var cornerStep = { t: 'chips', id: 'cor', label: 'Corners', v: 'Rounded', opts: ['Rounded', 'Square'], when: function (s) { return !F.isCut(s); } };
  var corners = function (s) { return s.cor === 'Square' ? 'square' : 'soft'; };
  /* What a page opens with is an example: it is in the picture until the customer types their own (demo, see the core), and every empty
     box asks for its answer, so nobody orders numbers they never typed. names = { step: its name in "Still to do: enter ..." } */
  F.ask = function (key, names) {
    var cfg = VED.products[key], check = cfg.check, run = {};
    cfg.steps.forEach(function (st) {
      if (!names[st.id]) { if (st.id === 'list') st.demo = st.demo || st.ph; return; }
      st.demo = st.v || st.ph; st.ph = st.ph || st.v; st.v = ''; st.req = true; st.reqName = names[st.id];
      if (/^(from|to)$/.test(st.id)) run[st.id] = st.demo;
    });
    /* an empty From or To asks for itself, so the run is not told off as well */
    cfg.check = function (s, api) { return check.call(this, Object.keys(run).some(function (k) { return !String(s[k]).trim(); }) ? Object.assign({}, s, run) : s, api); };
  };
  /* the same for floors, rows and bays: a box that is empty or breaks its rule says so itself, and the set keeps quiet */
  var hush = function (L, s) { return L.steps.some(function (st) { var v = String(s[st.id]).trim(); return /^(text|area)$/.test(st.t) && st.when(s) && (!v || !VED.ruleOk(st.rule, v, st)); }) ? [{ level: 'error', quiet: true, msg: 'Fill in the empty boxes.' }] : []; };
  var tooMany = function (L, n) { return n > L.max ? [{ level: 'warn', msg: 'This page counts up to ' + L.max + ' and yours comes to ' + n + '. Put the full number in the notes.' }] : []; };
  /* The link in the code on one piece: the one on its own line of the list, or else the page's link with its number added. Most booking
     and ordering systems give each table, desk or door a link of its own */
  var isLink = function (v) { return !!v && VED.ruleOk('url', v); };
  F.own = function (e) { return (e.c || []).slice(1).filter(isLink)[0] || ''; };
  F.word = function (e, i) { return isLink(e.c[i]) ? '' : e.c[i] || ''; };   /* the other columns, when a line went straight from its number to its link */
  F.codeOf = function (e, url) { return F.own(e) || F.link(url, e.c[0]); };
  F.links = function (key, on) {   /* on(s) = there is a code at all */
    var cfg = VED.products[key], props = cfg.props;
    cfg.props = function (s, api) { var p = props.call(this, s, api), E = this.list(s, api), n = on && !on(s) ? 0 : E.filter(F.own).length; if (n) p['QR codes'] = n === E.length ? 'Each one opens the link on its own line of the list' : String(s.url).trim() ? 'A line with its own link opens that one. The others open the link above with their own number added' : 'Only on the lines with a link, and they open that link'; return p; };
  };

  /* ---------- Floor and flat wayfinding signs ----------
     Per floor: a floor number sign, and a flats sign that says which flats are to the left and
     which to the right. Floors are set in order (lowest, top, flats per floor, how many on the
     left) or listed line by line. */
  var flatRange = function (a, b) { return a > b ? '' : a === b ? String(a) : a + '–' + b; };
  var floorName = function (n) { return n === 0 ? 'G' : String(n); };
  var wfGen = function (s, api) {
    if (s.how === LIST) return api.lines(s.list).map(function (l) { var p = l.split(/\s*[,;\t]\s*/); return [p[0] || '', p[1] || '', p[2] || '']; });
    var lo = parseInt(s.f0, 10), hi = parseInt(s.f1, 10), per = parseInt(s.per, 10), left = parseInt(s.left, 10), first = parseInt(s.first, 10), out = [], f;
    if ([lo, hi, per, left, first].some(isNaN) || per < 1 || hi - lo > 60) return [];
    hi = Math.max(lo, hi); left = Math.min(left, per);   /* check() says what is wrong: the picture still shows something */
    for (f = lo; f <= hi; f++) { var a = first + (f - lo) * per; out.push([floorName(f), flatRange(a, a + left - 1), flatRange(a + left, a + per - 1)]); }
    return out;
  };
  var orderOn = function (s) { return s.how !== LIST; };
  F.register('wayfinding-signs', {
    name: 'Floor and flat wayfinding signs', group: G, word: 'sign', tiers: 'single', minEach: 25,
    facts: 'A floor number for every stairwell and lift lobby, and a sign showing which flats are to the left and which to the right · set out floor by floor',
    tile: 'Floor numbers and left / right flat signs for blocks of flats',
    top: [{ t: 'info', html: 'Tall residential blocks in England need a floor number in every stairwell and lift lobby, and signs showing which flats are on that floor and which way to go, so firefighters can find them. We make exactly what you set here, so check the sizes against your fire risk assessment.' }],
    cut: { col: 'White', rate: .01, min: 18 },
    shapeWord: 'on a sign plate',
    list: {
      max: 61, gen: wfGen,
      say: function (e, s) {
        var way = function (f, side) { return f && (/^\w+$/.test(f) ? 'flat ' : 'flats ') + f + ' to the ' + side; };
        return ['Floor ' + e.c[0] + (s.types.indexOf('Flats this way') < 0 ? '' : ': ' + ([way(e.c[1], 'left'), way(e.c[2], 'right')].filter(Boolean).join(', ') || 'no flats'))];
      },
      steps: [
        { t: 'chips', id: 'how', free: true, label: 'Floors', v: 'Set out in order', opts: ['Set out in order', LIST] },
        { t: 'text', id: 'f0', label: 'Lowest floor', v: '0', max: 3, rule: 'int', lo: 0, hi: 60, when: orderOn, help: '0 is the ground floor and prints as G.' },
        { t: 'text', id: 'f1', label: 'Top floor', v: '5', max: 3, rule: 'int', lo: 0, hi: 60, when: orderOn },
        { t: 'text', id: 'per', label: 'Flats on each floor', v: '6', max: 3, rule: 'int', lo: 1, hi: 99, when: orderOn },
        { t: 'text', id: 'left', label: 'Of those, to the left of the stairs', v: '3', max: 3, rule: 'int', lo: 0, hi: 99, when: orderOn, help: 'The rest are to the right. Put all of them for a one-way sign.' },
        { t: 'text', id: 'first', label: 'First flat number on the lowest floor', v: '1', max: 4, rule: 'int', lo: 0, hi: 9999, when: orderOn },
        { t: 'area', id: 'list', label: 'Your floors', v: 'G, 1–3, 4–6\n1, 7–9, 10–12\n2, 13–15, 16–18', ph: 'G, 1–3, 4–6\n1, 7–9, 10–12', when: function (s) { return s.how === LIST; }, help: 'One floor per line: floor, flats to the left, flats to the right. Leave a side empty if there are none: 3, , 19–24.' },
        { t: 'info', html: function (s, api) { var E = wfGen(s, api); return E.length ? '<b>' + E.length + ' floor' + (E.length === 1 ? '' : 's') + '</b>: ' + E.slice(0, 4).map(function (e) { return api.esc('Floor ' + e[0] + ': ' + [e[1] ? '← flats ' + e[1] : '', e[2] ? 'flats ' + e[2] + ' →' : ''].filter(Boolean).join(', ')); }).join('<br>') + (E.length > 4 ? '<br>…' : '') : 'Nothing in this order yet. The price below is for the example in the picture.'; } }
      ],
      check: function (s, api) {
        var still = hush(this, s), n = function (k) { return String(s[k]).trim() ? +s[k] : NaN; };
        if (s.how === LIST) {
          if (still.length) return still;
          var bad = []; api.lines(s.list).forEach(function (l, i) { var p = l.split(/\s*[,;\t]\s*/); if (p.length > 3 || !VED.ruleOk('floor', p[0] || '') || (p[1] && !VED.ruleOk('range', p[1])) || (p[2] && !VED.ruleOk('range', p[2])) || (!p[1] && !p[2])) bad.push(i + 1); });
          return bad.length ? [{ level: 'error', msg: 'Check line' + (bad.length > 1 ? 's ' : ' ') + bad.slice(0, 5).join(', ') + ': floor (G, LG, B or a number), then flats to the left, then flats to the right, like “2, 13–15, 16–18”.' }] : [];
        }
        if (n('f1') < n('f0')) return [{ id: 'f1', level: 'error', msg: 'The top floor has to be the same as or above the lowest floor.' }];
        if (n('left') > n('per')) return [{ id: 'left', level: 'error', msg: 'There can’t be more flats on the left than on the whole floor.' }];
        return still;
      }
    },
    mid: [{ t: 'chips', id: 'types', label: 'Signs on each floor', multi: true, v: ['Floor number', 'Flats this way'], opts: ['Floor number', 'Flats this way'], help: 'One of each per floor. Need a second set for the lift lobby? Order the same floors again.' }, fontStep(), cornerStep],
    per: function (s) { return s.types.length; },
    sizes: { 'Standard': [300, 200] }, widths: { min: 15, max: 58, cm: true }, shape: corners,
    mats: { 'Aluminium composite 3 mm': [1, 'Rigid, screws or bonds to the wall'], 'Self-adhesive vinyl': [.6, 'For smooth painted walls'] },
    colours: [['bg', 'Background', 'Black'], ['ink', 'Text', 'White']],
    rate: .02,
    check: function (s) { return s.types.length ? [] : [{ level: 'error', msg: 'Pick at least one sign per floor.' }]; },
    note: function (s) { return s.types.join(' + ').toUpperCase() + ' PER FLOOR'; },
    /* the floor number and the flats are two signs, made and charged as two, so they are drawn as two: the first floor big, the second and the last small */
    scene: function (E, s, api, c) {
      var kinds = ['Floor number', 'Flats this way'].filter(function (k) { return s.types.indexOf(k) > -1; }), n = kinds.length || 1;
      var floor = function (e, x, y, w, h) {
        var d = c.dims(e), pw = Math.min(h * d[0] / d[1], (w - 14 * (n - 1)) / n), x0 = x - (pw * n + 14 * (n - 1)) / 2;
        return kinds.map(function (k, i) { return c.one(e, x0 + i * (pw + 14), y + (h - pw * d[1] / d[0]) / 2, pw, k); }).join('');
      };
      if (!E.length) return '';
      return floor(E[0], 300, 40, 552, E.length > 1 ? 180 : 300) + (E.length > 1 ? floor(E[1], E.length > 2 ? 158 : 300, 238, 264, 84) : '') + (E.length > 2 ? floor(E[E.length - 1], 442, 238, 264, 84) : '') + (E.length > 3 ? D.note('· ' + (E.length - 3) + ' MORE FLOOR' + (E.length > 4 ? 'S' : '') + ' IN BETWEEN ·', 342, c.light) : '');
    },
    face: function (e, s, api, W, H, only) {
      var ink = F.ink(s, api, 'ink'), fl = e.c[0] || 'G', word = /^g$/i.test(fl) ? 'GROUND FLOOR' : /^lg$/i.test(fl) ? 'LOWER GROUND' : /^b/i.test(fl) ? 'BASEMENT' : 'FLOOR', o = '';
      var num = typeof only === 'string' ? only === 'Floor number' : s.types.indexOf('Floor number') > -1, flats = !num, top = num ? H : 0;
      if (num) o += T(W * .32, top * .5, word, W * .5, top * .12, ink, s.font) + T(W * .76, top * .5, /^g$/i.test(fl) ? 'G' : fl.toUpperCase(), W * .36, top * .6, ink, s.font);
      if (flats) {
        var y0 = top, h = H - y0, say = function (f) { return (/^\w+$/.test(f) ? 'FLAT ' : 'FLATS ') + f; }, rows = [e.c[1] ? ['Left', say(e.c[1])] : null, e.c[2] ? ['Right', say(e.c[2])] : null].filter(Boolean), rh = h / Math.max(1, rows.length);
        rows.forEach(function (r, i) {
          var cy = y0 + rh * (i + .5), L = r[0] === 'Left';
          o += arrow(W * (L ? .12 : .88), cy, Math.min(rh * .5, W * .13), r[0], ink) + T(W * (L ? .56 : .44), cy, r[1], W * .66, Math.min(rh * .32, H * .16), ink, s.font);
        });
        if (!rows.length) o += T(W / 2, y0 + h / 2, 'NO FLATS', W * .6, h * .2, ink, 'Barlow');
      }
      return o;
    }
  });
  F.ask('wayfinding-signs', { f0: 'the lowest floor', f1: 'the top floor', per: 'how many flats each floor has', left: 'how many of them are to the left', first: 'the first flat number', list: 'your floors, one on each line' });

  /* ---------- Door numbers: on a printed plate, or just the numbers in cut vinyl ----------
     The door is only there to judge the look: its colour is a preview choice, the plate is the
     product. A door is about 838 mm wide, so the number sits on it at its real size. */
  var DOOR = { 'White door': '#F2F4F7', 'Black door': '#1C2128', 'Grey door': '#6B7280', 'Oak door': '#A47B4F', 'Blue door': '#1F3B5C', 'Red door': '#8E1B22' };
  var DOORMM = 838;
  var longest = function (E) { return E.reduce(function (a, e) { var t = e.c[0] || ''; return t.length > a.length ? t : a; }, '') || '12'; };
  var doorAt = function (x, y, w, h, hex) {
    var line = D.lum(hex) > 150 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.14)', m = w * .09, pw = (w - m * 3) / 2, panel = function (px, py, ph) { return '<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" fill="none" stroke="' + line + '" stroke-width="2"/>'; };
    return '<rect x="' + (x - w * .06) + '" y="' + y + '" width="' + w * 1.12 + '" height="' + h + '" fill="#DDE1E6"/><rect x="' + x + '" y="' + (y + h * .02) + '" width="' + w + '" height="' + h * .98 + '" fill="' + hex + '" stroke="rgba(0,0,0,.35)"/>' +
      panel(x + m, y + h * .07, h * .14) + panel(x + m * 2 + pw, y + h * .07, h * .14) + panel(x + m, y + h * .58, h * .42) + panel(x + m * 2 + pw, y + h * .58, h * .42) +
      '<circle cx="' + (x + w * .93) + '" cy="' + (y + h * .5) + '" r="' + w * .022 + '" fill="#B89D5C"/>';
  };
  F.register('flat-door-numbers', {
    name: 'Door numbers', group: G, word: 'number', tiers: 'single', minEach: 6,
    facts: 'Door numbers for one front door or a whole block · on a printed plate, or just the numbers in cut vinyl · gold, silver, black or white · see them on your door colour',
    tile: 'Door numbers on a plate or cut vinyl: one door or a whole block',
    cut: { cut: true, col: 'Gold Metallic', names: ['Number plate', 'Just the numbers'], subs: ['A printed plate, in a colour you pick', 'Cut vinyl, your door shows around them'], tags: ['NUMBER PLATE', 'JUST THE NUMBERS'], help: 'Number plate: the number printed on a plate of its own, which you fix to the door. Just the numbers: cut from one colour of vinyl, with nothing around them.' },
    list: { modes: [RUN, LIST], cols: ['Number'], rules: ['num'], prePh: 'FLAT ', n0: '1', nn: '1', ph: '1\n2\n3A\n3B' },
    mid: [
      { t: 'size', id: 'h', label: 'Number height', fields: [{ k: 'h', l: 'Height', v: 8, min: 3, max: 30, why: 'the tallest door number we sell online' }] },
      fontStep('Montserrat'),
      { t: 'chips', id: 'pshape', label: 'Plate shape', v: 'Rounded', opts: ['Rounded', 'Square', 'Oval'], when: function (s) { return !F.isCut(s); } }
    ],
    mats: { 'Printed vinyl plate': [1, 'Sticks straight onto the door'], 'Aluminium composite 3 mm': [1.4, 'Rigid plate, screws or bonds on'] },
    colours: [['bg', 'Plate colour', 'White'], ['ink', 'Number colour', 'Black']],
    end: [{ t: 'chips', id: 'door', label: 'Your door colour', v: 'Black door', opts: Object.keys(DOOR), row: false, help: 'Only for this preview, so you can see how it looks on your door. The door is not part of the order.' }],
    dims: function (s, api) { var run = D.runCm(longest(F.entries(this, s, api)), s.font, s.h_h) * 10, h = s.h_h * 10; return F.isCut(s) ? [Math.max(run, h * .6), h] : [run + h * 1.2, h * 1.8]; },
    shape: function (s) { return s.pshape === 'Oval' ? 'circle' : s.pshape === 'Square' ? 'square' : 'soft'; },
    light: function (s) { return D.isLight(DOOR[s.door]); }, shadow: true,
    unit: function (s, api) {
      if (F.isCut(s)) return Math.max(9, D.runCm(longest(F.entries(this, s, api)), s.font, s.h_h) * s.h_h * .03) * (api.colour(s.cutcol, 'oracal').premium ? 1.5 : 1);
      var d = this.dims(s, api); return Math.max(6, d[0] * d[1] / 100 * .02) * (this.mats[s.mat] || [1])[0];
    },
    sizeText: function (s, api) { var d = this.dims(s, api); return s.h_h * 10 + ' mm tall' + (F.isCut(s) ? '' : ', plate ' + Math.round(d[0]) + ' × ' + Math.round(d[1]) + ' mm'); },
    props: function (s) { return { 'Height (mm)': s.h_h * 10, Font: s.font, 'Plate shape': F.isCut(s) ? '' : s.pshape, 'Door colour (preview only)': s.door }; },
    face: function (e, s, api, W, H) { return T(W / 2, H / 2, e.c[0] || '12', F.isCut(s) ? W : W * .82, s.h_h * 10, F.ink(s, api, 'ink'), s.font); },
    /* one big door, and the second and last of a run on two small ones beside it */
    scene: function (E, s, api, c) {
      var hex = DOOR[s.door], door = function (e, x, y, w, h, k, i) { var d = c.dims(e), pw = Math.min(d[0] * k, w * .84, h * .7 * d[0] / d[1]), ph = d[1] * pw / d[0]; return doorAt(x, y, w, h, hex) + c.one(e, x + w / 2 - pw / 2, y + h * .36 - ph / 2, pw, i); };
      var big = 330, out = door(E[0], E.length > 1 ? 66 : 135, 38, big, 328, big / DOORMM, 0);
      if (E.length > 1) out += door(E[1], 432, 38, 130, 160, .25, 1);
      if (E.length > 2) out += door(E[E.length - 1], 432, 206, 130, 160, .25, E.length - 1);
      return out;
    }
  });
  F.ask('flat-door-numbers', { from: 'your first number', to: 'your last number' });

  /* ---------- Postbox labels ---------- */
  F.register('postbox-labels', {
    name: 'Postbox labels', group: G, word: 'label', tiers: 'single', minEach: 8,
    facts: 'A neat number and name label for your postbox, or a matching set for the whole block, from your list',
    tile: 'Number and name labels for postboxes',
    list: { modes: [LIST, RUN], cols: ['Flat', 'Name'], rules: ['code', 'name'], need: [true, false], ph: 'Flat 1, Smith', prePh: 'FLAT ', n0: '1', nn: '1', sample: [['Flat 1', 'Smith'], ['Flat 2', 'Patel'], ['Flat 3A', 'Nowak']] },
    mid: [fontStep('Barlow'), cornerStep],
    sizes: { 'Standard': [80, 25] }, widths: { min: 50, max: 150 }, shape: corners,
    mats: { 'Vinyl label': [1, 'Everyday'], 'Brushed silver-look polyester': [1.3, 'Looks like a metal plate'] },
    colours: [['acc', 'Number block', 'Navy'], ['ink', 'Name text', 'Black', 'print', null, ['Black', 'Navy', 'Black']]],
    cut: { col: 'Silver Metallic', rate: .015, min: 6, withText: 'A printed label with a colour number block', noText: 'Just the number and name, cut from one colour of vinyl' },
    bg: function (s) { return s.mat === 'Vinyl label' ? '#FFFFFF' : '#C9CED4'; },
    rate: .05,
    face: function (e, s, api, W, H) {
      var acc = col(api, s, 'acc'), n = (e.c[0] || 'Flat 1').replace(/^flat\s*/i, '');
      if (F.isCut(s)) { var ink = F.ink(s, api), nm = e.c[1] || ''; return nm ? T(W * .2, H / 2, n, W * .34, H * .62, ink, s.font) + T(W * .66, H / 2, nm, W * .6, H * .4, ink, s.font) : T(W / 2, H / 2, n, W * .9, H * .66, ink, s.font); }
      return '<rect width="' + W * .3 + '" height="' + H + '" fill="' + acc + '"/>' + T(W * .15, H / 2, n, W * .24, H * .5, F.inkOn(acc), s.font) + T(W * .64, H / 2, e.c[1] || '', W * .62, H * .38, col(api, s, 'ink'), s.font);
    }
  });
  F.ask('postbox-labels', { from: 'your first flat', to: 'your last flat' });

  /* ---------- Fire door ID tags ---------- */
  F.register('fire-door-tags', {
    name: 'Fire door ID tags', group: G, word: 'tag', tiers: 'single', minEach: 6,
    facts: 'A numbered tag for each fire door · door ID, location and a QR code to its inspection record',
    tile: 'Numbered fire door tags with an inspection QR',
    top: [
      { t: 'text', id: 'url', label: 'Inspection record link', opt: true, row: false, v: '', max: 200, ph: 'https://yourapp.co.uk/doors', rule: 'url', help: 'The door ID is printed on every tag. The code also adds it to the link (…`?id=FD-014`), which only helps if your app reads it. Does each door have its own link? Put those in your list. No link, no QR code.' },
      { t: 'text', id: 'biz', label: 'Inspected by', opt: true, v: '', max: 30, ph: 'Bright Fire Doors Ltd' },
      { t: 'text', id: 'head', label: 'Heading', v: 'FIRE DOOR · KEEP SHUT', max: 28 }
    ],
    list: { modes: [RUN, LIST], cols: ['Door ID', 'Location', 'Link'], rules: ['code', null, 'url'], need: [true, false, false], listHelp: 'One door per line: its ID, then the location and a link of its own if it has them, with commas between.', pre: 'FD-', prePh: 'FD-', n0: '001', nn: '10', ph: 'FD-001, Ground floor lobby\nFD-002, Stair A level 1', sample: [['FD-001', 'Ground floor lobby', 'https://yourapp.co.uk/doors/7f3a'], ['FD-002', 'Stair A level 1', ''], ['FD-003', 'Plant room', '']] },
    sizes: { 'Standard': [70, 40] }, widths: { min: 50, max: 120 },
    mats: { 'Tamper-evident vinyl': [1, 'Breaks up if anyone peels it off'], 'Polyester': [.9, 'Tough, wipe clean'] },
    colours: [['acc', 'Band colour', 'Signal Red']],
    bg: function () { return '#FFFFFF'; }, rate: .07, codes: function (s) { return s.url; },
    face: function (e, s, api, W, H) {
      var q = F.codeOf(e, s.url), qs = Math.min(H * .6, W * .34), qx = W - qs - H * .06, tw = q ? qx - W * .06 : W * .9, cx = q ? W * .04 + tw / 2 : W / 2, acc = col(api, s, 'acc');
      var band = F.band(s.head, W, H * .24, H, acc), up = band ? 0 : -H * .11;   /* no heading: the rest sits in the middle */
      return band + T(W / 2, H * .12, s.head, W * .9, H * .1, F.inkOn(acc), 'Archivo Black') +
        F.rows([[.48, .2, e.c[0] || 'FD-001', 'Archivo Black', '#111418'], [.7, .08, F.word(e, 1)], [.86, .07, s.biz]], cx, tw, up, H, '#4A4F54') +
        (q ? F.qr(qx, H * .3 + up, qs, q) : '');
    }
  });
  F.ask('fire-door-tags', { from: 'your first door ID', to: 'your last door ID' });
  F.links('fire-door-tags');

  /* ---------- Hot desk numbers ---------- */
  var OWNLINE = 'My own text';
  var deskQR = function (s) { return F.isCut(s) ? '' : String(s.url).trim(); }, deskCode = function (e, s) { return F.isCut(s) ? '' : F.codeOf(e, s.url); };
  var coded = function (s, api) { return !!deskQR(s) || (!F.isCut(s) && VED.products['hot-desk-numbers'].list(s, api).some(F.own)); };
  /* the line under the code: their own words, or the Area from their list when there's no code */
  var deskLine = function (e, s) { var own = String(s.own || '').trim(); if (deskCode(e, s)) return s.cta === 'None' ? '' : s.cta === OWNLINE ? own : s.cta.toUpperCase(); return own || F.word(e, 1); };
  F.register('hot-desk-numbers', {
    name: 'Hot desk numbers', group: G, word: 'sticker', tiers: 'single', minEach: 6,
    facts: 'Desk numbers with a check-in QR code for your booking app · your own line of text under it · removable vinyl, made to peel off cleanly',
    tile: 'Desk numbers with check-in QR codes',
    top: [
      { t: 'text', id: 'url', label: 'Booking or check-in link', opt: true, row: false, when: function (s) { return !F.isCut(s); }, v: '', max: 200, ph: 'https://app.deskbooking.com/checkin', rule: 'url', help: 'The desk number is printed on every sticker. The code also adds it to the link (…`?id=D-14`), which only helps if your booking app reads it. Does each desk have its own link? Put those in your list. No link, no QR code.' },
      { t: 'chips', id: 'cta', label: 'Line under the code', v: 'Scan to check in', opts: ['Scan to check in', 'Scan to book', OWNLINE, 'None'], when: coded },
      { t: 'text', id: 'own', label: 'Your line of text', opt: true, v: '', max: 30, ph: 'Bright Build · Floor 2', when: function (s, api) { return !coded(s, api) || s.cta === OWNLINE; }, help: 'Printed under the number on every sticker.' }
    ],
    list: { modes: [RUN, LIST], cols: ['Desk', 'Area', 'Link'], rules: ['code', null, 'url'], need: [true, false, false], listHelp: 'One desk per line: its number, then the area and a link of its own if it has them, with commas between.', pre: 'D-', prePh: 'D-', n0: '01', nn: '10', ph: 'D-01, North\nD-02, North\nQ-01, Quiet room' },
    mid: [fontStep()],
    sizes: { 'Square': [70, 70], 'Strip': [150, 50] }, widths: { min: 50, max: 200 },
    mats: { 'Removable vinyl': [1, 'Made to peel off cleanly'], 'Matt laminate': [1.1, 'Anti-glare, wipe clean'] },
    colours: [['bg', 'Background', 'Navy'], ['ink', 'Text', 'White']],
    cut: { col: 'White', rate: .02, min: 4, noText: 'Just the desk number, cut from one colour of vinyl, no QR code' },
    rate: .03, codes: deskQR,
    face: function (e, s, api, W, H) {
      var ink = F.ink(s, api, 'ink'), q = deskCode(e, s), id = e.c[0] || 'D-01', line = deskLine(e, s);
      if (W > H * 2) { var qs = H * .78, qx = W - qs - H * .11, tw = q ? qx - W * .05 : W * .9, cx = q ? W * .03 + tw / 2 : W / 2; return T(cx, H * (line ? .42 : .5), id, tw, H * .42, ink, s.font) + T(cx, H * .82, line, tw, H * .1, ink, 'Barlow') + (q ? F.qr(qx, H * .11, qs, q) : ''); }
      if (!q) return F.rows([[.18, .08, 'DESK'], [.52, .32, id, s.font], [.85, .07, line]], W / 2, W * .86, 0, H, ink);
      return T(W / 2, H * .16, id, W * .86, H * .16, ink, s.font) + F.qr(W * .25, H * .3, W * .5, q) + T(W / 2, H * .9, line, W * .86, H * .06, ink, 'Barlow');
    }
  });
  F.ask('hot-desk-numbers', { from: 'your first desk number', to: 'your last desk number' });
  F.links('hot-desk-numbers');

  /* ---------- Office and classroom door stickers (printed only) ----------
     Words above lines that all have a number are read as a heading and left out (products 9). Here they can be a door, Reception above
     Meeting Room 1, so the list is read with one more line that has no number, and that line is taken off again. */
  var entries = F.entries;
  F.entries = function (o, s, api) {
    if (!o.list || !o.list.rooms) return entries(o, s, api);
    var E = entries(o, s, Object.assign({}, api, { lines: function (t) { return api.lines(t).concat('END'); } }));
    return E.length && E[E.length - 1].c[0] === 'END' ? E.slice(0, -1) : E;
  };
  F.register('door-name-signs', {
    name: 'Office and classroom door stickers', group: G, word: 'sticker', tiers: 'single', minEach: 12,
    facts: 'Printed door stickers with the room, and a name and a role if you want them · one door or the whole building, from your staff list',
    tile: 'Printed door stickers: room, name and role',
    list: { rooms: true, modes: [LIST], label: 'Your doors', cols: ['Room', 'Name', 'Role'], rules: ['room', null, null], need: [true, false, false], ph: 'G12, Mrs A Khan, Year 3', listHelp: 'One door per line: the room, then a name and a role if you want them. A room on its own is fine, like Reception. Copy it straight from your staff list.', sample: [['G12', 'Mrs A Khan', 'Year 3'], ['G14', 'Mr D Lewis', 'Year 4'], ['Reception', '', '']] },
    mid: [fontStep(), cornerStep],
    sizes: { 'Long strip': [300, 100], 'Square': [200, 200], 'A5 landscape': [210, 148, 'fixed'] }, widths: { min: 10, max: 58, cm: true }, shape: corners,
    mats: { 'Printed vinyl sticker': [1, 'Sticks straight to the door, or to a sign you already have'] },
    colours: [['acc', 'Room block', 'Navy'], ['ink', 'Name text', 'Black', 'print', null, ['Black', 'Navy', 'Black']]],
    bg: function () { return '#FFFFFF'; }, rate: .014,
    /* a sticker that is all room block would sink into the navy ground */
    light: function (s, api) { return D.isLight(col(api, s, 'acc')) && F.entries(this, s, api).some(function (e) { return !e.c[1] && !e.c[2]; }) ? true : null; },
    face: function (e, s, api, W, H) {
      /* an empty page shows the example. A door of theirs never gets a name they didn't type: a room on its own takes the whole sticker */
      var c = e.c.length ? e.c : ['G12', 'Mrs A Khan', 'Year 3'], name = c[1] || c[2], id = 'vedrm' + Math.round(W) + 'x' + Math.round(H) + (s.cor === 'Square' ? 's' : '');
      var acc = col(api, s, 'acc'), tall = H > W * .6, bw = !name || tall ? W : W * .3, bh = name && tall ? H * .36 : H, o = '<clipPath id="' + id + '"><rect width="' + W + '" height="' + H + '" rx="' + (s.cor === 'Square' ? 0 : Math.min(W, H) * .04) + '"/></clipPath><rect width="' + bw + '" height="' + bh + '" fill="' + acc + '" clip-path="url(#' + id + ')"/>';
      /* the room goes over two or three lines where that makes it bigger */
      var z = VED.lay([[String(c[0] || ''), 1]], bw * (name ? .8 : .86), bh * (name ? .64 : .76), s.font), px = Math.min(z.px, bh * .4 / D.cap(s.font));
      o += (z.rows || []).map(function (r) { return D.text(bw / 2, +(bh / 2 + (r[2] - z.h / z.px / 2) * px).toFixed(2), r[0], +px.toFixed(3), F.inkOn(acc), s.font); }).join('');
      var x = tall ? 0 : bw, y = tall ? bh : 0, w = W - x, h = H - y, cx = x + w / 2;
      return name ? o + F.rows([[.42, .18, name, s.font], [.68, .09, c[1] && c[2]]], cx, w * .82, y, h, col(api, s, 'ink')) : o;
    }
  });

  /* ---------- Seat and row numbers ---------- */
  var seatGen = function (s, api) {
    if (s.how === LIST) return api.lines(s.list).map(function (l) { var m = l.match(/^\s*([A-Za-z]{1,3})\s*-?\s*(\d{1,4})\s*$/); return m ? [m[1].toUpperCase() + m[2], m[1].toUpperCase(), m[2]] : [l, '', '']; });
    if (!VED.ruleOk('ranges', s.rows) || !VED.ruleOk('ranges', s.seats)) return [];
    var out = []; F.range(s.rows).forEach(function (r) { F.range(s.seats).forEach(function (n) { out.push([r + n, r, n]); }); }); return out;
  };
  F.register('seat-numbers', {
    name: 'Seat and row numbers', group: G, word: 'seat label', tiers: 'single', minEach: 4,
    facts: 'Row letter and seat number for every seat in a theatre, hall, church or stand · set the rows and seats, or paste your seating plan',
    tile: 'Row and seat labels for halls, theatres and stands',
    list: {
      max: 3000, gen: seatGen,
      steps: [
        { t: 'chips', id: 'how', free: true, label: 'Seats', v: 'Rows and seats', opts: ['Rows and seats', LIST] },
        { t: 'text', id: 'rows', label: 'Rows', v: 'A-H', max: 40, rule: 'ranges', when: function (s) { return s.how !== LIST; }, help: 'Like A-H, or A-K, M, N to skip a letter.' },
        { t: 'text', id: 'seats', label: 'Seats in each row', v: '1-20', max: 40, rule: 'ranges', when: function (s) { return s.how !== LIST; }, help: 'Like 1-20, or 101-124.' },
        { t: 'area', id: 'list', label: 'Your seats', v: '', ph: 'A1\nA2\nB14', when: function (s) { return s.how === LIST; }, help: 'One seat per line: row letters then the number, like `C12`.' },
        { t: 'info', html: function (s, api) { var E = seatGen(s, api); return E.length ? '<b>' + E.length + ' seat label' + (E.length === 1 ? '' : 's') + '</b>: ' + api.esc(E[0][0]) + (E.length > 1 ? ' to ' + api.esc(E[E.length - 1][0]) : '') + '.' : 'Nothing in this order yet. The price below is for the example in the picture.'; } }
      ],
      check: function (s, api) {
        var still = hush(this, s); if (still.length) return still;
        var bad = []; if (s.how === LIST) api.lines(s.list).forEach(function (l, i) { if (!VED.ruleOk('seat', l)) bad.push(i + 1); });
        return bad.length ? [{ level: 'error', msg: 'Check line' + (bad.length > 1 ? 's ' : ' ') + bad.slice(0, 5).join(', ') + '. Write a seat as its row letters and then its number, like C12.' }] : tooMany(this, seatGen(s, api).length);
      }
    },
    mid: [fontStep()],
    sizes: { 'Rectangle': [70, 40], 'Round': [50, 50] }, widths: { min: 30, max: 120 },
    mats: { 'Vinyl label': [1, 'For seat backs and arms'] },
    colours: [['bg', 'Background', 'Navy'], ['ink', 'Text', 'White']],
    shape: function (s) { return /^Round/.test(s.size) ? 'circle' : 'round'; },
    cut: { col: 'White', rate: .02, min: 3, noText: 'Just the row and seat number, cut from one colour of vinyl' },
    rate: .05,
    face: function (e, s, api, W, H) { var ink = F.ink(s, api, 'ink'), r = /^Round/.test(s.size) && !F.isCut(s); return T(W / 2, H * .27, 'ROW ' + (e.c[1] || 'A'), W * (r ? .5 : .7), H * .12, ink, 'Barlow') + T(W / 2, H * .62, e.c[2] || '1', W * (r ? .6 : .8), H * .36, ink, s.font); }
  });
  F.ask('seat-numbers', { rows: 'your rows', seats: 'the seats in each row', list: 'your seats, one on each line' });

  /* ---------- Warehouse location labels ---------- */
  var LEVEL = ['#C8102E', '#005CB9', '#008752', '#F58220', '#6F2C91', '#E0B400', '#4A4F54'];
  var whGen = function (s, api) {
    if (s.how === LIST) return api.lines(s.list).map(function (l) { return [l.trim(), '', '', '']; });
    if (!['aisles', 'bays', 'levels'].every(function (k) { return VED.ruleOk('ranges', s[k]); })) return [];
    var sep = s.sep === 'No separator' ? '' : s.sep, out = [];
    F.range(s.aisles).forEach(function (a) { F.range(s.bays).forEach(function (b) { F.range(s.levels).forEach(function (v) { out.push([a + sep + b + sep + v, a, b, v]); }); }); });
    return out;
  };
  var bars = function (x, y, w, h, t) { var c = VED.code128(t), k, o = ''; if (!c) return ''; k = w / c.mods; c.bars.forEach(function (b) { o += '<rect x="' + (x + b[0] * k).toFixed(3) + '" y="' + y + '" width="' + (b[1] * k).toFixed(3) + '" height="' + h + '" fill="#111418"/>'; }); return o; };
  var whOn = function (s) { return s.how !== LIST; };
  F.register('warehouse-locations', {
    name: 'Warehouse location labels', group: G, word: 'label', tiers: 'single', minEach: 4,
    facts: 'Aisle, bay and level labels for racking and shelving · set the ranges and every code is made · barcode or QR, colour by level, arrows up or down',
    tile: 'Racking labels: aisle, bay and level, with barcodes',
    list: {
      max: 3000, gen: whGen,
      steps: [
        { t: 'chips', id: 'how', free: true, label: 'Locations', v: 'Aisles, bays and levels', opts: ['Aisles, bays and levels', LIST] },
        { t: 'text', id: 'aisles', code: true, label: 'Aisles', v: 'A-D', max: 40, rule: 'ranges', when: whOn },
        { t: 'text', id: 'bays', code: true, label: 'Bays', v: '01-12', max: 40, rule: 'ranges', when: whOn },
        { t: 'text', id: 'levels', code: true, label: 'Levels', v: '1-4', max: 40, rule: 'ranges', when: whOn, help: 'Ranges like A-D or 01-12; commas for gaps (A-H, K).' },
        { t: 'chips', id: 'sep', label: 'Between the parts', v: '-', opts: ['-', '.', '/', 'No separator'], when: whOn },
        { t: 'area', id: 'list', code: true, label: 'Your location codes', v: '', ph: 'A-01-1\nA-01-2\nB-14-3', when: function (s) { return s.how === LIST; }, help: 'One code per line, exactly as your stock system has them.' },
        { t: 'info', html: function (s, api) { var E = whGen(s, api); return E.length ? '<b>' + E.length + ' label' + (E.length === 1 ? '' : 's') + '</b>: <span class="ved-code">' + api.esc(E[0][0]) + (E.length > 1 ? ' to ' + api.esc(E[E.length - 1][0]) : '') + '</span>.' : 'Nothing in this order yet. The price below is for the example in the picture.'; } }
      ],
      check: function (s, api) {
        var still = hush(this, s); if (still.length) return still;
        var bad = []; if (s.how === LIST) api.lines(s.list).forEach(function (l, i) { if (!VED.ruleOk('code', l)) bad.push(i + 1); });
        return bad.length ? [{ level: 'error', msg: 'Check line' + (bad.length > 1 ? 's ' : ' ') + bad.slice(0, 5).join(', ') + '. A code is letters, numbers, dashes, slashes or dots, up to 12 characters.' }] : tooMany(this, whGen(s, api).length);
      }
    },
    mid: [
      { t: 'chips', id: 'code', label: 'Scannable code', v: 'Barcode', opts: ['Barcode', 'QR code', 'None'], help: 'Each label gets its own code, made from its location. Long codes on small labels can get too fine to scan, so test one first.' },
      { t: 'chips', id: 'arrow', label: 'Arrow', v: 'No arrow', opts: ['No arrow', 'Up', 'Down'], help: 'Points to the shelf the label belongs to.' },
      { t: 'chips', id: 'lv', label: 'Colour', v: 'Colour by level', opts: ['Colour by level', 'One colour'] },
      fontStep()
    ],
    sizes: { 'Standard': [100, 50], 'Long': [150, 50], 'Tall': [100, 75] }, widths: { min: 60, max: 300 },
    mats: { 'Racking label vinyl': [1, 'For clean, smooth steel. On powder coat, try one first'] },
    colours: [['acc', 'Colour', 'Navy', 'print', function (s) { return s.lv === 'One colour'; }]],
    bg: function () { return '#FFFFFF'; }, rate: .02,
    face: function (e, s, api, W, H) {
      var li = s.how === LIST ? -1 : F.range(s.levels).indexOf(e.c[3]), c = s.lv === 'One colour' || li < 0 ? col(api, s, 'acc') : LEVEL[li % LEVEL.length], bw = H * .55, o = '<rect width="' + bw + '" height="' + H + '" fill="' + c + '"/>';
      o += s.arrow === 'No arrow' ? T(bw / 2, H / 2, e.c[3] || '', bw * .7, H * .4, '#FFFFFF', s.font) : arrow(bw / 2, H / 2, bw * .7, s.arrow, '#FFFFFF');
      var x = bw + H * .08, w = W - x - H * .08, q = s.code === 'QR code', qs = H * .8;
      o += T(x + (q ? w - qs - H * .06 : w) / 2, H * (s.code === 'Barcode' ? .32 : .5), e.c[0] || 'A-01-1', q ? w - qs - H * .1 : w, H * .26, '#111418', s.font);
      if (s.code === 'Barcode') o += bars(x, H * .56, w, H * .32, e.c[0]);
      if (q) o += F.qr(W - qs - H * .1, H * .1, qs, e.c[0]);
      return o;
    }
  });
  F.ask('warehouse-locations', { aisles: 'your aisles', bays: 'the bays in each aisle', levels: 'the levels in each bay', list: 'your location codes, one on each line' });

  /* ---------- Room, locker and unit numbers ---------- */
  F.register('bay-numbers', {
    name: 'Room, locker and unit numbers', group: G, word: 'number', tiers: 'single', minEach: 10,
    facts: 'Numbers for rooms, lockers, storage units, sheds and gates · printed on a sign or cut as vinyl numbers with no background · one or a whole run',
    tile: 'Room, locker and storage unit numbers',
    top: [{ t: 'cards', id: 'type', label: 'Where it goes', v: 'Wall or post', row: false, opts: [['Wall or post'], ['Door or locker']] }],
    cut: { col: 'Black', rate: .012, min: 6 },
    shapeWord: 'on a square or round plate',
    list: { modes: [RUN, LIST], cols: ['Number', 'Line under it'], rules: ['num'], need: [true, false], n0: '1', nn: '1', prePh: 'UNIT ', ph: '1, OFFICE\n2, STORE\n3, PLANT ROOM' },
    mid: [{ t: 'text', id: 'line2', label: 'Line under every number', opt: true, v: '', max: 20, ph: 'PRIVATE', help: 'Or give each one its own line in your list.' }, fontStep()],
    sizes: { 'Square': [300, 300], 'Round': [100, 100], 'Rectangle': [300, 150] }, widths: { min: 5, max: 58, cm: true, step: .5 },
    mats: { 'Outdoor vinyl': [1, 'Walls, posts and doors'], 'Aluminium composite': [1.6, 'Rigid sign, screws on'] },
    colours: [['bg', 'Background', 'White'], ['ink', 'Text', 'Black']],
    shape: function (s) { return /^Round/.test(s.size) ? 'circle' : 'soft'; },
    onSet: function (k, s) { if (k === 'type') { s.size = s.type === 'Wall or post' ? 'Square' : 'Round'; s.sz_w = s.type === 'Wall or post' ? 30 : 7.5; } },
    rate: .01,
    face: function (e, s, api, W, H) {
      var ink = F.ink(s, api, 'ink'), r = /^Round/.test(s.size) && !F.isCut(s), sub = e.c[1] || s.line2, n = String(e.c[0] || '1').replace(/^unit\s*/i, '');
      return T(W / 2, H * (sub ? .44 : .5), n, W * (r ? .62 : .8), H * (sub ? .36 : .46), ink, s.font) + (sub ? T(W / 2, H * .75, sub.toUpperCase(), W * (r ? .56 : .8), H * .09, ink, 'Barlow') : '');
    }
  });
  F.ask('bay-numbers', { from: 'your first number', to: 'your last number' });
})(window.VED);
