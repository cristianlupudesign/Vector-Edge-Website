/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 14: GLOW
   Glow-in-the-dark markers cut in-house.
   PRICING: see the comment at the top of sections/ve-designer.liquid.
   This file reaches every visitor's browser, so nothing about cost
   goes in it.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, SPELL = VED.steps.SPELL;

  /* ================================================================
     GLOW-IN-THE-DARK MARKERS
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
    name: 'Glow-in-the-dark stickers', group: GB, anchor: 'cut', tiers: 'none', minTotal: 15,
    facts: 'Glow-in-the-dark dots, exit arrows, switch surrounds, step strips and words · charges in the light, glows for hours after · packs posted flat',
    tile: 'Dots, arrows and strips for stairs, exits and switches',
    steps: [
      { t: 'picker', id: 'kind', label: 'What you need', v: 'Exit arrows', opts: function () { return Object.keys(GLOW).map(function (k) { return [k, GLOW[k][1], '', '', ICONS[k]]; }); } },
      { t: 'chips', id: 'dir', label: 'Arrow points', v: 'Left', opts: ['Left', 'Right', 'Up', 'Down'], when: function (s) { return gk(s) === 'arrows'; } },
      { t: 'chips', id: 'ast', label: 'Arrow style', v: 'Arrow and EXIT', opts: ['Arrow and EXIT', 'Arrow only'], when: function (s) { return gk(s) === 'arrows'; } }
    ].concat(packSteps('dots', 'Dot size', '50 mm'), packSteps('arrows', 'Size', '20 × 7 cm'), packSteps('switch', 'Switch', 'Single', 'Fits a standard UK switch or socket plate, framing it.'), packSteps('strips', 'Strip size', '25 mm × 50 cm', 'Posted rolled. For edges, handrails and kerbs, not an anti-slip nosing.'), [
      { t: 'text', id: 'gtext', label: 'Your words', v: '', demo: 'PLANT ROOM', ph: 'PLANT ROOM', max: 30, req: true, reqName: 'your words', when: function (s) { return gk(s) === 'text'; } },
      { t: 'size', id: 'gh', label: 'Letter height', fields: [{ k: 'h', l: 'Height', v: 6, min: 2, max: 30 }], when: function (s) { return gk(s) === 'text'; } },
      { t: 'chips', id: 'lights', label: 'Preview', v: 'Lights off', opts: ['Lights off', 'Lights on'], help: 'In daylight it is a pale green-cream; in the dark it glows green.' },
      { t: 'info', html: 'Charges in daylight or room light and glows for hours afterwards. A helpful extra, not a replacement for certified fire safety signs or emergency lighting.' },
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
