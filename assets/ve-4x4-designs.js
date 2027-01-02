/* ============================================================
   VECTOR EDGE - 4x4 DESIGNER: DESIGNS
   The six van-designer layouts. A design's panels(S) returns the Defender's front / bonnet / rear
   (the SIDE of every vehicle is composed in ve-4x4-sides.js), per panel
   a list of elements {x, y, w, h, draw(ctx, w, h), shape}. Boxes are in MASTER panel px
   (the guides of views 183 side, 190 front, 185 bonnet, 187 rear). The other side (sideB, nose
   right) and the mirrored rear are made from these by moving the boxes; text is never
   mirrored, elements marked shape:true are (so a sweep still rises towards the back).
   S = state: name services phone web email insta reg logo(Image|null) font col[] (hex).
   ============================================================ */
window.VED4 = window.VED4 || {};
(function (V) {
  /* master zones, panel px (measured on the guides with tests/car-src/grid-crop.py) */
  var Z = {
    door: { x: 1430, y: 600, w: 1700, h: 630 },      /* sideA: both doors between the arches */
    rq: { x: 3170, y: 590, w: 1120, h: 225 },        /* sideA: rear quarter above the arch */
    wing: { x: 170, y: 650, w: 1060, h: 180 },       /* sideA: front wing above the arch */
    sill: 1240,
    /* front face: only the bumper corners under the lamps take vinyl (the bar is black grille) */
    cornerL: { x: 60, y: 420, w: 640, h: 380 }, cornerR: { x: 2210, y: 420, w: 640, h: 380 },
    lip: { x: 404, y: 1150, w: 900, h: 150 },      /* bonnet: front edge, between its shut lines, reads from the front */
    bonnet: { x: 430, y: 440, w: 900, h: 830 },
    rearBand: { x: 560, y: 1000, w: 1780, h: 66 },
    rearLow: { x: 640, y: 1338, w: 1640, h: 128 },
    rearStrip: { x: 2405, y: 130, w: 200, h: 800 }
  };
  V.ZONES = Z;

  /* ---------- drawing helpers (local box coords) ---------- */
  function el(x, y, w, h, draw, shape) { return { x: x, y: y, w: w, h: h, draw: draw, shape: !!shape }; }
  function fitFont(ctx, str, family, weight, size, maxW) {
    ctx.font = weight + ' ' + size + 'px ' + family;
    var w = ctx.measureText(str).width;
    if (w > maxW) { size = size * maxW / w; ctx.font = weight + ' ' + size + 'px ' + family; }
    return size;
  }
  /* words on two lines, broken where the longer one comes out shortest */
  function halves(ctx, str) {
    var w = str.split(' '), best = null;
    for (var i = 1; i < w.length; i++) {
      var l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = Math.max(ctx.measureText(l[0]).width, ctx.measureText(l[1]).width);
      if (!best || m < best.w) best = { l: l, w: m };
    }
    return best;
  }
  /* text fitted to its box: o = {font, weight, colour, align, size (default box h), skew, two: on two lines where that is clearly bigger} */
  function text(x, y, w, h, str, o) {
    return el(x, y, w, h, function (ctx, W, H) {
      if (!str) return;
      ctx.save();
      if (o.skew) { ctx.translate(0, H); ctx.transform(1, 0, o.skew, 1, 0, 0); ctx.translate(0, -H); }
      var size = fitFont(ctx, str, o.font, o.weight || '700', o.size || H * .8, W), l = [str], b = o.two && halves(ctx, str), s = b ? Math.min(H * .46, size * W / b.w) : 0;
      if (b && s > size * 1.15) { l = b.l; size = s; ctx.font = (o.weight || '700') + ' ' + size + 'px ' + o.font; }
      ctx.fillStyle = o.colour;
      ctx.textBaseline = 'middle';
      ctx.textAlign = o.align || 'left';
      var ax = o.align === 'center' ? W / 2 : o.align === 'right' ? W : 0;
      l.forEach(function (t, i) { ctx.fillText(t, ax, H / 2 + size * (.04 + (i - (l.length - 1) / 2) * 1.06)); });
      ctx.restore();
    });
  }
  /* the name as the mark, until there is a logo */
  function word(S, o) { return function (ctx, W, H) { text(0, 0, W, H, up(S.name), Object.assign({ two: true, align: 'center' }, o)).draw(ctx, W, H); }; }
  function rect(x, y, w, h, colour) { return el(x, y, w, h, function (ctx, W, H) { ctx.fillStyle = colour; ctx.fillRect(0, 0, W, H); }, true); }
  /* polygon in box-relative fractions [[fx, fy], ...] */
  function poly(x, y, w, h, pts, colour) {
    return el(x, y, w, h, function (ctx, W, H) {
      ctx.fillStyle = colour; ctx.beginPath();
      pts.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](p[0] * W, p[1] * H); });
      ctx.closePath(); ctx.fill();
    }, true);
  }
  function chevrons(x, y, w, h, c1, c2) {
    return el(x, y, w, h, function (ctx, W, H) {
      ctx.fillStyle = c2; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      ctx.fillStyle = c1;
      var step = H * 1.6;
      for (var sx = -H; sx < W + H; sx += step) {
        ctx.beginPath(); ctx.moveTo(sx, H); ctx.lineTo(sx + step / 2, H); ctx.lineTo(sx + step / 2 + H, 0); ctx.lineTo(sx + H, 0); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }, true);
  }
  /* the diamond bolt mark (mascot / reflective placeholder logo) */
  function boltMark(ctx, W, H, colour) {
    var s = Math.min(W, H), ox = (W - s) / 2, oy = (H - s) / 2;
    ctx.save(); ctx.translate(ox, oy);
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.moveTo(s / 2, 0); ctx.lineTo(s, s / 2); ctx.lineTo(s / 2, s); ctx.lineTo(0, s / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(s * .56, s * .14); ctx.lineTo(s * .3, s * .54); ctx.lineTo(s * .48, s * .54); ctx.lineTo(s * .42, s * .86); ctx.lineTo(s * .7, s * .44); ctx.lineTo(s * .52, s * .44); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function lightning(ctx, W, H, colour) {
    ctx.fillStyle = colour; ctx.beginPath();
    [[.62, 0], [.08, .56], [.42, .56], [.26, 1], [.94, .36], [.56, .36], [.82, 0]].forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](p[0] * W, p[1] * H); });
    ctx.closePath(); ctx.fill();
  }
  /* customer logo if uploaded, else the design's own mark */
  function logo(S, x, y, w, h, placeholder) {
    return el(x, y, w, h, function (ctx, W, H) {
      if (S.logo) {
        var r = Math.min(W / S.logo.width, H / S.logo.height), lw = S.logo.width * r, lh = S.logo.height * r;
        ctx.drawImage(S.logo, (W - lw) / 2, (H - lh) / 2, lw, lh);
      } else placeholder(ctx, W, H);
    });
  }
  function camo(x, y, w, h, cols, seed) {
    return el(x, y, w, h, function (ctx, W, H) {
      var s = seed;
      function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
      for (var n = 0; n < 70; n++) {
        ctx.fillStyle = cols[n % cols.length];
        var cx = rnd() * W, cy = rnd() * H, r = (.04 + rnd() * .07) * W;
        ctx.beginPath();
        for (var a = 0; a <= 12; a++) {
          var t = a / 12 * Math.PI * 2, rr = r * (.6 + rnd() * .55);
          ctx[a ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * rr * 1.5, cy + Math.sin(t) * rr * .75);
        }
        ctx.closePath(); ctx.fill();
      }
    }, true);
  }
  function up(s) { return (s || '').toUpperCase(); }
  function contact(S) { return [S.phone, S.web].filter(Boolean).join('   ·   '); }
  /* shared with ve-4x4-designs-2.js (more layouts) */
  V.H = { el: el, text: text, rect: rect, poly: poly, chevrons: chevrons, logo: logo, boltMark: boltMark, lightning: lightning, camo: camo, up: up, contact: contact, fitFont: fitFont, word: word };

  var D = Z.door;
  /* ---------- the six designs ---------- */
  V.DESIGNS = [
    { k: 'mascot', lip: ['name', 0], n: 'Mascot Badge', d: 'Big slanted name, social handles & your mark',
      f: ['name', 'web', 'insta', 'fb', 'tiktok'], font: "'Archivo Black',sans-serif",
      cols: [['Lettering', 'Black'], ['Flash', 'Golden Yellow']],
      panels: function (S) {
        var c = S.col[0], F = S.font;
        var socials = [['insta', '◎'], ['fb', 'f'], ['tiktok', '♪']].filter(function (s) { return S[s[0]]; });
        return {
          bonnet: [logo(S, Z.bonnet.x + 270, Z.bonnet.y + 180, 360, 360, function (x, W, H) { boltMark(x, W, H, c); })],
          rear: [text(Z.rearLow.x, Z.rearLow.y + 10, Z.rearLow.w, 108, S.web, { font: F, colour: c, align: 'center' })]
        };
      } },
    { k: 'volt-service', lip: ['web', 2], n: 'Bolt Stripe', d: 'Bold lightning band, name, tagline & services',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif",
      cols: [['Band', 'Brilliant Blue'], ['Bolt', 'Yellow'], ['Lettering', 'Brilliant Blue']],
      panels: function (S) {
        var F = S.font;
        return {
          bonnet: [
            el(Z.bonnet.x + 330, Z.bonnet.y + 120, 240, 330, function (x, W, H) { lightning(x, W, H, S.col[1]); }, true),
            text(Z.bonnet.x, Z.bonnet.y + 500, Z.bonnet.w, 120, up(S.name), { two: 1, font: F, colour: S.col[2], align: 'center', weight: '800' })
          ],
          rear: [
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, contact(S), { font: F, colour: S.col[2], align: 'center', weight: '800' }),
            rect(Z.rearBand.x, Z.rearBand.y + 8, Z.rearBand.w, 48, S.col[0])
          ]
        };
      } },
    { k: 'greenblade', lip: ['phone', 2], n: 'Lower Sweep', d: 'Colour sweep along the sills, name, services & contact',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif",
      cols: [['Sweep', 'Green'], ['Accent stripe', 'Lime Green'], ['Name', 'Green'], ['Contact on sweep', 'White']],
      panels: function (S) {
        var F = S.font, top = 930, bot = Z.sill + 20;
        return {
          front: [rect(0, 430, 2913, 439, S.col[0])],
          bonnet: [text(Z.bonnet.x, Z.bonnet.y + 300, Z.bonnet.w, 140, up(S.name), { two: 1, font: F, colour: S.col[2], align: 'center', weight: '800' }),
            text(Z.bonnet.x + 60, Z.bonnet.y + 450, Z.bonnet.w - 120, 70, S.services, { font: F, colour: S.col[2], align: 'center', weight: '600' })],
          rear: [rect(0, 1080, 2966, 441, S.col[0]),
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, contact(S), { font: F, colour: S.col[3], align: 'center', weight: '800' })]
        };
      } },
    { k: 'volt-link', lip: ['web', 0], n: 'Link Bars', d: 'Logo lockup with an angular link graphic',
      f: ['name', 'services', 'phone', 'web'], font: "'Exo 2',sans-serif",
      cols: [['Bars & lettering', 'Dark Blue'], ['Mark', 'Golden Yellow']],
      panels: function (S) {
        var F = S.font, c = S.col[0];
        return {
          bonnet: [logo(S, Z.bonnet.x + 330, Z.bonnet.y + 140, 240, 280, function (x, W, H) { lightning(x, W, H, S.col[1]); }),
            text(Z.bonnet.x, Z.bonnet.y + 470, Z.bonnet.w, 130, up(S.name), { two: 1, font: F, colour: c, align: 'center', weight: '800' })],
          rear: [poly(Z.rearStrip.x, Z.rearStrip.y + 200, Z.rearStrip.w, 500, [[0, 0], [1, .3], [1, .55], [0, .25]], c),
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, S.phone, { font: F, colour: c, align: 'center', weight: '800' })]
        };
      } },
    { k: 'reflective', lip: ['phone', 2], n: 'Reflective', d: 'Chevron sill markings, your logo & contact',
      f: ['name', 'phone', 'web'], font: "'Archivo Black',sans-serif",
      cols: [['Chevrons', 'Red'], ['Chevron ground', 'White'], ['Lettering', 'Black']],
      panels: function (S) {
        var F = S.font, c = S.col[2];
        return {
          front: [chevrons(Z.cornerL.x, 700, Z.cornerL.w, 90, S.col[0], S.col[1]), chevrons(Z.cornerR.x, 700, Z.cornerR.w, 90, S.col[0], S.col[1])],
          bonnet: [logo(S, Z.bonnet.x + 40, Z.bonnet.y + 300, Z.bonnet.w - 80, 200, word(S, { font: F, colour: c, weight: '400', size: 180 }))],
          rear: [chevrons(Z.rearBand.x, Z.rearBand.y + 6, Z.rearBand.w, 54, S.col[0], S.col[1]),
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, contact(S), { font: F, colour: c, align: 'center', weight: '400' })]
        };
      } },
    { k: 'camo', n: 'Camo', d: 'Camo pattern with chevron sills & your logo',
      f: ['name'], font: "'Archivo Black',sans-serif",
      cols: [['Camo 1', 'Dark Green'], ['Camo 2', 'Grey'], ['Camo 3', 'Black'], ['Logo lettering', 'Black'], ['Name plate', 'White']],
      panels: function (S) {
        var F = S.font, cam = [S.col[0], S.col[1], S.col[2]];
        var mark = word(S, { font: F, colour: S.col[3], weight: '400', size: 180 });
        return {
          front: [camo(0, 0, 2913, 869, cam, 3)],
          bonnet: [camo(0, 0, 1763, 1436, cam, 11), logo(S, Z.bonnet.x + 40, Z.bonnet.y + 300, Z.bonnet.w - 80, 200, mark)],
          rear: [camo(0, 0, 2966, 1521, cam, 5)]
        };
      } }
  ];

  /* ---------- panel canvases ---------- */
  var SCALE = 0.4;
  /* sideA -> sideB (nose right): view 187's side guide registered to the mirrored 183 guide
     (register.py 'sideAtoB'). Text stays readable; shapes are mirrored. */
  var SIDE_B = { fx: function (x) { return (4704 - x) * 1.0864 + 148.8; }, sx: 1.0864, fy: function (y) { return y * 1.0427 - 42.5; }, sy: 1.0427 };
  function paint(ctx, els, map) {
    els.forEach(function (e) {
      var x = e.x, y = e.y, w = e.w, h = e.h, mirror = false;
      if (map) { var x1 = map.fx(e.x), x2 = map.fx(e.x + e.w); x = Math.min(x1, x2); w = Math.abs(x2 - x1); y = map.fy(e.y); h = e.h * map.sy; mirror = x2 < x1; }
      ctx.save();
      ctx.translate(x, y);
      if (mirror && e.shape) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      ctx.scale(w / e.w, h / e.h);
      e.draw(ctx, e.w, e.h);
      ctx.restore();
    });
  }
  function canvasFor(name) {
    var s = V.PANELS[name], c = document.createElement('canvas');
    c.width = Math.round(s[0] * SCALE); c.height = Math.round(s[1] * SCALE);
    var ctx = c.getContext('2d');
    ctx.scale(SCALE, SCALE);
    return { c: c, ctx: ctx };
  }
  function plate(S, rear) {
    var p = canvasFor(rear ? 'plateR' : 'plateF'), ctx = p.ctx;
    ctx.fillStyle = rear ? '#F5D400' : '#F4F4F2'; ctx.fillRect(0, 0, 750, 195);
    ctx.fillStyle = '#123E9C'; ctx.fillRect(0, 0, 92, 195);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 46px Arial'; ctx.textAlign = 'center'; ctx.fillText('UK', 46, 160);
    var reg = (S.reg || 'VE24 DGN').toUpperCase();
    ctx.fillStyle = '#111'; ctx.textBaseline = 'middle';
    fitFont(ctx, reg, "'Barlow Condensed','Arial Narrow',sans-serif", '700', 150, 610);
    ctx.fillText(reg, 92 + 329, 104);
    return p.c;
  }
  /* all panel canvases for a design + state */
  V.buildPanels = function (design, S, vehicle) {
    var P = design.panels(S), out = {}, G = V.SIDES[vehicle || 'defender'];
    /* the side is composed for this vehicle's own panel (ve-4x4-sides.js) */
    var side = V.SIDE[design.k] ? V.SIDE[design.k](S, G) : [];
    /* lettering on the bonnet's front edge (where the maker's name sits): reads from the front */
    if (design.lip) {
      var L = design.lip, str = S[L[0]];
      P.bonnet = (P.bonnet || []).concat([text(Z.lip.x, Z.lip.y, Z.lip.w, Z.lip.h, L[0] === 'name' ? up(str) : str, { two: L[0] === 'name', font: S.font, colour: S.col[L[1]], align: 'center', weight: '800' })]);
    }
    var a = canvasFor(G.panel); paint(a.ctx, side); out[G.panel] = a.c;
    if (G.panel !== 'sideA') {
      var vk = G.panel.replace('side-', '');
      ['bonnet', 'rear'].forEach(function (kind) {
        var pn = kind + '-' + vk;
        if (V.PANELS[pn] && V.ENDS) { var c = canvasFor(pn); paint(c.ctx, V.ENDS(design, S, kind, V.PANELS[pn])); out[pn] = c.c; }
      });
      out.plateF = plate(S, false); out.plateR = plate(S, true); return out;
    }
    /* the other side only if a camera view shows it */
    if (V.VIEWS.some(function (v) { return v.areas.some(function (x) { return x.panel === 'sideB'; }); })) { var b = canvasFor('sideB'); paint(b.ctx, side, SIDE_B); out.sideB = b.c; }
    ['front', 'bonnet', 'rear'].forEach(function (n) { var c = canvasFor(n); paint(c.ctx, P[n] || []); out[n] = c.c; });
    var W = V.PANELS.rear[0], rf = canvasFor('rear');
    paint(rf.ctx, P.rear || [], { fx: function (x) { return W - x; }, sx: 1, fy: function (y) { return y; }, sy: 1 });
    out['rear:flip'] = rf.c;
    out.plateF = plate(S, false); out.plateR = plate(S, true);
    return out;
  };
})(window.VED4);
