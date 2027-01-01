/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 4/4: CARS AND MOTORSPORT
   Rules: docs/ve-product-rules.md. All cut vinyl: runs <= 58 cm wide.
   Racing stripes live in ve-designer-stripes.js.
   PRICING in each `unit` is a first pass - review before go-live.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, G = 'Cars and motorsport';
  var prem = function (c) { return c.premium ? 1.5 : 1; };

  /* ---------- Race numbers ---------- */
  var SETS = { 'Pair': 2, 'Set of 3': 3, 'Set of 4': 4 };
  VED.register('race-numbers', {
    name: 'Race numbers', group: G, anchor: 'cut', tiers: 'none', minTotal: 15,
    facts: 'Cut vinyl numbers · optional 5 mm outline in a second colour · with or without a background · pairs and sets', tile: 'Track day and race numbers, outlined or plain, roundels and bike plates',
    steps: [
      { t: 'text', id: 'num', label: 'Number', v: '42', max: 3, req: true, reqName: 'your competition number' },
      { t: 'text', id: 'cls', label: 'Class letter', opt: true, v: '', max: 3, ph: 'B' },
      { t: 'text', id: 'drv', label: 'Driver or rider name', opt: true, v: '', max: 24 },
      { t: 'size', id: 'sz', label: 'Digit height', fields: [{ k: 'h', l: 'Height', v: 20, min: 5, max: 30, why: 'the tallest digits we sell online' }], help: 'Digit height is set by your series. Check the current Motorsport UK Blue Book or your championship regulations before you order.' },
      { t: 'font', id: 'font', label: 'Font', v: 'Archivo Black' },
      { t: 'colour', id: 'col', label: 'Number colour', v: 'Black' },
      { t: 'chips', id: 'out', label: 'Outline', v: 'No outline', opts: ['No outline', '5 mm outline'], help: 'The same number cut again 5 mm bigger all round in a second colour, and layered behind. It lifts the number off a busy livery.' },
      { t: 'colour', id: 'ocol', label: 'Outline colour', v: 'Yellow', when: function (s) { return s.out !== 'No outline'; } },
      { t: 'chips', id: 'bgs', label: 'Background', v: 'None', opts: ['None', 'Roundel', 'Square', 'Bike plate'] },
      { t: 'colour', id: 'bg', label: 'Background colour', v: 'White', when: function (s) { return s.bgs !== 'None'; } },
      { t: 'chips', id: 'set', label: 'How many positions', v: 'Pair', opts: Object.keys(SETS), help: 'A pair covers both doors. A set of 3 adds the bonnet or front plate.' },
      { t: 'qty', v: 1 }, { t: 'vehicle', id: 'veh', eg: ['Ford', 'Fiesta ST', '2019'], many: function (s) { return s.qty; } }, VED.steps.SPELL
    ],
    lined: function (s) { return s.out !== 'No outline'; },
    bgSize: function (s) { return s.bgs === 'None' ? 0 : Math.round((s.sz_h + (this.lined(s) ? 1 : 0)) * (s.bgs === 'Bike plate' ? 1.9 : 1.7)); },
    unit: function (s, api) {
      var per = s.sz_h <= 10 ? 6 : s.sz_h <= 20 ? 11 : 17, m = prem(api.colour(s.col));
      if (this.lined(s)) m = Math.max(m, prem(api.colour(s.ocol)));
      if (s.bgs !== 'None') m = Math.max(m, prem(api.colour(s.bg)));
      return (per * (this.lined(s) ? 1.4 : 1) * (s.bgs === 'None' ? 1 : 1.6) + (s.drv ? 3 : 0)) * SETS[s.set] * m;
    },
    check: function (s, api) { return this.lined(s) && s.col === s.ocol ? [{ level: 'warn', msg: 'The outline is the same colour as the number, so it won’t show. Pick a different outline colour.' }] : []; },
    meta: function (s) { return '#' + s.num + ' · ' + s.sz_h + ' cm digits' + (this.lined(s) ? ' · 5 mm ' + s.ocol.toLowerCase() + ' outline' : '') + (s.bgs !== 'None' ? ' · ' + s.bgs.toLowerCase() + ' ' + this.bgSize(s) + ' cm' : '') + ' · ' + s.set.toLowerCase(); },
    props: function (s, api) { var c = api.colour(s.col), b = api.colour(s.bg), oc = api.colour(s.ocol), L = this.lined(s); return { Number: s.num, 'Class letter': s.cls, Name: s.drv, 'Digit height (mm)': s.sz_h * 10, Font: s.font, 'Number colour': c.name + ' ' + c.code, Outline: L ? '5 mm, ' + oc.name + ' ' + oc.code + ' (second layer, overall height ' + (s.sz_h * 10 + 10) + ' mm)' : 'None', Background: s.bgs, 'Background colour': s.bgs === 'None' ? '' : b.name + ' ' + b.code, 'Background size (mm)': this.bgSize(s) * 10 || '', Positions: SETS[s.set] }; },
    draw: function (s, api) {
      var c = api.colour(s.col).hex, bg = api.colour(s.bg).hex, oc = api.colour(s.ocol).hex, none = s.bgs === 'None', L = none && D.isLight(this.lined(s) ? oc : c), o = D.frame(L), size = 230, cx = 292, cy = 180;
      if (s.bgs === 'Roundel') o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + size / 2 + '" fill="' + bg + '"/>';
      if (s.bgs === 'Square') o += '<rect x="' + (cx - size / 2) + '" y="' + (cy - size / 2) + '" width="' + size + '" height="' + size + '" fill="' + bg + '"/>';
      if (s.bgs === 'Bike plate') o += '<path d="M' + (cx - 130) + ' ' + (cy - 100) + 'h260l-24 200h-212z" fill="' + bg + '"/>';
      var dh = none ? 190 : size / 1.7, px = Math.min(dh / D.cap(s.font), D.fit(s.num || ' ', s.font, none ? 380 : size * .78, 400)), cap = D.cap(s.font) * px, y = cy + cap / 2, w = D.measure(s.num || ' ', s.font, px);
      /* 5 mm each side, to scale: stroke is centred on the edge, so 2 x 5 mm wide, painted behind the fill */
      var line = this.lined(s) ? 'stroke="' + oc + '" stroke-width="' + (cap / s.sz_h) + '" stroke-linejoin="round" paint-order="stroke"' : '';
      o += D.text(cx, y, s.num, px, c, s.font, 'middle', line);
      if (s.cls) o += D.text(cx + w / 2 + 12, y, s.cls, px * .38, c, s.font, 'start', this.lined(s) ? 'stroke="' + oc + '" stroke-width="' + (cap / s.sz_h) + '" stroke-linejoin="round" paint-order="stroke"' : '');
      if (s.drv) o += D.text(cx, cy + (none ? 130 : size / 2 + 30), s.drv.toUpperCase(), D.fit(s.drv.toUpperCase(), 'Barlow', 300, 26), none ? c : '#EAF0FB', 'Barlow');
      return o + D.dimV(cx + Math.max(w / 2, none ? 0 : size / 2) + 30, y - cap, y, s.sz_h + ' CM', L) + (none ? '' : D.dimH(cx - size / 2, cx + size / 2, cy + size / 2 + (s.drv ? 48 : 18), this.bgSize(s) + ' CM', L));
    }
  });
})(window.VED);
