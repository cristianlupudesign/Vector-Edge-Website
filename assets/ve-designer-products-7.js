/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 7: GLASS DOOR SAFETY BANDS
   Glass door safety bands, plus the shared input rules every later
   designer uses. Rules: docs/ve-product-rules.md.
   Cut work <= 58 cm on the short side, print <= 130 cm, no white ink.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D;
  var prem = function (c) { return c.premium ? 1.5 : 1; };
  /* an uploaded logo recoloured to one flat colour (dark parts become the colour), fitted into r */
  var flatLogo = function (f, r, hex, id) {
    if (!f || !f.url) return '';
    var c = [1, 3, 5].map(function (i) { return (parseInt(hex.substr(i, 2), 16) / 255).toFixed(3); });
    return '<filter id="' + id + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ' + c[0] + '  0 0 0 0 ' + c[1] + '  0 0 0 0 ' + c[2] + '  -0.6 -1.17 -0.23 2 0"/></filter>' +
      '<image href="' + VED.esc(f.url) + '" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" preserveAspectRatio="xMidYMid meet" filter="url(#' + id + ')"/>';
  };
  /* ---------- input rules, shared by products 7-12 ----------
     A step (or a list column) can carry rule: '<name>'. A value that breaks its rule is an
     error, so the design can't go in the cart until it's fixed. lo / hi bound int and dec
     (max on a text step is its length). */
  var inRange = function (n, st) { return !isNaN(n) && (st.lo == null || n >= st.lo) && (st.hi == null || n <= st.hi); };
  var RULES = VED.RULES = {
    phone: [function (v) { var d = v.replace(/[\s().-]/g, ''); return /^(\+44|0)\d{9,10}$/.test(d); }, 'a UK phone number, like 020 7946 0000 or 07700 900123'],
    email: [function (v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v); }, 'an email address, like name@company.co.uk'],
    url: [function (v) { return /^https?:\/\/([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?([\/?#]\S*)?$/i.test(v); }, 'a full web link starting https://, like https://yourcompany.co.uk/page'],
    web: [function (v) { return /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v); }, 'a website, like yourcompany.co.uk'],
    int: [function (v, st) { return /^\d+$/.test(v) && inRange(+v, st); }, 'a whole number'],
    dec: [function (v, st) { return /^\d+([.,]\d+)?$/.test(v) && inRange(parseFloat(v.replace(',', '.')), st); }, 'a number'],
    reg: [function (v) { var t = v.toUpperCase().replace(/\s+/g, ' '); return /^[A-Z0-9 ]{2,8}$/.test(t) && /[A-Z]/.test(t) && /\d/.test(t); }, 'a number plate, like AB12 CDE'],
    num: [function (v) { return /^[A-Za-z0-9][A-Za-z0-9 .\/#-]{0,11}$/.test(v) && /\d/.test(v); }, 'a short number or code with at least one digit, like 12, A4 or FD-012'],
    code: [function (v) { return /^[A-Za-z0-9][A-Za-z0-9 .\/#-]{0,11}$/.test(v); }, 'a short code: letters, numbers, dash, slash or dot, up to 12 characters'],
    room: [function (v) { return v.length < 41 && !/^\d+(st|nd|rd|th)$/i.test(v); }, 'a room number or name of up to 40 characters'],   /* not "1st" alone: "1st Floor Kitchen" stays one name */
    name: [function (v) { return /^[A-Za-zÀ-ɏḀ-ỿ][A-Za-zÀ-ɏḀ-ỿ .'’&-]{0,39}$/.test(v); }, 'a name: letters, spaces, hyphens and apostrophes only'],
    floor: [function (v) { return /^(G|LG|UG|M|B\d?|-?\d{1,2})$/i.test(v); }, 'a floor: G, LG, B, or a number like 3'],
    range: [function (v) { return /^\d{1,4}[A-Za-z]?(\s*[-–]\s*\d{1,4}[A-Za-z]?)?$/.test(v); }, 'a flat number or a range, like 7 or 1–4'],
    sail: [function (v) { return /^\d{1,6}$/.test(v); }, 'a sail number: digits only, up to 6'],
    nat: [function (v) { return /^[A-Za-z]{3}$/.test(v); }, 'three country letters, like GBR'],
    seat: [function (v) { return /^[A-Za-z]{1,3}\s*-?\s*\d{1,4}$/.test(v); }, 'a seat: row letters then the number, like C12'],
    ranges: [function (v) { var p = '(\\d{1,4}|[A-Za-z])(\\s*[-–]\\s*(\\d{1,4}|[A-Za-z]))?'; return new RegExp('^\\s*' + p + '(\\s*,\\s*' + p + ')*\\s*$').test(v); }, 'ranges like A-D or 01-12, with commas between'],
    psi: [function (v) { return /^\d{1,3}([.,]\d)?$/.test(v) && +v.replace(',', '.') > 0 && +v.replace(',', '.') <= 150; }, 'a pressure, like 58 or 4.5'],
    metres: [function (v) { v = v.replace(/\s*m$/i, ''); return /^\d([.,]\d{1,2})?$/.test(v) && +v.replace(',', '.') >= 1 && +v.replace(',', '.') <= 6; }, 'a height in metres, like 3.60']
  };
  VED.ruleOk = function (rule, v, st) { var r = RULES[rule]; return !r || r[0](String(v).trim(), st || {}); };
  VED.ruleMsg = function (rule, st) { return (RULES[rule] || [0, 'a valid value'])[1] + (rule === 'int' && st && st.hi != null ? ' from ' + (st.lo || 0) + ' to ' + st.hi : ''); };
  /* "E301" to "E504", "37T" to "78T", "001" to "120": the same letters around a number, nothing guessed */
  VED.parseRun = function (a, b, cap) {
    var re = /^(.*?)(\d+)(\D*)$/, A = String(a || '').trim().match(re), B = String(b || '').trim().match(re), ok = /^[A-Za-z0-9 .\/#-]*$/;
    if (!A || !B || !ok.test(A[1] + A[3]) || !ok.test(B[1] + B[3])) return { err: 'Use a number, with letters before or after it if you need them, like 1 to 50, E301 to E504 or 37T to 78T.' };
    if (A[1].toUpperCase() !== B[1].toUpperCase() || A[3].toUpperCase() !== B[3].toUpperCase()) return { err: '“From” and “To” need the same letters around the number: E301 to E504 works, E301 to F504 doesn’t.' };
    var lo = parseInt(A[2], 10), hi = parseInt(B[2], 10), w = A[2].length > 1 && A[2][0] === '0' ? A[2].length : 0, out = [], n, t;
    if (hi < lo) return { err: '“To” has to be the same as or higher than “From”.' };
    if (hi - lo + 1 > (cap || 1000)) return { err: 'That’s ' + (hi - lo + 1) + '. We take up to ' + (cap || 1000) + ' online in one order.' };
    for (n = lo; n <= hi; n++) { t = String(n); while (t.length < w) t = '0' + t; out.push(A[1] + t + A[3]); }
    return { list: out };
  };
  /* "To" keeps up with "From", so the order keeps the number of pieces it had when the page opened: 42 typed over the 1 is one
     number, 42. Not once the customer has set their own last number. was = From before this keystroke.
     fresh = the page opens with both empty (their demo is only in the picture). One number then fills in both, but where the example
     is a longer run the last number is theirs to type. */
  VED.follow = function (cfg, s, k, was) {
    if (k === 'to') s._run = 0;
    if (k !== 'from') return;
    var v = {}, count = function (a, b) { return (VED.parseRun(a, b).list || []).length; }, n, m, t, fresh;
    cfg.steps.forEach(function (st) { v[st.id] = st.v || st.demo; if (st.id === 'from') fresh = !st.v; });
    n = count(v.from, v.to); if (!n || (fresh && n > 1) || (!s._run && !(fresh && !String(s.to).trim()) && count(was, s.to) !== n)) return;
    s._run = 1; m = String(s.from).trim().match(/^(.*?)(\d+)(\D*)$/); if (!m) { if (fresh) s.to = ''; return; }
    t = String(+m[2] + n - 1); while (/^0\d/.test(m[2]) && t.length < m[2].length) t = '0' + t;
    s.to = m[1] + t + m[3];
  };
  /* Every designer registered from here on gets its rules checked: a broken rule is an error, which
     keeps it out of the cart. */
  var register = VED.register;
  VED.register = function (key, cfg) {
    var check = cfg.check;
    cfg.check = function (s, api) {
      var out = check ? check.call(this, s, api) || [] : [];
      this.steps.forEach(function (st) {
        if (!st.rule || (st.when && !st.when(s, api))) return;
        var v = String(s[st.id] == null ? '' : s[st.id]).trim();
        if (v && !VED.ruleOk(st.rule, v, st)) out.push({ id: st.id, level: 'error', msg: (st.label || 'This') + ': enter ' + VED.ruleMsg(st.rule, st) + '.' });
      });
      return out;
    };
    register(key, cfg);
  };

  /* ================= Glass door safety bands =================
     Two bands at the heights people see (850-1000 mm and 1400-1600 mm from the floor), cut to
     the glass width less 2 cm. Frosted film or one coloured vinyl. */
  var G1 = 'Windows and shopfront';
  var LEVELS = [[85, 100], [140, 160]];   /* cm from the floor */
  var PATS = {
    'Plain band': ['Solid strip', 0.010, '<rect x="5" y="24" width="90" height="12" fill="currentColor"/>'],
    'Dots': ['Row of round dots', 0.008, '<circle cx="14" cy="30" r="6" fill="currentColor"/><circle cx="38" cy="30" r="6" fill="currentColor"/><circle cx="62" cy="30" r="6" fill="currentColor"/><circle cx="86" cy="30" r="6" fill="currentColor"/>'],
    'Squares': ['Row of squares', 0.008, '<rect x="8" y="24" width="12" height="12" fill="currentColor"/><rect x="32" y="24" width="12" height="12" fill="currentColor"/><rect x="56" y="24" width="12" height="12" fill="currentColor"/><rect x="80" y="24" width="12" height="12" fill="currentColor"/>'],
    'Text band': ['Your name, repeated', 0.012, '<text x="50" y="35" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" font-family="sans-serif">NAME · NAME</text>'],
    'Logo band': ['Your logo, repeated', 0.014, '<path d="M14 36l8-14 8 14zM44 36l8-14 8 14zM74 36l8-14 8 14z" fill="currentColor"/>']
  };
  /* The room behind the door, drawn sharp and blurred by the door: back wall, ceiling lights, floor, a desk and a plant. */
  var ROOM = '<rect width="600" height="400" fill="url(#vedgdb)"/><path d="M0 0H600V58L470 92H130L0 58Z" fill="#B9B7AE"/><path d="M180 20h110l-14 26h-82zM320 20h110l14 26h-96z" fill="#FFFFFF"/><path d="M0 400L130 268H470L600 400Z" fill="#6F665A"/>' +
    '<rect x="150" y="96" width="130" height="150" fill="#D5E4EC"/><path d="M215 96v150M150 170h130" stroke="#8D989F" stroke-width="5"/><rect x="330" y="196" width="170" height="10" fill="#6E5238"/><rect x="346" y="206" width="8" height="66" fill="#3C3F44"/><rect x="476" y="206" width="8" height="66" fill="#3C3F44"/><rect x="380" y="146" width="84" height="50" rx="3" fill="#20262E"/>' +
    '<rect x="74" y="232" width="36" height="46" fill="#7A5A43"/><path d="M92 232q-30-44-8-98q8 42 8 98zM92 232q28-40 14-86q-12 38-14 86z" fill="#3F7D58"/><rect x="300" y="210" width="28" height="60" rx="10" fill="#2F3B52"/>';
  var isText = function (s) { return s.pat === 'Text band'; }, isLogo = function (s) { return s.pat === 'Logo band'; };
  var frosted = function (s) { return s.film === 'Frosted'; };
  var EG = 'Bright Build', words = function (s) { return (String(s.text || '').trim() || EG).toUpperCase(); };
  var INK = function (s) { return isText(s) ? .62 : isLogo(s) ? .8 : 0; };   /* the letters or the logo, as a share of the band: the rest keeps them clear of its edges */
  VED.register('glass-door-bands', {
    name: 'Glass door safety bands', group: G1, anchor: 'cut', tiers: 'decal', minTotal: 15,
    facts: 'Manifestation for glass doors and partitions · bands at the two heights in Approved Document K (850–1000 mm and 1400–1600 mm) · frosted film or coloured vinyl, made to your glass width',
    tile: 'Safety bands for glass doors and partitions, made to your width',
    steps: [
      { t: 'info', html: 'Clear glass doors and full-height glass need marking so nobody walks into them. The usual rule is two bands at least <b>50 mm</b> deep: one between <b>850 and 1000 mm</b> and one between <b>1400 and 1600 mm</b> from the floor. We mark the heights on the backing so they go on straight.' },
      { t: 'picker', id: 'pat', label: 'Pattern', v: 'Plain band', opts: function () { return Object.keys(PATS).map(function (k) { return [k, PATS[k][0], '', '', PATS[k][2]]; }); } },
      { t: 'text', id: 'text', label: 'Text on the band', v: '', demo: EG, ph: EG, max: 30, req: true, reqName: 'the text for the band', when: isText, help: 'Repeated along the band with a dot between.' },
      { t: 'font', id: 'font', label: 'Font', v: 'Montserrat', when: isText },
      { t: 'upload', id: 'logo', label: 'Logo', req: true, reqName: 'your logo', cap: 'Upload logo', prop: 'Logo', minpx: 600, when: isLogo, help: 'Repeated along the band in one colour. Solid, simple shapes cut best, nothing finer than 1.5 mm. We send a proof first.' },
      Object.assign({}, VED.steps.GLASS, { when: function (s) { return isText(s) || isLogo(s); }, help: 'Outside is the side people read it from. Inside: we cut it mirrored, so it still reads the right way from outside.' }),
      { t: 'size', id: 'gl', label: 'Glass size', fields: [{ k: 'w', l: 'Width', v: 90, min: 30, max: 400, why: 'the widest pane we make online' }, { k: 'h', l: 'Height', v: 200, min: 100, max: 400, why: 'the tallest pane we make online' }, { k: 'f', l: 'Off floor', v: 5, min: 0, max: 120, why: 'as high as glass usually starts' }], help: 'The clear glass inside the frame, and how far its bottom edge is above the floor. Bands are cut 2 cm shorter than the width so they sit inside the edges.' },
      { t: 'size', id: 'bd', label: 'Band height', unit: 'mm', presets: [[50], [75], [100], [150]], fields: [{ k: 'h', l: 'Height', v: 100, min: 30, max: 300, step: 5, why: 'the deepest band we make online' }] },
      { t: 'chips', id: 'lv', label: 'Bands per pane', v: 'Two (recommended)', opts: ['Two (recommended)', 'Lower only', 'Upper only'] },
      { t: 'cards', id: 'film', label: 'Film', v: 'Frosted', opts: [['Frosted', 'Etched-glass look, light still passes'], ['Coloured vinyl', 'Solid colour to match your brand']] },
      { t: 'colour', id: 'col', label: 'Vinyl colour', v: 'Black', when: function (s) { return !frosted(s); } },
      { t: 'qty', v: 1, presets: [1, 2, 4, 6, 10], help: 'One set of bands per pane of glass.' },
      { t: 'confirm', id: 'ok', text: 'I’ve measured the glass. The bands are made to these sizes.' }
    ],
    /* bands that fit on this glass, as [bottom, top] in cm from the floor */
    bands: function (s) {
      var h = s.bd_h / 10, lo = s.gl_f, hi = s.gl_f + s.gl_h, pick = s.lv === 'Lower only' ? [LEVELS[0]] : s.lv === 'Upper only' ? [LEVELS[1]] : LEVELS;
      return pick.map(function (L) { var mid = (L[0] + L[1]) / 2; return [mid - h / 2, mid + h / 2]; }).filter(function (b) { return b[0] >= lo + 1 && b[1] <= hi - 1; });
    },
    len: function (s) { return Math.max(10, s.gl_w - 2); },
    /* how high the letters or the logo really come out, in mm: a name or a logo that is too wide for the glass is made smaller. band = another band height to try */
    tall: function (s, api, band) {
      var w = this.len(s) * 10, f = isLogo(s) && api.file('logo');
      return Math.min((band || s.bd_h) * INK(s), isText(s) ? w / D.measure(words(s), s.font, 100) * 100 * D.cap(s.font) : w / (f && f.w ? f.w / f.h : 2));
    },
    unit: function (s, api) { var n = this.bands(s).length || 1, c = frosted(s) ? 1 : prem(api.colour(s.col)); return Math.max(15, this.len(s) * s.bd_h / 10 * n * PATS[s.pat][1] * c); },
    check: function (s, api) {
      var out = [], want = s.lv === 'Two (recommended)' ? 2 : 1, got = this.bands(s).length;
      if (!got) out.push({ level: 'error', msg: 'None of the bands lands on your glass at these sizes. Check the height and how far the glass is above the floor.' });
      else if (got < want) out.push({ level: 'warn', msg: 'Only one band fits on glass this size, so we’ll make one per pane. Taller glass takes both.' });
      /* Approved Document K, 7.4: a band at least 50 mm deep, or a logo or sign at least 150 mm high. Thinner can be ordered, but not by surprise */
      var go = function (mm, what) { return ' <button type="button" class="ved-link" data-preset="bd" data-v="' + mm + '">Make ' + (what || 'it') + ' ' + mm / 10 + ' cm</button>'; }, to = function (p) { return '<button type="button" class="ved-link" data-set="pat" data-v="' + p + '">' + p.toLowerCase() + '</button>'; };
      var sign = INK(s), need = sign && Math.ceil(150 / sign / 5) * 5, high = sign && this.tall(s, api), mine = isText(s) ? String(s.text || '').trim() : isLogo(s) && api.file('logo');
      if (!sign && s.bd_h < 50) out.push({ id: 'bd', near: true, level: 'warn', msg: 'At ' + s.bd_h / 10 + ' cm this is decoration, not a safety marking. The building rules (Approved Document K) ask for bands at least 5 cm deep.' + go(50) + ' if it has to follow them.' });
      else if (mine && high < 150) out.push({ id: 'bd', near: true, level: 'info', msg: 'Your ' + (isText(s) ? 'letters come' : 'logo comes') + ' out ' + Math.round(high) / 10 + ' cm high. The building rules (Approved Document K) ask for a name or a logo of at least 15 cm.' + (this.tall(s, api, need) >= 150 && this.bands(Object.assign({}, s, { bd_h: need })).length === got ? go(need, 'the band') + ' if it has to follow them.' : ' It can’t be that high on this glass, so if it has to follow them, pick a ' + to('Plain band') + ', ' + to('Dots') + ' or ' + to('Squares') + ': they only need 5 cm.') });
      if (this.len(s) > 61) out.push({ level: 'info', msg: 'Bands over 61 cm travel rolled. Delivery costs the same.' });
      return out;
    },
    meta: function (s, api) { var n = this.bands(s).length; return n + ' band' + (n === 1 ? '' : 's') + ' · ' + this.len(s) + ' cm long · ' + s.bd_h + ' mm' + (INK(s) ? ', ' + (isText(s) ? 'letters ' : 'logo ') + Math.round(this.tall(s, api)) + ' mm' : '') + ' · ' + (frosted(s) ? 'frosted' : api.colour(s.col).name); },
    props: function (s, api) {
      var c = api.colour(s.col);
      return { Pattern: s.pat, Text: isText(s) ? s.text : '', Font: isText(s) ? s.font : '', Fitted: isText(s) || isLogo(s) ? VED.fitted(s.glass) : '', 'Glass (W x H mm)': s.gl_w * 10 + ' x ' + s.gl_h * 10, 'Glass above floor (mm)': s.gl_f * 10, 'Band size (mm)': this.len(s) * 10 + ' x ' + s.bd_h,
        'Letter height (mm)': isText(s) ? Math.round(this.tall(s, api)) : '', 'Logo height (mm)': isLogo(s) ? Math.round(this.tall(s, api)) : '',
        'Bands from floor (mm)': this.bands(s).map(function (b) { return Math.round(b[0] * 10) + '-' + Math.round(b[1] * 10); }).join(', '), Film: frosted(s) ? 'Frosted etch film' : c.name + ' ' + c.code };
    },
    /* the pattern for one band, drawn in px into a len x h strip at x, y */
    strip: function (s, api, x, y, w, h, fill, id) {
      var o = '', i, n, gap;
      if (s.pat === 'Plain band') return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"/>';
      if (s.pat === 'Dots' || s.pat === 'Squares') {
        n = Math.max(1, Math.floor(w / (h * 2))); gap = w / n;
        for (i = 0; i < n; i++) o += s.pat === 'Dots' ? '<circle cx="' + (x + gap * (i + .5)) + '" cy="' + (y + h / 2) + '" r="' + h / 2 + '" fill="' + fill + '"/>' : '<rect x="' + (x + gap * (i + .5) - h / 2) + '" y="' + y + '" width="' + h + '" height="' + h + '" fill="' + fill + '"/>';
        return o;
      }
      var high = this.tall(s, api) * h / s.bd_h;
      if (isText(s)) {
        var t = words(s), cap = D.cap(s.font), px = high / cap, line = [];
        n = Math.max(1, Math.floor(w / D.measure(t + '   ·   ', s.font, px))); for (i = 0; i < n; i++) line.push(t);
        line = line.join('   ·   '); px = D.fit(line, s.font, w, px);
        return D.text(x + w / 2, y + h / 2 + cap * px / 2, line, px, fill, s.font);
      }
      var f = api.file('logo'), a = f && f.w ? f.w / f.h : 2, lh = Math.min(high, w / a), lw = lh * a; n = Math.max(1, Math.floor(w / (lw * 1.6))); gap = w / n;
      for (i = 0; i < n; i++) {
        var r = { x: x + gap * (i + .5) - lw / 2, y: y + (h - lh) / 2, w: lw, h: lh };
        o += f && f.url ? flatLogo(f, r, fill === '#fff' || /^url/.test(fill) ? '#FFFFFF' : fill, id + i) : '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="' + fill + '" opacity=".6"/>';
      }
      return o;
    },
    /* The view: bands on the photo of a real glass door, at their true heights from the floor. draw stays for browsers that can't show the photo. */
    photoOnly: true, photoLabel: 'On a glass door',
    photo: function (s, api) {
      var me = this, Z = VED.SCENES['door-1'], P = Z.planes[0], u = Z.unit, fr = frosted(s), id = 'vedfrost', base = VED.ASSET_BASE || '../assets/';
      var defs = fr ? '<defs><pattern id="' + id + '" patternUnits="userSpaceOnUse" width="' + P.aw + '" height="' + P.ah + '"><image href="' + api.esc(base + Z.frost) + '" width="' + P.aw + '" height="' + P.ah + '" preserveAspectRatio="none"/></pattern></defs>' : '';
      var art = this.bands(s).map(function (b, i) { return me.strip(s, api, u, P.ah - b[1] * u, P.aw - u * 2, s.bd_h / 10 * u, fr ? 'url(#' + id + ')' : api.colour(s.col).hex, 'vedgp' + i); }).join('');
      return D.scene('door-1', [defs + art], { fx: 'vinyl' });
    },
    draw: function (s, api) {
      var me = this, FW = 6, FT = 8, floor = 346, k = Math.min(318 / (s.gl_f + s.gl_h + FT + 6), 380 / (s.gl_w + FW * 2)), fill = frosted(s) ? '#fff' : api.colour(s.col).hex;
      var gw = s.gl_w * k, gh = s.gl_h * k, gx = 300 - gw / 2, gy = floor - (s.gl_f + s.gl_h) * k, gb = gy + gh, fw = FW * k, ft = FT * k, fx = gx - fw, fy = gy - ft, fW = gw + fw * 2, B = this.bands(s);
      var art = B.map(function (b, i) { return me.strip(s, api, gx + k, floor - b[1] * k, me.len(s) * k, s.bd_h / 10 * k, fill, 'vedgb' + i); }).join('');
      var o = '<defs><linearGradient id="vedgdw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1EEE8"/><stop offset="1" stop-color="#D2CDC4"/></linearGradient><linearGradient id="vedgdf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8A196"/><stop offset="1" stop-color="#6F695F"/></linearGradient>' +
        '<linearGradient id="vedgda" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3B4047"/><stop offset=".5" stop-color="#6A7078"/><stop offset="1" stop-color="#34383F"/></linearGradient><linearGradient id="vedgdh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#868C93"/><stop offset=".42" stop-color="#F6F8FA"/><stop offset=".7" stop-color="#B4B9BF"/><stop offset="1" stop-color="#6A7077"/></linearGradient>' +
        '<linearGradient id="vedgds" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="vedgdr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="vedgdb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFCCC2"/><stop offset=".7" stop-color="#8F999B"/><stop offset="1" stop-color="#737D80"/></linearGradient>' +
        '<filter id="vedgdo" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter><filter id="vedgdt" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="13"/></filter><filter id="vedgdu" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>' +
        '<clipPath id="vedgdc"><rect x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh + '"/></clipPath>' + (frosted(s) ? '<mask id="vedgdm" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="400"><rect width="600" height="400" fill="#000"/>' + art + '</mask>' : '') + '</defs>';
      /* wall, skirting, floor */
      o += '<rect width="600" height="' + floor + '" fill="url(#vedgdw)"/><rect y="' + (floor - 15) + '" width="600" height="15" fill="#F7F6F3"/><rect y="' + (floor - 16) + '" width="600" height="1.5" fill="#C4BFB6"/><rect y="' + floor + '" width="600" height="' + (400 - floor) + '" fill="url(#vedgdf)"/><rect y="' + floor + '" width="600" height="1.5" fill="#57524A"/>';
      o += '<rect x="' + (fx + 6) + '" y="' + (fy + 6) + '" width="' + (fW + 6) + '" height="' + (floor - fy - 6) + '" fill="#000" opacity=".22" filter="url(#vedgdu)"/>';
      /* the frame, which is also the door's own rail or panel under the glass */
      o += '<rect x="' + fx + '" y="' + fy + '" width="' + fW + '" height="' + (floor - fy) + '" fill="url(#vedgda)"/><rect x="' + fx + '" y="' + fy + '" width="' + fW + '" height="1.5" fill="#fff" fill-opacity=".35"/>';
      /* what is behind the glass: an office, out of focus */
      o += '<g clip-path="url(#vedgdc)"><g filter="url(#vedgdo)">' + ROOM + '</g><rect width="600" height="400" fill="#BFE0E6" opacity=".1"/>';
      if (frosted(s)) o += '<g mask="url(#vedgdm)"><g filter="url(#vedgdt)">' + ROOM + '</g><rect width="600" height="400" fill="#F4F8FA" opacity=".86"/></g>'; else o += art;
      /* reflections on the glass */
      o += '<path d="M' + (gx - gh * .1) + ' ' + gy + 'h' + gw * .46 + 'L' + (gx - gw * .3) + ' ' + (gy + gh * .9) + 'h' + (-gw * .2) + 'z" fill="url(#vedgds)"/><path d="M' + (gx + gw * .58) + ' ' + gy + 'h' + gw * .16 + 'L' + (gx + gw * .06) + ' ' + gb + 'h' + (-gw * .16) + 'z" fill="#fff" opacity=".07"/><rect x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh * .06 + '" fill="#000" opacity=".05"/></g>';
      o += '<rect x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh + '" fill="none" stroke="#1B1F25" stroke-width="1.6"/><rect x="' + (gx + 1.2) + '" y="' + (gy + 1.2) + '" width="' + (gw - 2.4) + '" height="' + (gh - 2.4) + '" fill="none" stroke="#BFE3D6" stroke-opacity=".5"/>';
      /* a door closer on the top rail, and the pull handle at real height */
      o += '<rect x="' + (gx + gw * .56) + '" y="' + (fy + ft * .2) + '" width="' + Math.min(gw * .36, 46 * k) + '" height="' + ft * .58 + '" rx="1.5" fill="#23272D"/>';
      var hx = gx + gw - Math.max(7 * k, 8), hy0 = floor - 135 * k, hy1 = floor - 75 * k, hw = Math.max(3, 2.8 * k);
      if (s.gl_w >= 45 && hy0 > fy + ft) o += '<rect x="' + (hx - hw * 1.1) + '" y="' + (hy0 + 3) + '" width="' + hw + '" height="' + (hy1 - hy0) + '" rx="' + hw / 2 + '" fill="#000" opacity=".28" filter="url(#vedgdu)"/>' + [.14, .86].map(function (t) { return '<rect x="' + (hx - hw * .7) + '" y="' + (hy0 + (hy1 - hy0) * t - hw * .4) + '" width="' + hw * 1.9 + '" height="' + hw * .8 + '" fill="#8F959C"/>'; }).join('') + '<rect x="' + hx + '" y="' + hy0 + '" width="' + hw + '" height="' + (hy1 - hy0) + '" rx="' + hw / 2 + '" fill="url(#vedgdh)"/>';
      /* the door's reflection in a polished floor */
      o += '<rect x="' + fx + '" y="' + (floor + 1.5) + '" width="' + fW + '" height="' + Math.min(44, 400 - floor) + '" fill="url(#vedgdr)"/>';
      /* heights from the floor, on the wall */
      B.forEach(function (b) {
        var y1 = floor - b[1] * k, y0 = floor - b[0] * k, x = fx - 6;
        o += '<path d="M' + (x - 8) + ' ' + y1 + 'h8M' + (x - 8) + ' ' + y0 + 'h8M' + (x - 4) + ' ' + y1 + 'V' + y0 + '" stroke="#00205C" stroke-width="' + 1.2 * D.big + '" fill="none"/>' +
          D.word(x - 12, (y0 + y1) / 2 + 4 * D.big, Math.round(b[0] * 10) + '–' + Math.round(b[1] * 10) + ' MM', 11, '#00205C', 'end');
      });
      return o + D.dimH(gx, gx + gw, floor + 14, s.gl_w + ' CM GLASS', true);
    }
  });
})(window.VED);
