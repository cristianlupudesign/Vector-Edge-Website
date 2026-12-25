/* ============================================================
   VECTOR EDGE - 4x4 DESIGNER: MORE LAYOUTS
   Seventeen layouts in the style of the shop's own premade designs. No customer's name or
   artwork in them. Same element model as ve-4x4-designs.js. Front / bonnet / rear here (Defender only);
   the side of every vehicle is composed in ve-4x4-sides.js.
   paint = the vehicle colour the layout is shown on until the customer picks one.
   ============================================================ */
(function (V) {
  var H = V.H, Z = V.ZONES, D = Z.door, el = H.el, text = H.text, rect = H.rect, poly = H.poly, logo = H.logo, up = H.up;
  var SILL = Z.sill, RQ = Z.rq;

  /* ---------- extra helpers ---------- */
  function stroke(x, y, w, h, pts, colour, width) {
    return el(x, y, w, h, function (ctx, W, H2) {
      ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineJoin = 'miter'; ctx.beginPath();
      pts.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](p[0] * W, p[1] * H2); });
      ctx.stroke();
    }, true);
  }
  /* icon in a circle + text on one line */
  function iconLine(x, y, w, h, icon, str, o) {
    return el(x, y, w, h, function (ctx, W, H2) {
      if (!str) return;
      ctx.fillStyle = o.iconBg || o.colour;
      ctx.beginPath(); ctx.arc(H2 / 2, H2 / 2, H2 * .46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = o.iconFg || '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 ' + H2 * .52 + "px 'Segoe UI Symbol','Arial',sans-serif";
      ctx.fillText(icon, H2 / 2, H2 / 2 + H2 * .03);
      ctx.textAlign = 'left'; ctx.fillStyle = o.colour;
      H.fitFont(ctx, str, o.font, o.weight || '700', H2 * .72, W - H2 * 1.25);
      ctx.fillText(str, H2 * 1.25, H2 / 2 + H2 * .04);
    });
  }
  function contactLines(S, x, y, w, lineH, o) {
    var rows = [['☎', S.phone || '07123 456 789'], ['✉', S.email || 'you@yoursite.co.uk'], ['⌂', S.web || 'yoursite.co.uk']];
    return rows.map(function (r, i) { return iconLine(x, y + i * lineH * 1.25, w, lineH, r[0], r[1], o); });
  }
  function bullets(S, def) {
    var list = (S.services || def).split(/[,;\n]+/).map(function (t) { return t.trim(); }).filter(Boolean);
    return list.slice(0, 6);
  }
  function bulletList(S, def, x, y, w, lineH, o) {
    return bullets(S, def).map(function (b, i) { return text(x, y + i * lineH * 1.15, w, lineH, '•  ' + b, o); });
  }
  function rrect(x, y, w, h, colour, r) {
    return el(x, y, w, h, function (ctx, W, H2) {
      var R = Math.min(r, H2 / 2); ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(R, 0); ctx.arcTo(W, 0, W, H2, R); ctx.arcTo(W, H2, 0, H2, R); ctx.arcTo(0, H2, 0, 0, R); ctx.arcTo(0, 0, W, 0, R);
      ctx.closePath(); ctx.fill();
    }, true);
  }
  /* blue / yellow battenburg band (hi-vis) */
  function battenburg(x, y, w, h, c1, c2) {
    return el(x, y, w, h, function (ctx, W, H2) {
      var s = H2 / 2;
      for (var r = 0; r < 2; r++) for (var c = 0; c * s < W; c++) {
        ctx.fillStyle = (r + c) % 2 ? c2 : c1; ctx.fillRect(c * s, r * s, s + 1, s + 1);
      }
    }, true);
  }
  /* water drop (trades: plumbing / heating) */
  function drop(ctx, W, H2, colour) {
    ctx.fillStyle = colour; ctx.beginPath();
    ctx.moveTo(W / 2, 0); ctx.bezierCurveTo(W * .5, H2 * .2, W, H2 * .45, W, H2 * .68);
    ctx.arc(W / 2, H2 * .68, W / 2, 0, Math.PI); ctx.bezierCurveTo(0, H2 * .45, W * .5, H2 * .2, W / 2, 0); ctx.fill();
  }
  function wave(x, y, w, h, colour, k) {
    return el(x, y, w, h, function (ctx, W, H2) {
      ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(0, H2); ctx.bezierCurveTo(W * .35, H2, W * .55, H2 * k, W, 0); ctx.lineTo(W, H2); ctx.closePath(); ctx.fill();
    }, true);
  }
  function nameMark(S, F, colour) {
    return function (ctx, W, H2) { var t = up(S.name || 'YOUR LOGO'); H.fitFont(ctx, t, F, '800', H2 * .55, W); ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, W / 2, H2 / 2); };
  }
  /* shared with ve-4x4-sides.js */
  H.stroke = stroke; H.iconLine = iconLine; H.contactLines = contactLines; H.bulletList = bulletList; H.rrect = rrect; H.battenburg = battenburg; H.drop = drop; H.wave = wave;

  var MORE = [
    { k: 'contact', n: 'Contact Block', d: 'Clean contact lines with icons: phone, email, website', paint: 'White',
      f: ['name', 'phone', 'email', 'web'], font: "'Montserrat',sans-serif", lip: ['web', 0, 'yoursite.co.uk'],
      cols: [['Lettering', 'Black'], ['Icons', 'Brilliant Blue']],
      panels: function (S) {
        var F = S.font, o = { font: F, colour: S.col[0], iconBg: S.col[1] };
        return {
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, H.contact(S) || '07123 456 789', { font: F, colour: S.col[0], align: 'center', weight: '800' })]
        };
      } },
    { k: 'logo-services', n: 'Logo & Services', d: 'Logo lockup, services line and a fine sill pinstripe', paint: 'White',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif", lip: ['name', 0, 'YOUR LOGO'],
      cols: [['Lettering', 'Dark Blue'], ['Pinstripe & mark', 'Brilliant Blue']],
      panels: function (S) {
        var F = S.font, c = S.col[0];
        var mark = function (ctx, W, H2) { ctx.fillStyle = S.col[1]; ctx.beginPath(); ctx.arc(W / 2, H2 / 2, Math.min(W, H2) * .46, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 ' + H2 * .5 + 'px ' + F; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(up((S.name || 'Y')[0]), W / 2, H2 / 2 + 4); };
        return {
          bonnet: [logo(S, Z.bonnet.x + 300, Z.bonnet.y + 160, 300, 300, mark)],
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, S.web || 'yoursite.co.uk', { font: F, colour: c, align: 'center', weight: '800' }), rect(Z.rearBand.x, Z.rearBand.y + 24, Z.rearBand.w, 16, S.col[1])]
        };
      } },
    { k: 'dynamic-slash', n: 'Dynamic Slash', d: 'Bold angled colour slashes rising to the back', paint: 'White',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif", lip: ['name', 3, 'YOUR LOGO'],
      cols: [['Slash 1', 'Orange'], ['Slash 2', 'Red'], ['Slash 3', 'Yellow'], ['Lettering', 'Black']],
      panels: function (S) {
        var F = S.font;
        return {
          front: [rect(0, 430, 2913, 439, S.col[1])],
          rear: [poly(Z.rearStrip.x, Z.rearStrip.y + 100, Z.rearStrip.w, 700, [[0, .3], [1, 0], [1, .5], [0, .8]], S.col[0]),
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, H.contact(S) || '07123 456 789', { font: F, colour: S.col[3], align: 'center', weight: '800' })]
        };
      } },
    { k: 'neon-vector', n: 'Neon Vector', d: 'Dark vehicle, neon outline lines and bright lettering', paint: 'Black',
      f: ['name', 'services', 'phone', 'email', 'web'], font: "'Exo 2',sans-serif", lip: ['name', 1, 'YOUR LOGO'],
      cols: [['Neon lines', 'Light Blue'], ['Name', 'Golden Yellow'], ['Lettering', 'White']],
      panels: function (S) {
        var F = S.font, o = { font: F, colour: S.col[2], iconBg: S.col[0], iconFg: '#121215' };
        return {
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, H.contact(S) || '07123 456 789', { font: F, colour: S.col[1], align: 'center', weight: '800' })]
        };
      } },
    { k: 'pro-brand', n: 'Pro Brand', d: 'Huge name low on the doors with a bold sill stripe', paint: 'Black',
      f: ['name', 'services', 'phone', 'web'], font: "'Righteous',sans-serif", lip: ['name', 0, 'YOUR LOGO'],
      cols: [['Name & stripe', 'Orange'], ['Small lettering', 'White']],
      panels: function (S) {
        var F = S.font;
        return {
          rear: [rect(0, 1080, 2966, 50, S.col[0]), text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, up(S.name || 'YOUR LOGO'), { font: F, colour: S.col[0], align: 'center', weight: '400' })]
        };
      } },
    { k: 'service-core', n: 'Service Core', d: 'Headline, logo, contact grid and a strapline', paint: 'White',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif", lip: ['name', 0, 'YOUR LOGO'],
      cols: [['Lettering', 'Black'], ['Accent & headline band', 'Red'], ['Headline text', 'White']],
      panels: function (S) {
        var F = S.font, o = { font: F, colour: S.col[0], iconBg: S.col[1] };
        return {
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, H.contact(S) || '07123 456 789', { font: F, colour: S.col[0], align: 'center', weight: '800' })]
        };
      } },
    { k: 'service-list', n: 'Service List', d: 'Big name, “book today” number and a bullet list of services', paint: 'White',
      f: ['name', 'services', 'phone', 'web'], font: "'Oswald',sans-serif", lip: ['phone', 1, '07123 456 789'],
      cols: [['Name', 'Yellow Green'], ['Lettering', 'Black']],
      panels: function (S) {
        var F = S.font, c = S.col[1];
        return {
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, S.phone || '07123 456 789', { font: F, colour: c, align: 'center', weight: '600' })]
        };
      } },
    { k: 'trade-drop', n: 'Trade Drop', d: 'Water-drop mark and a diagonal colour band, for plumbing & heating', paint: 'White',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif", lip: ['name', 0, 'YOUR LOGO'],
      cols: [['Lettering & drop', 'Dark Blue'], ['Band', 'Red']],
      panels: function (S) {
        var F = S.font, c = S.col[0];
        var mark = function (ctx, W, H2) { drop(ctx, Math.min(W, H2 * .7), H2, c); };
        return {
          bonnet: [logo(S, Z.bonnet.x + 340, Z.bonnet.y + 120, 220, 330, mark)],
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, H.contact(S) || '07123 456 789', { font: F, colour: c, align: 'center', weight: '800' })]
        };
      } },
    { k: 'vector-rush', n: 'Vector Rush', d: 'Aggressive rally slashes the full length, made for 4x4s', paint: 'Black',
      f: ['name', 'phone', 'web'], font: "'Russo One',sans-serif", lip: ['name', 2, 'YOUR LOGO'],
      cols: [['Slashes 1', 'Fluor. Yellow'], ['Slashes 2', 'Light Blue'], ['Lettering', 'White']],
      panels: function (S) {
        var F = S.font;
        return {
          bonnet: [poly(0, 0, 1763, 1436, [[.1, 1], [.3, 1], [.6, 0], [.4, 0]], S.col[0]), poly(0, 0, 1763, 1436, [[.35, 1], [.42, 1], [.72, 0], [.65, 0]], S.col[1])],
          rear: [poly(Z.rearStrip.x, Z.rearStrip.y, Z.rearStrip.w, 800, [[0, .2], [1, 0], [1, .3], [0, .5]], S.col[0]),
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, up(S.name || 'YOUR LOGO'), { font: F, colour: S.col[0], align: 'center', weight: '400' })]
        };
      } },
    { k: 'rally', n: 'Rally Livery', d: 'Race number roundel, diagonal livery band, name on the quarter', paint: 'White',
      f: ['name', 'num', 'web'], font: "'Russo One',sans-serif", lip: null,
      cols: [['Band', 'Brilliant Blue'], ['Second band', 'Grey'], ['Number', 'Black']],
      panels: function (S) {
        var F = S.font, num = S.num || '24';
        var roundel = el(D.x + 120, D.y + 120, 460, 380, function (ctx, W, H2) {
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H2); ctx.lineWidth = 14; ctx.strokeStyle = S.col[2]; ctx.strokeRect(7, 7, W - 14, H2 - 14);
          ctx.fillStyle = S.col[2]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; H.fitFont(ctx, num, F, '400', H2 * .8, W * .85); ctx.fillText(num, W / 2, H2 / 2 + 8);
        });
        return {
          bonnet: [poly(0, 0, 1763, 1436, [[.4, 0], [.6, 0], [.6, 1], [.4, 1]], S.col[0]), el(Z.bonnet.x + 300, Z.bonnet.y + 340, 300, 240, function (ctx, W, H2) {
            ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H2); ctx.fillStyle = S.col[2]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; H.fitFont(ctx, num, F, '400', H2 * .8, W * .8); ctx.fillText(num, W / 2, H2 / 2 + 6);
          })],
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, up(S.name || 'YOUR TEAM'), { font: F, colour: S.col[2], align: 'center', weight: '400' })]
        };
      } },
    { k: 'hi-vis', n: 'Hi-Vis Chevrons', d: 'Battenburg sill band and rear chevrons, for highways, recovery and security', paint: 'White',
      f: ['name', 'services', 'phone'], font: "'Barlow Condensed','Arial Narrow',sans-serif", lip: null,
      cols: [['Chevron red', 'Red'], ['Chevron / band yellow', 'Fluor. Yellow'], ['Lettering', 'Dark Blue'], ['Band blue', 'Brilliant Blue']],
      panels: function (S) {
        var F = S.font;
        return {
          front: [H.chevrons(Z.cornerL.x, 640, Z.cornerL.w, 160, S.col[0], S.col[1]), H.chevrons(Z.cornerR.x, 640, Z.cornerR.w, 160, S.col[0], S.col[1])],
          bonnet: [H.chevrons(0, 1150, 1763, 286, S.col[0], S.col[1])],
          rear: [H.chevrons(0, 990, 2966, 531, S.col[0], S.col[1]), H.chevrons(Z.rearStrip.x - 20, 0, 260, 990, S.col[0], S.col[1]), H.chevrons(0, 0, 520, 990, S.col[0], S.col[1])]
        };
      } },
    { k: 'gold-sweep', n: 'Gold Sweep', d: 'Black and gold swoosh along the lower body, premium lettering', paint: 'White',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif", lip: ['name', 2, 'YOUR LOGO'],
      cols: [['Swoosh', 'Black'], ['Gold line', 'Gold'], ['Lettering', 'Black']],
      panels: function (S) {
        var F = S.font, c = S.col[2];
        return {
          front: [rect(0, 700, 2913, 169, S.col[0])],
          rear: [rect(0, 1110, 2966, 411, S.col[0]), rect(0, 1090, 2966, 18, S.col[1]),
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, H.contact(S) || '07123 456 789', { font: F, colour: S.col[1], align: 'center', weight: '800' })]
        };
      } },
    { k: 'corner-wave', n: 'Corner Wave', d: 'Two-colour waves sweeping up the back corners', paint: 'White',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif", lip: ['name', 0, 'YOUR LOGO'],
      cols: [['Wave 1', 'Dark Blue'], ['Wave 2', 'Red'], ['Lettering', 'Dark Blue']],
      panels: function (S) {
        var F = S.font, c = S.col[2];
        return {
          rear: [wave(1700, 1000, 1266, 521, S.col[0], .3), wave(0, 1100, 900, 421, S.col[1], .3),
            text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, S.phone || '07123 456 789', { font: F, colour: c, align: 'center', weight: '800' })]
        };
      } },
    { k: 'pinstripe', n: 'Pinstripe', d: 'Minimal: a fine double line along the sills and a discreet name', paint: 'Grey',
      f: ['name', 'web'], font: "'Montserrat',sans-serif", lip: null,
      cols: [['Lines & lettering', 'Black'], ['Accent line', 'Red']],
      panels: function (S) {
        var F = S.font;
        return {
          rear: [rect(Z.rearBand.x, Z.rearBand.y + 20, Z.rearBand.w, 14, S.col[0])]
        };
      } },
    { k: 'badge-box', n: 'Badge Box', d: 'Big centred name with a solid banner box underneath', paint: 'Blue',
      f: ['name', 'services', 'phone', 'web'], font: "'Montserrat',sans-serif", lip: ['name', 0, 'YOUR NAME'],
      cols: [['Name & box', 'White'], ['Box lettering', 'Dark Blue']],
      panels: function (S) {
        var F = S.font;
        return {
          bonnet: [rrect(Z.bonnet.x + 60, Z.bonnet.y + 330, Z.bonnet.w - 120, 160, S.col[0], 30), text(Z.bonnet.x + 100, Z.bonnet.y + 350, Z.bonnet.w - 200, 120, S.name || 'Your Name', { font: F, colour: S.col[1], align: 'center', weight: '800' })],
          rear: [text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, S.phone || '07123 456 789', { font: F, colour: S.col[0], align: 'center', weight: '800' })]
        };
      } },
    { k: 'belt-band', n: 'Belt Band', d: 'A colour band along the window line, classic service-vehicle look', paint: 'Red',
      f: ['name', 'phone'], font: "'Oswald',sans-serif", lip: ['name', 0, 'YOUR NAME'],
      cols: [['Band', 'White'], ['Band lettering', 'Red']],
      panels: function (S) {
        var F = S.font;
        return {
          front: [rect(0, 430, 2913, 60, S.col[0])],
          rear: [rect(0, 1000, 2966, 70, S.col[0]), text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, up(S.name || 'Your name'), { font: F, colour: S.col[0], align: 'center', weight: '600' })]
        };
      } },
    { k: 'big-phone', n: 'Big Number', d: 'The phone number as big as the doors allow, impossible to miss', paint: 'White',
      f: ['name', 'phone', 'web'], font: "'Anton',sans-serif", lip: ['phone', 0, '07123 456 789'],
      cols: [['Number', 'Black'], ['Accent', 'Orange']],
      panels: function (S) {
        var F = S.font;
        return {
          rear: [text(Z.rearLow.x, Z.rearLow.y + 4, Z.rearLow.w, 122, S.phone || '07123 456 789', { font: F, colour: S.col[0], align: 'center', weight: '400' })]
        };
      } }
  ];
  MORE.forEach(function (d) { V.DESIGNS.push(d); });
})(window.VED4);
