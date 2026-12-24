/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 14: CHEVRONS AND GLOW
   Rear chevron kits made for each vehicle, and glow-in-the-dark
   markers cut in-house.
   PRICING: see the comment at the top of sections/ve-designer.liquid.
   This file reaches every visitor's browser, so nothing about cost
   goes in it.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, SPELL = VED.steps.SPELL;

  /* ================================================================
     1. REAR CHEVRON KITS
     Made for each vehicle, so no custom sizes. "My vehicle isn't listed"
     goes to a quote (quoteOnly).
     ================================================================ */
  var GF = 'Delivery and fleet';
  var NOT = 'My vehicle isn’t listed';
  /* make: model|years|band|code|yy|fits;... Part number = CH8 or CHV-code-fit+kit-yy+P or E+A.
     fit = roof (1, 2, 3, N none) + rear doors (B barn, T tailgate, N none). */
  var KITS = {
    'Citroën': 'Berlingo|2003-2012|c|CT1|03|1B;Berlingo|2008+|c|CT1|08|1B;Dispatch|2007-2016|b|CT2|07|1B;Dispatch|2016+|b|CT2|16|1B 1T;Nemo|2008-2017|c|CT3|08|1B;Relay|2006+|a|CT4|06|3B 2B 1B',
    'Dacia': 'Duster|2010-2017|d|DC1|10|NN;Duster|2018+|d|DC1|18|NN;Duster|2023+|d|DC1|23|NN',
    'Fiat': 'Doblo|2010-2022|c|FT1|10|1B;Doblo|2023+|c|FT1|23|1B;Ducato|2006+|a|FT2|06|3B 2B 1B;Fiorino|2008+|c|FT3|08|1B;Scudo|2023+|b|FT4|23|1B 1T;Talento|2001-2014|b|FT5|01|1B;Talento|2015-2022|b|FT5|15|1B',
    'Ford': 'Fiesta|2008-2018|d|FD3|08|NN;Fiesta|2018-2023|d|FD3|18|NN;Focus Estate|2011-2018|d|FD4|11|NN;Focus Estate|2018-2023|d|FD4|18|NN;Kuga|2017-2020|d|FD5|17|NN;Kuga|2020+|d|FD5|20|NN;Ranger|2005-2011|d|FD6|05|NN;Ranger|2012-2022|d|FD6|12|NN;Ranger|2023+|d|FD6|23|NN;Transit|2006-2014|a|FD7|06|3B 2B 1B;Transit|2014+|a|FD7|14|3B 2B;Transit Connect|2013-2023|c|FD0|13|1B;Transit Courier|2014+|c|FD1|14|1B;Transit Custom|2012-2023|b|FD2|12|2B 1B 1T;Transit Custom|2023+|b|FD2|23|1B',
    'Hyundai': 'i30|2018+|d|HY1|18|NN;i40 Tourer|2014+|d|HY2|14|NN',
    'Isuzu': 'D-Max|2012-2017|d|SZ1|12|NN;D-Max|2017-2020|d|SZ1|17|NN;D-Max|2020-2024|d|SZ1|20|NN',
    'Iveco': 'Daily|2014+|a|VE1|14|3B 2B 1B',
    'Jaguar': 'I-Pace|2018+|d|JG1|18|NN',
    'Kia': 'Niro|2023+|d|KA1|23|NN;Soul|2014-2019|d|KA2|14|NN;Sportage|2022+|d|KA3|22|NN',
    'Land Rover': 'Discovery|2009-2016|d|LR1|09|NN;Discovery 5|2017-2023|d|LR2|17|NN',
    'LEVC': 'VN5|2020-2023|b|LE1|20|1B',
    'MAN': 'TGE|2017+|a|MN1|17|3B 2B 1B',
    'Maxus': 'Deliver 9|2020+|a|MX2|20|2B;E-Deliver 3|2020+|c|MX1|20|1B',
    'Mercedes': 'Citan|2012-2022|c|ME1|12|1B;Citan|2023+|c|ME1|23|1B;Sprinter|2006-2018|a|ME2|06|3B 2B 1B;Sprinter FWD|2018+|a|ME3|18|3B 2B 1B;Sprinter RWD|2018+|a|ME4|18|3B 2B 1B;Vito|2004-2014|b|ME5|04|1B 1T;Vito|2015+|b|ME5|15|1B 1T;X-Class|2018+|d|ME6|18|NN',
    'Mitsubishi': 'L200|2015-2019|d|MT1|15|NN;L200|2019+|d|MT1|19|NN;Outlander|2012-2023|d|MT2|12|NN',
    'Nissan': 'Leaf|2018-2022|d|NS1|18|NN;Navara|2005-2015|d|NS2|05|NN;Navara|2015+|d|NS2|15|NN;NV200|2009+|c|NS3|09|1B;NV250|2019-2022|c|NS4|19|1B;NV300 / Primastar|2001-2014|b|NS5|01|1B 1T;NV300 / Primastar|2014+|b|NS5|14|1B 1T;NV400 / Interstar|2012-2024|a|NS7|12|3B 2B 1B;Qashqai|2018-2021|d|NS8|18|NN;Townstar|2023+|c|NS9|23|1B',
    'Peugeot': '508|2019+|d|PG1|19|NN;Bipper|2008-2018|c|PG2|08|1B;Boxer|2006+|a|PG3|06|3B 2B 1B;Expert|2007-2016|b|PG4|07|1B;Expert|2016+|b|PG4|16|1B 1T;Partner|2008+|c|PG5|08|1B',
    'Renault': 'Kangoo|2009-2022|c|RN1|09|1B;Kangoo|2023+|c|RN1|23|1B;Master|2010-2024|a|RN2|10|3B 2B 1B;Trafic|2001-2014|b|RN3|01|1B 1T;Trafic|2014+|b|RN3|14|1B 1T;Zoe|2018-2023|d|RN4|18|NN',
    'SEAT': 'Ibiza|2017-2023|d|ST1|17|NN',
    'Škoda': 'Karoq|2018-2023|d|SK1|18|NN;Octavia Estate|2013-2019|d|SK2|13|NN;Octavia Estate|2020-2024|d|SK2|20|NN;Octavia Saloon|2013-2019|d|SK3|13|NN;Superb Estate|2015-2024|d|SK4|15|NN;Superb Saloon|2015-2023|d|SK5|15|NN',
    'Toyota': 'Auris|2016-2020|d|TY1|16|NN;Corolla|2019+|d|TY2|19|NN;Hilux|2005-2012|d|TY3|05|NN;Hilux|2012-2015|d|TY3|12|NN;Hilux|2015+|d|TY3|15|NN;Proace|2013-2016|b|TY4|13|1B;Proace|2016+|b|TY4|16|1B 1T;Proace City|2020+|c|TY5|20|1B;RAV4|2019+|d|TY6|19|NN',
    'Vauxhall': 'Astra Sport Tourer|2016-2022|d|VX2|16|NN;Combo|2012-2019|c|VX3|12|1B;Combo|2019+|c|VX3|19|1B;Corsa|2020+|d|VX4|20|NN;Corsavan|2015-2019|d|VX5|15|NN;Grandland X|2018+|d|VX6|18|NN;Mokka|2012-2018|d|VX7|12|NN;Movano|2010-2021|a|VX8|10|3B 2B 1B;Movano|2022+|a|VX8|22|3B 2B 1B;Vivaro|2001-2014|b|VX9|01|1B 1T;Vivaro|2015-2019|b|VX9|15|1B 1T;Vivaro|2019+|b|VX9|19|1B 1T',
    'Volkswagen': 'Amarok|2010-2023|d|VW1|10|NN;Amarok|2023+|d|VW1|23|NT;Caddy|2004-2020|c|VW2|04|1B;Caddy|2021+|c|VW2|21|1B;Crafter|2006-2017|a|VW3|06|3B 2B 1B;Crafter|2017+|a|VW3|17|3B 2B 1B;T-Roc|2017+|d|VW6|17|NN;Tiguan|2018+|d|VW4|18|NN;Transporter|2003-2015|b|VW5|03|1B 1T;Transporter|2015+|b|VW5|15|1T'
  };
  /* price per band and kit: prismatic, prismatic + air, engineering, engineering + air */
  var BAND = {
    a: { Full: [236.25, 248.75, 196.25, 210], 'Three quarter': [196.25, 210, 157.5, 170], Half: [143.75, 157.5, 117.5, 131.25], 'Window panels': [117.5, 131.25, 105, 117.5] },
    b: { Full: [196.25, 210, 170, 183.75], 'Three quarter': [163.75, 176.25, 125, 137.5], Half: [131.25, 143.75, 111.25, 125], 'Window panels': [105, 117.5, 91.25, 105] },
    c: { Full: [157.5, 170, 131.25, 143.75], 'Three quarter': [125, 137.5, 98.75, 111.25], Half: [111.25, 125, 91.25, 105], 'Window panels': [98.75, 111.25, 85, 98.75] },
    d: { Full: [105, 117.5, 91.25, 105] }
  };
  var KIT = { Full: ['F', 1, 'The most cover'], 'Three quarter': ['Q', .75, 'The lower three quarters'], Half: ['H', .5, 'The lower half'], 'Window panels': ['P', .35, 'The smallest kit'] };
  var GRADE = { 'Prismatic (Chapter 8)': ['#D7191C', 'CH8', 'P', 'Brightest red, for roads over 40 mph. Comes with 12 red lozenges'], 'Engineering grade': ['#C8102E', 'CHV', 'E', 'For roads up to 40 mph'] };
  var ROOF = { 1: 'standard roof (H1)', 2: 'medium roof (H2)', 3: 'high roof (H3)' }, DOOR = { B: 'barn doors', T: 'tailgate' };
  var GAPS = { 'ME4-3B': 'FQ', 'ME4-1B': 'FQ' };   /* code-fit: kit sizes the catalogue doesn't sell (Sprinter RWD H1 and H3) */
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var cars = function (m) { return KITS[m].split(';').map(function (r) { var p = r.split('|'); return { model: p[0], yrs: p[1], band: p[2], code: p[3], yy: p[4], fits: p[5].split(' ') }; }); };
  var listed = function (s) { return s.make !== NOT; };
  var pick = function (s) { return listed(s) ? cars(s.make).filter(function (v) { return v.model === s.model && v.yrs === s.yrs; })[0] || null : null; };
  var models = function (s) { return cars(s.make).map(function (v) { return v.model; }).filter(function (m, i, a) { return a.indexOf(m) === i; }); };
  var ranges = function (s) { return cars(s.make).filter(function (v) { return v.model === s.model; }).map(function (v) { return v.yrs; }); };
  /* what a fit code says, worded by what differs between this vehicle's kits */
  var fitName = function (f, c) {
    if (f === 'NN') return '';
    var roofs = c.fits.some(function (x) { return x[0] !== c.fits[0][0]; }), doors = c.fits.some(function (x) { return x[1] !== c.fits[0][1]; });
    return cap(roofs && !doors ? ROOF[f[0]] : doors && !roofs ? DOOR[f[1]] : DOOR[f[1]] + ', ' + ROOF[f[0]]);
  };
  /* fitc is the card they pressed, and all that a design opened again still knows; fit carries the same roof and doors over to another vehicle */
  var fitOf = function (s, c) { return c.fits.filter(function (f) { return fitName(f, c) === s.fitc; })[0] || (c.fits.indexOf(s.fit) > -1 ? s.fit : c.fits[0]); };
  var bandOf = function (s) { var c = pick(s); return BAND[c ? c.band : 'b']; };   /* not listed: a mid-size van, as a guide */
  var kits = function (s) { var c = pick(s), gap = c ? GAPS[c.code + '-' + fitOf(s, c)] || '' : ''; return Object.keys(bandOf(s)).filter(function (k) { return gap.indexOf(KIT[k][0]) < 0; }); };
  var priceOf = function (s, k) { var P = bandOf(s)[k || s.kit] || bandOf(s).Full; return P[(s.grade === 'Engineering grade' ? 2 : 0) + (s.air === 'Yes' ? 1 : 0)]; };
  /* the customer's card label follows the kit that is really selected */
  var fitLabel = function (s) { var c = pick(s); return c ? fitName(fitOf(s, c), c) : ''; };
  VED.register('chevron-kits', {
    name: 'Rear chevron kits', eyebrow: 'Order online · Made for your vehicle', group: GF, anchor: 'print', tiers: 'none',
    facts: 'Red reflective and fluorescent yellow chevrons · made for your exact vehicle · red stripes numbered, with a fitting guide',
    tile: 'Chevron kits made for your vehicle, for road-working fleets',
    steps: [
      { t: 'info', html: 'For vehicles allowed to carry rear chevrons, such as highway maintenance, recovery, emergency and Chapter 8 work.' },
      { t: 'chips', id: 'make', label: 'Make', v: 'Ford', opts: function () { return Object.keys(KITS).concat(NOT); } },
      { t: 'chips', id: 'model', label: 'Model', v: 'Transit', opts: models, when: listed },
      { t: 'chips', id: 'yrs', label: 'Years', v: '2014+', opts: ranges, when: listed },
      { t: 'cards', id: 'fitc', label: 'Your version', v: 'High roof (H3)', opts: function (s) { var c = pick(s); return c.fits.map(function (f) { return [fitName(f, c)]; }); }, when: function (s) { var c = pick(s); return !!c && c.fits.length > 1; } },
      { t: 'info', html: function (s) { return 'This kit is for ' + fitLabel(s).toLowerCase() + '.'; }, when: function (s) { var c = pick(s); return !!c && c.fits.length === 1 && c.fits[0] !== 'NN'; } },
      { t: 'text', id: 'veh', label: 'Your vehicle', v: '', max: 60, ph: 'Make, model, year, roof, barn doors or tailgate', req: true, reqName: 'your vehicle', when: function (s) { return !listed(s); } },
      { t: 'cards', id: 'kit', label: 'Kit size', v: 'Full', opts: function (s) { return kits(s).map(function (k) { return [k, KIT[k][2], listed(s) ? '£' + priceOf(s, k).toFixed(2).replace(/\.00$/, '') : '']; }); } },
      { t: 'cards', id: 'grade', label: 'Reflective grade', v: 'Prismatic (Chapter 8)', opts: function () { return Object.keys(GRADE).map(function (k) { return [k, GRADE[k][3]]; }); } },
      { t: 'chips', id: 'air', label: 'Air release vinyl', v: 'Yes', opts: ['Yes', 'No'], help: 'Tiny channels in the glue let trapped air out, so bubbles are easier to press flat. Costs a little more.' },
      { t: 'info', html: 'Made for this vehicle, so there are no custom sizes. The yellow panels come with the red stripes separate and numbered, plus a fitting guide. If your work has a set standard (highways, utilities, a client’s rules), check it before you order.' },
      { t: 'qty', v: 1, presets: [1, 2, 5, 10], help: 'One kit per vehicle.' },
      { t: 'confirm', id: 'ok', text: 'I’ve checked the make, model, years and rear doors match my vehicle.', when: listed },
      { t: 'confirm', id: 'road', text: 'I confirm this vehicle is allowed to carry rear chevrons on the road.' }
    ],
    /* every choice resets whatever it made impossible further down */
    onSet: function (k, s) {
      this.quoteOnly = !listed(s);   /* not listed: no price, the only way on is the quote button */
      if (!listed(s)) { s.fit = ''; s.fitc = ''; return; }
      if (k === 'make') s.model = models(s)[0];
      if (k === 'make' || k === 'model') { var R = ranges(s); s.yrs = R[R.length - 1]; }
      var v = pick(s);
      if (k === 'fitc') v.fits.forEach(function (f) { if (fitName(f, v) === s.fitc) s.fit = f; });
      s.fit = fitOf(s, v); s.fitc = fitName(s.fit, v);
      if (kits(s).indexOf(s.kit) < 0) s.kit = kits(s)[0];
    },
    unit: function (s) { return priceOf(s); },   /* tiers 'none': no volume discount on these */
    check: function (s) { this.quoteOnly = !listed(s); return listed(s) ? [] : [{ level: 'info', msg: 'We need to check your vehicle first. Send us the details and we’ll confirm the kit and the price.' }]; },
    sku: function (s) { var c = pick(s), g = GRADE[s.grade]; return c ? g[1] + '-' + c.code + '-' + fitOf(s, c) + KIT[s.kit][0] + '-' + c.yy + g[2] + (s.air === 'Yes' ? 'A' : '') : ''; },
    title: function (s) { return listed(s) ? s.make + ' ' + s.model + ' ' + s.yrs : String(s.veh || '').trim() || 'Vehicle to confirm'; },
    meta: function (s) { var f = fitLabel(s); return this.title(s) + (f ? ' · ' + f.toLowerCase() : '') + ' · ' + s.kit.toLowerCase() + ' kit · ' + s.grade.toLowerCase() + (s.air === 'Yes' ? ' · air release' : ''); },
    props: function (s) { return { Vehicle: this.title(s), Version: fitLabel(s), 'Kit size': s.kit, Grade: s.grade, 'Air release vinyl': s.air, 'Allowed rear chevrons': s.road ? 'Customer confirmed' : '', _Part: this.sku(s) }; },
    /* a guide only: the band stands in for the vehicle's size, the doors follow the kit */
    draw: function (s) {
      var c = pick(s), d = { a: [156, 112], b: [135, 85], c: [118, 75], d: [120, 60] }[c ? c.band : 'b'], split = !c || fitOf(s, c)[1] === 'B', g = GRADE[s.grade], Y = '#DFFF11', k = Math.min(380 / (d[0] + 30), 250 / (d[1] / .55)), bw = (d[0] + 30) * k, x0 = 300 - bw / 2;
      var dw = d[0] * k, dx = 300 - dw / 2, bump = 330, dh = d[1] * k, top = bump - dh, wh = dh * .8, roof = top - wh - 18, ch = dh * KIT[s.kit][1], cy = bump - ch;
      var o = D.frame(false) + '<rect x="0" y="' + (bump + 32) + '" width="600" height="' + (400 - bump - 32) + '" fill="#141c26"/>';
      /* body, windows, lights */
      o += '<path d="M' + x0 + ' ' + (bump + 10) + 'V' + (roof + 22) + 'Q' + x0 + ' ' + roof + ' ' + (x0 + 22) + ' ' + roof + 'H' + (x0 + bw - 22) + 'Q' + (x0 + bw) + ' ' + roof + ' ' + (x0 + bw) + ' ' + (roof + 22) + 'V' + (bump + 10) + 'Z" fill="#E9ECF0" stroke="#5B6573" stroke-width="2"/>';
      o += split ? '<rect x="' + (dx + 8) + '" y="' + (top - wh + 8) + '" width="' + (dw / 2 - 16) + '" height="' + (wh - 22) + '" rx="6" fill="#2B3644"/><rect x="' + (300 + 8) + '" y="' + (top - wh + 8) + '" width="' + (dw / 2 - 16) + '" height="' + (wh - 22) + '" rx="6" fill="#2B3644"/>' : '<rect x="' + (dx + 8) + '" y="' + (top - wh + 8) + '" width="' + (dw - 16) + '" height="' + (wh - 22) + '" rx="6" fill="#2B3644"/>';
      o += '<rect x="' + (x0 + 4) + '" y="' + (top - wh * .55) + '" width="' + (dx - x0 - 8) + '" height="' + wh * .75 + '" rx="3" fill="#B0201F"/><rect x="' + (dx + dw + 4) + '" y="' + (top - wh * .55) + '" width="' + (dx - x0 - 8) + '" height="' + wh * .75 + '" rx="3" fill="#B0201F"/>';
      /* the chevrons, stripes mirrored about the centre so they point up */
      var sw = 15 * k, P = '<pattern id="vedchL" width="' + sw * 2 + '" height="' + sw * 2 + '" patternUnits="userSpaceOnUse" patternTransform="translate(300 ' + cy + ') rotate(45)"><rect width="' + sw + '" height="' + sw * 2 + '" fill="' + g[0] + '"/><rect x="' + sw + '" width="' + sw + '" height="' + sw * 2 + '" fill="' + Y + '"/></pattern>' +
        '<pattern id="vedchR" width="' + sw * 2 + '" height="' + sw * 2 + '" patternUnits="userSpaceOnUse" patternTransform="translate(300 ' + cy + ') rotate(-45)"><rect width="' + sw + '" height="' + sw * 2 + '" fill="' + Y + '"/><rect x="' + sw + '" width="' + sw + '" height="' + sw * 2 + '" fill="' + g[0] + '"/></pattern>';
      o += '<defs>' + P + '</defs><rect x="' + dx + '" y="' + cy + '" width="' + dw / 2 + '" height="' + ch + '" fill="url(#vedchL)"/><rect x="300" y="' + cy + '" width="' + dw / 2 + '" height="' + ch + '" fill="url(#vedchR)"/>';
      if (split) o += '<path d="M300 ' + (top - wh) + 'V' + bump + '" stroke="#5B6573" stroke-width="2"/>';
      o += '<rect x="' + (x0 - 6) + '" y="' + bump + '" width="' + (bw + 12) + '" height="20" rx="6" fill="#2A2F36"/><circle cx="' + (x0 + bw * .2) + '" cy="' + (bump + 34) + '" r="16" fill="#111"/><circle cx="' + (x0 + bw * .8) + '" cy="' + (bump + 34) + '" r="16" fill="#111"/>';
      return o + D.note('DRAWN AS A GUIDE · YOUR KIT IS MADE FOR THIS VEHICLE', 392);
    }
  });

  /* ================================================================
     2. GLOW-IN-THE-DARK MARKERS
     Cut in-house from luminescent vinyl, sold in packs.
     ================================================================ */
  var GB = 'Buildings and sites';
  var GLOW = {
    'Marker dots': ['dots', 'Mark steps, door edges and kit'], 'Exit arrows': ['arrows', 'Point the way out'], 'Light switch surrounds': ['switch', 'Find the switch in the dark'],
    'Step edge strips': ['strips', 'Show the edge of each step'], 'Your words': ['text', 'Cut glow letters, like PLANT ROOM']
  };
  var PACKS = {
    dots: { '50 mm': { 20: 15, 50: 30, 100: 50 }, '75 mm': { 20: 20, 50: 40, 100: 70 } },
    arrows: { '20 × 7 cm': { 5: 15, 10: 25, 20: 40 }, '30 × 10 cm': { 5: 20, 10: 35, 20: 60 } },
    switch: { 'Single': { 5: 15, 10: 25, 20: 40 }, 'Double': { 5: 20, 10: 30, 20: 50 }, 'Socket': { 5: 15, 10: 25, 20: 40 } },
    strips: { '25 mm × 50 cm': { 10: 15, 20: 25, 50: 50 }, '25 mm × 1 m': { 10: 25, 20: 40, 50: 85 }, '50 mm × 1 m': { 10: 40, 20: 65, 50: 140 } }
  };
  var gk = function (s) { return GLOW[s.kind][0]; };
  var gsize = function (s) { return s['gz_' + gk(s)]; };
  var gpack = function (s) { return +s['gp_' + gk(s)]; };
  var ICONS = {
    'Marker dots': '<circle cx="34" cy="30" r="13" fill="currentColor"/><circle cx="66" cy="30" r="13" fill="currentColor" opacity=".6"/>',
    'Exit arrows': '<rect x="14" y="14" width="72" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 30h22M24 30l8-8M24 30l8 8" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><text x="68" y="36" text-anchor="middle" font-size="14" font-family="Archivo Black, sans-serif" fill="currentColor">EXIT</text>',
    'Light switch surrounds': '<rect x="32" y="8" width="36" height="44" rx="4" fill="none" stroke="currentColor" stroke-width="6"/><rect x="44" y="20" width="12" height="20" rx="2" fill="currentColor" opacity=".5"/>',
    'Step edge strips': '<path d="M10 50H38V36H62V22H90" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><path d="M38 36H62M62 22H90M10 50H38" stroke="currentColor" stroke-width="5"/>',
    'Your words': '<text x="50" y="40" text-anchor="middle" font-size="22" font-family="Archivo Black, sans-serif" fill="currentColor">ABC</text>'
  };
  var packSteps = function (key, label, def, help) {
    var sizes = Object.keys(PACKS[key]), on = function (s) { return gk(s) === key; };
    return [
      { t: 'chips', id: 'gz_' + key, label: label, v: def, opts: sizes, when: on, help: help },
      { t: 'chips', id: 'gp_' + key, label: 'Pack of', v: String(Object.keys(PACKS[key][sizes[0]])[0]), opts: Object.keys(PACKS[key][sizes[0]]), when: on }
    ];
  };
  var gWords = function (s) { return String(s.gtext || '').trim() || 'PLANT ROOM'; }, gLong = function (s) { return Math.round(D.runCm(gWords(s), 'Archivo Black', s.gh_h)); };
  VED.register('glow-markers', {
    name: 'Glow-in-the-dark markers', group: GB, anchor: 'cut', tiers: 'none', minTotal: 15,
    facts: 'Glow-in-the-dark dots, exit arrows, switch surrounds, step strips and words · charges in the light, glows for hours after · packs posted flat',
    tile: 'Glow-in-the-dark markers for stairs, exits and switches',
    steps: [
      { t: 'picker', id: 'kind', label: 'What you need', v: 'Exit arrows', opts: function () { return Object.keys(GLOW).map(function (k) { return [k, GLOW[k][1], '', '', ICONS[k]]; }); } },
      { t: 'chips', id: 'dir', label: 'Arrow points', v: 'Left', opts: ['Left', 'Right', 'Up', 'Down'], when: function (s) { return gk(s) === 'arrows'; } },
      { t: 'chips', id: 'ast', label: 'Arrow style', v: 'Arrow and EXIT', opts: ['Arrow and EXIT', 'Arrow only'], when: function (s) { return gk(s) === 'arrows'; } }
    ].concat(packSteps('dots', 'Dot size', '50 mm'), packSteps('arrows', 'Size', '20 × 7 cm'), packSteps('switch', 'Switch', 'Single', 'Fits a standard UK switch or socket plate, framing it.'), packSteps('strips', 'Strip size', '25 mm × 50 cm', 'Posted rolled. Not an anti-slip nosing — for edges, handrails and kerbs.'), [
      { t: 'text', id: 'gtext', label: 'Your words', v: '', demo: 'PLANT ROOM', ph: 'PLANT ROOM', max: 30, req: true, reqName: 'your words', when: function (s) { return gk(s) === 'text'; } },
      { t: 'size', id: 'gh', label: 'Letter height', fields: [{ k: 'h', l: 'Height', v: 6, min: 2, max: 30 }], when: function (s) { return gk(s) === 'text'; } },
      { t: 'chips', id: 'lights', label: 'Preview', v: 'Lights off', opts: ['Lights off', 'Lights on'], help: 'In daylight it is a pale green-cream; in the dark it glows green.' },
      { t: 'info', html: 'Charges in daylight or room light and glows for hours afterwards. A helpful extra — not a replacement for certified fire safety signs or emergency lighting.' },
      { t: 'qty', v: 1, presets: [1, 2, 3, 5], help: function (s) { return gk(s) === 'text' ? 'How many sets of these words.' : 'How many packs.'; } },
      SPELL
    ]),
    unit: function (s) { if (gk(s) === 'text') { var h = s.gh_h; return Math.max(15, 5 + D.runCm(gWords(s), 'Archivo Black', h) * h * .06); } return (PACKS[gk(s)][gsize(s)] || {})[gpack(s)] || 15; },
    meta: function (s) { return gk(s) === 'text' ? '“' + gWords(s) + '” · ' + s.gh_h + ' cm letters, about ' + gLong(s) + ' cm long' : 'Pack of ' + gpack(s) + ' · ' + s.kind.toLowerCase() + ' · ' + gsize(s); },
    props: function (s) { return gk(s) === 'text' ? { Item: 'Glow words', Words: gWords(s), 'Letter height (cm)': s.gh_h, 'Length (cm)': 'about ' + gLong(s), Font: 'Archivo Black' } : { Item: s.kind, Size: gsize(s), 'Pack of': gpack(s), Arrow: gk(s) === 'arrows' ? s.dir + ', ' + s.ast : '' }; },
    draw: function (s) {
      var off = s.lights !== 'Lights on', glow = off ? '#A6FF8E' : '#E3EBC8', edge = off ? 'none' : 'rgba(0,0,0,.18)', o = '<defs><filter id="vedgw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
      o += D.frame(!off) + (off ? '<rect width="600" height="400" fill="#06090D" opacity=".82"/>' : '');
      var F = off ? ' filter="url(#vedgw)"' : '', g = '', k = gk(s), n = Math.min(gpack(s) || 1, 12);
      var arrow = function (cx, cy, L, dir, c) { var a = { Left: 180, Right: 0, Up: -90, Down: 90 }[dir]; return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + a + ')"><path d="M' + (-L / 2) + ' 0H' + (L / 2) + 'M' + (L / 2) + ' 0l' + (-L * .35) + ' ' + (-L * .3) + 'M' + (L / 2) + ' 0l' + (-L * .35) + ' ' + (L * .3) + '" stroke="' + c + '" stroke-width="' + L * .16 + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>'; };
      if (k === 'dots') { var r = gsize(s) === '75 mm' ? 26 : 18; for (var i = 0; i < n; i++) g += '<circle cx="' + (95 + (i % 6) * 82) + '" cy="' + (130 + Math.floor(i / 6) * 120) + '" r="' + r + '" fill="' + glow + '" stroke="' + edge + '"/>'; }
      else if (k === 'arrows') {
        var big = gsize(s) === '30 × 10 cm', w = big ? 360 : 260, h = w / 3, x = 300 - w / 2, y = 170 - h / 2, words = s.ast === 'Arrow and EXIT';
        g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h * .12 + '" fill="' + glow + '" stroke="' + edge + '"/>';
        var ink = off ? '#0B2E12' : '#1E7B34', dirL = s.dir === 'Left' || s.dir === 'Up';
        /* arrow and word centred as a pair, with air between them and round them */
        var up = s.dir === 'Up' || s.dir === 'Down', al = words || up ? h * .7 : h * .9, aw = up ? al * .76 : al * 1.16, fs = h * .56, tw = D.measure('EXIT', 'Archivo Black', fs), x0 = 300 - (aw + h * .2 + tw) / 2;
        g += arrow(words ? (dirL ? x0 + aw / 2 : 600 - x0 - aw / 2) : 300, y + h / 2, al, s.dir, ink) + (words ? D.text(dirL ? 600 - x0 - tw / 2 : x0 + tw / 2, y + h / 2 + fs * D.cap('Archivo Black') / 2, 'EXIT', fs, ink, 'Archivo Black') : '');
      } else if (k === 'switch') {
        var dbl = gsize(s) === 'Double', sw2 = dbl ? 220 : 130, sh2 = 150, sx = 300 - sw2 / 2, sy = 95;
        o += '<rect x="' + (sx + 16) + '" y="' + (sy + 16) + '" width="' + (sw2 - 32) + '" height="' + (sh2 - 32) + '" rx="6" fill="' + (off ? '#1B2128' : '#F6F7F8') + '" stroke="rgba(0,0,0,.25)"/>';
        g += '<path fill-rule="evenodd" d="M' + sx + ' ' + sy + 'h' + sw2 + 'v' + sh2 + 'h' + -sw2 + 'z M' + (sx + 16) + ' ' + (sy + 16) + 'v' + (sh2 - 32) + 'h' + (sw2 - 32) + 'v' + -(sh2 - 32) + 'z" fill="' + glow + '" stroke="' + edge + '"/>';
        o += (gsize(s) === 'Socket' ? '<rect x="285" y="140" width="10" height="22" fill="#555"/><rect x="305" y="140" width="10" height="22" fill="#555"/><rect x="295" y="122" width="10" height="16" fill="#555"/>' : (dbl ? [255, 345] : [300]).map(function (cx) { return '<rect x="' + (cx - 14) + '" y="148" width="28" height="44" rx="3" fill="' + (off ? '#2a3038' : '#E1E4E8') + '" stroke="rgba(0,0,0,.3)"/>'; }).join(''));
      } else if (k === 'strips') {
        var y0 = 120; for (var j = 0; j < 4; j++) { var yy = y0 + j * 52, xx = 120 + j * 60; o += '<path d="M' + xx + ' ' + yy + 'H560V' + (yy + 52) + '" fill="none" stroke="' + (off ? '#1e2630' : '#9AA1AB') + '" stroke-width="2"/>'; g += '<rect x="' + xx + '" y="' + (yy - (gsize(s).indexOf('50 mm') === 0 ? 10 : 6)) + '" width="' + (560 - xx) + '" height="' + (gsize(s).indexOf('50 mm') === 0 ? 10 : 6) + '" fill="' + glow + '"/>'; }
      } else {
        var t = gWords(s), px = Math.min(70, D.fit(t, 'Archivo Black', 520, 90));
        g += D.text(300, 200, t, px, glow, 'Archivo Black');
      }
      o += '<g' + F + '>' + g + '</g>';
      return o + D.note((k === 'text' ? 'CUT GLOW LETTERS' : 'PACK OF ' + gpack(s)) + ' · ' + (off ? 'LIGHTS OFF' : 'LIGHTS ON') + ' · NOT TO SCALE', 392, !off);
    }
  });
})(window.VED);
