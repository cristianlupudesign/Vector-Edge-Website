/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 5: QR CODE STICKERS
   Rules: docs/ve-product-rules.md. Printed on white, no white ink;
   cut to shape, so short side <= 58 cm. Prices start from the live
   listings (qr-code-stickers, window-qr-code-decal), interpolated
   for the width slider.
   The code itself comes from VED.QR (products 3), which uses
   qrcode-generator (cdnjs), loaded by the section.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, QR = VED.QR, CUT = VED.LIMITS.cut;
  /* printed strips: the Oracal names as colour references, minus the metallics we can't print */
  VED.PALETTES.sun = VED.PALETTES.oracal.filter(function (c) { return !c.premium; });
  /* a QR code only scans dark-on-light, so the code itself comes in dark colours only */
  VED.PALETTES.qrink = VED.PALETTES.oracal.filter(function (c) { return !c.premium && D.lum(c.hex) < 80; });
  var inkOn = function (hex) { return D.lum(hex) > 150 ? '#111418' : '#FFFFFF'; };

  /* sticker unit prices at 10 off, from the live listing; the 'qr' tiers reproduce its 25 / 50 / 100 prices */
  VED.TIERS = VED.TIERS || {};
  VED.TIERS.qr = [{ min: 1, mult: 1 }, { min: 11, mult: .2133 }, { min: 26, mult: .144 }, { min: 51, mult: .104 }, { min: 101, mult: .09 }];
  /* [width cm, price]: the listing's points, plus first-pass ends for the sizes it never sold */
  var STK = [[4, 1.5], [7.5, 2.5], [10, 3], [12.5, 3.6], [15, 4.3], [17.5, 5.2], [30, 11], [58, 30]];
  var WIN = [[4, 8], [15, 20], [20, 25], [25, 30], [30, 35], [58, 75]];
  var ramp = function (T, w) { for (var i = 1; i < T.length; i++) if (w <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (w - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };

  /* ---------- what the code does ---------- */
  var ICON = {
    pay: ['s', 'M3 6h18v12H3zM3 10h18M7 15h4'], wifi: ['s', 'M3 9.5a14 14 0 0 1 18 0M6.5 13.2a9 9 0 0 1 11 0M10 16.8a4 4 0 0 1 4 0M12 20h.01'],
    menu: ['s', 'M6 3v7a3 3 0 0 0 6 0V3M9 3v18M18 21v-8h-3c0-5 1-8 3-10z'], heart: ['f', 'M12 21s-8.5-5.4-8.5-11.3A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.5 2.7C20.5 15.6 12 21 12 21z'],
    star: ['f', 'M12 2.8l2.8 6 6.5.8-4.8 4.4 1.3 6.5-5.8-3.2-5.8 3.2 1.3-6.5L2.7 9.6l6.5-.8z'], card: ['s', 'M3 5h18v14H3zM8.5 10.5a1.8 1.8 0 1 0 .01 0M5.5 16c.5-2 5.5-2 6 0M14 10h4M14 14h4'],
    call: ['f', 'M6 3h3.5l2 5-2.4 1.8a12 12 0 0 0 5.1 5.1L16 12.5l5 2V18a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z'], chat: ['s', 'M4 5h16v11H10l-5 4v-4H4z'],
    link: ['s', 'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'], gift: ['s', 'M4 11.5h16V21H4zM3 7.5h18v4H3zM12 7.5V21M12 7.5C8.5 7.5 6.8 6.4 6.8 4.9 6.8 3 10.6 2.6 12 7.5 13.4 2.6 17.2 3 17.2 4.9c0 1.5-1.7 2.6-5.2 2.6z']
  };
  var PURPOSE = {
    'Scan to pay': { cta: 'SCAN TO PAY', kind: 'link', icon: 'pay', ph: 'sumup.link/yourshop', help: 'Your SumUp, Stripe, PayPal.Me or bank payment link.' },
    'Wi-Fi': { cta: 'SCAN FOR WI-FI', kind: 'wifi', icon: 'wifi' },
    'Menu': { cta: 'SCAN FOR THE MENU', kind: 'link', icon: 'menu', ph: 'yourcafe.co.uk/menu', help: 'A page or a PDF. Keep the address and you can change the menu without new stickers.' },
    'Follow us': { cta: 'FOLLOW US', kind: 'link', icon: 'heart', ph: 'instagram.com/yourname', help: 'Instagram, Facebook, TikTok, or a page with all of them.' },
    'Review us': { cta: 'REVIEW US ON GOOGLE', kind: 'link', icon: 'star', ph: 'g.page/r/your-review-link', help: 'In your Google Business Profile: Ask for reviews → copy the link.' },
    'Loyalty card': { cta: 'JOIN OUR LOYALTY CARD', kind: 'link', icon: 'gift', ph: 'yourcafe.co.uk/loyalty', help: 'The sign-up link from the loyalty app you already use. We print the code, the app is not part of it.' },
    'Contact card': { cta: 'SAVE OUR DETAILS', kind: 'vcard', icon: 'card' },
    'Website': { cta: 'SCAN ME', kind: 'link', icon: 'link', ph: 'yourbusiness.co.uk/book' },
    'Call us': { cta: 'SCAN TO CALL', kind: 'tel', icon: 'call' },
    'WhatsApp': { cta: 'MESSAGE US', kind: 'wa', icon: 'chat' }
  };
  var aim = function (s) { return PURPOSE[s.aim]; };
  /* every way a UK number gets written comes out as +44…: +44 (0)7700, 0044 7700, 44 7700, 7700. One that would not ring comes out empty */
  var digits = function (t) {
    var d = String(t || '').replace(/[^\d+]/g, '').replace(/^00/, '+').replace(/^\+?440?(\d{9,10})$/, '0$1').replace(/^([1-9]\d{8,9})$/, '0$1');
    return /^0[1-9]\d{8,9}$/.test(d) && !/^07\d{8}$/.test(d) ? '+44' + d.slice(1) : /^\+[1-9]\d{8,13}$/.test(d) && !/^\+44/.test(d) ? d : '';
  };
  var wifiEsc = function (t) { return String(t || '').replace(/([\\;,:"])/g, '\\$1'); };
  var vEsc = function (t) { return String(t || '').trim().replace(/([\\;,])/g, '\\$1'); };
  var link = function (t) { var u = String(t || '').trim().replace(/[.,;]+$/, ''); if (!/^(https?:\/\/)?[^\s.,@\/]+(\.[^\s.,@\/?#]+)+([\/?#]\S*)?$/i.test(u)) return ''; return /^https?:\/\//i.test(u) ? u : 'https://' + u; };
  /* a contact card a phone can save in one tap */
  function vcard(s) {
    var name = String(s.vname || '').trim(), tel = digits(s.vtel), mail = String(s.vmail || '').trim(), web = link(s.vweb), cut = name.lastIndexOf(' ');
    if (!name || (!/^\+?\d{10,14}$/.test(tel) && !mail)) return '';
    var o = ['BEGIN:VCARD', 'VERSION:3.0', 'N:' + vEsc(cut > 0 ? name.slice(cut + 1) : name) + ';' + vEsc(cut > 0 ? name.slice(0, cut) : '') + ';;;', 'FN:' + vEsc(name)];
    if (String(s.vorg || '').trim()) o.push('ORG:' + vEsc(s.vorg));
    if (/^\+?\d{10,14}$/.test(tel)) o.push('TEL;TYPE=WORK,VOICE:' + tel);
    if (mail) o.push('EMAIL:' + vEsc(mail));
    if (web) o.push('URL:' + web);
    return o.concat('END:VCARD').join('\r\n');
  }
  /* what the code says, or '' while the answer isn't usable yet */
  function payload(s) {
    var k = aim(s).kind, p = digits(s.phone);
    if (k === 'link') return link(s.url);
    if (k === 'tel') return /^\+?\d{10,14}$/.test(p) ? 'tel:' + p : '';
    if (k === 'wa') return /^\d{10,14}$/.test(p.replace('+', '')) ? 'https://wa.me/' + p.replace('+', '') : '';
    if (k === 'vcard') return vcard(s);
    if (!String(s.ssid || '').trim()) return '';
    return 'WIFI:T:' + (s.sec === 'No password' ? 'nopass' : 'WPA') + ';S:' + wifiEsc(s.ssid.trim()) + ';' + (s.sec === 'No password' ? '' : 'P:' + wifiEsc(s.wpass) + ';') + ';';
  }

  /* ---------- the look ----------
     Sizes are shares of the sticker width. panel = x, y, side of the code's white square, quiet
     zone included; band = x, y, w, h of the words. They never touch, so the words can't get into
     the quiet zone. fill 1 = sticker in the theme colour, 0 = white. */
  var LOOK = {
    'Frame': { h: 1.27, kind: 'Rounded', fill: 1, panel: [.07, .07, .86], band: [.07, .95, .86, .26] },
    'Top banner': { h: 1.27, kind: 'Rounded', fill: 1, panel: [.07, .34, .86], band: [.07, .05, .86, .26] },
    'Speech bubble': { h: 1.3, kind: 'Rounded', fill: 0, panel: [.08, .39, .84], band: [.06, .06, .88, .25], bubble: 1 },
    'Ticket': { h: 1.3, kind: 'Ticket', fill: 1, panel: [.07, .07, .86], band: [.1, 1.03, .8, .22], notch: 1 },
    'Round badge': { h: 1, kind: 'Circle', fill: 1, panel: [.22, .18, .56], arc: 1 },
    'Just the code': { h: 1, kind: 'Rounded', fill: 0, panel: [0, 0, 1] }
  };
  var THEME = {
    'Navy and yellow': ['#16233D', '#16233D', '#E8F338'], 'Black': ['#111418', '#111418', '#FFFFFF'], 'Red': ['#C8102E', '#8E0B20', '#FFFFFF'], 'Green': ['#006634', '#006634', '#FFFFFF'],
    'Blue': ['#005CB9', '#0F2A4E', '#FFFFFF'], 'Orange': ['#F58220', '#111418', '#111418'], 'Yellow': ['#FFD500', '#111418', '#111418'], 'Pink': ['#DA0F71', '#6E0A3C', '#FFFFFF']
  };
  var MINE = 'My colours', mine = function (s) { return s.theme === MINE; }, plain = function (s) { return s.look === 'Just the code'; };
  var theme = function (s, api) { var t = THEME[s.theme]; if (t) return { frame: t[0], code: t[1], text: t[2] }; var f = api.colour(s.band, 'sun').hex; return { frame: f, code: api.colour(s.ink, 'qrink').hex, text: inkOn(f) }; };
  /* WCAG contrast against the white the code sits on */
  var onWhite = function (hex) { var n = parseInt(hex.slice(1), 16), f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return 1.05 / (.2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255) + .05); };
  var outline = function (L, r, attrs) {
    if (L.kind !== 'Ticket') return D.shape(L.kind, r, attrs);
    var c = r.w * .08, ny = r.y + r.w, nr = r.w * .045, x = r.x, y = r.y, X = r.x + r.w, Y = r.y + r.h;
    return '<path d="M' + (x + c) + ' ' + y + 'H' + (X - c) + 'Q' + X + ' ' + y + ' ' + X + ' ' + (y + c) + 'V' + (ny - nr) + 'A' + nr + ' ' + nr + ' 0 0 0 ' + X + ' ' + (ny + nr) + 'V' + (Y - c) + 'Q' + X + ' ' + Y + ' ' + (X - c) + ' ' + Y + 'H' + (x + c) + 'Q' + x + ' ' + Y + ' ' + x + ' ' + (Y - c) + 'V' + (ny + nr) + 'A' + nr + ' ' + nr + ' 0 0 0 ' + x + ' ' + (ny - nr) + 'V' + (y + c) + 'Q' + x + ' ' + y + ' ' + (x + c) + ' ' + y + 'Z" ' + attrs + '/>';
  };
  /* the small picture on each look's card, in the chosen colours */
  var thumb = function (name, th) {
    var L = LOOK[name], u = 52 / Math.max(1, L.h), r = { x: 50 - u / 2, y: 30 - L.h * u / 2, w: u, h: L.h * u }, p = L.panel, b = L.band, o = outline(L, r, 'fill="' + (L.fill ? th.frame : '#FFFFFF') + '"' + (L.fill ? '' : ' stroke="' + th.frame + '"'));
    if (b) o += '<rect x="' + (r.x + b[0] * u) + '" y="' + (r.y + b[1] * u + b[3] * u * .3) + '" width="' + b[2] * u + '" height="' + b[3] * u * .4 + '" rx="' + b[3] * u * .2 + '" fill="' + (L.fill ? th.text : th.frame) + '"/>';
    return o + '<rect x="' + (r.x + p[0] * u) + '" y="' + (r.y + p[1] * u) + '" width="' + p[2] * u + '" height="' + p[2] * u + '" fill="#FFFFFF"/><rect x="' + (r.x + (p[0] + p[2] * .2) * u) + '" y="' + (r.y + (p[1] + p[2] * .2) * u) + '" width="' + p[2] * u * .6 + '" height="' + p[2] * u * .6 + '" fill="' + th.code + '"/>';
  };
  var iconAt = function (name, x, y, size, col) {
    var i = ICON[name], k = size / 24;
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="' + i[1] + '" ' + (i[0] === 'f' ? 'fill="' + col + '"' : 'fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + '/>';
  };

  /* ---------- the code, in square, rounded or dot modules ----------
     The finder squares stay solid rings, so a phone locks on however the rest is drawn. Dots
     break the bar pattern scanners use to find the alignment square, so that stays solid too. */
  var round = function (x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + (2 * r - w) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + (2 * r - h) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'z'; };
  function codeArt(q, x, y, size, ink, mod) {
    var n = q.getModuleCount(), c = size / (n + 8), X = x + 4 * c, Y = y + 4 * c, d = '', f = function (v) { return v.toFixed(2); };
    if (mod === 'Square') return QR.path(q, X, Y, c, ink);
    var inF = function (r, k) { return (r < 7 && k < 7) || (r < 7 && k >= n - 7) || (r >= n - 7 && k < 7); };
    var dots = mod === 'Dots' && n > 21, inA = function (r, k) { return dots && r >= n - 9 && r <= n - 5 && k >= n - 9 && k <= n - 5; };
    var at = function (r, k) { return r >= 0 && k >= 0 && r < n && k < n && !inF(r, k) && !inA(r, k) && q.isDark(r, k); };
    var R = c * .5, A = 'A' + f(R) + ' ' + f(R) + ' 0 0 1 ', r, k;
    for (r = 0; r < n; r++) for (k = 0; k < n; k++) {
      if (!at(r, k)) continue;
      var x0 = X + k * c, y0 = Y + r * c, x1 = x0 + c, y1 = y0 + c;
      if (mod === 'Dots') { var e = c * .44; d += 'M' + f(x0 + c / 2 - e) + ' ' + f(y0 + c / 2) + 'a' + f(e) + ' ' + f(e) + ' 0 1 0 ' + f(e * 2) + ' 0a' + f(e) + ' ' + f(e) + ' 0 1 0 ' + f(-e * 2) + ' 0z'; continue; }
      var u = at(r - 1, k), b = at(r + 1, k), l = at(r, k - 1), g = at(r, k + 1), tl = !u && !l, tr = !u && !g, br = !b && !g, bl = !b && !l;
      d += 'M' + f(x0 + (tl ? R : 0)) + ' ' + f(y0) + 'H' + f(x1 - (tr ? R : 0)) + (tr ? A + f(x1) + ' ' + f(y0 + R) : '') + 'V' + f(y1 - (br ? R : 0)) + (br ? A + f(x1 - R) + ' ' + f(y1) : '') + 'H' + f(x0 + (bl ? R : 0)) + (bl ? A + f(x0) + ' ' + f(y1 - R) : '') + 'V' + f(y0 + (tl ? R : 0)) + (tl ? A + f(x0 + R) + ' ' + f(y0) : '') + 'z';
    }
    var ring = [[0, 0], [0, n - 7], [n - 7, 0]].map(function (p) { var a = X + p[1] * c, e = Y + p[0] * c; return round(a, e, 7 * c, 7 * c, 2 * c) + round(a + c, e + c, 5 * c, 5 * c, 1.2 * c) + round(a + 2 * c, e + 2 * c, 3 * c, 3 * c, c); }).join('');
    if (dots) { var ax = X + (n - 9) * c, ay = Y + (n - 9) * c; ring += round(ax, ay, 5 * c, 5 * c, 1.2 * c) + round(ax + c, ay + c, 3 * c, 3 * c, .7 * c) + round(ax + 2 * c, ay + 2 * c, c, c, .3 * c); }
    return '<path d="' + d + '" fill="' + ink + '"' + (mod === 'Dots' ? '' : ' stroke="' + ink + '" stroke-width="' + f(c * .04) + '"') + '/><path d="' + ring + '" fill="' + ink + '" fill-rule="evenodd"/>';
  }
  /* words along an arc of the round badge: bottom reads left to right with the tops inward, top the same with the tops outward */
  var arcText = function (id, cx, cy, R, top, t, px, fill) {
    var F = VED.FONTS.Barlow;
    return '<path id="' + id + '" d="M' + (cx - R) + ' ' + cy + 'A' + R + ' ' + R + ' 0 0 ' + (top ? 1 : 0) + ' ' + (cx + R) + ' ' + cy + '" fill="none"/><text text-anchor="middle" fill="' + fill + '" font-family=\'' + F.css + '\' font-weight="' + F.w + '" font-size="' + px + '" letter-spacing="' + px * .05 + '"><textPath href="#' + id + '" startOffset="50%">' + D.esc(t) + '</textPath></text>';
  };
  /* the words: an icon and the call to action, a small line under if there is one */
  function bandArt(s, r, L, th, id) {
    var cta = String(s.cta || '').trim(), sub = String(s.sub || '').trim(), u = r.w, col = L.fill ? th.text : inkOn(th.frame), o = '';
    if (L.arc) {
      var cx = r.x + u / 2, cy = r.y + u / 2, px = Math.min(u * .083, D.fit(cta, 'Barlow', u * 1.05, 40));
      o += arcText(id + 'b', cx, cy, u * .455, false, cta, px, col);
      /* the small line passes over the white square, whose corners are its widest part (.415 from the middle): it gets smaller, and sits
         further out, until it is clear of the part of the square under it. All in shares of the sticker's width */
      if (sub) {
        for (var em = D.measure(sub, 'Barlow', 100) / 100 + sub.length * .05, cap = D.cap('Barlow'), k = .07, R, a; k > .02; k -= .001) { R = .476 - cap * k; a = em * k / 2 / R; if (a < 1.25 && R - .2 * k > .005 + (a < .69 ? .32 / Math.cos(a) : .415)) break; }
        o += arcText(id + 't', cx, cy, u * R, true, sub, u * k, col);
      }
      else o += iconAt(aim(s).icon, cx - u * .045, r.y + u * .055, u * .09, col);
      return o;
    }
    var b = L.band; if (!b) return '';
    var B = { x: r.x + b[0] * u, y: r.y + b[1] * u, w: b[2] * u, h: b[3] * u };
    if (L.bubble) o += '<rect x="' + B.x + '" y="' + B.y + '" width="' + B.w + '" height="' + B.h + '" rx="' + B.h / 2 + '" fill="' + th.frame + '"/><path d="M' + (r.x + u * .44) + ' ' + (B.y + B.h - .5) + 'h' + u * .12 + 'l' + (-u * .06) + ' ' + u * .06 + 'z" fill="' + th.frame + '"/>';
    var line = sub ? B.h * .62 : B.h, ic = line * .6, room = B.w * (L.bubble ? .84 : .96) - ic - u * .02, cap = D.cap('Barlow'), p = Math.min(line * .6 / cap, D.measure(cta || ' ', 'Barlow', 100) ? room / (D.measure(cta || ' ', 'Barlow', 100) / 100) : 40), tw = D.measure(cta, 'Barlow', p), x0 = B.x + (B.w - tw - ic - u * .02) / 2, my = B.y + line / 2;
    o += iconAt(aim(s).icon, x0, my - ic / 2, ic, col) + D.text(x0 + ic + u * .02, my + cap * p / 2, cta, p, col, 'Barlow', 'start');
    if (sub) o += D.text(B.x + B.w / 2, B.y + line + (B.h - line) * .42, sub, D.fit(sub, 'Barlow', B.w * .9, (B.h - line) * .8), col, 'Barlow');
    return o;
  }

  var linkSteps = Object.keys(PURPOSE).filter(function (k) { return PURPOSE[k].kind === 'link'; }).map(function (k) {
    return { t: 'text', id: 'url', label: 'Link', v: '', max: 300, ph: PURPOSE[k].ph, req: true, reqName: 'the link', help: PURPOSE[k].help, when: function (s) { return s.aim === k; } };
  });
  var kind = function (s, k) { return aim(s).kind === k; };
  VED.register('qr-codes', {
    name: 'QR code stickers', group: 'Stickers and labels', anchor: 'print', minTotal: 5,
    tiers: function (s) { return s.use === 'Stickers' && s.sz_w <= 20 ? 'qr' : 'sign'; },
    facts: 'A QR code that does a job: take payments, share your Wi-Fi, open your menu, collect reviews · in your colours, with your logo · scan it on this page before you buy · stickers from £5, a small window decal from £8', tile: 'Payments, Wi-Fi, menus, reviews: designed, and tested on screen before you buy',
    steps: [
      { t: 'picker', id: 'aim', label: 'What should it do', v: 'Review us', opts: function () { return Object.keys(PURPOSE).map(function (k) { var i = ICON[PURPOSE[k].icon]; return [k, '', '', '', '<g transform="translate(36 16) scale(1.16)" ' + (i[0] === 'f' ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"') + '><path d="' + i[1] + '"/></g>']; }); } }
    ].concat(linkSteps, [
      { t: 'text', id: 'phone', label: 'Phone number', v: '', max: 20, ph: '07700 900123', req: true, reqName: 'the phone number', when: function (s) { return kind(s, 'tel') || kind(s, 'wa'); } },
      { t: 'text', id: 'ssid', label: 'Network name', v: '', max: 32, req: true, reqName: 'the Wi-Fi network name', when: function (s) { return kind(s, 'wifi'); } },
      { t: 'chips', id: 'sec', label: 'Security', v: 'Password', opts: ['Password', 'No password'], when: function (s) { return kind(s, 'wifi'); } },
      { t: 'text', id: 'wpass', label: 'Wi-Fi password', v: '', max: 63, req: true, reqName: 'the Wi-Fi password', when: function (s) { return kind(s, 'wifi') && s.sec === 'Password'; }, help: 'Phones join with one tap, nobody types anything. Use your guest network: anyone who scans it can join.' },
      { t: 'text', id: 'vname', label: 'Name', v: '', max: 40, ph: 'Sam Patel', req: true, reqName: 'the name to save', when: function (s) { return kind(s, 'vcard'); } },
      { t: 'text', id: 'vorg', label: 'Company', opt: true, v: '', max: 40, when: function (s) { return kind(s, 'vcard'); } },
      { t: 'text', id: 'vtel', label: 'Phone', v: '', max: 20, ph: '020 7946 0000', when: function (s) { return kind(s, 'vcard'); }, help: 'Scanning saves these straight into the phone’s contacts. Give a phone number, an email, or both.' },
      { t: 'text', id: 'vmail', label: 'Email', opt: true, v: '', max: 60, when: function (s) { return kind(s, 'vcard'); } },
      { t: 'text', id: 'vweb', label: 'Website', opt: true, v: '', max: 60, when: function (s) { return kind(s, 'vcard'); } },
      { t: 'picker', id: 'look', label: 'Style', v: 'Frame', opts: function (s, api) { var th = theme(s, api); return Object.keys(LOOK).map(function (k) { return [k, '', '', '', thumb(k, th)]; }); } },
      { t: 'text', id: 'cta', label: 'Your words', v: PURPOSE['Review us'].cta, max: 24, req: true, reqName: 'your words', when: function (s) { return !plain(s); }, help: 'Tell people why to scan. Codes with a reason get scanned far more.' },
      { t: 'text', id: 'sub', label: 'Small line', opt: true, v: '', max: 28, ph: 'The Corner Café', when: function (s) { return !plain(s); } },
      { t: 'chips', id: 'theme', label: 'Colours', v: 'Navy and yellow', opts: Object.keys(THEME).concat(MINE) },
      { t: 'colour', id: 'band', label: 'Frame colour', v: 'Traffic Blue', palette: 'sun', custom: true, when: mine },
      { t: 'colour', id: 'ink', label: 'Code colour', v: 'Black', palette: 'qrink', custom: true, when: mine, help: 'Dark colours only. A phone needs a dark code on a light background.' },
      { t: 'chips', id: 'mod', label: 'Code look', v: 'Rounded', opts: ['Rounded', 'Dots', 'Square'] },
      { t: 'upload', id: 'logo', label: 'Logo in the middle', opt: true, cap: 'Upload logo', prop: 'Centre logo', minpx: 300, help: 'Optional. The code is built with extra error correction, so it still scans with your logo over the centre.' },
      { t: 'cards', id: 'use', label: 'What you need', v: 'Stickers', opts: [['Stickers', 'Counters, menus, packaging, vans'], ['Window decal', 'One larger code for the shop or van window']] },
      { t: 'size', id: 'sz', label: 'Width', presets: [[5], [7.5], [10], [15], [20], [30]], fields: [{ k: 'w', l: 'Width', v: 10, min: 4, max: CUT, step: .5, why: 'the widest we cut' }], help: 'A code scans from about ten times its width, so 10 cm reads from around a metre.' },
      { t: 'chips', id: 'fit', label: 'Where it goes', v: 'Outside the glass', opts: ['Outside the glass', 'Inside, facing out'], when: function (s) { return s.use === 'Window decal'; }, help: 'Inside, facing out is printed in reverse with white behind, so it reads from the street and can’t be picked off.' },
      { t: 'qty', v: 10, presets: function (s) { return s.use === 'Stickers' ? [1, 5, 10, 25, 50, 100] : [1, 2, 5]; } },
      { t: 'info', html: 'The details are printed into the code. If a link ever changes the stickers need reprinting, so use one you control. <b>Point your phone at the preview to test it.</b>' },
      { t: 'confirm', id: 'ok', text: 'I’ve scanned the preview and it does the right thing. I own any logo I’ve uploaded.' }
    ]),
    onSet: function (k, s) {
      if (k === 'aim' && (!s.cta.trim() || Object.keys(PURPOSE).some(function (p) { return PURPOSE[p].cta === s.cta; }))) s.cta = aim(s).cta;   /* words they typed stay */
      if (k === 'use') { s.sz_w = s.use === 'Stickers' ? 10 : 20; s.qty = s.use === 'Stickers' ? Math.max(10, s.qty) : 1; }
    },
    hcm: function (s) { return Math.round(s.sz_w * LOOK[s.look].h * 10) / 10; },
    foot: function (s) { return s.use === 'Window decal' ? 'Shown big enough to test · the street is not to scale' : ''; },
    /* H carries a logo over the centre; rounded and dot modules get Q; plain square modules need no more than M */
    ecc: function (s, api) { return api.file('logo') ? 'H' : s.mod === 'Square' ? 'M' : 'Q'; },
    unit: function (s) { return ramp(s.use === 'Stickers' ? STK : WIN, s.sz_w); },
    check: function (s, api) {
      var out = [], data = payload(s), th = theme(s, api), k = aim(s).kind;
      var typed = function (v) { return String(v || '').trim(); }, no = k !== 'vcard' ? '' : typed(s.vtel) && !digits(s.vtel) ? 'a phone number' : typed(s.vmail) && !/^\S+@\S+\.\S+$/.test(typed(s.vmail)) ? 'an email address' : typed(s.vweb) && !link(s.vweb) ? 'a web address' : '';
      if (no) out.push({ level: 'error', msg: 'That doesn’t look like ' + no + ' yet.' });
      else if (!data && (s.url || s.phone || s.ssid || s.vname)) out.push({ level: 'error', msg: k === 'tel' || k === 'wa' ? 'That doesn’t look like a phone number yet.' : k === 'wifi' ? 'Add the network name.' : k === 'vcard' ? 'Add a phone number or an email to go with the name.' : 'That doesn’t look like a web address yet.' });
      if (onWhite(th.code) < 4) out.push({ level: 'error', msg: 'That code colour is too pale for a phone to read. Pick a darker one.' });
      var q = data && QR.ok() ? QR.make(data, this.ecc(s, api)) : null;
      if (data && QR.ok() && !q) out.push({ level: 'error', msg: 'That’s too much for one code. Shorten it.' });
      if (q) {
        var mm = s.sz_w * 10 * LOOK[s.look].panel[2] / (q.getModuleCount() + 8);
        if (mm < .5) out.push({ level: 'warn', msg: 'That makes a dense code: each square is ' + mm.toFixed(1) + ' mm at this size. Shorten it, take the logo out, or pick a bigger size.' });
        else if (mm < .7 && s.mod !== 'Square') out.push({ level: 'warn', msg: 'At this size each square is ' + mm.toFixed(1) + ' mm. Square code look scans best when it’s this small.' });
        if (mm * 4 < 2) out.push({ level: 'warn', msg: 'The clear space round the code is only ' + (mm * 4).toFixed(1) + ' mm. Phones want at least 2 mm, so pick a bigger size.' });
      }
      return out;
    },
    meta: function (s) { var c = s.sz_w * LOOK[s.look].panel[2]; return s.sz_w + ' × ' + this.hcm(s) + ' cm · ' + s.aim.toLowerCase() + ' · scans from about ' + (Math.round(c) / 10 || .1) + ' m'; },
    props: function (s, api) {
      var th = theme(s, api), win = s.use === 'Window decal', k = aim(s).kind;
      return { Use: s.use, 'Code does': s.aim, 'Link / number': k === 'wifi' ? s.ssid + (s.sec === 'No password' ? ', no password' : ', password ' + s.wpass) : k === 'tel' || k === 'wa' ? s.phone : k === 'vcard' ? [s.vname, s.vorg, s.vtel, s.vmail, s.vweb].filter(Boolean).join(', ') : s.url, 'QR content (exact)': payload(s), 'Error correction': this.ecc(s, api), Style: s.look, Words: plain(s) ? '' : s.cta, 'Small line': plain(s) ? '' : s.sub, Colours: s.theme, 'Frame colour': th.frame, 'Code colour': th.code, 'Code look': s.mod, 'Size (mm)': s.sz_w * 10 + ' x ' + this.hcm(s) * 10, 'Where it goes': win ? s.fit : '', Print: win && s.fit === 'Inside, facing out' ? 'MIRRORED (reverse print), white behind' : 'Right-reading on white, laminated' };
    },
    draw: function (s, api) {
      var W = s.sz_w, H = this.hcm(s), L = LOOK[s.look], win = s.use === 'Window decal', real = payload(s), data = real || 'https://vectoredge.co.uk', th = theme(s, api), f = api.file('logo');
      var o = win ? D.SCENE + '<rect width="600" height="400" fill="#9CC4DC" opacity=".16"/><path d="M0 8H600M0 392H600M8 0V400M592 0V400" stroke="#20262F" stroke-width="16"/>' : D.frame(false);
      var r = D.box(1, L.h, 300, 340 - 18 * D.big, 300, 172 + 10 * D.big), u = r.w, p = L.panel, px = r.x + p[0] * u, py = r.y + p[1] * u, cs = p[2] * u, q = QR.make(data, this.ecc(s, api));
      o += outline(L, { x: r.x + 3, y: r.y + 5, w: r.w, h: r.h }, 'fill="rgba(0,0,0,.34)"') + outline(L, r, 'fill="' + (L.fill ? th.frame : '#FFFFFF') + '"');
      if (L.notch) o += '<path d="M' + (r.x + u * .07) + ' ' + (r.y + u) + 'H' + (r.x + u * .93) + '" stroke="' + th.text + '" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="5 5"/>';
      o += '<rect x="' + px + '" y="' + py + '" width="' + cs + '" height="' + cs + '" rx="' + (plain(s) ? 0 : u * .025) + '" fill="#FFFFFF"/>';
      if (!plain(s)) o += bandArt(s, r, L, th, 'vedqa');
      if (q) {
        var n = q.getModuleCount(), c = cs / (n + 8);
        o += codeArt(q, px, py, cs, th.code, s.mod);
        if (f && f.url) { var lg = Math.round(n * .24) * c, lx = px + cs / 2 - lg / 2, ly = py + cs / 2 - lg / 2; o += '<rect x="' + (lx - c) + '" y="' + (ly - c) + '" width="' + (lg + 2 * c) + '" height="' + (lg + 2 * c) + '" rx="' + c + '" fill="#FFFFFF"/><image href="' + D.esc(f.url) + '" x="' + lx + '" y="' + ly + '" width="' + lg + '" height="' + lg + '" preserveAspectRatio="xMidYMid meet"/>'; }
      } else o += D.text(300, py + cs / 2 + 5, QR.ok() ? 'TOO MUCH FOR ONE CODE' : 'QR PREVIEW LOADING', 14 * D.big, 'rgba(14,24,38,.5)', 'Barlow');
      return o + (win ? D.plate(r.x, r.y + r.h + 6, r.w, 15 + 13 * D.big) : '') + D.dimH(r.x, r.x + r.w, r.y + r.h + 14, W + ' CM') + D.note(!real ? 'SAMPLE CODE · ADD YOUR DETAILS TO MAKE YOURS' : win ? (s.fit === 'Outside the glass' ? 'SEEN FROM THE STREET · FITTED OUTSIDE' : 'SEEN FROM THE STREET · FITTED INSIDE') : 'SCAN THE PREVIEW WITH YOUR PHONE TO TEST IT', 16, false);
    }
  });
})(window.VED);
