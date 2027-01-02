/* ============================================================
   VECTOR EDGE - VAN DESIGNER v2: VEHICLES
   Adds the pickup and estate to the PSD views of ve-4x4-views.js (his side PSDs "vehicle (11)"
   and "vehicle (14)", same Magnific series; prepped 2026-10-24 with
   tests/defender-src/prep-views.py, zones measured on panel-grid.py sheets) and lists the
   vehicles the van designer sells. Zone keys: see the header of ve-4x4-sides.js.
   price: supply-only £ (null = quoted, the button becomes "free mockup").
   ============================================================ */
(function (V) {
  V.PANELS['side-pickup'] = [4918, 1322];
  V.PANELS['side-estate'] = [4947, 1416];
  V.VIEWS.push(
    { id: 'pickup', label: 'Side', size: [1500, 1000], k: 've-4x4-pickup-k.webp', w: 've-4x4-pickup-w.webp', p: 've-4x4-pickup-paint.png',
      areas: [{ panel: 'side-pickup', size: [4918, 1322], quad: [135.5, 298.25, 1365, 298.25, 1365, 628.75, 135.5, 628.75], mask: 've-4x4-pickup-m0.png', a: [1, 1, 0, 0] }] },
    { id: 'estate', label: 'Side', size: [1500, 1000], k: 've-4x4-estate-k.webp', w: 've-4x4-estate-w.webp', p: 've-4x4-estate-paint.png',
      areas: [{ panel: 'side-estate', size: [4947, 1416], quad: [128.25, 309, 1365, 309, 1365, 663, 128.25, 663], mask: 've-4x4-estate-m0.png', a: [1, 1, 0, 0] }] }
  );
  /* doors between the handles' line and the sill; the logo spot is the bed side (pickup) /
     rear quarter above the arch (estate) */
  V.SIDES.pickup = { panel: 'side-pickup', nose: 30, tail: 4880, top: 507, belt: 507, sill: 1250, archF: [353, 1352, 713], archR: [3228, 4300, 676], bandX: 1360,
    title: { x: 1420, y: 690, w: 1780, h: 170 }, sub: { x: 1420, y: 880, w: 1780, h: 72 }, lines: { x: 1420, y: 965, w: 1780, h: 190 },
    stripe: { x: 1380, y: 1165, w: 1820, h: 75 }, mark: { x: 3350, y: 505, w: 1150, h: 175 }, big: { x: 1420, y: 690, w: 1780, h: 470 },
    num: { x: 1440, y: 700, w: 330, h: 300 }, rallyX: 3300, beltY: 520 };
  V.SIDES.estate = { panel: 'side-estate', nose: 30, tail: 4880, top: 495, belt: 495, sill: 1250, archF: [448, 1283, 820], archR: [3463, 4329, 767], bandX: 1500,
    title: { x: 1520, y: 700, w: 1880, h: 160 }, sub: { x: 1520, y: 875, w: 1880, h: 70 }, lines: { x: 1520, y: 960, w: 1700, h: 210 },
    stripe: { x: 1500, y: 1180, w: 1950, h: 65 }, mark: { x: 3720, y: 520, w: 620, h: 230 }, big: { x: 1520, y: 700, w: 1880, h: 500 },
    num: { x: 1540, y: 710, w: 320, h: 300 }, rallyX: 3700, beltY: 515 };

  V.SIDES.pickup.mark = { x: 3640, y: 505, w: 860, h: 175 };   /* clear of the fuel flap */
  /* keep-clear areas (panel units, measured on the panel-grid sheets): door handles, the sliding
     door rail, fuel flaps. No text, logo or stripe may touch them (V.flow / V.clearOf). */
  /* the back half of the front window: a side graphic behind it can't be seen (V.liveryEls, crumbs) */
  V.SIDES['van-s'].glass = [{ x: 1750, y: 290, w: 520, h: 390 }]; V.SIDES['van-m'].glass = [{ x: 1700, y: 230, w: 450, h: 395 }]; V.SIDES['van-l'].glass = [{ x: 1340, y: 470, w: 320, h: 320 }];
  V.SIDES['van-s'].keepOut = [{ label: 'Door handle', x: 2050, y: 815, w: 320, h: 110 }];
  V.SIDES['van-m'].keepOut = [{ label: 'Door handle', x: 1930, y: 690, w: 190, h: 100 }, { label: 'Door handle', x: 2395, y: 675, w: 190, h: 100 },
    { label: 'Rubbing strip', x: 3545, y: 675, w: 910, h: 100 }];
  V.SIDES['van-l'].keepOut = [{ label: 'Sliding door rail', x: 2930, y: 900, w: 1260, h: 110 }, { label: 'Door handle', x: 1480, y: 1015, w: 270, h: 90 },
    { label: 'Door handle', x: 1790, y: 990, w: 270, h: 80 }];
  V.SIDES.pickup.keepOut = [{ label: 'Door handle', x: 2070, y: 585, w: 300, h: 80 }, { label: 'Door handle', x: 2915, y: 548, w: 290, h: 78 },
    { label: 'Fuel flap', x: 3330, y: 615, w: 270, h: 110 }];
  V.SIDES.estate.keepOut = [{ label: 'Door handle', x: 2220, y: 615, w: 370, h: 80 }, { label: 'Door handle', x: 3225, y: 590, w: 370, h: 80 }];
  V.SIDES.defender.keepOut = [{ label: 'Door handle', x: 2145, y: 705, w: 310, h: 110 }, { label: 'Door handle', x: 3085, y: 690, w: 300, h: 110 }];

  /* scale: mm per panel unit, from each model's real length over its nose-to-tail span in the PSD
     (Citan 4.5 m, Transporter 5.05 m, Transit L2 5.53 m, D-Max 5.3 m, A6 Avant 4.95 m, Defender body
     4.5 m). Used for the 55 cm rule (the shorter side of every decal fits across the roll). */
  V.SIDES['van-s'].mm = .985; V.SIDES['van-m'].mm = 1.09; V.SIDES['van-l'].mm = 1.21;
  V.SIDES.pickup.mm = 1.09; V.SIDES.estate.mm = 1.02; V.SIDES.defender.mm = 1.05;
  /* the large van's lettering goes above the sliding door rail; below it there is room for extras */
  V.SIDES['van-l'] = Object.assign({}, V.SIDES['van-l'], { title: { x: 1950, y: 250, w: 2250, h: 260 }, sub: { x: 1950, y: 530, w: 2250, h: 95 },
    lines: { x: 1950, y: 645, w: 2250, h: 195 }, mark: { x: 3470, y: 1060, w: 700, h: 150 } });
  /* extra spots for the QR code, accreditations and roundel: clear of the main block, the logo spot,
     handles, rails and the stripe (>= 50 units from each) */
  V.SIDES['van-s'].mark = { x: 1400, y: 940, w: 880, h: 300 };   /* clear of the stripe */
  V.SIDES['van-s'].extra =[{ x: 2500, y: 1010, w: 1060, h: 230 }];
  V.SIDES['van-m'].extra = [{ x: 3600, y: 830, w: 820, h: 160 }];
  V.SIDES['van-l'].extra = [{ x: 2120, y: 1060, w: 1280, h: 150 }];
  V.SIDES.pickup.extra = [{ x: 580, y: 600, w: 600, h: 95 }];
  V.SIDES.estate.extra = [{ x: 560, y: 570, w: 840, h: 200 }];
  V.SIDES.defender.extra = [{ x: 300, y: 660, w: 900, h: 150 }];

  /* ---- flat panels (2026-10-25, his rule: nothing over a crease or a door gap) ----
     Measured on tests/defender-src/zoom-grid.py + crease-map.py sheets of each PSD photo: the
     rectangles of flat (or smoothly curved) body between creases, door shut lines, handles,
     window edges and wheel arches. main: where the identity goes by default; mark: the logo's
     own spot. band: the crease-free strip the bottom stripe runs in; seams: door gaps it is cut at. */
  V.SIDES['van-s'].panels = [
    { id: 'cargo-pressed', x: 2470, y: 240, w: 1780, h: 340, main: true },   /* inside the pressed blank-window panel */
    { id: 'cargo-mid', x: 2480, y: 720, w: 1880, h: 210 },                     /* between that panel and the mid crease */
    { id: 'cargo-low', x: 2420, y: 1030, w: 1140, h: 220 },                    /* mid crease to lower crease, ahead of the arch */
    { id: 'door-mid', x: 1360, y: 720, w: 680, h: 210 },                       /* front door, ahead of the handle */
    { id: 'door-low', x: 1360, y: 1030, w: 950, h: 220, mark: true }];
  V.SIDES['van-s'].band = { y: 1315, h: 150 }; V.SIDES['van-s'].seams = [1337, 2350];
  V.SIDES['van-m'].panels = [
    { id: 'slide-recess', x: 2300, y: 950, w: 970, h: 350, main: true },       /* the sculpted recess, sliding door half */
    { id: 'front-recess', x: 1520, y: 950, w: 720, h: 350 },                    /* the recess, front door half */
    { id: 'front-band', x: 1180, y: 805, w: 1060, h: 95 },                      /* under the handle crease, above the recess */
    { id: 'slide-band', x: 2300, y: 805, w: 1230, h: 95 },
    { id: 'rear-pressed', x: 3620, y: 190, w: 640, h: 360, mark: true },        /* pressed panel on the rear quarter */
    { id: 'rear-low', x: 3600, y: 800, w: 800, h: 175 }];                       /* rear quarter, above the arch flare */
  V.SIDES['van-m'].band = { y: 1355, h: 95 }; V.SIDES['van-m'].seams = [1150, 2269, 3550];
  V.SIDES['van-l'].panels = [
    { id: 'rear-pressed', x: 2990, y: 330, w: 1230, h: 530, main: true },      /* pressed panel, behind the sliding door gap */
    { id: 'slide-pressed', x: 1900, y: 330, w: 1020, h: 530 },
    { id: 'rear-top', x: 2990, y: 130, w: 1260, h: 140 },                      /* above the pressed panel */
    { id: 'slide-top', x: 1800, y: 130, w: 1120, h: 140 },
    { id: 'slide-low', x: 2060, y: 1070, w: 860, h: 110 },                      /* under the rail, right of the handles */
    { id: 'rear-low', x: 2990, y: 1040, w: 430, h: 140, mark: true },
    { id: 'cab-low', x: 870, y: 1080, w: 610, h: 100 }];
  V.SIDES['van-l'].twin = true;   /* two tall panels side by side: the contact details get the sliding door */
  V.SIDES['van-l'].band = { y: 1240, h: 90 }; V.SIDES['van-l'].seams = [1700, 2951];
  V.SIDES.pickup.panels = [
    { id: 'front-door', x: 1420, y: 820, w: 940, h: 220, main: true },         /* shoulder crease to the diagonal lower crease */
    { id: 'rear-door', x: 2420, y: 770, w: 660, h: 180 },
    { id: 'front-upper', x: 1430, y: 560, w: 600, h: 210 },                     /* window line to the shoulder line, ahead of the handle (2026-10-26) */
    { id: 'rear-upper', x: 2430, y: 530, w: 460, h: 195 },
    { id: 'bed-side', x: 3640, y: 505, w: 860, h: 175, mark: true },
    { id: 'front-wing', x: 580, y: 600, w: 600, h: 95, weak: true }];
  V.SIDES.pickup.band = { y: 1178, h: 28 }; V.SIDES.pickup.seams = [1385, 2390, 3150];
  /* low / narrow doors: the identity may spread over the panels when that makes the name bigger */
  V.SIDES.pickup.spread = true; V.SIDES.pickup.doors = ['front-door', 'rear-door'];
  V.SIDES.estate.panels = [
    { id: 'front-door', x: 1510, y: 720, w: 1070, h: 340, main: true },        /* shoulder crease to the lower crease */
    { id: 'rear-door', x: 2680, y: 700, w: 720, h: 350, list: true, fit: true },
    { id: 'rear-quarter', x: 3720, y: 520, w: 620, h: 230, mark: true },
    { id: 'front-wing', x: 800, y: 600, w: 600, h: 165, weak: true }];           /* behind the bonnet line. weak: only when nothing else is left */
  V.SIDES.estate.band = { y: 1110, h: 110 }; V.SIDES.estate.seams = [1490, 2620, 3380];
  V.SIDES.defender.panels = [
    { id: 'front-door', x: 1440, y: 845, w: 1030, h: 280, main: true },        /* under the handles (+5 cm clear), above the stripe band */
    { id: 'rear-door', x: 2540, y: 810, w: 560, h: 310 },                       /* ahead of the rear arch cut-out */
    { id: 'rear-quarter', x: 3960, y: 600, w: 300, h: 200, mark: true },        /* behind the feet of the roof ladder */
    { id: 'front-wing', x: 300, y: 660, w: 900, h: 150 }];
  /* where the thick frame of the Bolt kit stands: low, on flat body, clear of the name */
  V.SIDES['van-s'].frame = { x: 1480, y: 985, w: 1500, h: 455 }; V.SIDES['van-m'].frame = { x: 1400, y: 930, w: 850, h: 565 }; V.SIDES['van-l'].drop = 5.2; /* the shards of the Stealth kit: under the rail of the sliding door */ V.SIDES['van-l'].frame = { x: 1930, y: 1035, w: 1010, h: 350 };
  V.SIDES.pickup.frame = { x: 2405, y: 755, w: 735, h: 495 }; V.SIDES.estate.frame = { x: 2640, y: 690, w: 730, h: 560 }; V.SIDES.defender.frame = { x: 2525, y: 800, w: 600, h: 440 };
  V.SIDES.defender.band = { y: 1150, h: 75 }; V.SIDES.defender.seams = [1405, 2497, 3533]; V.SIDES.defender.spread = true;
  /* the large van's rear doors (panel rear-van-l, 2440 x 2149, ~0.75 mm per unit): centre seam ~x 1380 */
  V.END_PANELS = {
    'rear-van-l': { mm: .75, own: { contact: true, list: true }, panels: [
      { id: 'left-pressed', x: 380, y: 450, w: 840, h: 900, main: true },
      { id: 'right-pressed', x: 1420, y: 450, w: 680, h: 900, share: true },
      { id: 'left-top', x: 300, y: 180, w: 930, h: 200, weak: true },
      { id: 'right-top', x: 1420, y: 180, w: 730, h: 200, weak: true },
      { id: 'left-low', x: 380, y: 1470, w: 850, h: 170 },
      { id: 'right-low', x: 1830, y: 1470, w: 320, h: 170 }],
      band: { y: 1700, h: 70 }, seams: [1380], span: [330, 2150] }
  };
  /* ---- the backs of the small van, the medium van and the pickup (1 January 2027) ----
     Straight-on back views of the same Magnific series (Citroen E-Berlingo, Ford Transit Custom, Nissan Navara). Panel units are
     mm (mm: 1), measured on a grid over each picture against the vehicle's real width. skip: what this back has no place for */
  V.PANELS['rear-van-m'] = [1634, 1519];
  V.END_PANELS['rear-van-m'] = { mm: 1, panels: [
      { id: 'left-pressed', x: 79, y: 127, w: 696, h: 381, main: true },      /* the closed window panel, left door */
      { id: 'right-pressed', x: 835, y: 127, w: 696, h: 381 },
      { id: 'left-mid', x: 29, y: 748, w: 745, h: 283, fit: true },            /* under the long crease */
      { id: 'right-mid', x: 1200, y: 748, w: 373, h: 283 },                       /* the same, right of the handle */
      { id: 'left-band', x: 48, y: 615, w: 726, h: 82 },
      { id: 'right-band', x: 835, y: 615, w: 732, h: 82 }],
      band: { y: 1297, h: 106 }, seams: [803], span: [34, 1568] };
  V.PANELS['rear-van-s'] = [1495, 1254];
  V.END_PANELS['rear-van-s'] = { mm: 1, own: { contact: true, list: true }, panels: [
      { id: 'left-pressed', x: 172, y: 40, w: 690, h: 489, main: true },
      { id: 'right-pressed', x: 922, y: 40, w: 383, h: 489 },
      { id: 'left-mid', x: 25, y: 761, w: 837, h: 164, fit: true },           /* between the handle and the plate */
      { id: 'right-low', x: 926, y: 702, w: 535, h: 529 }] };
  V.PANELS['rear-pickup'] = [1465, 522];
  V.END_PANELS['rear-pickup'] = { mm: 1, spread: true, skip: ['services', 'list'], panels: [
      { id: 'low', x: 24, y: 392, w: 1411, h: 99, main: true },                 /* the flat strip under the pressed V */
      { id: 'left', x: 20, y: 124, w: 289, h: 236, mark: true },
      { id: 'right', x: 1160, y: 124, w: 281, h: 236 },
      { id: 'left-top', x: 24, y: 17, w: 506, h: 85, kind: 'web', with: 'email' },                /* beside the handle */
      { id: 'right-top', x: 932, y: 17, w: 506, h: 85, kind: 'phone', with: 'social' }] };
  /* how high the phone number and the other contact lines are at least, in mm: 25 and 15 on a side (V.sidePanels), a little less on a back */
  Object.keys(V.END_PANELS).forEach(function (k) { V.END_PANELS[k].read = [20.2, 15.2]; });
  [['rear-van-m', [420, 110, 1095, 110, 1095, 737.5, 420, 737.5], [520, 572.5, 735, 572.5, 735, 620, 520, 620]],
   ['rear-van-s', [425, 165, 1075, 165, 1075, 710, 425, 710], [511, 607.5, 737, 607.5, 737, 655, 511, 655]],
   ['rear-pickup', [420, 375, 1080, 375, 1080, 610, 420, 610], [622.5, 666.5, 875, 666.5, 875, 723, 622.5, 723]]].forEach(function (b) {
    var f = 've-4x4-' + b[0];
    V.VIEWS.push({ id: b[0], label: 'Back', size: [1500, 1000], k: f + '-k.webp', w: f + '-w.webp', p: f + '-paint.png',
      areas: [{ panel: b[0], size: V.PANELS[b[0]], quad: b[1], mask: f + '-m0.png', a: [1, 1, 0, 0] }, { panel: 'plateR', size: V.PANELS.plateR, quad: b[2], mask: f + '-m1.png', a: [1, 1, 0, 0] }] });
  });

  V.VD2_VEHICLES = [
    { k: 'small-van', side: 'van-s', n: 'Small van', d: 'Caddy, Berlingo, Citan', price: 169, views: ['426556226', 'rear-van-s'] },
    { k: 'medium-panel', side: 'van-p', n: 'Medium van', d: 'Transit Custom, Vito, Vivaro', price: 189, views: ['medium-panel-side', 'medium-panel-front', 'rear-van-m'] },
    { k: 'medium-van', side: 'van-m', n: 'Medium van with side windows', card: ['Medium crew van', 'With side windows'], d: 'Transit Custom, Vito', price: 189, views: ['427511376', '427511367', 'rear-van-m'] },
    { k: 'large-van', side: 'van-l', n: 'Large van', d: 'Sprinter, Transit, Ducato', price: 219, views: ['427084105', '427084098'] },
    { k: 'pickup', side: 'pickup', n: 'Pickup', d: 'Ranger, Hilux, L200', price: 189, views: ['pickup', 'rear-pickup'] },
    { k: 'car', side: 'estate', n: 'Car / estate', d: 'Golf, Octavia, Astra', price: 169, views: ['estate'] },
    { k: 'suv', side: 'defender', n: '4x4 / SUV', d: 'Defender, crossovers', price: null, views: ['429012183', '429012180', '429012190', '429012193'] },
    { k: 'box-van', side: 'box-van', n: 'Luton / box van', d: 'Any box body', from: 259, price: 259, views: [] },
    { k: 'trailer', side: 'trailer', n: 'Trailer', d: 'Box, catering, event, horsebox', from: 169, price: 169, views: [] }
  ];

  /* ---------- medium van without side windows: what most trades drive ----------
     Our own two pictures of the medium van with the window of the sliding door closed (and the glass roof painted), in the tones
     of the blank panel right behind it; everything else is the same photo. Per shape, in px of the picture: p its corners [x, y,
     radius], t the line its tones run along, w / k the tones under white and black paint, l lines on it [points, width, white,
     black, and on the masks if it is a door gap] */
  function shut(id, n, shapes) {
    var o = V.VIEWS.filter(function (v) { return v.id === id; })[0], at = 0;
    o.areas.forEach(function (a, i) { if (a.panel === 'side-van-m') at = i; });
    function trace(c, p, open) {
      var m = p.length, a = p[m - 1], b = p[0], i; c.beginPath();
      if (open) c.moveTo(b[0], b[1]); else c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      for (i = open ? 1 : 0; i < (open ? m - 1 : m); i++) { a = p[i]; b = p[(i + 1) % m]; c.arcTo(a[0], a[1], b[0], b[1], a[2] || 0); }
      if (open) c.lineTo(p[m - 1][0], p[m - 1][1]); else c.closePath();
    }
    V.VIEWS.push({ id: n, label: o.label, size: o.size, k: n + '-k', w: n + '-w', p: n + '-p', pics: [o.w, o.k, o.p].concat(o.areas.map(function (a) { return a.mask; })),
      areas: o.areas.map(function (a, i) { return i === at ? Object.assign({}, a, { mask: n + '-m' }) : a; }),
      draw: function (l) {
        /* white paint, black paint, where the paint is, where vinyl can go */
        var g = [l[0], l[1], l[2], l[3 + at]].map(function (im) { var c = document.createElement('canvas'); c.width = 1500; c.height = 1000; c = c.getContext('2d'); c.drawImage(im, 0, 0, 1500, 1000); return c; });
        shapes.forEach(function (s) {
          g.forEach(function (c, i) {
            var q = i < 2 ? [s.w, s.k][i] : '#FFF', t = s.t;
            if (typeof q !== 'string') { t = c.createLinearGradient(t[0], t[1], t[2], t[3]); q.forEach(function (x) { t.addColorStop(x[0], x[1]); }); q = t; }
            trace(c, s.p); c.fillStyle = q; c.fill(); if (i > 1) { c.lineWidth = 4; c.strokeStyle = q; c.stroke(); }   /* over the soft edge of the old pane */
            (s.l || []).forEach(function (x) { if (i > 1 && !x[4]) return; trace(c, x[0], true); c.lineWidth = x[1]; c.strokeStyle = i > 1 ? x[4] : x[2 + i]; c.stroke(); });
          });
        });
        l = l.slice(3); l[at] = g[3].canvas;
        return { w: g[0].canvas, k: g[1].canvas, p: g[2].canvas, masks: l };
      } });
  }
  shut('427511376', 'medium-panel-side', [
    { p: [[729.4, 301], [750, 301.1], [750, 318], [730.2, 318]], w: '#DCDCE2', k: '#353537' },
    { p: [[729.6, 301, 9], [1044.6, 302], [1045.2, 414.6], [733.4, 427]], t: [0, 303, 0, 425],
      w: [[0, '#F0F0F5'], [.03, '#F4F4F8'], [.14, '#F3F2F6'], [.27, '#F1F1F4'], [.41, '#EFEEF3'], [.54, '#ECECF0'], [.68, '#EAEAEE'], [1, '#EBEBF0']],
      k: [[0, '#4A4A4B'], [.02, '#616161'], [.05, '#6B6B6B'], [.14, '#69696A'], [.21, '#626264'], [.27, '#5B5B5B'], [.34, '#525252'], [.47, '#48484A'], [.6, '#414143'], [.75, '#3D3D3E'], [1, '#3D3D3F']],
      l: [[[[738, 301.9], [1044.6, 302.9]], 2, '#A9ABB4', '#272729'], [[[750, 302.4], [730, 302.3, 9], [733.8, 427]], 5, 'rgba(165,165,182,.22)', 'rgba(28,28,30,.3)'], [[[750, 302.4], [730, 302.3, 9], [733.8, 427]], 1.8, '#BCBCC8', '#29292B'],
        [[[733.4, 427], [1045, 414.6]], 2, '#D3D3DC', '#303032'], [[[1044.5, 301.6], [1045.2, 415.2]], 1.4, '#83858B', '#1C1C1E', '#8C8C8C']] }
  ]);
  shut('427511367', 'medium-panel-front', [
    { p: [[908.4, 313.4], [932, 305.6], [936, 326], [911.6, 332]], w: '#DADAE2', k: '#3C3C3E' },
    { p: [[909, 313.6, 10], [1098, 250.6], [1121.4, 369.8], [934, 452.6]], t: [1003, 283, 1048, 402],
      w: [[0, '#D5D5DF'], [.05, '#D8D8E2'], [.2, '#DADAE4'], [.45, '#DCDCE6'], [.7, '#DEDEE6'], [.88, '#E1E1E9'], [1, '#E5E5EC']],
      k: [[0, '#37373A'], [.05, '#3A3A3C'], [.2, '#3E3E40'], [.45, '#434345'], [.7, '#474749'], [.88, '#4F4F51'], [1, '#565658']],
      l: [[[[919, 310.6], [1098, 250.9]], 1.3, '#AFAFB9', '#2B2B2D'], [[[930, 307], [909.6, 313.8, 10], [934.4, 452]], 5, 'rgba(160,160,178,.2)', 'rgba(28,28,30,.25)'], [[[930, 307], [909.6, 313.8, 10], [934.4, 452]], 1.5, '#C0C0CB', '#303032'],
        [[[934.4, 452.2], [1121.4, 370]], 1.4, '#D0D0D9', '#3C3C3E'], [[[1098, 250.6], [1121.6, 370.2]], 1.3, '#9A9AA4', '#1D1D1F', '#8C8C8C']] },
    { p: [[609, 252.6], [805, 187.6, 14], [1014, 223.4], [833, 286.6], [832.6, 283.4], [812, 279], [799.6, 282.8]], t: [615, 251, 646, 346],
      w: [[0, '#DFE0E7'], [.5, '#E8E9EE'], [1, '#EEEFF3']], k: [[0, '#464649'], [.5, '#5E5E60'], [1, '#737375']] }
  ]);
  /* the same van to lay out: the name on the big closed panel of the sliding door, the services on the blank panel behind it (a little
     narrower than that panel, so that nothing reaches its round corner). fit: as big as the panel allows, in one or two columns */
  V.SIDES['van-p'] = Object.assign({}, V.SIDES['van-m'], { top: 110, low: 28, frame: { x: 1540, y: 935, w: 1560, h: 560 }, panels: [{ id: 'door-blank', x: 2345, y: 165, w: 1150, h: 380, main: true },
    { id: 'rear-pressed', x: 3595, y: 155, w: 575, h: 375, mark: true, list: true, fit: true }].concat(V.SIDES['van-m'].panels.filter(function (p) { return p.id !== 'rear-pressed'; }).map(function (p) {
    return Object.assign({}, p, { main: false, mark: p.id === 'front-recess', fit: true });
  })) });

  /* ---------- trailers and box vans: the customer types the flat part of one side and of the back (cm) ----------
     The body is drawn round those sizes, true to scale; panel units are mm (mm: 1). The cab and the wheels are cut from our own
     large van picture, so the drawing stands in the same light as the other vehicles.
     price: [side up to this wide, £]. V.SIZES: the least, the most with a price here, the most we can draw (a mockup first). */
  V.SIZED = {
    'box-van': { w: 400, h: 200, back: 'doors', bw: 180, bh: 180, price: [[500, 259]], backs: [['doors', 'Two doors'], ['shutter', 'Roller shutter'], ['none', 'Nothing on the back']] },
    trailer: { w: 250, h: 150, back: 'panel', bw: 140, bh: 140, price: [[250, 169], [500, 219]], backs: [['panel', 'One flat panel'], ['doors', 'Two doors'], ['none', 'Nothing on the back']] }
  };
  V.SIZES = { w: [100, 500, 1400], h: [50, 230, 300], bw: [80, 230, 260], bh: [50, 230, 300] };
  /* the large van picture: px per cm, where it stands on the ground, the cab from its nose to the gap behind the door, the
     front wheel (centre, radius) and the flat strip of the door under the handle (x, y in px, then cm) */
  var CAB = { pics: ['ve-4x4-427084105-w.webp', 've-4x4-427084105-k.webp', 've-4x4-427084105-paint.png'], cm: 2.066, ground: 743, nose: 155, seam: 610, wheel: [353, 676, 67], door: [400, 513, 60, 13] };
  var SLAT = 28;   /* cm between the joints of a roller shutter */

  /* sets a trailer or box van to these sizes: its panels, its layout, its price and where everything is in the picture.
     Sizes from a link or an old visit are put inside the limits first. A size they have not typed is the example of V.SIZED, and the
     back of the example is never higher than their side */
  V.setSize = function (k, from) {
    var d = V.SIZED[k], z = {}, side = 'side-' + k, rear = 'rear-' + k, veh = V.VD2_VEHICLES.filter(function (v) { return v.k === k; })[0];
    from = from || {};
    Object.keys(V.SIZES).forEach(function (n) { var l = V.SIZES[n], v = Math.round(from[n]); z[n] = v > 0 ? Math.min(l[2], Math.max(l[0], v)) : n === 'bh' ? Math.min(d.bh, z.h) : d[n]; });
    z.back = d.backs.some(function (b) { return b[0] === from.back; }) ? from.back : d.back;
    var none = z.back === 'none', over = ['w', 'h'].concat(none ? [] : ['bw', 'bh']).some(function (n) { return z[n] > V.SIZES[n][1]; });
    veh.price = over ? null : d.price.filter(function (p) { return z.w <= p[0]; })[0][1];
    veh.views = none ? [k + '-side'] : [k + '-side', k + '-back'];
    veh.size = z;
    V.PANELS[side] = [z.w * 10, z.h * 10];
    V.SIDES[k] = { panel: side, mm: 1, plans: function (D, S) { return V.flatPlans(D, S, z.w * 10, z.h * 10); } };
    if (none) { delete V.PANELS[rear]; delete V.END_PANELS[rear]; }
    else { V.PANELS[rear] = [z.bw * 10, z.bh * 10]; V.END_PANELS[rear] = { mm: 1, slat: z.back === 'shutter' ? SLAT * 10 : 0, plans: function (D, S) { return V.flatPlans(D, S, z.bw * 10, z.bh * 10, z.back === 'doors', true); } }; }
    if (k === 'box-van') V.PANELS['cab-' + k] = [CAB.door[2] * 10, CAB.door[3] * 10];
    V.VIEWS.forEach(function (v) { if (v.sized === k) { v.stamp = [z.w, z.h, z.back, z.bw, z.bh].join(); v.areas = v.rear ? (none ? [] : backAreas(k, z)) : sideAreas(k, z); } });
    return z;
  };

  /* cm to picture: x from the front of the box, y up from the ground. The flat part has a trim round it */
  function place(k, z, rear) {
    var van = k === 'box-van', h = rear ? z.bh : z.h, floor = van ? 84 : 58, b = { van: van, floor: floor, flat: floor + 12, top: floor + 12 + h + 8, L: (rear ? z.bw : z.w) + 16 };
    b.front = rear ? 0 : van ? (CAB.seam - CAB.nose) / CAB.cm + 3 : 104;
    b.k = Math.min(1290 / (b.front + b.L), 632 / b.top, 3.6);
    b.x = 750 - (b.front + b.L) * b.k / 2 + b.front * b.k; b.y = 745;
    b.X = function (cm) { return b.x + cm * b.k; }; b.Y = function (cm) { return b.y - cm * b.k; };
    return b;
  }
  function area(b, panel, x, y, w, h) { return { panel: panel, size: V.PANELS[panel], quad: [b.X(x), b.Y(y + h), b.X(x + w), b.Y(y + h), b.X(x + w), b.Y(y), b.X(x), b.Y(y)], mask: 've-all', a: [1, 1, 0, 0] }; }
  function sideAreas(k, z) {
    var b = place(k, z), l = [area(b, 'side-' + k, 8, b.flat, z.w, z.h)], d = CAB.door;
    if (b.van) l.push(area(b, 'cab-' + k, (d[0] - CAB.seam) / CAB.cm - 3, (CAB.ground - d[1]) / CAB.cm - d[3], d[2], d[3]));
    return l;
  }
  function backAreas(k, z) { var b = place(k, z, true); return [area(b, 'rear-' + k, 8, b.flat, z.bw, z.bh), area(b, 'plateR', b.L / 2 - 26, b.floor - 21.5, 52, 13.5)]; }

  /* the three pictures the engine mixes: w with white paint, k with black paint, p white where the paint is */
  function draw(k, z, rear, pics) {
    var b = place(k, z, rear), X = b.X, Y = b.Y, u = b.k, L = [0, 1, 2].map(function () { var c = document.createElement('canvas'); c.width = 1500; c.height = 1000; return c.getContext('2d'); }), W = L[0], K = L[1], P = L[2];
    var PAINT = ['#F1F2F5', '#E6E7EC', '#E0E1E7', '#DDDEE5', '#D6D7DF'], NIGHT = ['#A5A4A9', '#66656A', '#59585D', '#535257', '#4A494E'], ALU = ['#E3E5E8', '#B4B7BD', '#CDD0D5', '#9A9DA4'], POST = ['#D5D8DC', '#C2C5CA', '#AFB2B8'], DARK = ['#3A3C42', '#1F2024'];
    /* one colour, or colours from top to bottom */
    function tone(g, c, y0, y1) { if (typeof c === 'string') return c; var t = g.createLinearGradient(0, y0, 0, y1); c.forEach(function (v, i) { t.addColorStop(i / (c.length - 1), v); }); return t; }
    /* a box in cm: left, foot, width, height, corner radius (one, or four from the top left). dark: its colours under black paint; without it the part is not painted */
    function part(x, y, w, h, r, light, dark) {
      var x0 = X(x), y0 = Y(y + h), x1 = X(x + w), y1 = Y(y), q = (r && r.length ? r : [r, r, r, r]).map(function (v) { return (v || 0) * u; });
      [[W, light], [K, dark || light], [P, dark ? '#FFF' : '#000']].forEach(function (l) {
        var g = l[0]; g.beginPath(); g.moveTo(x0 + q[0], y0); g.lineTo(x1 - q[1], y0); g.quadraticCurveTo(x1, y0, x1, y0 + q[1]); g.lineTo(x1, y1 - q[2]); g.quadraticCurveTo(x1, y1, x1 - q[2], y1);
        g.lineTo(x0 + q[3], y1); g.quadraticCurveTo(x0, y1, x0, y1 - q[3]); g.lineTo(x0, y0 + q[0]); g.quadraticCurveTo(x0, y0, x0 + q[0], y0); g.closePath(); g.fillStyle = tone(g, l[1], y0, y1); g.fill();
      });
    }
    function line(x0, y0, x1, y1, cm, col) { [W, K].forEach(function (g) { g.strokeStyle = col; g.lineWidth = Math.max(1, cm * u); g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke(); }); }
    function disc(x, y, r, col) { [W, K].forEach(function (g) { g.fillStyle = col; g.beginPath(); g.arc(X(x), Y(y), r * u, 0, 7); g.fill(); }); }
    /* the shadow on the floor, from the same picture: its fading ends as they are, the middle as long as it takes. open: it runs on from the cab's */
    function shadow(x0, x1, open) {
      var s = u / CAB.cm, l = X(x0), r = X(x1), y = b.y - 15 * s, q = open ? 0 : 60 * s;
      [W, K].forEach(function (g) {
        if (!open) g.drawImage(pics[0], 40, 728, 200, 38, l + q - 200 * s, y, 200 * s, 38 * s);
        g.drawImage(pics[0], 660, 728, 300, 38, l + q - 1, y, r - 60 * s - l - q + 2, 38 * s);
        g.drawImage(pics[0], 1240, 728, 240, 38, r - 60 * s, y, 240 * s, 38 * s);
      });
    }
    function wheel(cx, r) {
      var q = CAB.wheel, f = r * u / q[2];
      [W, K].forEach(function (g) {
        g.strokeStyle = '#26272C'; g.lineWidth = 5 * u; g.beginPath(); g.arc(X(cx), Y(r), (r + 6) * u, Math.PI, 0); g.stroke();   /* the mudguard */
        g.save(); g.beginPath(); g.arc(X(cx), Y(r), r * u, 0, 7); g.clip(); g.drawImage(pics[0], q[0] - 70, q[1] - 70, 140, 140, X(cx) - 70 * f, Y(r) - 70 * f, 140 * f, 140 * f); g.restore();
      });
    }
    /* the box with its trims and corner posts */
    function box() {
      var w = b.L, f = b.floor, t = b.top;
      part(0, f, w, t - f, [3, 3, 0, 0], PAINT, NIGHT);
      part(0, f, 5, t - f, [3, 0, 0, 0], POST); part(w - 5, f, 5, t - f, [0, 3, 0, 0], POST); part(0, t - 5, w, 5, [3, 3, 0, 0], ALU); part(0, f, w, 8, 0, ALU);
      [[5, f + 8, 5, t - 5], [w - 5, f + 8, w - 5, t - 5], [5, t - 5, w - 5, t - 5], [5, f + 8, w - 5, f + 8]].forEach(function (l) { line(l[0], l[1], l[2], l[3], .5, 'rgba(30,32,40,.4)'); });
    }
    [W, K].forEach(function (g) { g.fillStyle = tone(g, ['#FAFAFA', '#F7F7F7'], 0, 1000); g.fillRect(0, 0, 1500, 1000); }); P.fillStyle = '#000'; P.fillRect(0, 0, 1500, 1000);
    var i, m, c = b.L / 2, f = b.floor;
    if (rear) {
      shadow(2, b.L - 2);
      [6, b.L - 26].forEach(function (x) { part(x, 0, 20, f - 16, 4, DARK); });
      part(8, f - 14, b.L - 16, 14, 0, DARK);
      box();
      if (z.back === 'doors') {
        line(c, f + 8, c, b.top - 5, .9, 'rgba(24,26,32,.75)'); part(c - 6, f + 3, 12, 2, .8, '#3A3C42');
        [.16, .5, .84].forEach(function (q) { [4, b.L - 10].forEach(function (x) { part(x, f + 6 + (b.top - f - 11) * q, 6, 4, 1, ALU); }); });
      }
      if (z.back === 'shutter') {
        for (i = b.flat + SLAT; i < b.top - 8; i += SLAT) { line(5, i, b.L - 5, i, .8, 'rgba(24,26,32,.45)'); line(5, i - .9, b.L - 5, i - .9, .5, 'rgba(255,255,255,.5)'); }
        part(c - 10, f + 3, 20, 2.4, 1, '#3A3C42');
      }
      /* the light board: lamps, red triangles on a trailer, and the plate. Nothing is ever cut for these places */
      part(1, f - 25, b.L - 2, 21, 2, DARK);
      [0, 1].forEach(function (s) { [[4, 11, '#C3161C'], [15.5, 5, '#F08A1C'], [21, 4, '#E9EAEE']].forEach(function (l) { part(s ? b.L - l[0] - l[1] : l[0], f - 22, l[1], 14, .8, l[2]); }); });
      if (!b.van && b.L > 135) [c - 36, c + 36].forEach(function (x) { [W, K].forEach(function (g) { g.fillStyle = '#D21F26'; g.beginPath(); g.moveTo(X(x), Y(f - 7)); g.lineTo(X(x + 7), Y(f - 21)); g.lineTo(X(x - 7), Y(f - 21)); g.closePath(); g.fill(); }); });
    } else if (b.van) {
      var r = CAB.wheel[2] / CAB.cm, n = b.L * .68, s = u / CAB.cm, x0 = CAB.nose - 55, sw = CAB.seam - x0;
      /* the cab at the scale of the box */
      L.forEach(function (g, j) { g.drawImage(pics[j], x0, 170, sw, 600, X(-3) - sw * s, b.y - (CAB.ground - 170) * s, sw * s, 600 * s); });
      shadow(-3, b.L, true);
      part(-3.4, 34, 4, Math.min(216, b.top - 14) - 34, 0, '#17181B');
      part(-2, 62, b.L - 2, 24, 0, DARK);
      [b.L * .1, n - r - 30].forEach(function (x) { part(x, 34, 4, 32, 0, '#2A2B30'); }); [38, 53].forEach(function (y) { part(6, y, n - r - 24, 7, 1.5, ALU); });   /* side guard */
      part(b.L - 6, 40, 6, 24, 1, '#2A2B30');
      /* the peak over the cab, when the box is higher than the cab */
      if (b.top > 262) { part(-78, 237, 82, b.top - 237, [16, 0, 0, 7], PAINT, NIGHT); line(-71, 237, 0, 237, .7, 'rgba(30,32,40,.5)'); }
      box(); wheel(n, r);
    } else {
      var q = 30, at = b.L * .54, two = z.w > 300 ? q + 4 : 0;
      shadow(12 - b.front, b.L);
      /* tow bar, hitch and jockey wheel */
      part(0, 44, b.L, 15, 0, DARK); part(-90, 44, 94, 7, 1, DARK); part(-104, 43, 20, 10, [6, 3, 2, 5], '#2B2D32'); part(-101, 53, 13, 3, 1.5, '#17181B');
      part(-70, 13, 5, 48, 1, ALU); part(-73, 60, 14, 3, 1.5, '#2B2D32'); disc(-67.5, 9.5, 9.5, '#1B1C20'); disc(-67.5, 9.5, 4, '#A6A9B0');
      box(); (two ? [at - two, at + two] : [at]).forEach(function (x) { wheel(x, q); });
    }
    if (!rear) { for (i = 1, m = Math.max(2, Math.round(b.L / 160)); i <= m; i++) part(b.L * (i - .5) / m - 4, f + 2.4, 8, 3.2, .8, '#F08A1C'); part(b.L - 5, f - 12, 4, 10, .8, '#C3161C'); }
    var all = document.createElement('canvas'), a = all.getContext('2d'); all.width = all.height = 2; a.fillStyle = '#FFF'; a.fillRect(0, 0, 2, 2);
    return { k: K.canvas, w: W.canvas, p: P.canvas, all: all };
  }
  Object.keys(V.SIZED).forEach(function (k) {
    [false, true].forEach(function (rear) {
      var id = k + (rear ? '-back' : '-side');
      V.VIEWS.push({ id: id, sized: k, rear: rear, label: rear ? 'Back' : 'Side', size: [1500, 1000], k: id + '-k', w: id + '-w', p: id + '-p', areas: [], pics: k === 'box-van' && !rear ? CAB.pics : CAB.pics.slice(0, 1),
        draw: function (pics) { var v = this, o = draw(k, V.VD2_VEHICLES.filter(function (x) { return x.k === k; })[0].size, rear, pics); return { k: o.k, w: o.w, p: o.p, masks: v.areas.map(function () { return o.all; }), stamp: v.stamp }; } });
    });
    V.setSize(k);
  });

  /* the vehicle alone in its picture (measured, px of a 1500 x 1000 picture): the page shows this part, not the empty studio round it */
  var TIGHT = {
    '426556226': [149, 274, 1349, 743], 'rear-van-s': [313, 96, 1183, 947], '427511376': [150, 259, 1340, 743], '427511367': [209, 126, 1269, 909], 'rear-van-m': [318, 90, 1185, 952],
    'medium-panel-side': [150, 259, 1340, 743], 'medium-panel-front': [209, 126, 1269, 909], '427084105': [145, 236, 1343, 759], '427084098': [149, 203, 1311, 804], pickup: [120, 269, 1387, 728],
    'rear-pickup': [318, 121, 1178, 949], estate: [117, 307, 1367, 710], '429012183': [154, 241, 1345, 757], '429012180': [216, 100, 1251, 909], '429012190': [354, 117, 1147, 907], '429012193': [158, 204, 1292, 787],
    'box-van-side': [95, 118, 1406, 761], 'box-van-back': [360, 112, 1140, 761], 'trailer-side': [150, 115, 1350, 762], 'trailer-back': [360, 115, 1140, 762]
  };
  V.VIEWS.forEach(function (v) { var t = TIGHT[v.id]; if (t) v.tight = { x: t[0], y: t[1], w: t[2] - t[0], h: t[3] - t[1] }; });
})(window.VED4);
