/* ============================================================
   VECTOR EDGE - DESIGNER DATA + DRAWING HELPERS
   Shared palettes, fonts and SVG helpers. Every preview is drawn
   in a 600 x 400 viewBox. Load before ve-designer-core.js.
   ============================================================ */
(function () {
  'use strict';
  var VED = window.VED = window.VED || {};
  VED.products = {}; VED.order = [];
  VED.register = function (key, cfg) { cfg.key = key; VED.products[key] = cfg; VED.order.push(key); };
  /* VED.family(key, { name, group, facts, tile, ask, members: [[label, memberKey, sub], ...] }): one
     product on the hub. Its first question picks a member, and that member's designer runs under it. */
  VED.families = {}; VED.memberOf = {};
  VED.family = function (key, o) { o.key = key; VED.families[key] = o; VED.order.push(key); o.members.forEach(function (m) { VED.memberOf[m[1]] = key; }); };
  /* Hard production limits, cm, short side. Never raise without asking the workshop. */
  VED.LIMITS = { cut: 58, print: 130, laminate: 74 };

  /* Oracal 651 - same list the Cut Vinyl Designer uses */
  var O = '010 White #FFFFFF|020 Golden Yellow #F5C501|021 Yellow #FFD500|022 Light Yellow #F4DA00|023 Cream #EEDC91|025 Brimstone Yellow #C8A02C|026 Apricot #F89E64|034 Orange #F58220|047 Orange Red #DC371B|030 Dark Red #B71017|031 Red #C8102E|032 Light Red #E83D2C|086 Burgundy #6E1F23|045 Soft Pink #F4A1AF|041 Pink #DA0F71|040 Violet #6F2C91|043 Lavender #B19BC7|049 King Blue #142E5C|050 Dark Blue #0F2A4E|051 Gentian Blue #14366F|052 Azure Blue #007FAE|053 Light Blue #4DA9DD|054 Turquoise Blue #00608F|056 Ice Blue #84C0DD|057 Traffic Blue #005CB9|067 Sky Blue #6CACE4|055 Mint #00A99D|060 Dark Green #006634|061 Green #008752|062 Light Green #00A14B|063 Lime-Tree Green #ABC72A|064 Yellow Green #C6CE2C|066 Turquoise Green #007368|080 Brown #5B3F2B|081 Light Brown #8E5B2E|082 Beige #D6BBA0|070 Black #000000|073 Dark Grey #4A4F54|074 Middle Grey #75787B|072 Light Grey #A7A8AA|090 Silver Metallic #C7C7C7 P|091 Gold Metallic #B89D5C P|092 Copper Metallic #A66E2C P';
  var parse = function (str) { return str.split('|').map(function (r) { var m = r.match(/^(\S+) (.+?) (#[0-9A-F]{6})( P)?$/i); return { code: m[1], name: m[2], hex: m[3], premium: !!m[4] }; }); };
  VED.PALETTES = {
    oracal: parse(O),
    print: parse('- White #FFFFFF|- Black #111418|- Safety Yellow #FFD500|- Signal Red #C8102E|- Traffic Blue #005CB9|- Green #008752|- Orange #F58220|- Navy #142E5C|- Grey #75787B'),
    frost: parse('- Dusted frost #DDE6EA|- Sparkle frost #EEF3F5')
  };
  VED.PALETTES.print.forEach(function (c) { c.code = ''; }); VED.PALETTES.frost.forEach(function (c) { c.code = ''; });
  /* Photo scenes for the "in place" preview, exported from the mockup PSDs by
     scratchpad extract-scenes.py. Per scene: photo src + size in px, view = the part to keep on
     screen, tint = mask of a recolourable object, over = photo-space overlays. Per plane:
     quad = where the artwork's corners land (TL, TR, BR, BL, photo px), aw x ah = artwork size,
     blend / op = how the plane sits on the photo, mask = a cut-out (white keeps), over = shading
     images in artwork units, clipped to the artwork. The engine bends each plane with matrix3d. */
  VED.SCENES = VED.SCENES || {};
  VED.SCENES["window-1"] = {"src":"ve-scene-window-1.jpg","w":1500,"h":1000,"view":[480,300,1110,700],"planes":[{"quad":[495,46.7,1096.6,176.4,1090.9,791.7,488.9,920.3]}],"alt":"Shop window from the street"};
  VED.SCENES["office-1"] = {"src":"ve-scene-office-1.jpg","w":1500,"h":844,"view":[200,40,1260,820],"planes":[{"quad":[301.9,-0.5,1500,-46.1,1500,843.8,301.9,802.1],"aw":600,"ah":391.8},{"quad":[0,-114.9,273.5,0.4,274.1,799.5,0,917.7],"aw":600,"ah":1195.8}],"alt":"Glass office partition with a door"};
  VED.SCENES["hat-1"] = {"src":"ve-scene-hat-1.jpg","w":1500,"h":1500,"view":[177,244,1325,1241],"tint":"ve-scene-hat-1-mask.png","planes":[{"quad":[570.3,658.2,940.5,658.2,940.5,1028.4,570.3,1028.4],"over":[{"src":"ve-scene-hat-1-shade.png","r":[-29.2,-29.2,658.3,658.3],"blend":"multiply","op":0.4},{"src":"ve-scene-hat-1-light.png","r":[-29.2,-29.2,658.3,658.3],"blend":"screen","op":0.56}]}],"alt":"Hard hat, front view"};
  VED.SCENES["floor-1"] = {"src":"ve-scene-floor-1.jpg","w":1500,"h":1326,"view":[130.8,95.2,1374.1,1001.9],"planes":[{"quad":[130.8,95.2,1374.1,95.2,1374.1,1001.9,130.8,1001.9],"aw":600,"ah":437.5,"mask":{"src":"ve-scene-floor-1-keep.png","r":[0,0,600,437.5]},"over":[{"src":"ve-scene-floor-1-shade.png","r":[2.2,2.7,595.8,431.1],"blend":"multiply","op":0.84},{"src":"ve-scene-floor-1-shade.png","r":[2.2,2.7,595.8,431.1],"blend":"hard-light","op":0.24}]}],"pxcm":7.58,"alt":"Floor sticker seen from above, with feet on it"};
  VED.SCENES["canvas-1"] = {"src":"ve-scene-canvas-1.jpg","w":1000,"h":1500,"view":[80,230,920,1400],"over":[{"src":"ve-scene-canvas-1-shadow.png","r":[122.4,270.3,128.7,1067.8],"blend":"multiply","op":0.5},{"src":"ve-scene-canvas-1-border-shine.png","r":[143.7,270.6,108.6,1065.1],"blend":"screen","op":0.5},{"src":"ve-scene-canvas-1-brightness.png","r":[307.2,278.7,573.7,1027],"blend":"screen","op":0.5}],"planes":[{"clip":1,"quad":[143.8,270.6,772.5,301.6,880.7,1258.3,250.7,1335.8],"aw":600,"ah":750,"blend":"multiply"},{"clip":1,"quad":[122.4,278.2,144.4,270.1,251.4,1336.1,229,1337.9],"aw":28.2,"ah":750,"blend":"multiply"},{"clip":1,"quad":[211.1,2433.6,845,2248.9,880.1,1268.8,250.5,1347.7],"aw":600,"ah":750,"blend":"multiply","op":0.2},{"clip":1,"quad":[181.8,2393,215.8,2416.2,250.7,1346.8,228.3,1338.1],"aw":28.2,"ah":750,"blend":"multiply","op":0.2}],"alt":"Canvas print leaning against a wall"};

  VED.colour = function (name, pal) { if (/^#[0-9a-f]{6}$/i.test(name || '')) return { code: '', name: 'Custom ' + name.toUpperCase(), hex: name, premium: false }; var P = VED.PALETTES[pal || 'oracal']; for (var i = 0; i < P.length; i++) if (P[i].name === name) return P[i]; return P[0]; };

  /* Google Fonts only: open licence, so the cut file matches the preview */
  VED.FONTS = {
    'Barlow': { css: '"Barlow Condensed", sans-serif', w: 700 }, 'Oswald': { css: 'Oswald, sans-serif', w: 600 },
    'Archivo Black': { css: '"Archivo Black", sans-serif', w: 400 }, 'Anton': { css: 'Anton, sans-serif', w: 400 },
    'Bebas': { css: '"Bebas Neue", sans-serif', w: 400 }, 'Montserrat': { css: 'Montserrat, sans-serif', w: 700 },
    'Poppins': { css: 'Poppins, sans-serif', w: 600 }, 'Roboto Slab': { css: '"Roboto Slab", serif', w: 700 },
    'Playfair': { css: '"Playfair Display", serif', w: 700 }, 'Pacifico': { css: 'Pacifico, cursive', w: 400 },
    'Marker': { css: '"Permanent Marker", cursive', w: 400 }, 'Mono': { css: '"JetBrains Mono", monospace', w: 500 }
  };
  VED.DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  VED.BODIES = ['City car', 'Hatchback', 'Saloon', 'Estate', 'Coupé', 'SUV', 'Pickup'];   /* vans removed 2026-09-28: they get their own designs */
  VED.MAKES = ['Abarth', 'Alfa Romeo', 'Audi', 'BMW', 'Citroën', 'Cupra', 'Dacia', 'DS', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jaguar', 'Jeep', 'Kia', 'Land Rover', 'Lexus', 'Mazda', 'Mercedes-Benz', 'MG', 'MINI', 'Mitsubishi', 'Nissan', 'Peugeot', 'Porsche', 'Renault', 'SEAT', 'Škoda', 'Smart', 'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'Vauxhall', 'Volkswagen', 'Volvo', 'Other'];
  VED.GROUPS = ['Windows and shopfront', 'Signs and boards', 'Stickers and labels', 'Cars and motorsport', 'Workwear and print'];
  VED.EXTRA = [
    { group: 'Stickers and labels', name: 'Cut vinyl decals', url: '/pages/cut-vinyl-editor', s: 'Upload a logo, pick a vinyl colour, up to 58 cm' },
    { group: 'Stickers and labels', name: 'Custom printed stickers', url: '/pages/sticker-editor', s: 'Full colour, contour cut to your artwork, up to 58 cm' },
    { group: 'Stickers and labels', name: 'Social media stickers', url: '/pages/social-media-tag', s: 'Platform logos and a username for each' },
    { group: 'Signs and boards', name: 'Printed banners', url: '/pages/banner-editor', s: 'Made to size, up to 130 × 300 cm' },
    { group: 'Signs and boards', name: 'Review plates', url: '/pages/review-plate-designer', s: 'Reviews, menu, booking or Wi-Fi: tap or scan' },
    { group: 'Workwear and print', name: 'Printed workwear', url: '/pages/workwear', s: 'Printed hoodies, tees, polos and hi-vis' }
  ];

  /* ---------- helpers ---------- */
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cv = document.createElement('canvas').getContext('2d');
  /* one redraw asks for the same widths over and over: each is worked out once, and forgotten when the redraw is done (a font may still be on its way) */
  var kept = null, once = function (key, work) {
    if (!kept) { kept = {}; Promise.resolve().then(function () { kept = null; }); }
    return key in kept ? kept[key] : (kept[key] = work());
  };
  var HAS = {};   /* the letters of each font, from where it is loaded */
  var D = VED.D = {
    odd: {},
    /* The words a drawing adds itself: sizes, "bank card", notes. A phone shows the whole picture smaller, so they are drawn
       bigger by `big`, which the engine works out from the picture's real size: never under 11px. 1 = as drawn on a computer.
       `said` is where they stand, so the ground's chevrons can make way (D.room). */
    big: 1,
    said: [],
    px: function (px) { return Math.round((D.big > 1 ? Math.max(12, px) : px) * D.big * 10) / 10; },
    wide: function (s, px) { return D.measure(s, 'Barlow', px) + s.length; },
    word: function (x, y, s, px, fill, at, light) {
      s = String(s); px = D.px(px); var w = D.wide(s, px), l = at === 'end' ? x - w : at === 'start' ? x : x - w / 2, T = VED.STAGE || {};
      D.said.push([l, y - px * .74, l + w, y]);
      return '<text x="' + x + '" y="' + y + '"' + (at === 'start' ? '' : ' text-anchor="' + (at || 'middle') + '"') + ' fill="' + fill + '" font-family="' + (light && T.noteFont || 'Barlow Condensed, sans-serif') + '" font-weight="600" letter-spacing="1" font-size="' + px + '">' + esc(s) + '</text>';
    },
    /* a line too long for the picture, in two: at a dot, a comma or a full stop near the middle, or between two words */
    halves: function (s) {
      var best = null;
      [/ · /g, /[,.] /g, / /g].some(function (re) {
        var m; while ((m = re.exec(s))) { var a = s.slice(0, m.index + (/^[,.]/.test(m[0]) ? 1 : 0)), b = s.slice(m.index + m[0].length), off = Math.abs(a.length - b.length); if (!best || off < best.off) best = { off: off, l: [a, b] }; }
        return best && best.off < s.length * .45;
      });
      return best ? best.l : [s];
    },
    /* Letters a font doesn't have. The browser borrows them from some other font without a word, so the preview isn't what we would
       make. text() notes them in odd = { letter: font }. A font that claims every letter there is tells us nothing: skip it.
       A plain arrow, star or tick is one colour and can be cut; followed by FE0F it is an emoji */
    lacks: function (t, font) {
      if (!/[^\x00-\xff]/.test(t) || !document.fonts) return [];
      var fam = (VED.FONTS[font] || VED.FONTS.Barlow).css.split(',')[0].replace(/"/g, ''), R = HAS[fam] || (HAS[fam] = []);
      if (!R.length) document.fonts.forEach(function (f) { if (f.family.replace(/["']/g, '') === fam && !/10FFFF/i.test(f.unicodeRange)) f.unicodeRange.split(',').forEach(function (r) { var m = r.replace(/U\+|\s/gi, '').split('-'); R.push([parseInt(m[0].replace(/\?/g, '0'), 16), parseInt((m[1] || m[0]).replace(/\?/g, 'F'), 16)]); }); });
      return !R.length ? [] : Array.from(t).filter(function (c, i, all) { var n = c.codePointAt(0); return n > 255 && n !== 0xFE0F && (n < 0x2190 || n > 0x2BFF || all[i + 1] === '\uFE0F') && !R.some(function (r) { return n >= r[0] && n <= r[1]; }); });
    },
    esc: esc,
    lum: function (h) { var n = parseInt(h.slice(1), 16); return .299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255); },
    /* text width in px for a font key at a px size */
    measure: function (t, font, px) { return once(font + '|' + px + '|' + t, function () { var f = VED.FONTS[font] || VED.FONTS.Barlow; cv.font = f.w + ' ' + px + 'px ' + f.css; return cv.measureText(t).width; }); },
    /* cap height as a fraction of the font size (measured, .72 fallback) */
    cap: function (font) { return once('cap|' + font, function () { var f = VED.FONTS[font] || VED.FONTS.Barlow; cv.font = f.w + ' 100px ' + f.css; var m = cv.measureText('H'); return m.actualBoundingBoxAscent ? m.actualBoundingBoxAscent / 100 : .72; }); },
    /* real length in cm of a run of text at a given cap height */
    runCm: function (t, font, capCm) { return D.measure(t || ' ', font, 100) / (D.cap(font) * 100) * capCm; },
    frame: function (light) {
      /* VED.STAGE = { bg, grid, note, noteFont } lets a store restyle the dark stage (Speed Army: white) */
      var T = VED.STAGE || {}, g = T.grid || (light ? 'rgba(14,24,38,.10)' : 'rgba(234,240,251,.07)');
      if (T.bg) return '<defs><pattern id="vedg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="' + g + '"/></pattern></defs><rect width="600" height="400" fill="' + T.bg + '"/><rect width="600" height="400" fill="url(#vedg)"/>';
      return D.ground(light);
    },
    /* an eased fade: the steps between two colours start and end slowly, so no edge shows where it stops */
    fade: function (a, b, from, to) {
      var rgb = function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, A = rgb(a), B = rgb(b), s = '';
      for (var i = 0; i <= 8; i++) {
        var e = .5 - .5 * Math.cos(Math.PI * i / 8), c = A.map(function (v, k) { return ('0' + Math.round(v + (B[k] - v) * e).toString(16)).slice(-2); }).join('');
        s += '<stop offset="' + +(from + (to - from) * i / 8).toFixed(3) + '" stop-color="#' + c + '"/>';
      }
      return s;
    },
    grounds: [],
    /* The Vector Edge stage: navy gradient, the logo chevron as a texture that clears behind the
       work, yellow in the far corner. Keep in step with ve-stage-ground.svg and -light.svg. */
    ground: function (light) {
      if (D.grounds[light ? 1 : 0]) return D.grounds[light ? 1 : 0];   /* the same picture for every redraw: made once */
      var id = light ? 'l' : 'd', a = light ? '#FFFFFF' : '#00338F', b = light ? '#E9EDF6' : '#00205C', c = light ? '#C9D6EE' : '#0A48B8', y = light ? '#0057FF' : '#E5E521';
      var ch = '<path d="M-3 17l10 15l44-30M-63 17l10 15l44-30M57 17l10 15l44-30" fill="none" stroke-width="2.4" stroke="';
      var tile = function (n, col) { return '<pattern id="' + n + id + '" width="60" height="44" patternUnits="userSpaceOnUse" patternTransform="translate(4.5 6)">' + ch + col + '"/></pattern>'; };
      return D.grounds[light ? 1 : 0] = '<defs><linearGradient id="vedb' + id + '" gradientUnits="userSpaceOnUse" gradientTransform="scale(600 400)" x1="0" y1="0" x2="1" y2="1">' + D.fade(a, b, 0, .9) + '</linearGradient>' +
        tile('vedc', c) + tile('vedk', y) +
        '<radialGradient id="vedf' + id + '" cx=".46" cy=".46" r=".78">' + D.fade('#000000', '#ffffff', .24, 1) + '</radialGradient><mask id="vedm' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="400"><rect width="600" height="400" fill="url(#vedf' + id + ')"/></mask>' +
        '<linearGradient id="vedy' + id + '" x1="1" y1="1" x2=".8" y2=".62">' + D.fade('#ffffff', '#000000', 0, 1) + '</linearGradient><mask id="vedn' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="400"><rect width="600" height="400" fill="url(#vedy' + id + ')"/></mask></defs>' +
        '<rect width="600" height="400" fill="url(#vedb' + id + ')"/><rect width="600" height="400" fill="url(#vedc' + id + ')" mask="url(#vedm' + id + ')"/><rect width="600" height="400" fill="url(#vedk' + id + ')" mask="url(#vedn' + id + ')"/>';
    },
    /* no chevron runs through a letter: each one that touches a word is left out whole */
    CHEV: (function () { var P = [], i; for (i = 0; i <= 5; i++) P.push([-3 + 2 * i, 17 + 3 * i]); for (i = 1; i <= 15; i++) P.push([7 + 44 * i / 15, 32 - 2 * i]); return P; })(),
    room: function (svg) {
      D.grounds.forEach(function (g, n) {
        if (!g || svg.indexOf(g) < 0) return;
        var gone = {}, p = '';
        D.said.forEach(function (b) {
          for (var j = Math.floor((b[1] - 46) / 44); j <= Math.floor(b[3] / 44); j++) for (var i = Math.floor((b[0] - 60) / 60); i <= Math.floor((b[2] + 10) / 60); i++) {
            if (gone[i + ' ' + j] || !D.CHEV.some(function (q) { var x = 60 * i + 4.5 + q[0], y = 44 * j + 6 + q[1]; return x > b[0] - 7 && x < b[2] + 7 && y > b[1] - 6 && y < b[3] + 6; })) continue;
            gone[i + ' ' + j] = 1; p += 'M' + (60 * i - .5) + ' ' + (44 * j + 6) + 'h59v35h-59z';
          }
        });
        if (p) svg = svg.replace(g, function () { return g + '<path d="' + p + '" fill="url(#vedb' + (n ? 'l' : 'd') + ')"/>'; });
      });
      return svg;
    },
    /* A lit room seen through glass. Frost only reads as frost when there is something
       behind it to blur, so the frosted products draw this sharp, then again blurred and
       whitened wherever the film is. `mask` is SVG in white (film) and black (clear glass). */
    SCENE: '<rect width="600" height="400" fill="#27404f"/><rect y="292" width="600" height="108" fill="#7a6650"/><path d="M0 292h600" stroke="#1b2c37" stroke-width="4"/>' +
      '<rect x="46" y="48" width="170" height="200" fill="#F6DDA4"/><path d="M131 48v200M46 148h170" stroke="#27404f" stroke-width="7"/><rect x="46" y="48" width="170" height="200" fill="none" stroke="#1b2c37" stroke-width="7"/>' +
      '<path d="M300 0v70M440 0v52" stroke="#10181f" stroke-width="3"/><circle cx="300" cy="84" r="18" fill="#FFD66B"/><circle cx="440" cy="66" r="18" fill="#FFD66B"/>' +
      '<rect x="262" y="224" width="250" height="16" fill="#C98A4B"/><path d="M280 240v74M494 240v74" stroke="#8a5c2e" stroke-width="9"/>' +
      '<rect x="304" y="146" width="120" height="74" rx="5" fill="#10181f"/><rect x="311" y="153" width="106" height="60" fill="#3AA0FF"/><rect x="356" y="220" width="16" height="8" fill="#10181f"/>' +
      '<circle cx="492" cy="150" r="26" fill="#E8B08A"/><path d="M446 300q0-112 46-112t46 112z" fill="#D64545"/>' +
      '<rect x="548" y="250" width="40" height="52" fill="#B5533C"/><path d="M568 250q-34-50-10-104q8 46 10 104zM568 250q30-44 16-92q-14 40-16 92zM568 250q-44-24-50-70q34 26 50 70z" fill="#3E9B5A"/>' +
      '<rect x="80" y="262" width="96" height="40" rx="6" fill="#4C6FB0"/><rect x="72" y="252" width="112" height="18" rx="6" fill="#5C82CB"/>',
    frost: function (mask, sparkle) {
      return '<defs><filter id="vedblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="9"/></filter>' +
        '<pattern id="vedspk" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".9" fill="#fff"/><circle cx="6.5" cy="7" r=".7" fill="#fff"/></pattern>' +
        '<mask id="vedfm" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="400"><rect width="600" height="400" fill="#000"/>' + mask + '</mask></defs>' +
        D.SCENE + '<rect width="600" height="400" fill="#9CC4DC" opacity=".10"/>' +
        '<g mask="url(#vedfm)"><g filter="url(#vedblur)">' + D.SCENE + '</g><rect width="600" height="400" fill="#F2F7FA" opacity=".62"/>' + (sparkle ? '<rect width="600" height="400" fill="url(#vedspk)" opacity=".9"/>' : '') + '</g>';
    },
    /* dimension callouts need a dark plate to stay readable over the scene */
    plate: function (x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#00205C" opacity=".78"/>'; },
    /* stage flips light when the vinyl is too dark to see */
    isLight: function (hex) { return D.lum(hex) < 85; },
    ink: function (light) { return light ? '#00205C' : '#E5E521'; },
    /* a size line and its size, both kept inside the picture */
    dimH: function (x1, x2, y, label, light) { var c = D.ink(light), t = 4 + 13 * D.big; y = Math.min(y, 396 - t); return '<path d="M' + x1 + ' ' + y + 'H' + x2 + 'M' + x1 + ' ' + (y - 5) + 'v10M' + x2 + ' ' + (y - 5) + 'v10" stroke="' + c + '" stroke-width="' + 1.2 * D.big + '" fill="none"/>' + D.word((x1 + x2) / 2, y + t, label, 13, c); },
    dimV: function (x, y1, y2, label, light) {
      var c = D.ink(light), t = 19 - 4 * D.big, px = Math.round(130 * D.big) / 10, m = (y1 + y2) / 2, w = D.wide(String(label), px) / 2; x = Math.min(x, 598 - t - px * .74);
      D.said.push([x + t, m - w, x + t + px * .74, m + w]);
      return '<path d="M' + x + ' ' + y1 + 'V' + y2 + 'M' + (x - 5) + ' ' + y1 + 'h10M' + (x - 5) + ' ' + y2 + 'h10" stroke="' + c + '" stroke-width="' + 1.2 * D.big + '" fill="none"/><text transform="translate(' + (x + t) + ' ' + m + ') rotate(90)" text-anchor="middle" fill="' + c + '" font-family="Barlow Condensed, sans-serif" font-weight="600" letter-spacing="1" font-size="' + px + '">' + esc(label) + '</text>';
    },
    /* how high one row of letters is, beside it. besideX: the line's place, right of the letters with room left for the widest size */
    besideX: function (x, most, rows) { return Math.min(x, most, 590 - Math.max.apply(null, rows.map(function (r) { return D.wide(r[2] + ' CM', 12 * D.big); }).concat(0))); },
    dimR: function (x, r, label, c, left) { return '<path d="M' + x + ' ' + r[0] + 'V' + r[1] + '" stroke="' + c + '" stroke-width="' + 1.2 * D.big + '" fill="none"/>' + D.word(left ? x - 5 : x + 5, (r[0] + r[1]) / 2 + 4 * D.big, label, 12, c, left ? 'end' : 'start'); },
    text: function (x, y, s, px, fill, font, anchor, extra) { var f = VED.FONTS[font] || VED.FONTS.Barlow; D.lacks(String(s), font).forEach(function (c) { D.odd[c] = font; }); return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" fill="' + fill + '" font-family=\'' + f.css + '\' font-weight="' + f.w + '" font-size="' + px + '" ' + (extra || '') + '>' + esc(s) + '</text>'; },
    /* largest px size at which the text fits maxW, capped at maxPx */
    fit: function (t, font, maxW, maxPx) { var w = D.measure(t || ' ', font, 100); return Math.max(6, Math.min(maxPx, maxW / w * 100)); },
    /* a line of small print, in the middle or centred on x. One too long for the picture goes in two, the second where it would have stood */
    note: function (s, y, light, x, px) {
      px = px || 12; y = Math.max(y || 388, px * D.big * .95); s = String(s);
      var L = D.big > 1 && !x && D.wide(s, px * D.big) > 580 ? D.halves(s) : [s], fill = (VED.STAGE || {}).note || (light ? 'rgba(0,32,92,.72)' : 'rgba(247,247,245,.72)');
      return L.map(function (t, i) { return D.word(x || 300, y - (L.length - 1 - i) * px * D.big * 1.25, t, px, fill, '', true); }).join('');
    },
    /* the same on a dark strip along the foot of a photo-like picture */
    foot: function (s, y, half) { y = y || 387; half = Math.min(294, (half || 150) * D.big); return D.plate(300 - half, y - 15 * D.big, 2 * half, 22 * D.big) + D.note(s, y); },
    strip: function (s) { var a = D.said.length, n = D.note(s, 395), h = D.said.length - a > 1 ? 34 * D.big : 7 + 12 * D.big; return '<rect y="' + (400 - h) + '" width="600" height="' + h + '" fill="#00205C" opacity=".82"/>' + n; },
    /* fit a w x h (real units) rectangle into a box, centred; returns px rect */
    box: function (w, h, bw, bh, cx, cy) { var k = Math.min(bw / w, bh / h); return { x: (cx || 292) - w * k / 2, y: (cy || 188) - h * k / 2, w: w * k, h: h * k, k: k }; },
    /* A thing everyone knows the size of, at the item's own scale (k = px per cm): the biggest of `what` that fits a space
       w wide, standing on y = base against its right-hand side. Nothing when none fits. */
    known: function (x, w, base, k, what, light) {
      var T = { sheet: ['A4 SHEET', 21, 29.7], card: ['BANK CARD', 8.56, 5.4], coin: ['£1 COIN', 2.34, 2.34], plug: ['LIGHT SWITCH', 8.6, 8.6] };
      var t = (what || ['sheet', 'card', 'coin']).filter(function (n) { return T[n][1] * k <= w && T[n][2] * k <= 135 && T[n][1] * k >= 15; })[0]; if (!t) return '';
      var a = T[t][1] * k, b = T[t][2] * k, l = x + w - a, y = base - b, r = Math.min(a, b), mid = Math.max(x + 30, l + a / 2), o = '<g opacity=".92">', box = function (dx, dy, bw, bh, rx, fill) { return '<rect x="' + (l + dx) + '" y="' + (y + dy) + '" width="' + bw + '" height="' + bh + '" rx="' + rx + '" fill="' + fill + '"/>'; };
      if (t === 'coin') o += '<circle cx="' + (l + a / 2) + '" cy="' + (y + b / 2) + '" r="' + a / 2 + '" fill="#D8B24A"/><circle cx="' + (l + a / 2) + '" cy="' + (y + b / 2) + '" r="' + a * .36 + '" fill="#C9CED4"/>';
      if (t === 'card') o += box(0, 0, a, b, r * .08, '#8FA3BF') + box(0, b * .16, a, b * .2, 0, '#2E3B50') + box(a * .08, b * .66, a * .4, b * .09, 0, '#EAF0FB');
      if (t === 'sheet') { o += box(0, 0, a, b, 0, '#EDF1F6'); for (var i = 0; i < 6; i++) o += box(a * .12, b * (.12 + i * .13), a * (i === 5 ? .4 : .76), Math.max(1, b * .025), 0, '#A9B4C4'); }
      if (t === 'plug') o += box(0, 0, a, b, r * .06, '#F4F6F9') + box(a * .36, b * .3, a * .28, b * .4, r * .03, '#D5DBE3') + box(a * .36, b * .3, a * .28, b * .19, r * .03, '#E6EAF0');
      return o + '</g>' + (D.big > 1.2 ? T[t][0].split(' ') : [T[t][0]]).map(function (w, i) { return D.note(w, base + 3 + 11 * D.big * (1 + 1.15 * i), light, mid, 11); }).join('');
    },
    /* the customer's picture fills the shape, or (D.whole, set by the engine while it draws) sits inside it with nothing cut off: its corners must clear a circle's edge */
    whole: '',
    keep: '',   /* which part of a trimmed picture stays (xMinYMid, xMidYMin …), set by the engine the same way. Empty = the middle */
    image: function (f, r, clip) {
      if (!f || !f.url) return '';
      if (D.whole && f.w && f.h) {
        var a = f.w / f.h, w = .94 * (D.whole === 'round' ? r.w * a / Math.sqrt(a * a + 1) : Math.min(r.w, r.h * a));
        r = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - w / a) / 2, w: w, h: w / a };
      }
      return '<image href="' + esc(f.url) + '" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" preserveAspectRatio="' + (D.keep || 'xMidYMid') + ' slice"' + (clip ? ' clip-path="url(#' + clip + ')"' : '') + '/>';
    },
    /* CSS matrix3d that maps a w x h box onto quad q (TL, TR, BR, BL) - Heckbert square-to-quad */
    homography: function (w, h, q) {
      var x0 = q[0], y0 = q[1], x1 = q[2], y1 = q[3], x2 = q[4], y2 = q[5], x3 = q[6], y3 = q[7];
      var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
      var det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
      var a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
      return [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(function (n) { return +n.toFixed(8); }).join(',');
    },
    /* A photo scene with artwork on its planes. arts = SVG per plane (a string = plane 0; '' skips
       a plane), drawn in that plane's aw x ah units. o.fx 'vinyl' = the glass-mockup layer styles
       (soft dark shadows + a white edge light); o.opacity; o.tint = colour for the scene's tint mask. */
    scene: function (key, arts, o) {
      var Z = VED.SCENES[key], base = VED.ASSET_BASE || '../assets/', url = function (f) { return esc(base + f); };
      o = o || {}; if (typeof arts === 'string') arts = [arts];
      var img = function (r, src, extra) { return '<image href="' + url(src) + '" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" preserveAspectRatio="none"' + (extra || '') + '/>'; };
      var h = '<div class="ved-scene" data-scene="' + key + '" style="width:' + Z.w + 'px;height:' + Z.h + 'px"><img src="' + url(Z.src) + '" alt="' + esc(Z.alt) + '" width="' + Z.w + '" height="' + Z.h + '">';
      if (Z.tint && o.tint) h += '<div class="ved-scene-tint" style="background:' + esc(o.tint) + ';-webkit-mask-image:url(' + url(Z.tint) + ');mask-image:url(' + url(Z.tint) + ')"></div>';
      Z.planes.forEach(function (P, i) {
        var art = arts[i]; if (!art) return;
        var aw = P.aw || 600, ah = P.ah || 600, defs = '', body;
        if (o.fx === 'vinyl') { defs += '<filter id="vedglass" x="-5%" y="-5%" width="115%" height="120%" color-interpolation-filters="sRGB">' +
          '<feGaussianBlur in="SourceAlpha" stdDeviation=".3" result="a"/>' +
          '<feOffset in="a" dx="4.3" dy="7.4" result="o2"/><feFlood flood-color="#000" flood-opacity=".07"/><feComposite in2="o2" operator="in" result="s2"/>' +
          '<feOffset in="a" dx="2.2" dy="3.9" result="o4"/><feFlood flood-color="#000" flood-opacity=".15"/><feComposite in2="o4" operator="in" result="s4"/>' +
          '<feOffset in="a" dx="-2.5" dy=".7" result="o3"/><feFlood flood-color="#fff" flood-opacity=".3"/><feComposite in2="o3" operator="in" result="s3"/>' +
          '<feOffset in="a" dx=".2" dy=".35" result="o1"/><feFlood flood-color="#000" flood-opacity=".3"/><feComposite in2="o1" operator="in" result="s1"/>' +
          '<feMerge><feMergeNode in="s2"/><feMergeNode in="s4"/><feMergeNode in="s3"/><feMergeNode in="s1"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'; }
        body = '<g' + (o.fx === 'vinyl' ? ' filter="url(#vedglass)"' : '') + (o.opacity ? ' opacity="' + o.opacity + '"' : '') + '>' + art + '</g>';
        /* shading is clipped to the artwork: a masked group is isolated, so the art is drawn inside it for the overlays to blend with */
        if (P.over) {
          defs += '<filter id="vedwh' + i + '"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>' +
            '<mask id="vedam' + i + '" maskUnits="userSpaceOnUse" x="' + -aw + '" y="' + -ah + '" width="' + aw * 3 + '" height="' + ah * 3 + '"><g filter="url(#vedwh' + i + ')">' + art + '</g></mask>';
          body = '<g mask="url(#vedam' + i + ')">' + body + P.over.map(function (v) { return img(v.r, v.src, ' opacity="' + v.op + '" style="mix-blend-mode:' + v.blend + '"'); }).join('') + '</g>';
        }
        if (P.mask) { defs += '<mask id="vedcm' + i + '" maskUnits="userSpaceOnUse" x="' + -aw + '" y="' + -ah + '" width="' + aw * 3 + '" height="' + ah * 3 + '"><rect x="' + -aw + '" y="' + -ah + '" width="' + aw * 3 + '" height="' + ah * 3 + '" fill="#fff"/>' + img(P.mask.r, P.mask.src) + '</mask>'; body = '<g mask="url(#vedcm' + i + ')">' + body + '</g>'; }
        h += '<div class="ved-scene-art" data-plane="' + i + '" style="width:' + aw + 'px;height:' + ah + 'px' + (P.blend ? ';mix-blend-mode:' + P.blend : '') + (P.op ? ';opacity:' + P.op : '') + '"><svg viewBox="0 0 ' + aw + ' ' + ah + '" aria-hidden="true"' + (P.clip ? ' style="overflow:hidden"' : '') + '><defs>' + defs + '</defs>' + body + '</svg></div>';
      });
      (Z.over || []).forEach(function (v) { h += '<img class="ved-scene-over" src="' + url(v.src) + '" alt="" style="left:' + v.r[0] + 'px;top:' + v.r[1] + 'px;width:' + v.r[2] + 'px;height:' + v.r[3] + 'px;mix-blend-mode:' + v.blend + ';opacity:' + v.op + '">'; });
      return h + '</div>';
    },
    shape: function (kind, r, attrs) {
      if (kind === 'Circle') return '<ellipse cx="' + (r.x + r.w / 2) + '" cy="' + (r.y + r.h / 2) + '" rx="' + r.w / 2 + '" ry="' + r.h / 2 + '" ' + attrs + '/>';
      var rx = kind === 'Rounded' ? Math.min(r.w, r.h) * .14 : 0;
      return '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" rx="' + rx + '" ' + attrs + '/>';
    },
    arrow: function (cx, cy, size, dir, fill) { var rot = { Right: 0, Down: 90, Left: 180, Up: 270, 'Straight ahead': 270, Back: 90 }[dir] || 0, s = size / 2; return '<path transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')" d="M' + (-s) + ' ' + (-s * .28) + 'H' + (s * .1) + 'V' + (-s * .7) + 'L' + s + ' 0L' + (s * .1) + ' ' + (s * .7) + 'V' + (s * .28) + 'H' + (-s) + 'Z" fill="' + fill + '"/>'; },
    /* wrap a sentence into lines of at most n characters */
    wrap: function (t, n) { var out = [], line = ''; String(t || '').split(/\s+/).forEach(function (w) { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) out.push(line); return out; },
    time: function (v, h24) { if (!v) return ''; var p = v.split(':'), h = +p[0], m = p[1]; if (h24) return v; var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m === '00' ? '' : '.' + m) + ap; },
    /* opening-hours rows; grouped merges consecutive days with identical times */
    hours: function (hrs, grouped, h24) {
      var rows = VED.DAYS.map(function (d) { var v = hrs[d.slice(0, 3).toLowerCase()]; return { a: d, b: d, t: v[0] && v[1] ? D.time(v[0], h24) + ' – ' + D.time(v[1], h24) : 'Closed' }; });
      if (!grouped) return rows.map(function (r) { return [r.a, r.t]; });
      var out = [];
      rows.forEach(function (r) { var last = out[out.length - 1]; if (last && last.t === r.t) last.b = r.a; else out.push({ a: r.a, b: r.a, t: r.t }); });
      return out.map(function (r) { return [r.a === r.b ? r.a : r.a.slice(0, 3) + ' – ' + r.b.slice(0, 3), r.t]; });
    }
  };
})();
