/* ============================================================
   VECTOR EDGE - VAN DESIGNER v2: PAGE (templates/page.van-designer.liquid)
   The customer's content lives in ONE place (E: the shared elements, the logo, colour picks by
   role, font) and is saved in localStorage, so it stays put when the design or the vehicle
   changes, and after a reload. Designs (ve-vd2-designs.js) only arrange it.
   Needs: ve-4x4-views/render/designs/designs-2/sides.js, ve-vd2-layout/vehicles/designs.js and
   window.VD2_CFG = {base (asset url prefix), variants {£: variant id}} from the template.
   ============================================================ */
(function (V) {
  var CFG = window.VD2_CFG || {}, KEY = 've-vd2-state-1';
  var ORACAL = [
    ['White', '#FFFFFF'], ['Golden Yellow', '#F6A800'], ['Yellow', '#FFCC00'], ['Brimstone Yellow', '#E6DC32'],
    ['Dark Red', '#8C1D20'], ['Red', '#CC2229'], ['Orange Red', '#E2472C'], ['Orange', '#F5731A'],
    ['Purple', '#38197B'], ['Violet', '#6C2B84'], ['Pink', '#D42F87'], ['Light Pink', '#F49AC1'],
    ['Dark Blue', '#152F63'], ['Brilliant Blue', '#1B57A5'], ['Blue', '#14477D'], ['Light Blue', '#1F9CD9'],
    ['Dark Green', '#0C4E37'], ['Green', '#0B8457'], ['Yellow Green', '#33A457'], ['Lime Green', '#7CBB45'],
    ['Black', '#121215'], ['Dark Grey', '#4B4B4D'], ['Grey', '#86888A'], ['Silver', '#C6C7C9'],
    ['Gold', '#C2963D'], ['Copper', '#AD6A2F'], ['Fluor. Yellow', '#E8F73C'], ['Fluor. Orange', '#FF9B21']
  ];
  var VCOLOURS = [
    ['White', '#F2F3F4'], ['Silver', '#C8C9CB'], ['Light Grey', '#B4B7BA'], ['Grey', '#8F9193'], ['Dark Grey', '#4A4D52'],
    ['Black', '#1A1B1E'], ['Dark Blue', '#1E3A66'], ['Blue', '#2563B0'], ['Light Blue', '#4F8FD6'], ['Red', '#B3202C'],
    ['Dark Red', '#7A1E24'], ['Orange', '#D2662A'], ['Yellow', '#E7C93C'], ['Lime Green', '#7CB342'], ['Green', '#2E7D32'],
    ['Dark Green', '#1D4D36'], ['Khaki', '#8A8A63'], ['Beige', '#CBB994'], ['Brown', '#5D4037'], ['Purple', '#5B3A8C']
  ];
  var FONTS = [
    ['As designed', ''], ['Archivo Black', "'Archivo Black',sans-serif"], ['Anton', "'Anton',sans-serif"],
    ['Montserrat', "'Montserrat',sans-serif"], ['Exo 2', "'Exo 2',sans-serif"], ['Russo One', "'Russo One',sans-serif"],
    ['Bebas Neue', "'Bebas Neue',sans-serif"], ['Oswald', "'Oswald',sans-serif"], ['Teko', "'Teko',sans-serif"],
    ['Orbitron', "'Orbitron',sans-serif"], ['Righteous', "'Righteous',sans-serif"], ['Alfa Slab One', "'Alfa Slab One',serif"],
    ['Archivo', "'Archivo',sans-serif"], ['Barlow Condensed', "'Barlow Condensed',sans-serif"], ['Nunito', "'Nunito',sans-serif"],
    ['Roboto Slab', "'Roboto Slab',serif"], ['Permanent Marker', "'Permanent Marker',cursive"], ['Pacifico', "'Pacifico',cursive"]
  ];
  var ROLES = ['letter', 'accent', 'graphic', 'graphic2'];
  var LOGO_AT = [['', 'As the design has it'], ['lockup', 'Beside the name'], ['above', 'Above the name'], ['mark', 'In its own spot']];

  function $(id) { return document.getElementById(id); }
  function hexOf(n) { for (var i = 0; i < ORACAL.length; i++) if (ORACAL[i][0] === n) return ORACAL[i][1]; return '#000000'; }
  function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var root = $('vd2'), canvas = $('vd2-canvas'), msg = $('vd2-msg'), R;
  try { R = new V.Renderer(canvas); } catch (e) { root.querySelector('.v4-grid').classList.add('v4-hide'); $('vd2-nopic').classList.remove('v4-hide'); return; }   /* no 3D graphics: a way forward instead of an empty designer */
  /* the price and two buttons stay on one line: small phones get shorter words */
  var slim = matchMedia('(max-width: 429px)'), phone = matchMedia('(max-width: 749px)'); [slim, phone].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', function () { updPrice(); }); });
  /* chosen or not, to the eye and to a screen reader */
  function pick(e, on) { e.classList.toggle('on', on); e.setAttribute('aria-pressed', !!on); }
  /* messages start with how urgent they are, in words ("Still to do:", "Fix this first:", "Check this:"). VEFiles.tell sets those in bold */
  function say(t) { VEFiles.tell(msg, t); }
  function note(e, t) { VEFiles.tell(e, t); e.classList.toggle('v4-hide', !t); }
  /* a phone short of memory can drop the picture: draw it again when it comes back */
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', function () { try { R = new V.Renderer(canvas); render(); } catch (e) {} });

  /* ---------- the one state ---------- */
  var st = { veh: 'medium-panel', design: V.VD2_DESIGNS[0].k, paint: null, picks: {}, font: '', logoAt: '', reg: '', make: '', model: '', year: '', air: false, redraw: false, stick: false, size: {}, many: 1, run: false, regs: '', regOff: null, logoLater: false, E: {} };
  V.ELEMENTS.forEach(function (e) { st.E[e.k] = { on: e.on, v: '' }; });
  st.E.social.p = ['insta', 'fb'];
  var logoImg = null, logoName = '', logoFile = null, logoData = null;
  var badges = [];   /* uploaded accreditation logos: {name, data, img, file} (max 4) */
  /* a logo saved on a white sheet (most JPGs) would ride on the van as a white box: the sheet comes off, as in the other
     editors. A coloured one is part of the logo and stays, unless they want the logo in one colour */
  var logoCut = null, logoTint = null;
  function setLogo(im) { logoCut = VEFiles.cutout(im, true); logoImg = im; }
  function logoOff() { return !!logoImg && !!logoCut && (logoCut.white || !!st.logoOne); }
  function logoArt() { return logoOff() ? logoCut.art : logoImg; }
  /* one colour, like the lettering: how a dark logo gets onto a dark van */
  function logoNow(col) {
    var art = logoArt();
    if (!art || !st.logoOne) return art;
    if (!logoTint || logoTint.im !== art || logoTint.col !== col) {
      var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = art.width || 600; c.height = art.height || 600;
      x.drawImage(art, 0, 0, c.width, c.height); VEFiles.insides(art, c); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
      logoTint = { im: art, col: col, c: c };
    }
    return logoTint.c;
  }
  /* an address has no spaces: they come out, and the line under the box says so (gap). Left as typed: words without a dot or an @, and more
     than one address (two of them, or words before a www) */
  var gap = {}, ADDRESS = /^(web|email|qr)$/, MORE = /[a-z,:;&]\s+(www\.|https?:)|\.(uk|com|org|net|ie|eu)[,;]?\s+(?!\s|\/\S)/i;
  function address(k, v) { v = v.trim(); return ADDRESS.test(k) && /[.@]/.test(v) && !MORE.test(v) ? v.replace(/\s+/g, '') : v; }
  function gapSaid(k, was) { was = was.trim(); var now = address(k, was), n = was.split(/\s+/).length - 1; return now === was ? '' : 'We took the space' + (n > 1 ? 's' : '') + ' out: ' + now; }
  var again = /[?&]design=/.test(location.search) ? VEFiles.start('van') : {}, begin = null;   /* "Change this design" in the cart */
  try {
    var saved = again.E ? again : JSON.parse(localStorage.getItem(KEY) || 'null'), link = location.hash.match(/^#v=([\w+\/=]+)$/);
    if (link) {
      link = JSON.parse(decodeURIComponent(escape(atob(link[1])))); history.replaceState(null, '', location.pathname);
      /* a starting point from the trade page goes onto what they typed before (below); any other link is a whole design */
      if (link.start) begin = link; else saved = Object.assign(saved && saved.logo ? { logo: saved.logo } : {}, link);
    }
    if (saved) {
      ['veh', 'design', 'paint', 'picks', 'font', 'logoAt', 'logoOne', 'reg', 'make', 'model', 'year', 'air', 'redraw', 'stick', 'fit', 'trade', 'own', 'size', 'many', 'run', 'regs', 'regOff', 'logoLater'].forEach(function (k) { if (saved[k] !== undefined) st[k] = saved[k]; });
      Object.keys(st.E).forEach(function (k) { if (saved.E && saved.E[k]) Object.assign(st.E[k], saved.E[k]); });
      (saved.badgeLogos || []).forEach(function (b) { var bi = new Image(), o = { name: b.name, data: b.data, img: bi }; bi.onload = function () { badges.push(o); syncBadges(); changed(true); }; bi.src = b.data; });
      if (saved.logo && saved.logo.data) { logoData = saved.logo.data; var im = new Image(); im.onload = function () { setLogo(im); logoName = saved.logo.name; syncLogo(); changed(true); }; im.src = saved.logo.data; }
    }
    if (begin) startFrom(begin);
  } catch (e) {}
  tidy();
  if (saved) V.ELEMENTS.forEach(function (e) { if (!offers(design(), e.k)) st.E[e.k].on = false; });
  else st.E = linesFor(design());   /* a first visit: the lines of the kit it opens with. A trade's own lines are marked as asked for (startFrom) */
  /* every kit has an address of its own, with the vehicle of its picture: ?kit=bolt&on=small-van. The old product pages and the pictures under
     the designer use it. Read once: after that the address is the plain one, so a reload keeps what they changed */
  var ownVeh = !!saved;   /* they have a vehicle of their own: a picture under the designer does not change it */
  function openKit(k, on) {
    if (V.VD2_VEHICLES.some(function (x) { return x.k === on; })) setVeh(on);
    if (V.VD2_DESIGNS.some(function (d) { return d.k === k; })) { st.design = k; delete st.trade; st.E = linesFor(design()); }
  }
  (function () {
    function ask(n) { return (location.search.match(new RegExp('[?&]' + n + '=([\\w-]+)')) || [])[1]; }
    if (again.E || !ask('kit') && !ask('on')) return;
    openKit(ask('kit'), ask('on')); ownVeh = ownVeh || !!ask('on');
    try { var u = new URL(location.href); u.searchParams.delete('kit'); u.searchParams.delete('on'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
  })();
  /* an old or half-copied link can name a van, design, colour or font we do not have: our first choice then, never an empty page */
  function tidy() {
    function known(l, v, k) { return l.some(function (x) { return x[k] === v; }); }
    function obj(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
    if (!known(V.VD2_VEHICLES, st.veh, 'k')) st.veh = 'medium-panel';
    if (!known(V.VD2_DESIGNS, st.design, 'k')) st.design = V.VD2_DESIGNS[0].k;
    if (!known(FONTS, st.font, 1)) st.font = '';
    if (!known(LOGO_AT, st.logoAt, 0)) st.logoAt = '';
    if (!known(V.VD2_TRADES || [], st.trade, 'k')) delete st.trade;
    if (!(Array.isArray(st.paint) && /^#[0-9a-f]{6}$/i.test(st.paint[1]))) st.paint = null;
    st.picks = obj(st.picks); Object.keys(st.picks).forEach(function (r) { if (!known(ORACAL, st.picks[r], 0)) delete st.picks[r]; });
    ['reg', 'make', 'model', 'year', 'regs'].forEach(function (k) { st[k] = typeof st[k] === 'string' ? st[k].slice(0, 100) : ''; });
    /* saved when make, model and year were one box: "Ford Transit Custom 2021" */
    if (st.make && !st.model && !st.year && /\s/.test(st.make)) { var m = st.make.match(/\b(19|20)\d\d\b/), l = st.make.replace(/\b(19|20)\d\d\b/, ' ').trim().split(/\s+/); st.year = m ? m[0] : ''; st.make = l.shift() || ''; st.model = l.join(' '); }
    st.reg = plateOf(st.reg); ['air', 'redraw', 'stick'].forEach(function (k) { st[k] = !!st[k]; });
    st.many = $('vd2-many') ? Math.max(1, Math.min(6, Math.round(+st.many) || 1)) : 1; st.run = !!st.run; st.logoLater = !!st.logoLater;
    var w = st.regOff && obj(st.regOff); st.regOff = w && typeof w.reg === 'string' && typeof w.regs === 'string' ? w : null;
    V.ELEMENTS.forEach(function (e) { var x = st.E[e.k]; x.on = !!x.on; x.v = typeof x.v === 'string' ? x.v : ''; gap[e.k] = gapSaid(e.k, x.v); x.v = (gap[e.k] ? address(e.k, x.v) : x.v).slice(0, e.max || 200); });
    var p = st.E.social.p; st.E.social.p = Array.isArray(p) ? p.filter(function (k) { return known(V.SOCIALS, k, 0); }) : []; if (!st.E.social.p.length) st.E.social.p = ['insta', 'fb'];
    var z = obj(st.size); st.size = {}; Object.keys(V.SIZED || {}).forEach(function (k) { var s = ownSize(k, obj(z[k])); if (z[k]) st.size[k] = s; });
  }
  /* sets a trailer or box van to their sizes and gives back only those (and the back they chose). What is missing is drawn at our example:
     the boxes stay empty then, and the order says it is not measured yet */
  function ownSize(k, o) {
    var z = V.setSize(k, o), own = {};
    Object.keys(z).forEach(function (n) { if (n === 'back' ? o.back : Math.round(o[n]) > 0) own[n] = z[n]; });
    return own;
  }
  function measured(n) { return !!(st.size[st.veh] || {})[n]; }
  /* a trailer has no registration of its own (it carries the car's): what they typed for a van waits until they pick a van again.
     A trailer that was saved with one keeps it */
  function setVeh(k) {
    var off = st.regOff;
    if (k === 'trailer' && st.veh !== k) { st.regOff = { reg: st.reg, regs: st.regs }; st.reg = st.regs = ''; }
    if (k !== 'trailer' && off) { st.reg = st.reg || off.reg; st.regs = st.regs || off.regs; st.regOff = null; }
    st.veh = k;
  }
  /* a trade's starting point (ve-van-trades.js): it sets the van, the design with its colours, what goes on it and the services.
     The rest stays as they had it: name, phone, web, logo, registration, postcode, their van's own colour. Services they typed
     themselves are kept too: "Put my own back" in step 03 */
  function ours(v) { return (V.VD2_TRADES || []).some(function (t) { return t.line === v || t.list === v; }); }
  function startFrom(o) {
    var own = {};
    setVeh(o.veh || st.veh);
    if (o.design) { st.design = o.design; st.picks = Object.assign({}, o.picks); st.font = st.logoAt = ''; st.trade = o.start; }   /* {start, veh} alone (the links to a trailer or a box van) only changes the vehicle */
    Object.keys(o.E || {}).forEach(function (k) {
      var x = st.E[k], n = o.E[k]; if (!x) return;
      if (n.v && x.v && x.v !== n.v && !ours(x.v)) own[k] = x.v;
      st.E[k] = Object.assign({}, x, n, { v: n.v || x.v }); if (n.on !== undefined) st.E[k].asked = n.on;
    });
    if (logoData || st.logoLater) st.E.logo.on = true;
    if (Object.keys(own).length) st.own = own;
  }
  /* what a saved design, the cart and a link remember. A logo that can't come along (too big, or lost from this browser) is then one they
     still send, never a letter in its place */
  function memo() { return JSON.parse(JSON.stringify(logoData ? Object.assign({}, st, { logoLater: true }) : st)); }
  function save() {
    try {
      var o = memo();
      if (logoData && logoData.length < 1500000) o.logo = { name: logoName, data: logoData };
      o.badgeLogos = badges.filter(function (b) { return b.data.length < 500000; }).map(function (b) { return { name: b.name, data: b.data }; });
      localStorage.setItem(KEY, JSON.stringify(o));
      if (again.E) VEFiles.keep('van', memo());
    } catch (e) {}
  }
  function vehicle() { return V.VD2_VEHICLES.filter(function (v) { return v.k === st.veh; })[0] || V.VD2_VEHICLES[1]; }
  function design() { return V.VD2_DESIGNS.filter(function (d) { return d.k === st.design; })[0] || V.VD2_DESIGNS[0]; }
  /* what a design costs on a vehicle, posted. Nothing: we look at it first */
  function price(D, v) { return V.kitPrice(D || design(), v || vehicle()); }
  /* the lines step 03 shows for a design: a small kit has its own few (only), and text in the stripe needs a stripe */
  function offers(D, k) { return (!D.only || D.only.indexOf(k) > -1) && (k !== 'stripeText' || !!D.stripe); }
  /* the lines a design starts with: its own list. One they ticked, unticked or typed stays as they left it, and a small kit only has room for a
     few (only: which ones, most: how many) */
  function linesFor(D) {
    var E = {}, l = [], at = function (k) { var i = (D.on || []).indexOf(k); return i < 0 ? 99 : i; };
    V.ELEMENTS.forEach(function (e) {
      var x = st.E[e.k], mine = !!x.v || e.k === 'logo' && (!!logoData || st.logoLater) || e.k === 'badges' && badges.length > 0;
      var go = x.asked !== undefined ? x.asked : mine || (D.on ? D.on.indexOf(e.k) > -1 : e.on);
      if (!offers(D, e.k)) go = false;
      E[e.k] = Object.assign({}, x, { on: !!go }); if (go) l.push(e.k);
    });
    if (D.most) l.sort(function (a, b) { return at(a) - at(b); }).slice(D.most).forEach(function (k) { E[k].on = false; });
    return E;
  }
  /* another design: its lines, its own colours and font on them, the whole vehicle in the picture */
  function setDesign(k) { st.design = k; st.E = linesFor(design()); goNear(null); }
  function paintNow() { return st.paint || VCOLOURS.filter(function (c) { return c[0] === (design().paint || 'White'); })[0] || VCOLOURS[0]; }
  /* contrast of two colours, 1 (same) to 21 (black on white) */
  function contrast(a, b) { var l = [a, b].map(function (h) { return rgb(h).map(function (v) { return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce(function (t, v, i) { return t + v * [.2126, .7152, .0722][i]; }, 0); }).sort(function (x, y) { return y - x; }); return (l[0] + .05) / (l[1] + .05); }
  /* a design's own lettering colour that would not show on the van colour the customer picked becomes
     white or black (stripes and icons only when they would vanish). Left alone: colours they picked
     themselves, the design's own van colour, and a name that sits on its own colour block */
  function roleName(D, r) {
    var c = D.cols[r], n = D.name || {}, block = n.block || n.pill, own = block && (block === r || n.role === r);
    if (st.picks[r] || !st.paint || own || st.paint[0] === (D.paint || 'White') || contrast(hexOf(c), st.paint[1]) >= (words(D, r) ? 3 : 1.5)) return st.picks[r] || c;
    return contrast('#FFFFFF', st.paint[1]) > contrast('#000000', st.paint[1]) ? 'White' : 'Black';
  }
  /* lettering straight on the van in this colour: the name or half of it, the tagline, the contact lines */
  function words(D, r) {
    var n = D.name || {}, block = n.block || n.pill, s = D.sub || {};
    return r === 'letter' || r === D.textRole || !block && (n.role === r || n.split === r) || s.role === r && block !== r && !(D.headline && D.headline.bar);
  }
  function stateFor(D, E) {
    var C = {}, n = D.name || {}, tag = (D.sub || {}).role;
    ROLES.forEach(function (r) { C[r] = hexOf(roleName(D, r)); });
    if (tag && tag === (n.block || n.pill) && contrast(C[tag], paintNow()[1]) < 3) C.tag = C.letter;   /* a tagline in the colour of the name's block: the block stays as it is */
    return { E: shown(E), logo: logoNow(C.letter), badgeImgs: badges.map(function (b) { return b.img; }), logoAt: st.logoAt, font: st.font || D.font, C: C, reg: st.reg || st.many > 1 && regs()[0] || '' };
  }

  /* ---------- rendering ---------- */
  var VIEW_BY_ID = {}, imgCache = {}, got = {};   /* got: the pictures of a side that are here already */
  V.VIEWS.forEach(function (v) { VIEW_BY_ID[v.id] = v; });
  function load(src) { return new Promise(function (res, rej) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { res(im); }; im.onerror = rej; im.src = (CFG.base || '') + src; }); }
  var pics = {}, drawn = {};
  function pic(src) { return pics[src] || (pics[src] = load(src)); }
  function viewImages(v) {
    /* drawn here: a trailer or box van to the size it has now, the medium van without side windows once */
    if (v.draw) {
      if (!drawn[v.id] || drawn[v.id].stamp !== v.stamp) drawn[v.id] = { stamp: v.stamp, imgs: Promise.all(v.pics.map(pic)).then(function (l) { return got[v.id] = v.draw(l); }) };
      return drawn[v.id].imgs;
    }
    if (!imgCache[v.id]) imgCache[v.id] = Promise.all([load(v.k), load(v.w), load(v.p)].concat(v.areas.map(function (a) { return load(a.mask); })))
      .then(function (l) { return got[v.id] = { k: l[0], w: l[1], p: l[2], masks: l.slice(3) }; });
    return imgCache[v.id];
  }
  /* new sizes: the drawing engine still holds the pictures of the old ones */
  function drawOn(r, v, imgs, P, col, box) {
    if (imgs.stamp && r[v.id] !== imgs.stamp) {
      r[v.id] = imgs.stamp;
      ['k', 'w', 'p'].forEach(function (n) { r.texture(imgs[n], 'img:' + v[n]); });
      v.areas.forEach(function (a, i) { var m = r.meshes[v.id + ':' + i]; if (m) { [m.bp, m.bu, m.bi].forEach(function (b) { r.gl.deleteBuffer(b); }); delete r.meshes[v.id + ':' + i]; } });
    }
    r.draw(v, imgs, P, col, box);
  }
  function views() { return vehicle().views.map(function (id) { return VIEW_BY_ID[id]; }); }
  var viewIdx = 0, timer = null, runs = 0;

  /* ---------- the picture goes to what they are typing ----------
     Whole, the vehicle fills the frame. While they are in the box of a line, the picture goes close to that line, large enough to read, and
     on to the next one as they move from box to box. If the line is not on the side they look at, it shows the side where it is. Out of the
     boxes: the whole vehicle again. The button on the picture (or a press on it) does the same by hand, and then it can be dragged.
     All sizes here are in px of the photo (1500 x 1000); the picture is drawn at the real size of the frame, so it is always sharp */
  var stage = canvas.parentNode, near = $('vd2-near'), typing = '', closer = null, held = null, cam = null, now = null, moving = 0, still = matchMedia('(prefers-reduced-motion: reduce)');
  /* typing: the line whose box they are in. closer: the spot they went close to themselves. held: the close-up of that line, kept while the line
     still fits in it. cam: the part of the photo that is shown. now: what it was drawn from */
  function frame() {
    var d = Math.min(2, window.devicePixelRatio || 1), w = stage.clientWidth || 750, h = stage.clientHeight || 450;
    return { w: w, h: h, W: Math.round(w * d), H: Math.round(h * d) };
  }
  function wholeBox(v, f) {
    var t = v.tight || { x: 0, y: 0, w: v.size[0], h: v.size[1] }, w = t.w * 1.04, h = t.h * 1.1, a = f.W / f.H;
    if (w / h < a) w = h * a; else h = w / a;
    return { x: t.x + t.w / 2 - w / 2, y: t.y + t.h / 2 - h / 2 + (h - t.h) * .16, w: w, h: h };   /* a little above the middle: room for the button under it */
  }
  function around(x, y, w, v, f) {
    var all = wholeBox(v, f), h; w = Math.min(w, all.w); h = w * f.H / f.W;
    return { x: Math.max(all.x, Math.min(all.x + all.w - w, x - w / 2)), y: Math.max(all.y, Math.min(all.y + all.h - h, y - h / 2)), w: w, h: h };
  }
  function aim(v, q, S, f) {
    var s = typing && V.spotOf(q, v, S, typing), a = f.W / f.H, h = held, w;
    if (s) {
      w = Math.max(f.w < 600 ? 420 : 560, s.w * 1.2, s.h * 1.5 * a);
      /* as it is, while the line is all in it and not much smaller than it could be */
      if (h && h.v === v && h.a === a && h.box.w < w * 1.55 && s.x > h.box.x + h.box.w * .02 && s.x + s.w < h.box.x + h.box.w * .98 && s.y > h.box.y + h.box.h * .03 && s.y + s.h < h.box.y + h.box.h * .97) return h.box;
      held = { v: v, a: a, box: around(s.x + s.w / 2, s.y + s.h / 2, w * 1.08, v, f) };
      return held.box;
    }
    held = null;
    return closer ? around(closer.x, closer.y, wholeBox(v, f).w / 2.3, v, f) : wholeBox(v, f);
  }
  /* the side they chose. While they type a line that is not on it: the one where it is, the back first */
  function sideFor(q, S) {
    var l = views(), v = l[viewIdx] || l[0];
    if (!typing || V.spotOf(q, v, S, typing)) return v;
    return l.filter(function (o) { return V.spotOf(q, o, S, typing); }).sort(function (x, y) { return /^Back/.test(y.label) - /^Back/.test(x.label); })[0] || v;
  }
  /* now, seen through this box. sharp: the lettering drawn again at the size it has here. Without it (on the move) the sheets that are there */
  function put(box, sharp) {
    var b = Object.assign({ W: now.f.W, H: now.f.H }, box), o = { pieces: now.q, view: now.v };
    cam = box; if (sharp) o.box = b; else if (!now.P) now.P = V.vd2Panels(now.D, now.S, now.side, o);
    drawOn(R, now.v, now.imgs, sharp ? V.vd2Panels(now.D, now.S, now.side, o) : now.P, now.col, b);
  }
  function glide(to) {
    var from = cam, run = ++moving, t0 = 0;
    if (!from || still.matches || ['x', 'y', 'w'].every(function (k) { return Math.abs(from[k] - to[k]) < 1; })) return put(to, true);
    requestAnimationFrame(function step(t) {
      if (run !== moving) return;
      t0 = t0 || t; var u = Math.min(1, (t - t0) / 340), e = 1 - Math.pow(1 - u, 3), b = {};
      if (u === 1) return put(to, true);
      ['x', 'y', 'w', 'h'].forEach(function (k) { b[k] = from[k] + (to[k] - from[k]) * e; });
      put(b); requestAnimationFrame(step);
    });
  }
  /* every letter a design writes with */
  function fontsFor(D, S) {
    return Promise.all([S.font, !st.font && D.name && D.name.font].filter(Boolean).map(function (f) { return Promise.all([400, 600, 700, 800].map(function (w) { return document.fonts.load(w + ' 40px ' + f); })); })).catch(function () {});
  }
  function render() {
    clearTimeout(timer); stage.classList.toggle('is-typing', !!typing);
    timer = setTimeout(function () {
      var run = ++runs, D = design(), S = stateFor(D), side = vehicle().side;
      root.classList.add('vd2-loading');
      Promise.all([viewImages(views()[viewIdx] || views()[0]), fontsFor(D, S)]).then(function () {   /* the letters are asked for together with the pictures, not after them */
        if (run !== runs) return;
        var q = V.vd2Pieces(D, S, side), v = sideFor(q, S);
        return viewImages(v).then(function (imgs) {
          if (run !== runs) return;
          var f = frame(), same = now && now.v === v && now.imgs === imgs && now.f.W === f.W && now.f.H === f.H, box;
          now = { v: v, imgs: imgs, q: q, D: D, S: S, f: f, side: side, col: rgb(paintNow()[1]) };
          box = aim(v, q, S, f);
          if (same && cam) glide(box); else { moving++; put(box, true); }
          [].forEach.call(vtabs.children, function (b, i) { pick(b, views()[i] === v); });
          noteDropped(q.dropped || [], q.rearDropped);
          root.classList.remove('vd2-loading', 'vd2-wait');
          views().forEach(function (o) { viewImages(o); });   /* now the other sides, so their tabs are instant */
        });
      }).catch(function () { root.classList.remove('vd2-wait'); say('Not showing: the picture of the van did not load. Refresh the page.'); });
    }, 30);
  }
  if (window.ResizeObserver) new ResizeObserver(function () { var f = frame(); if (now && (now.f.W !== f.W || now.f.H !== f.H)) { held = null; render(); } }).observe(stage);

  /* closer by hand, and back: p = the spot, in px of the photo. The same press again shows the whole vehicle */
  function goNear(p) {
    closer = p; held = null; if (!p) typing = ''; stage.classList.toggle('is-near', !!p); near.textContent = p ? 'Whole ' + unit(1) : 'Closer'; near.setAttribute('aria-pressed', !!p);
  }
  function spotAt(e) { var r = canvas.getBoundingClientRect(); return { x: cam.x + (e.clientX - r.left) / r.width * cam.w, y: cam.y + (e.clientY - r.top) / r.height * cam.h }; }
  near.addEventListener('click', function () {
    if (!now) return;
    var s = V.spotOf(now.q, now.v, now.S, now.S.E.name.on ? 'name' : undefined) || V.spotOf(now.q, now.v, now.S), t = now.v.tight || { x: 0, y: 0, w: 1500, h: 1000 };
    goNear(closer ? null : s ? { x: s.x + s.w / 2, y: s.y + s.h / 2 } : { x: t.x + t.w / 2, y: t.y + t.h / 2 }); render();
  });
  var drag = null;
  canvas.addEventListener('pointerdown', function (e) { if (cam && !e.button) drag = { at: e, x: e.clientX, y: e.clientY, cam: cam, on: false }; });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag || !now || !closer) return;
    var r = canvas.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = drag.cam.w / r.width;
    if (!drag.on) { if (Math.abs(dx) + Math.abs(dy) < 6) return; drag.on = true; moving++; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} }
    closer = { x: drag.cam.x + drag.cam.w / 2 - dx * k, y: drag.cam.y + drag.cam.h / 2 - dy * k };
    put(around(closer.x, closer.y, drag.cam.w, now.v, now.f));
  });
  function dropIt(e) {
    var d = drag; drag = null; if (!d || !now) return;
    if (d.on) { closer = { x: cam.x + cam.w / 2, y: cam.y + cam.h / 2 }; put(cam, true); return; }
    if (e.type !== 'pointerup' || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 8) return;
    var at = spotAt(e); stopTyping(); goNear(closer ? null : at); render();
  }
  canvas.addEventListener('pointerup', dropIt); canvas.addEventListener('pointercancel', dropIt);

  /* which line a box belongs to */
  function lineOf(e) {
    if (e.id === 'vd2-first') return 'name';
    if (e.id === 'vd2-run-from') return 'number';
    var r = /^(text|textarea)$/.test(e.type || '') && e.closest('.vd2-elements .vd2-el'); return r ? r.getAttribute('data-k') : '';
  }
  var leave = null;
  root.addEventListener('focusin', function (e) {
    var k = lineOf(e.target); if (!k) return;
    clearTimeout(leave); if (k !== typing) { typing = k; render(); } setTimeout(inSight, 300);
  });
  root.addEventListener('focusout', function (e) { if (!lineOf(e.target)) return; clearTimeout(leave); leave = setTimeout(stopTyping, 400); });
  function stopTyping() { clearTimeout(leave); if (!typing) return; typing = ''; inSight(); render(); }

  /* A phone's keyboard does not make the page smaller, it covers it: the page moves up and takes the picture with it. So while they type, the
     picture follows to the top of what is left, a little lower when it must be, and the box they type in stands right under it */
  var vv = window.visualViewport, left = root.querySelector('.v4-side'), down = 0;
  function follow() {
    var h = getComputedStyle(left).display === 'contents' ? stage : left, top = h.getBoundingClientRect().top - down;
    down = typing && vv && vv.scale < 1.02 && h.offsetWidth > .9 * innerWidth ? Math.max(0, Math.round(vv.offsetTop - Math.max(0, top))) : 0;
    h.style.transform = down ? 'translateY(' + down + 'px)' : ''; return h;
  }
  function inSight() {
    var h = follow(), e = document.activeElement, covers = vv && typing && e && h.offsetWidth > .9 * innerWidth && innerHeight - vv.height > 120 && vv.scale < 1.02, b, s, low;
    stage.style.height = ''; if (!covers) return;
    b = e.getBoundingClientRect(); low = h.offsetHeight + Math.min(b.height, 120) + 44 - vv.height;
    if (low > 0) stage.style.height = Math.max(96, stage.clientHeight - low) + 'px';
    s = vv.offsetTop + h.offsetHeight + 34; b = e.getBoundingClientRect();
    if (b.top < s) scrollBy(0, b.top - s); else if (b.bottom > vv.offsetTop + vv.height - 8) scrollBy(0, Math.min(b.top - s, b.bottom - vv.offsetTop - vv.height + 8));
    follow();
  }
  if (vv) { var calm = null; vv.addEventListener('scroll', follow); vv.addEventListener('resize', function () { clearTimeout(calm); calm = setTimeout(inSight, 120); }); addEventListener('scroll', function () { if (typing || down) follow(); }, { passive: true }); }

    /* what the chosen design has no room for on this vehicle's side (it still goes on the rear doors) */
  var NAMES = { email: 'the email address', social: 'the social name', qr: 'the QR code', badges: 'the accreditations', promo: 'the highlight badge', list: 'the services list', number: 'the number', services: 'the tagline' };
  var noSpot = null;   /* what found no room in the picture: [on the side, on the back (when we draw it)] */
  /* what they call the back of it */
  function backSays() { return /van|panel/.test(st.veh) && !vehicle().size ? 'the back doors' : 'the back'; }
  /* where the numbers are, next to the switch in step 07: never "in the picture" when they are not */
  function numbersIn() {
    if (!noSpot) return '';
    return noSpot[0].indexOf('number') < 0 ? ' The picture shows the first.' : noSpot[1] && noSpot[1].indexOf('number') < 0 ? ' They go on ' + backSays() + ': the picture shows the first there.' :
      vehicle().size ? ' No room for them at this size.' : ' No room on the side, so they go on ' + backSays() + ': you see them in the proof.';
  }
  function noteDropped(d, back) {
    noSpot = [d, back]; syncMany();
    var n = $('vd2-dropped'); if (!n) return;
    if (vehicle().size) {
      var gone = d.filter(function (k) { return !back || back.indexOf(k) > -1; }), names = function (l) { return l.map(function (k) { return NAMES[k]; }).join(' or '); };
      d = d.filter(function (k) { return gone.indexOf(k) < 0; });
      note(n, gone.length ? 'Check this: no room at this size for ' + names(gone) + ', so we leave it off. Want it on? Untick something else in step 03.' + (d.length ? ' No room on the side for ' + names(d) + ', so it goes on the back only.' : '') :
        d.length ? 'Check this: no room on the side for ' + names(d) + ', so it goes on the back only.' : ''); return;
    }
    var rear = views().some(function (v) { return /^(Rear|Back)/.test(v.label); }) && !(back && d.some(function (k) { return back.indexOf(k) > -1; }));
    note(n, d.length ? 'Check this: no room on the side for ' + d.map(function (k) { return NAMES[k]; }).join(' or ') + ', so it goes on ' + backSays() + (rear ? '' : ' (you see it in the proof)') + '. Want it on the side? Untick something else in step 03.' : '');
  }

  /* a second drawing engine, off the page: for the cards and for the whole pictures that go with an order */
  var spareR = null;
  function spare() {
    if (!spareR) try { var c = document.createElement('canvas'); c.width = 1500; c.height = 1000; spareR = new V.Renderer(c); c.addEventListener('webglcontextlost', function () { spareR = null; }); } catch (e) {}
    return spareR;
  }
  /* each design in sight drawn on THIS vehicle with THIS customer's content. The ones behind "Show all" wait: 38 at a time made typing slow */
  var thumbTimer = null, thumbRun = 0;
  function thumbs() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(function () {
      if (root.classList.contains('vd2-wait')) return thumbs();   /* the big picture first */
      var run = ++thumbRun, v = views()[0], veh = vehicle(); if (!spare()) return;
      viewImages(v).then(function (imgs) {
        var list = V.VD2_DESIGNS.filter(function (d) { return !dcard(d.k).hidden; }), i = 0;
        (function next() {
          if (run !== thumbRun || i >= list.length) return;
          var D = list[i++], S = stateFor(D, linesFor(D)), card = dcard(D.k).querySelector('canvas'), f = { W: card.width, H: card.height };
          fontsFor(D, S).then(function () {
            if (run !== thumbRun) return;
            var p = st.paint || VCOLOURS.filter(function (c) { return c[0] === (D.paint || 'White'); })[0], r = spare(), g = card.getContext('2d'); if (!r) return thumbs();
            drawOn(r, v, imgs, V.vd2Panels(D, S, veh.side, { scale: .2, sideOnly: true }), rgb(p[1]), Object.assign({ W: f.W, H: f.H }, wholeBox(v, f)));
            g.globalCompositeOperation = 'source-over'; g.fillStyle = '#E9EDF6'; g.fillRect(0, 0, f.W, f.H); g.globalCompositeOperation = 'multiply'; g.drawImage(r.canvas, 0, 0); card.drawn = true;
            setTimeout(next, 0);
          });
        })();
      });
    }, 500);
  }
  /* one side, the whole vehicle as large as it goes, 1500 px wide: for the order, the cart and the picture they save. P: its lettering, when it is there already */
  function wholePic(v, q) {
    var D = design(), S = stateFor(D), r = spare() || R, side = vehicle().side;
    drawOn(r, v, got[v.id], V.vd2Panels(D, S, side, { pieces: q || V.vd2Pieces(D, S, side), view: v }), rgb(paintNow()[1]), Object.assign({ W: 1500, H: 1000 }, wholeBox(v, { W: 1500, H: 1000 })));
    if (r === R) now = null;   /* no second engine: the one on the page is drawn again after this */
    return r.canvas;
  }
  function onView() { var l = views(); return l[viewIdx] || l[0]; }
  function changed(all) { save(); render(); noteRoom(design()); if (all) thumbs(); updPrice(); }

  /* ---------- 02 vehicle ---------- */
  var vwrap = $('vd2-vehicles'), vtabs = $('vd2-views');
  V.VD2_VEHICLES.forEach(function (x) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'v4-card ved-card'; c.setAttribute('data-k', x.k);
    c.innerHTML = '<span class="h">' + (x.card ? x.card[0] : x.n) + '</span><span class="s">' + (x.card ? x.card[1] : x.d) + '</span><span class="x"></span>';
    c.addEventListener('click', function () { setVeh(x.k); ownVeh = true; $('vd2-reg').value = st.reg; if ($('vd2-regs')) $('vd2-regs').value = st.regs; viewIdx = 0; closer = null; syncVehicle(); changed(true); });
    vwrap.appendChild(c);
  });
  /* what each vehicle costs with the design they have, and each design on the vehicle they have */
  function priceTags() {
    var D = design(), v = vehicle();
    function tag(box, k, p, from) { box.querySelector('[data-k="' + k + '"] .x').textContent = p ? (from ? 'From £' : '£') + p : 'Free mockup'; }
    V.VD2_VEHICLES.forEach(function (x) { var p = price(D, x.from ? { price: x.from } : x); tag(vwrap, x.k, p, x.from && D.level !== 'lines'); });
    V.VD2_DESIGNS.forEach(function (d) { tag(dwrap, d.k, price(d, v)); });
    /* the large pictures further down: they open on the vehicle in the picture, or on theirs once they have one */
    if (ownVeh) document.querySelectorAll('.vd2-kit').forEach(function (a) { var p = price(V.VD2_DESIGNS.filter(function (d) { return d.k === a.getAttribute('data-kit'); })[0], v); a.querySelector('span').textContent = p ? '£' + p + ' for your ' + unit(1) : 'Free mockup for your ' + unit(1); });
  }
  /* trailers and box vans: the customer's own sizes. An empty box shows our example in grey, and nobody has to fill it in. A box is read
     when they stop typing or leave it. A size that can't be stays in
     its box with a note, the picture keeps the last good one, and buying waits until it is put right */
  var SIZE_OF = { w: 'the width of the side', h: 'the height of the side', bw: 'the width of the back', bh: 'the height of the back' }, sizeIn = {}, badSize = {}, sizeWait = null, sizeVeh = '';
  function toCm(s, left, most) {
    var m = String(s).toLowerCase().replace(/,/g, '.').match(/(\d+(?:\.\d+)?)\s*(mm|cm|m\b|ft|feet|')?(?:\s*(\d+)\s*(?:in|"|''))?/), v = m ? +m[1] : 0;
    if (!m) return 0;
    if (m[2] === 'mm') v /= 10; else if (m[2] === 'm') v *= 100; else if (/^(ft|feet|')$/.test(m[2] || '')) v = v * 30.48 + (+m[3] || 0) * 2.54;
    else if (left && !m[2]) { if (v < 15 && v * 100 <= most) v *= 100; else if (v > 1500) v /= 10; }   /* 2.5 is metres, 2500 is millimetres: the box shows what we made of it */
    return Math.round(v);
  }
  /* the buttons are only made again when they must: a press that also leaves a size box would miss a button that has just been replaced */
  function setSizes(o) {
    var n = views().length; st.size[st.veh] = ownSize(st.veh, Object.assign({}, st.size[st.veh], o));
    if (views().length !== n) { viewIdx = Math.min(viewIdx, views().length - 1); syncVehicle(); } else syncSize();
    changed(true);
  }
  function takeSize(n, left) {
    var l = V.SIZES[n], e = sizeIn[n], none = !e.value.trim(), v = toCm(e.value, left, l[2]), ok = none || v >= l[0] && v <= l[2], o = {}; clearTimeout(sizeWait);
    if ((!ok || none) && !left) return;
    if (left && !none && ok) e.value = v;
    badSize[n] = ok ? '' : 'Fix this first: ' + SIZE_OF[n] + '. ' + (v > l[2] ? l[2] + ' cm is the most we can draw. Type ' + l[2] + ' and tell us the real size when you send it.' : v > 0 ? 'It starts at ' + l[0] + ' cm here. Smaller? Send us a photo on WhatsApp, 07348 580 359.' : 'Type it in cm, from ' + l[0] + ' to ' + l[1] + '.');
    o[n] = v; if (ok && (none ? measured(n) : !measured(n) || vehicle().size[n] !== v)) setSizes(o); else syncSize();
  }
  ['w', 'h', 'bw', 'bh'].forEach(function (n) {
    var e = sizeIn[n] = $('vd2-size-' + n);
    e.addEventListener('input', function () { clearTimeout(sizeWait); sizeWait = setTimeout(function () { takeSize(n); }, 400); });
    e.addEventListener('change', function () { takeSize(n, true); });
    e.addEventListener('keydown', function (x) { if (x.key === 'Enter') { x.preventDefault(); takeSize(n, true); } });
  });
  /* a size still wrong: say so next to it. True when the order has to wait */
  function sizeWrong() {
    var n = vehicle().size && ['w', 'h', 'bw', 'bh'].filter(function (k) { return badSize[k] && !(k.charAt(0) === 'b' && vehicle().size.back === 'none'); })[0]; if (!n) return false;
    say(badSize[n]); sizeIn[n].scrollIntoView({ behavior: 'smooth', block: 'center' }); sizeIn[n].focus({ preventScroll: true }); return true;
  }
  /* two boxes in words, for the workshop: measured, half measured, or the example the picture is drawn at. up: what the price reaches to */
  function sizeSays(w, h, up) {
    var z = vehicle().size, a = measured(w), b = measured(h), both = z[w] + ' x ' + z[h] + ' cm';
    return a && b ? both : (a ? z[w] + ' cm wide, height ' : b ? z[h] + ' cm high, width ' : '') + 'not measured yet (drawn as ' + both + (up && !a ? ', priced for a side up to ' + up + ' cm wide' : '') + ')';
  }
  /* the same for the customer, by the boxes. Nothing once both are typed */
  function sizeEg(w, h) {
    var z = vehicle().size, a = measured(w), b = measured(h);
    return a && b ? '' : a ? 'Drawn ' + z[h] + ' cm high, as an example. ' : b ? 'Drawn ' + z[w] + ' cm wide, as an example. ' : 'Drawn at an example size: ' + z[w] + ' × ' + z[h] + ' cm. ';
  }
  /* the widest side this price is for */
  function priceTo() { var v = vehicle(); return v.price && design().level !== 'lines' ? V.SIZED[v.k].price.filter(function (p) { return v.size.w <= p[0]; })[0][0] : 0; }
  /* what the price is for, in words */
  function sizeFor(v) { return 'both sides' + (v.size.back === 'none' ? '' : v.k === 'box-van' ? ', the back' : ' and the back') + (v.k === 'box-van' ? ' and both cab doors' : ''); }
  function syncSize() {
    var v = vehicle(), z = v.size, d = V.SIZED[v.k], box = $('vd2-size'), row = $('vd2-size-backs'), bad = '';
    if (sizeVeh !== st.veh) { sizeVeh = st.veh; badSize = {}; }   /* another vehicle: its boxes show its own sizes */
    box.classList.toggle('v4-hide', !z); root.classList.toggle('vd2-sized', !!z);
    var tow = v.k === 'trailer', eg = { trailer: ['Ifor Williams', 'BV84', '2019'], car: ['Volkswagen', 'Golf', '2021'], pickup: ['Ford', 'Ranger', '2021'], suv: ['Land Rover', 'Defender', '2021'], 'box-van': ['Ford', 'Transit Luton', '2021'], 'small-van': ['Citroën', 'Berlingo', '2021'], 'large-van': ['Mercedes-Benz', 'Sprinter', '2021'] }[v.k] || ['Ford', 'Transit Custom', '2021'];
    ['make', 'model', 'year'].forEach(function (k, i) { $('vd2-' + k).placeholder = 'e.g. ' + eg[i]; });
    $('vd2-ridel').textContent = tow ? 'Make, model and year, if you know them.' : 'Don’t have it to hand? Make, model and year will do.';
    root.classList.toggle('vd2-tow', tow); root.classList.toggle('vd2-noreg', tow && !st.reg); root.classList.toggle('vd2-noregs', tow && !st.regs); if (!z) return;
    Object.keys(sizeIn).forEach(function (n) { if (document.activeElement !== sizeIn[n] && !badSize[n]) sizeIn[n].value = measured(n) ? z[n] : ''; sizeIn[n].placeholder = z[n]; sizeIn[n].classList.toggle('bad', !!badSize[n]); sizeIn[n].parentNode.classList.toggle('is-bad', !!badSize[n]); sizeIn[n].setAttribute('aria-invalid', !!badSize[n]); if (badSize[n] && !(z.back === 'none' && n.charAt(0) === 'b')) bad = badSize[n]; });
    if (row.getAttribute('data-k') !== st.veh) {
      row.innerHTML = ''; row.setAttribute('data-k', st.veh);
      d.backs.forEach(function (b) { var c = document.createElement('button'); c.type = 'button'; c.className = 'ved-chip'; c.textContent = b[1]; c.addEventListener('click', function () { setSizes({ back: b[0] }); }); row.appendChild(c); });
    }
    d.backs.forEach(function (b, i) { pick(row.children[i], b[0] === z.back); });
    $('vd2-size-back').classList.toggle('v4-hide', z.back === 'none');
    var at = sizeEg('w', 'h');
    $('vd2-size-eg').textContent = at && at + 'Type yours if you know it.' + (priceTo() && !measured('w') ? ' This price is for a side up to ' + priceTo() + ' cm wide.' : '');
    $('vd2-size-bhint').textContent = (z.back === 'none' ? '' : sizeEg('bw', 'bh')) + { panel: '', doors: 'Both doors together. Nothing goes across the gap. ', shutter: 'We cut the letters at each slat. ', none: '' }[z.back] + (z.back === 'none' ? '' : 'Lamps, reflectors and the number plate stay clear.');
    var p = d.price, up = p.filter(function (x) { return z.w <= x[0]; })[0], line = $('vd2-size-line');
    function of(x) { return price(design(), { price: x }); }   /* the small kits cost less on each size too */
    if (design().level === 'lines') p = [p[p.length - 1]];
    VEFiles.tell(line, bad || (!v.price ? 'Over ' + V.SIZES.w[1] + ' cm wide or ' + V.SIZES.h[1] + ' cm high we look at a photo first. Get the free mockup: this design and your sizes go with it.' :
      'Kit £' + of(v.price) + ': ' + sizeFor(v) + '.' + (p.length > 1 ? (up === p[0] ? ' Over ' + p[0][0] + ' cm wide: £' + of(p[1][1]) + '.' : ' Up to ' + p[0][0] + ' cm wide: £' + of(p[0][1]) + '.') : '')));
    line.className = bad ? 'ved-note is-error bad' : 'vd2-sizel';
  }
  function syncVehicle() {
    syncSize();
    vwrap.querySelectorAll('.v4-card').forEach(function (c) { pick(c, c.getAttribute('data-k') === st.veh); });
    vtabs.innerHTML = '';
    var list = views();
    vtabs.classList.toggle('v4-hide', list.length < 2);
    list.forEach(function (v, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ved-tab v4-vw'; pick(b, i === viewIdx); b.textContent = v.label;
      b.addEventListener('click', function () { viewIdx = i; typing = ''; goNear(null); vtabs.querySelectorAll('.v4-vw').forEach(function (x) { pick(x, x === b); }); render(); });
      vtabs.appendChild(b);
    });
  }
  function chips(row, list, isOn, onPick) {
    row.innerHTML = '';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ved-sw v4-chip'; pick(b, isOn(c));
      b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', c[0]);
      b.addEventListener('click', function () {
        var host = row.id ? row : $('vd2-slots'), n = row.id ? 0 : Array.prototype.indexOf.call(host.querySelectorAll('.v4-swrow'), row);
        onPick(c);
        var again = row.id ? host : host.querySelectorAll('.v4-swrow')[n], now = again && again.querySelector('.on'); if (now) now.focus({ preventScroll: true });   /* the row is redrawn: keep the place */
      });
      row.appendChild(b);
    });
  }
  function buildPaint() {
    var row = $('vd2-paint'), cur = paintNow();
    chips(row, VCOLOURS, function (c) { return c[0] === cur[0]; }, function (c) { st.paint = c; buildPaint(); buildSlots(); syncLogo(); changed(true); });
    var cu = document.createElement('label'), inp = document.createElement('input'), custom = !VCOLOURS.some(function (c) { return c[0] === cur[0]; });
    cu.className = 'ved-sw ved-sw-custom v4-chip v4-custom'; pick(cu, custom); cu.title = 'Any other colour';
    if (custom) cu.style.background = cur[1];
    inp.type = 'color'; inp.setAttribute('aria-label', 'Any other colour'); inp.value = custom ? cur[1] : '#3366aa';
    inp.addEventListener('input', function () { st.paint = ['Custom ' + inp.value.toUpperCase(), inp.value]; cu.style.background = inp.value; $('vd2-paint-name').textContent = st.paint[0]; changed(false); });
    inp.addEventListener('change', function () { buildPaint(); thumbs(); });
    cu.appendChild(inp); row.appendChild(cu);
    var L = design(); $('vd2-paint-name').textContent = cur[0] + (st.paint ? '' : ' (as designed)') + (!st.picks.letter && roleName(L, 'letter') !== L.cols.letter ? ' · lettering now ' + roleName(L, 'letter').toLowerCase() + ', so it shows' : '');
  }
  /* which vehicle it is made for: its reg on its own will do, or else make, model and year. The same question, in the same words, as in the other
     designers (ve-designer-core.js) */
  function plateOf(t) {
    var r = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 9), m = r.match(/^([A-Z]{2}\d\d)([A-Z]{3})$/) || r.match(/^([A-Z]\d{1,3})([A-Z]{3})$/) || r.match(/^([A-Z]{3})(\d{1,3}[A-Z])$/) || r.match(/^([A-Z]{1,3})(\d{1,4})$/) || r.match(/^(\d{1,4})([A-Z]{1,3})$/);
    return m ? m[1] + ' ' + m[2] : r;
  }
  /* what is missing or wrong, and its box. near: said as soon as they leave the box */
  function rideLacks(near) {
    var r = st.reg.replace(' ', ''), y = +st.year, want = ['make', 'model', 'year'].filter(function (k) { return !st[k]; });
    if (r && !(r.length > 1 && r.length < 8 && /[A-Z]/.test(r) && /\d/.test(r))) return ['That reg doesn’t look right. A UK one is like AB12 CDE. Correct it, or leave it empty and give the make, model and year.', 'reg'];
    if (st.year && !(y > 1899 && y < new Date().getFullYear() + 2)) return ['Type the year in full, like 2021.', 'year'];
    if (near || r || st.veh === 'trailer' || st.many > 1 && regs().length) return;
    if (want.length === 3) return ['Tell us your reg number, or the make, model and year.', 'reg'];
    if (want.length) return ['Add the ' + want.join(' and the ') + ', or just your reg number.', want[0]];
  }
  function rideSaid() { return [st.make, st.model, st.year].filter(Boolean).join(' '); }
  ['reg', 'make', 'model', 'year'].forEach(function (k) {
    var e = $('vd2-' + k); e.value = st[k] || '';
    function told(no) { note($('vd2-ride'), no ? 'Fix this first: ' + no[0] : ''); ['reg', 'year'].forEach(function (n) { $('vd2-' + n).setAttribute('aria-invalid', !!no && no[1] === n); }); }
    e.addEventListener('input', function () { st[k] = k === 'reg' ? plateOf(e.value) : e.value.trim(); if (k === 'reg') render(); save(); if (!rideLacks(true)) told(); });
    e.addEventListener('change', function () { if (k === 'reg') e.value = st.reg; told(rideLacks(true)); });
  });

  /* ---------- 01 design ---------- */
  /* a design named after its code or number, with that line still switched off */
  function noteRoom(D) {
    var k = D.qrPanel && !st.E.qr.on ? 'QR code' : D.number && !st.E.number.on ? 'race or fleet number' : '';
    note($('vd2-room'), k ? 'Still to do: this design is built round your ' + k + '. Tick it in step 03 to see it.' : '');
  }
  var dwrap = $('vd2-designs'), more = $('vd2-all'), FEW = V.VD2_DESIGNS.filter(function (d) { return d.kit; }).length || 6, all = false;   /* the named kits first, the rest behind a button */
  function dcard(k) { return dwrap.querySelector('[data-k="' + k + '"]'); }
  V.VD2_DESIGNS.forEach(function (d) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'v4-card ved-card vd2-dcard'; c.setAttribute('data-k', d.k);
    c.innerHTML = '<canvas width="408" height="200" aria-hidden="true"></canvas><span class="h">' + d.n + '</span><span class="s">' + d.d + '</span><span class="x"></span>';
    c.addEventListener('click', function () { setDesign(d.k); syncDesign(); syncRows(); changed(false); });
    dwrap.appendChild(c);
  });
  /* the named kits to begin with, the chosen design always among them, and a button for the rest */
  function few() {
    var l = [].slice.call(dwrap.children), at = l.indexOf(dcard(st.design)), fresh = false;
    l.forEach(function (c, i) { c.hidden = !all && i !== at && i >= FEW - (at >= FEW ? 1 : 0); if (!c.hidden && !c.querySelector('canvas').drawn) fresh = true; });
    var seen = l.filter(function (c) { return !c.hidden; }); l.forEach(function (c) { c.classList.toggle('is-odd', seen.length % 2 === 1 && c === seen[seen.length - 1]); });
    more.textContent = 'Show All ' + l.length + ' Designs'; more.classList.toggle('v4-hide', all || l.length <= FEW);
    if (fresh) thumbs();
  }
  more.addEventListener('click', function () {
    var was = [].filter.call(dwrap.children, function (c) { return c.hidden; })[0];
    all = true; few(); if (was) was.focus({ preventScroll: true });
  });
  function syncDesign() {
    dwrap.querySelectorAll('.v4-card').forEach(function (c) { pick(c, c.getAttribute('data-k') === st.design); }); few();
    buildPaint(); buildSlots(); syncLogo();
    var D = design();
    noteRoom(D); if (vehicle().size) syncSize();
    $('vd2-logo-at').options[0].textContent = 'As the design has it' + (function (w) { return w ? ' (' + w + ')' : ''; })({ lockup: 'beside the name', above: 'above the name', mark: 'own spot' }[D.logo || 'lockup']);
    logoNo.options[0].textContent = 'Use the ' + mark().say[0] + ' as in the picture';
  }

  /* ---------- 03 elements: the same list for every design ---------- */
  var ewrap = $('vd2-elements');
  V.ELEMENTS.forEach(function (e) {
    var row = document.createElement('div');
    row.className = 'vd2-el'; row.setAttribute('data-k', e.k);
    var tg = '<label class="ved-check vd2-tg"><input type="checkbox"><span>' + e.n + '</span></label>';
    if (e.k === 'logo') {
      row.innerHTML = tg + '<div class="vd2-eb">' +
        '<label class="ved-upload vd2-up"><span>Upload your logo</span><small>PNG, JPG or SVG, up to 20 MB</small><input type="file" id="vd2-logo" accept=".png,.svg,.jpg,.jpeg,image/png,image/svg+xml,image/jpeg"></label>' +
        '<p class="ved-file v4-hide" id="vd2-logo-file"><span id="vd2-logo-name"></span><button type="button" id="vd2-logo-clear">Remove</button></p>' +
        '<select class="ved-select" id="vd2-logo-no" aria-label="No logo file yet?"><option value=""></option><option value="later">I’ll send my logo later</option><option value="none">No logo, leave it out</option></select>' +
        '<p class="ved-sub v4-hide" id="vd2-logo-note" role="status"></p>' +
        '<select class="ved-select v4-hide" id="vd2-logo-one" aria-label="Logo colours"><option value="">Logo in its own colours</option><option value="1">Logo in one colour, like the lettering</option></select>' +
        '<select class="ved-select" id="vd2-logo-at" aria-label="Logo position">' + LOGO_AT.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select></div>';
    } else if (e.k === 'social') {
      row.innerHTML = tg + '<div class="vd2-eb"><div class="vd2-at"><span>@</span><input type="text" class="ved-field" maxlength="' + e.max + '" placeholder="' + esc(e.ph) + '" aria-label="' + esc(e.n) + '"></div>' +
        '<div class="smt-plats vd2-plats">' + V.SOCIALS.map(function (s) { return '<button type="button" class="smt-plat vd2-plat" data-p="' + s[0] + '"><span class="smt-box"></span><span class="nm">' + s[1] + '</span></button>'; }).join('') + '</div></div>';
    } else if (e.multi) {
      row.innerHTML = tg + '<div class="vd2-eb"><textarea class="ved-area" rows="3" maxlength="' + e.max + '" placeholder="' + esc(e.ph.replace(/, /g, '\n')) + '" aria-label="' + esc(e.n) + '"></textarea>' + (e.hint ? '<p class="ved-sub">' + esc(e.hint) + '</p>' : '') + '</div>';
    } else {
      row.innerHTML = tg + '<div class="vd2-eb"><input type="text" class="ved-field" maxlength="' + e.max + '" placeholder="' + esc(e.ph) + '" aria-label="' + esc(e.n) + '">' +
        (e.hint ? '<p class="ved-sub">' + esc(e.hint) + '</p>' : '') +
        (e.k === 'badges' ? '<label class="ved-upload vd2-up"><span>Upload scheme logos</span><small>Gas Safe, NICEIC, Checkatrade, TrustMark and others: only schemes you belong to</small><input type="file" id="vd2-badge-up" multiple accept=".png,.svg,.jpg,.jpeg,image/png,image/svg+xml,image/jpeg"></label><div class="vd2-list" id="vd2-badge-list"></div>' : '') +
        (ADDRESS.test(e.k) ? '<p class="ved-sub vd2-gap" role="status">' + esc(gap[e.k]) + '</p>' : '') + '</div>';
    }
    var cb = row.querySelector('input[type=checkbox]'), inp = row.querySelector('.vd2-eb input[type=text], .vd2-eb textarea');
    cb.checked = st.E[e.k].on;
    row.classList.toggle('off', !cb.checked);
    cb.addEventListener('change', function () {
      if (cb.checked && full()) { cb.checked = false; fewLines(true); return; }
      st.E[e.k].on = st.E[e.k].asked = cb.checked; row.classList.toggle('off', !cb.checked); fewLines(); if (e.k === 'logo') syncLogo(); changed(true);
    });
    if (inp) {
      var said = row.querySelector('.vd2-gap');
      if (said) inp.addEventListener('change', function () { var t = gapSaid(e.k, inp.value); inp.value = address(e.k, inp.value); said.textContent = t; });
      inp.value = st.E[e.k].v || '';
      inp.addEventListener('input', function () {
        st.E[e.k].v = address(e.k, inp.value); if (said) said.textContent = '';
        /* typing into a switched-off line switches it back on */
        if (!st.E[e.k].on && st.E[e.k].v) { st.E[e.k].on = st.E[e.k].asked = cb.checked = true; row.classList.remove('off'); }
        changed(true);
      });
    }
    row.querySelectorAll('.vd2-plat').forEach(function (b) {
      var p = b.getAttribute('data-p');
      pick(b, st.E.social.p.indexOf(p) > -1);
      b.addEventListener('click', function () {
        var l = st.E.social.p, i = l.indexOf(p);
        if (i > -1) { if (l.length > 1) l.splice(i, 1); } else l.push(p);
        row.querySelectorAll('.vd2-plat').forEach(function (x) { pick(x, l.indexOf(x.getAttribute('data-p')) > -1); });
        changed(true);
      });
    });
    ewrap.appendChild(row);
  });
  /* a small kit has its own few lines: the others wait, with what they typed, until they pick a bigger design */
  function full() { var D = design(); return !!D.most && V.ELEMENTS.filter(function (e) { return st.E[e.k].on; }).length >= D.most; }
  function fewLines(now) {
    var D = design(), few = { 3: 'three', 4: 'four', 5: 'five' }[D.most];
    V.ELEMENTS.forEach(function (e) { ewrap.querySelector('[data-k="' + e.k + '"]').classList.toggle('v4-hide', !offers(D, e.k)); });
    note($('vd2-few'), !D.only ? '' : D.most ? (now ? 'Check this: ' : '') + D.n + ' is ' + few + ' lines. ' + (now ? 'Untick one first' : 'Tick the ones you want') + ', or pick a bigger design for more.' :
      D.n + ' is your ' + D.only.map(function (k) { return k === 'services' ? 'one line of text' : k; }).join(', ').replace(/, ([^,]*)$/, ' and $1') + '. Want your number on it too? Pick another design.');
    $('vd2-few').className = (now ? 'ved-note is-warn' : 'ved-sub') + (D.only ? '' : ' v4-hide');
  }
  /* accreditation logos: up to 4, shown before any typed badges */
  function syncBadges() {
    var l = $('vd2-badge-list'); if (!l) return;
    l.innerHTML = badges.map(function (b, i) { return '<p class="ved-file"><span>' + esc(b.name) + '</span><button type="button" data-i="' + i + '" aria-label="Remove ' + esc(b.name) + '">Remove</button></p>'; }).join('');
    l.querySelectorAll('[data-i]').forEach(function (b) { b.addEventListener('click', function () { badges.splice(+b.getAttribute('data-i'), 1); syncBadges(); changed(true); }); });
  }
  $('vd2-badge-up').addEventListener('change', function () { takeBadges(Array.prototype.slice.call(this.files || [])); this.value = ''; });
  function turnOn(k) { var r = ewrap.querySelector('[data-k="' + k + '"]'); st.E[k].on = st.E[k].asked = r.querySelector('input[type=checkbox]').checked = true; r.classList.remove('off'); }
  /* back = their own files coming back with a design from the cart: one they had switched off stays off */
  function takeBadges(files, back) {
    files.slice(0, 4 - badges.length).forEach(function (f) {
      if (!/\.(png|svg|jpe?g)$/i.test(f.name) || f.size > 10 * 1024 * 1024) { say('Not added: a scheme logo has to be a PNG, SVG or JPG under 10 MB.'); return; }
      var rd = new FileReader();
      rd.onload = function () { var im = new Image(); im.onload = function () { badges.push({ name: f.name, data: rd.result, img: im, file: f }); if (!back) turnOn('badges'); syncBadges(); changed(true); }; im.onerror = cantOpen; im.src = rd.result; };
      rd.readAsDataURL(f);
    });
  }
  syncBadges();
  var logoAt = $('vd2-logo-at');
  logoAt.value = st.logoAt || '';
  logoAt.addEventListener('change', function () { st.logoAt = logoAt.value; changed(true); });
  var logoOne = $('vd2-logo-one');
  logoOne.addEventListener('change', function () { st.logoOne = logoOne.value; syncLogo(); changed(true); });
  /* no file: the design's own mark, their logo later, or nothing there. Nothing is the same as the row switched off */
  var logoNo = $('vd2-logo-no');
  logoNo.addEventListener('change', function () {
    var none = logoNo.value === 'none', r = ewrap.querySelector('[data-k="logo"]');
    st.logoLater = logoNo.value === 'later'; st.E.logo.on = st.E.logo.asked = r.querySelector('input[type=checkbox]').checked = !none; r.classList.toggle('off', none); changed(true);
  });
  function mark() { return design().mark || V.MARKS.badge; }
  /* how much of the logo is too close to the van's colour to see */
  function logoLost() {
    var c = document.createElement('canvas'), x = c.getContext('2d'), d, i, all = 0, lost = 0, paint = paintNow()[1]; c.width = 48; c.height = 24;
    x.drawImage(logoArt(), 0, 0, 48, 24); d = x.getImageData(0, 0, 48, 24).data;
    for (i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { all++; if (contrast('#' + [d[i], d[i + 1], d[i + 2]].map(function (v) { return (256 + v).toString(16).slice(1); }).join(''), paint) < 2.5) lost++; }
    return all ? lost / all : 0;
  }
  function syncLogo() {
    $('vd2-logo-name').textContent = logoImg ? logoName : '';
    logoNo.classList.toggle('v4-hide', !!(logoImg || logoData)); logoNo.options[0].textContent = 'Use the ' + mark().say[0] + ' as in the picture'; logoNo.value = !st.E.logo.on ? 'none' : st.logoLater ? 'later' : '';
    $('vd2-logo-file').classList.toggle('v4-hide', !logoImg);
    logoOne.classList.toggle('v4-hide', !logoImg); logoOne.value = st.logoOne || '';
    var n = $('vd2-logo-note'), dark = logoImg && !st.logoOne && logoLost() > .12;
    var off = logoOff() ? 'We took the plain background off, so only the logo goes on the van.' : '';
    note(n, dark ? 'Check this: parts of your logo are close to the van\u2019s colour and hard to see. Try it in one colour, below.' + (off && ' ' + off) : off);
    n.className = (dark ? 'ved-note is-warn' : 'ved-sub') + (n.textContent ? '' : ' v4-hide');
  }
  $('vd2-logo').addEventListener('change', function () { takeLogo(this.files && this.files[0]); });
  function cantOpen() { say('Not added: we could not open that picture. Try another file, or send it to us on WhatsApp.'); }
  function takeLogo(f, back) {
    if (!f) return;
    if (!/\.(png|svg|jpe?g|jfif|webp)$/i.test(f.name)) { say('Not added: that kind of file can’t show on the van. Upload your logo as a PNG, JPG or SVG, or send it to us on WhatsApp.'); return; }
    if (f.size > 20 * 1024 * 1024) { say('Not added: that file is over 20 MB. Send it to us after ordering instead.'); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var im = new Image();
      im.onload = function () {
        setLogo(im); logoName = f.name; logoFile = f; logoData = rd.result;
        if (!back) turnOn('logo');
        syncLogo(); changed(true);
      };
      im.onerror = cantOpen;
      im.src = rd.result;
    };
    rd.readAsDataURL(f);
  }
  /* the logo as a file: one restored from an earlier visit only exists as text */
  function logoUp() { return logoFile || (logoData ? new File([dataBlob(logoData)], logoName || 'logo') : null); }
  $('vd2-logo-clear').addEventListener('click', function () { logoImg = null; logoName = ''; logoFile = null; logoData = null; st.logoLater = false; $('vd2-logo').value = ''; syncLogo(); changed(true); });

  /* the name box at the top of the page and the one in the list are the same line */
  var first = $('vd2-first'), nameInp = ewrap.querySelector('[data-k="name"] .vd2-eb input[type=text]');
  var early = first.value.trim();   /* on a slow phone they can type before this script has come: keep it */
  if (early) { nameInp.value = first.value; nameInp.dispatchEvent(new Event('input')); } else first.value = nameInp.value;
  first.addEventListener('input', function () { nameInp.value = first.value; nameInp.dispatchEvent(new Event('input')); });
  nameInp.addEventListener('input', function () { if (document.activeElement !== first) first.value = nameInp.value; });

  /* the boxes under step 03, after something else than typing filled them */
  function syncRows() {
    V.ELEMENTS.forEach(function (e) {
      var r = ewrap.querySelector('[data-k="' + e.k + '"]'), i = r.querySelector('.vd2-eb input[type=text], .vd2-eb textarea');
      r.querySelector('input[type=checkbox]').checked = st.E[e.k].on; r.classList.toggle('off', !st.E[e.k].on);
      if (i) i.value = st.E[e.k].v || '';
    });
    first.value = nameInp.value; fsel.value = st.font || ''; logoAt.value = st.logoAt || ''; fewLines();
  }
  /* a van from the page /pages/van-trades brings example services: step 03 says so, and gives back what they had typed themselves */
  function exampleLine() {
    var eg = !!st.trade && ['services', 'list'].some(function (k) { return st.E[k].on && ours(st.E[k].v); });
    $('vd2-eg').classList.toggle('v4-hide', !eg); $('vd2-tmine').classList.toggle('v4-hide', !st.own);
  }
  $('vd2-tmine').addEventListener('click', function () { Object.keys(st.own || {}).forEach(function (k) { st.E[k].v = st.own[k]; st.E[k].on = st.E[k].asked = true; }); st.own = null; syncRows(); changed(true); });

  /* ---------- 04 colours (by role, kept across designs) + font ---------- */
  /* a colour the customer picked that will not show: against the block when the name sits on one, else against the van */
  function weak(D, r) {
    var n = D.name || {}, block = n.block || n.pill, me = hexOf(roleName(D, r));
    if (!st.picks[r] && !(block && st.picks[block])) return '';
    if (block && r === (n.role || 'letter')) return contrast(me, hexOf(roleName(D, block))) < 2 ? 'the block behind it' : '';
    return contrast(me, paintNow()[1]) < (words(D, r) ? 2 : 1.4) ? 'the van' : '';
  }
  var slot = null;   /* the colour that is open: one at a time, or four sets of 28 colours stand under each other */
  function buildSlots() {
    var box = $('vd2-slots'), D = design(), one = D.roles.length === 1, open = one || !D.roles.some(function (r) { return r[0] === slot; }) && slot !== '' ? D.roles[0][0] : slot;
    box.innerHTML = '';
    D.roles.forEach(function (r) {
      var cur = roleName(D, r[0]), d = document.createElement('div'), is = open === r[0];
      d.className = 'v4-slot';
      if (one) d.innerHTML = '<p class="se-lab sl-name">' + r[1] + ' <span>· ' + cur + '</span></p>';
      else {
        d.innerHTML = '<button type="button" class="vd2-slot" aria-expanded="' + is + '"><i style="background:' + hexOf(cur) + '"></i><b>' + r[1] + '</b><span>' + cur + '</span><u>' + (is ? 'Close' : 'Change') + '</u></button>';
        d.firstChild.addEventListener('click', function () { var n = D.roles.indexOf(r); slot = is ? '' : r[0]; buildSlots(); box.children[n].firstChild.focus({ preventScroll: true }); });
      }
      var row = document.createElement('div'); row.className = 'ved-swatches v4-swrow' + (is ? '' : ' v4-hide');
      chips(row, ORACAL, function (c) { return c[0] === cur; }, function (c) { slot = r[0]; st.picks[r[0]] = c[0]; buildSlots(); syncLogo(); changed(true); });
      d.appendChild(row); box.appendChild(d);
      var on = weak(D, r[0]);
      if (on) { var w = document.createElement('p'); w.className = 'ved-note is-warn'; w.setAttribute('role', 'status'); VEFiles.tell(w, 'Check this: ' + cur + ' is too close to the colour of ' + on + ', so it will be hard to read. Pick a lighter or darker one.'); d.appendChild(w); }
    });
    $('vd2-reset').classList.toggle('v4-hide', !Object.keys(st.picks).length);
  }
  $('vd2-reset').addEventListener('click', function () { st.picks = {}; buildSlots(); changed(true); });
  var fsel = $('vd2-font');
  FONTS.forEach(function (f) { var o = document.createElement('option'); o.value = f[1]; o.textContent = f[0]; fsel.appendChild(o); });
  fsel.value = st.font || '';
  fsel.addEventListener('change', function () { st.font = fsel.value; changed(true); });

  /* ---------- 05 extras ----------
     air: per cent of the kit, as in every other designer. The stickers are the sticker editor's own price (20 round ones, 6 cm, gloss).
     Redrawing a logo is the price of that service. When: what it is for, or it is not offered */
  var EXTRAS = {
    air: { n: 'Air release vinyl', cost: function (kits) { return kits * .2; }, when: function () { return fitMode !== 'fitted'; } },
    redraw: { n: 'Logo redrawn', cost: function () { return CFG.redrawCost || 0; }, when: function () { return !!CFG.redrawCost && (!!logoData || st.logoLater) && !/\.svg$/i.test(logoName) && design().logo !== 'none'; } },
    stick: { n: '20 matching stickers', cost: function () { return CFG.stickers || 0; }, when: function () { return !!CFG.stickers; } }
  };
  /* ---------- 06 fitting + price + cart ---------- */
  /* the kit in the post has a price here. Fitting never does: it goes to the quote form */
  var fitMode = 'supply', picked = false;
  function updPrice() {
    var v = vehicle(), can = !!price(), q = deal(), hand = byHand(), n = st.many, fit = fitMode === 'fitted';
    $('vd2-add').classList.toggle('v4-hide', !can || hand || fit);
    $('vd2-kitnote').classList.toggle('v4-hide', !(can && picked && !fit));
    /* the yellow button follows what they chose: nothing yet, no price or fitting -> ask us; the kit -> buy */
    var buy = can && !hand && picked && !fit;
    $('vd2-add').textContent = VEFiles.swapping() ? (slim.matches ? 'Save Change' : 'Save the Change') : n > 1 ? 'Buy ' + n + ' Kits' : 'Buy the Kit';
    $('vd2-quote').textContent = !can ? 'Get a Free Mockup' : hand && !fit ? 'Get a Fleet Price' : buy ? 'Ask Us First' : slim.matches ? 'Free Quote' : 'Get a Free Quote';
    $('vd2-add').classList.toggle('ghost', !buy); $('vd2-quote').classList.toggle('ghost', buy);
    $('vd2-pp').textContent = !can ? 'Free mockup' : fit ? 'Free quote' : hand ? 'Fleet price' : pounds(q.total);
    $('vd2-pt').textContent = !can ? 'Quoted for your vehicle' : fit ? (n > 1 ? n + ' ' + unit(n) + ', fitted by us' : 'Fitted by us') : hand ? n + ' ' + unit(n) + ' the same' : phone.matches ? (q.total < POST_FREE ? '+£5.99 delivery' : 'Free delivery') : (n > 1 ? n + ' kits' : 'Kit') + (extras().length ? ' and extras' : '') + postage(q.total);   /* phones: no room for more beside two buttons, and the button says how many */
    exampleLine(); syncMany(); syncExtras(); priceTags();
  }
  root.querySelectorAll('.vd2-fitopt').forEach(function (b) {
    b.addEventListener('click', function () {
      fitMode = b.getAttribute('data-fit'); picked = true; keepFit();
      root.querySelectorAll('.vd2-fitopt').forEach(function (x) { pick(x, x === b); });
      $('vd2-fitpc').classList.toggle('v4-hide', fitMode === 'supply');
      updPrice();
    });
  });
  function postcode() { return $('vd2-postcode').value.trim().toUpperCase(); }
  function keepFit() { st.fit = { by: fitMode, at: postcode() }; save(); }
  $('vd2-postcode').addEventListener('input', function () { this.value = this.value.toUpperCase(); keepFit(); });
  if (st.fit) {
    $('vd2-postcode').value = st.fit.at || '';
    root.querySelector('.vd2-fitopt[data-fit="' + (st.fit.by === 'fitted' ? 'fitted' : 'supply') + '"]').click();
  }

  /* the logo restored from a previous visit only exists as a data URL */
  function dataBlob(d) {
    var p = d.split(','), type = (p[0].match(/:(.*?);/) || [])[1] || 'image/png', b = atob(p[1]), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new Blob([u], { type: type });
  }
  /* ---------- 07 several vans the same ---------- */
  /* Kits in the post only. From three, 10% off each, as the shop promises on its price list: rounded down to the whole pound, so it is
     never less than 10%. The order product has fixed totals only, so these go on the price-each lines the other designers use
     (ve-piece.js): £170 x 3. Over £1,000, and fitting, we price by hand */
  function unit(n) { return ({ car: 'car', pickup: 'pickup', suv: '4x4', trailer: 'trailer' }[st.veh] || 'van') + (n > 1 ? 's' : ''); }
  function pounds(n) { return '£' + (n % 1 ? n.toFixed(2) : String(n)).replace(/(\d)(\d{3})(?=\.|$)/, '$1,$2'); }
  function extras() { return Object.keys(EXTRAS).filter(function (k) { return st[k] && (!EXTRAS[k].when || EXTRAS[k].when()); }); }
  /* n kits and the extras, in £, as the cart can charge it: from three the same 10% off each kit, rounded down to the whole pound */
  function deal(all) {
    var b = price(), n = st.many, list = all || extras(); if (!b || !window.VEPiece) return null;
    return VEPiece.quote(function (q) {
      var kits = q * (q > 2 ? Math.floor(b * 9 / 10) : b);
      return kits + (q < n ? 0 : list.reduce(function (t, k) { return t + EXTRAS[k].cost(kits); }, 0));
    }, n);
  }
  /* what ticking it does to the total */
  function extraCost(k) {
    var l = extras().filter(function (x) { return x !== k; }), a = deal(l), b = deal(l.concat(k)); return a && b ? b.total - a.total : 0;
  }
  function syncExtras() {
    Object.keys(EXTRAS).forEach(function (k) {
      var box = $('vd2-x-' + k); if (!box) return;
      var row = box.closest('.vd2-xrow'), c = extraCost(k); box.checked = !!st[k]; row.classList.toggle('v4-hide', !!EXTRAS[k].when && !EXTRAS[k].when()); row.classList.toggle('on', !!st[k]);
      row.querySelector('.c').textContent = c ? '+£' + String(Math.round(c * 100) / 100).replace(/(\.\d)$/, '$10') : 'We price it with your mockup';
    });
  }
  Object.keys(EXTRAS).forEach(function (k) { var box = $('vd2-x-' + k); if (box) box.addEventListener('change', function () { st[k] = box.checked; save(); updPrice(); }); });
  function byHand() { var q = deal(); return !!price() && (!q || !q.variant || st.many > 1 && fitMode === 'fitted'); }
  /* as the basket reckons it: free from £120, £5.99 below (ve-designer-core.js, POST and POST_FREE) */
  var POST_FREE = 120;
  function postage(total) { return total < POST_FREE ? ', plus £5.99 delivery' : ', free delivery'; }
  function priceSaid() {
    var q = deal(), x = extras().map(function (k) { return EXTRAS[k].n.toLowerCase(); });
    return pounds(q.total) + ' for ' + (q.qty > 1 ? q.qty + ' kits' : 'the kit') + (x.length ? ' with ' + x.join(', ').replace(/, ([^,]*)$/, ' and $1') : '') + postage(q.total) + (q.variant ? '' : ' (over £1,000, so we price it)');
  }
  /* a number on each van: the race / fleet number of step 03 is the first one, the others count up from it (7, 8, 9 or 007, 008, 009 or
     KV-1042, KV-1043, KV-1044) */
  function counts() { return st.many > 1 && st.run && st.E.number.on && /\d$/.test(st.E.number.v); }
  function numbers() { var v = st.E.number.v, n = v.match(/\d+$/)[0], l = [], s, i; for (i = 0; i < st.many; i++) { s = String(+n + i); while (s.length < n.length) s = '0' + s; l.push(v.slice(0, -n.length) + s); } return l; }
  function regs() { return st.regs.toUpperCase().split(/[\n,;]+/).map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean); }
  /* the lines for the workshop: how many, and which kit is whose */
  function manyLines(p, at) {
    var n = st.many, l = counts() ? numbers() : null, r = regs(), num = st.E.number;
    p['How many'] = n + ' ' + unit(n) + ' the same, a kit for each';
    if (num.on && num.v) p['Number on each ' + unit(1)] = (l ? l.join(', ') : num.v + ' (the same on each)') + at;
    if (r.length) p['Registrations'] = (l || r).map(function (x, i) { return l ? x + ' = ' + (r[i] || 'to follow') : x; }).join(', ') + (!l && r.length < n ? ' (' + (n - r.length) + ' to follow)' : '');
  }
  function syncMany() {
    if (!$('vd2-many')) return;   /* the step can be taken out of the page */
    var n = st.many, q = deal([]), b = price(), num = st.E.number, go = st.run && num.on && !!num.v, l = counts() ? numbers() : null, r = regs(), from = $('vd2-run-from'), note = $('vd2-regs-note');
    $('vd2-many-q').textContent = 'How many ' + unit(2) + ' like this?';
    $('vd2-many').querySelectorAll('button').forEach(function (x, i) { pick(x, i + 1 === n); });
    $('vd2-many-line').textContent = n < 2 ? 'Three or more the same, posted: 10% off each.' : !b ? 'We price the ' + n + ' together, with your free mockup.' :
      fitMode === 'fitted' ? 'Fitting ' + n + ' ' + unit(n) + ' is one job: press Get a Free Quote.' + (q && q.variant && !extras().length ? ' Or take the kits by post: ' + pounds(q.total) + ' for ' + n + '.' : '') :
      !q || !q.variant ? n + ' kits at £' + (q ? q.each : b) + ' come to ' + pounds(q ? q.total : b * n) + '. Over £1,000 we price it with you: press Get a fleet price.' :
      n + ' kits at £' + q.each + ', posted: ' + pounds(q.total) + (extras().length ? ', without the extras' : '') + '.' + (n > 2 ? ' One alone is £' + b + '.' : ' From three the same, 10% off each.');
    $('vd2-many-more').classList.toggle('v4-hide', n < 2);
    $('vd2-run').checked = go; $('vd2-run-row').classList.toggle('off', !go); $('vd2-run-name').textContent = 'A number on each ' + unit(1);
    if (document.activeElement !== from) from.value = go ? num.v : '1';
    $('vd2-run-hint').textContent = l ? 'Numbers ' + l.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' + numbersIn() : go ? '“' + num.v + '” goes on every ' + unit(1) + '. End it with a number and each ' + unit(1) + ' gets the next one.' : 'Each ' + unit(1) + ' gets the next number.';
    VEFiles.tell(note, r.length > n ? 'Fix this first: that is ' + r.length + ' registrations for ' + n + ' ' + unit(n) + '. Take ' + (r.length - n > 1 ? r.length - n : 'one') + ' off, or choose more above.' : (st.veh === 'trailer' ? '' : 'Check every one: the same model from another year can have a different door. ') + 'Each kit is packed on its own and marked for its ' + unit(1) + '.');
    note.className = r.length > n ? 'ved-note is-error bad' : 'ved-sub';
    $('vd2-times').textContent = '× ' + n + (l ? ' · numbers ' + l[0] + ' to ' + l[n - 1] : ''); $('vd2-times').classList.toggle('v4-hide', n < 2); root.classList.toggle('vd2-several', n > 1);
  }
  if ($('vd2-many')) (function () {
  [1, 2, 3, 4, 5, 6].forEach(function (n) {
    var c = document.createElement('button'); c.type = 'button'; c.className = 'ved-chip'; c.textContent = n;
    c.addEventListener('click', function () { st.many = n; changed(false); }); $('vd2-many').appendChild(c);
  });
  $('vd2-regs').value = st.regs;
  $('vd2-regs').addEventListener('input', function () { st.regs = this.value; render(); save(); syncMany(); });
  var numWas = null;   /* what step 03 had there before, for when they switch it off again */
  $('vd2-run').addEventListener('change', function () {
    var n = st.E.number; st.run = this.checked;
    if (st.run) { numWas = { on: n.on, v: n.v }; if (!/\d$/.test(n.v)) n.v = '1'; n.on = n.asked = true; } else { n.on = !!numWas && numWas.on; n.v = numWas ? numWas.v : n.v; }
    syncRows(); changed(true);
  });
  $('vd2-run-from').addEventListener('input', function () {
    var n = st.E.number, v = this.value.trim(); if (!v) return;
    n.v = v; n.on = n.asked = st.run = true; syncRows(); changed(true);
  });
  $('vd2-run-from').addEventListener('blur', function () { setTimeout(syncMany, 0); });
  })();
  /* what is switched on but found no room: [on the side, on the back (when we draw it)] */
  function noRoom() {
    var D = design(), S = stateFor(D), v = vehicle(), rear = V.SIDES[v.side].panel.replace('side-', 'rear-'), sz = V.END_PANELS[rear] && V.PANELS[rear];
    return [V.composeSide(D, S, V.SIDES[v.side]).dropped, v.side === 'defender' ? V.composeDefender(D, S).rear.dropped : sz && V.composeEnd(D, S, 'rear', sz[0], sz[1], rear).dropped];
  }
  /* where the number goes: as drawn, or on the back doors when the side has no room for it */
  function numberAt(no) {
    var back = no[1] && no[1].indexOf('number') < 0;
    return no[0].indexOf('number') < 0 ? ', on both sides' + (back ? ' and ' + backSays() : '') : back || !vehicle().size ? ', on ' + backSays() : ', no room at this size';
  }
  /* what the front view shows on the bonnet: the sides and the back are not all there is to cut */
  function bonnetSays(D) {
    var S = V.kitState(D, stateFor(D)), q = V.vd2Pieces(D, S, vehicle().side).els, k = Object.keys(q).filter(function (n) { return /^bonnet/.test(n); })[0], is = (q[k] || []).map(function (e) { return e.role; });
    var edge = k === 'bonnet' && (V.on(S, 'web') ? 'website' : V.on(S, 'phone') && 'phone number');   /* the 4x4 */
    return [['name', 'logo'].filter(function (r) { return is.indexOf(r) > -1; }).join(' and '), edge && edge + ' on the front edge'].filter(Boolean).join(', ').replace(/^./, function (c) { return c.toUpperCase(); });
  }
  function brief() {
    var D = design(), v = vehicle(), p = {}, no = noRoom(), at = numberAt(no), off = v.size ? no[0].filter(function (k) { return !no[1] || no[1].indexOf(k) > -1; }) : [], guess = v.size && !(measured('w') && measured('h'));
    function named(l) { return l.map(function (k) { return k === 'number' && st.many > 1 ? 'Number on each ' + unit(1) : V.ELEMENTS.filter(function (e) { return e.k === k; })[0].n; }).join(', '); }
    p['Design'] = D.n; p['Vehicle'] = v.n;
    if (st.many > 1) manyLines(p, at);
    if (v.size) {
      var z = v.size, bs = sizeSays('bw', 'bh'), whole = measured('bw') && measured('bh') ? ' together' : '', E = shown(), cab = V.ELEMENTS.filter(function (e) { return ['phone', 'web', 'email'].indexOf(e.k) > -1 && E[e.k].on; }).slice(0, 2).map(function (e) { return e.n; }).join(' and ');
      p['The side'] = (guess && !measured('w') && !measured('h') ? '' : 'Flat part ') + sizeSays('w', 'h', priceTo()) + (guess ? '' : ', the same on both sides');
      p['The back'] = { panel: 'One flat panel, ' + bs, doors: 'Two doors, ' + bs + whole + ', nothing across the gap', shutter: 'Roller shutter, ' + bs + ', letters cut at each slat', none: 'Nothing on the back' }[z.back];
      if (v.k === 'box-van') p['Cab doors'] = cab ? cab + ' on both, 60 x 13 cm' : 'Nothing';
    }
    p['Vehicle colour'] = paintNow()[0];
    if (!p['Registrations']) p.Reg = st.reg;
    p.Make = st.make; p.Model = st.model; p.Year = st.year;   /* the same four names as on every other vehicle order */
    V.ELEMENTS.forEach(function (e) {
      if (e.k === 'logo' || e.k === 'number' && st.many > 1) return;
      var x = st.E[e.k];
      if (x.on && (x.v || e.k !== 'badges' || !badges.length)) p[e.n] = (e.k === 'social' ? '@' + (x.v || '(not filled in)').replace(/^@/, '') + ' on ' + x.p.map(function (k) { return V.SOCIALS.filter(function (s) { return s[0] === k; })[0][1]; }).join(', ') : x.v || '(not filled in)');
    });
    if (st.E.qr.on && !st.E.qr.v) p[V.ELEMENTS.filter(function (e) { return e.k === 'qr'; })[0].n] = 'Opens ' + V.qrLink({ E: st.E });
    if (st.many < 2 && st.E.number.on && st.E.number.v) p[named(['number'])] += at;
    if (!v.size) p['On ' + backSays() + ' only'] = named(no[0].filter(function (k) { return k !== 'number'; }));
    p['Bonnet'] = bonnetSays(D);
    if (st.E.badges.on && badges.length) p['Accreditation logos'] = badges.map(function (b) { return b.name; }).join(', ');
    p['Left off'] = V.ELEMENTS.filter(function (e) { return !st.E[e.k].on && (e.k !== 'stripeText' || D.stripe); }).map(function (e) { return e.n; }).join(', ');
    p['No room at this size, left off'] = named(off);
    p['Logo'] = !st.E.logo.on ? (logoName ? 'No logo' : 'none, leave it out') : logoName ? logoName + ' · ' + (LOGO_AT.filter(function (o) { return o[0] === st.logoAt; })[0][1]).toLowerCase() + (logoOff() ? ' · plain background taken off' : '') + (st.logoOne ? ' · in one colour, ' + roleName(D, 'letter') : '') : st.logoLater ? 'customer sends it later' : mark() !== V.MARKS.badge ? 'none sent, ' + mark().say[1] + ' as in the picture' : st.E.name.v ? 'none sent, ' + (/\d/.test(V.markLetter(st)) ? 'number ' : 'letter ') + V.markLetter(st) + ' ' + mark().say[1] + ' as in the picture' : 'none sent';
    /* Oracal 651 has no fluorescent colours: those are on a line of their own */
    [['Vinyl colours (Oracal 651)', false], ['Fluorescent vinyl', true]].forEach(function (l) { p[l[0]] = D.roles.filter(function (r) { return /^Fluor/.test(roleName(D, r[0])) === l[1]; }).map(function (r) { return r[1] + ': ' + roleName(D, r[0]); }).join('; '); });
    p['Name size on the side'] = st.E.name.on ? nameSize() + (guess ? ', at the example size' : '') : '';
    p['Lettering font'] = st.font ? (fsel.options[fsel.selectedIndex] || {}).textContent : 'As designed';
    extras().forEach(function (k) { p[EXTRAS[k].n] = k === 'stick' ? 'Yes, round, 6 cm, gloss, with the ' + (logoData || st.logoLater ? 'logo' : 'name and phone number') : 'Yes'; });
    return p;
  }
  /* a JPG of every side, the whole vehicle, exactly as the customer saw it, for the order and for the quote */
  function pictures() {
    return Promise.all(views().map(viewImages)).then(function () {
      var D = design(), q = V.vd2Pieces(D, stateFor(D), vehicle().side), pics = views().map(function (v, i) {
        var u = wholePic(v, q).toDataURL('image/jpeg', .85);
        return { label: 'Design picture ' + (i + 1), file: dataBlob(u), name: 'design-' + (i + 1) + '.jpg', url: u };
      });
      if (!now) render();
      return pics;
    }).catch(function () { return []; });
  }
  /* how big the name comes out on the side, for the workshop */
  function nameSize() {
    var D = design(), G = V.SIDES[vehicle().side], n = V.composeSide(D, stateFor(D), G).filter(function (e) { return e.role === 'name'; });
    if (!n.length) return '';
    return Math.round(Math.max.apply(null, n.map(function (e) { return e.ink().w; })) * G.mm / 10) + ' cm wide, capitals about ' + (n[0].fs() * G.mm * .7 / 10).toFixed(1) + ' cm high, on ' + n.length + (n.length > 1 ? ' lines' : ' line');
  }
  /* switched on but empty: the picture shows our example words there */
  function emptyLines(E) { E = E || st.E; return V.ELEMENTS.filter(function (e) { return e.k !== 'logo' && (e.k !== 'qr' || !E.web.v) && E[e.k].on && !E[e.k].v && !(e.k === 'badges' && badges.length); }); }
  /* our sample words leave the van once the customer has typed two lines of their own. A line they switched on
     themselves keeps its sample, so they see where it goes; the QR code stays, it is a picture */
  function shown(E) {
    E = E || st.E;
    if (V.ELEMENTS.filter(function (e) { return E[e.k].v && !(st.run && e.k === 'number'); }).length < 2) return E;
    E = Object.assign({}, E);
    emptyLines(E).forEach(function (e) { if (e.k !== 'qr' && !E[e.k].asked && e.k !== typing) E[e.k] = Object.assign({}, E[e.k], { on: false }); });   /* the box they are in now: they see where it goes */
    return E;
  }
  function dropEmpty(holes) {
    holes.forEach(function (e) { var r = ewrap.querySelector('[data-k="' + e.k + '"]'); st.E[e.k].on = r.querySelector('input[type=checkbox]').checked = false; r.classList.add('off'); });
    if (holes.length) { syncLogo(); changed(true); }
  }
  /* the customer's own files */
  function uploads() {
    var l = logoUp();
    return (l ? [{ label: 'Logo file', file: l, name: logoName || 'logo' }] : []).concat(badges.map(function (b, i) {
      return { label: 'Accreditation logo ' + (i + 1), file: b.file || new File([dataBlob(b.data)], b.name), name: b.name };
    }));
  }
  /* what is still missing before it can be bought: the words, the box to go to, and whether there is nothing to make yet */
  function missing() {
    if (st.E.name.on && !st.E.name.v && !logoFile && !logoData) return ['Still to do: type your business name, so we know what to cut.', first, true];
    if (!logoFile && !logoData && !badges.length && !V.ELEMENTS.some(function (e) { return e.k !== 'logo' && st.E[e.k].on && st.E[e.k].v; })) return ['Still to do: there is nothing on it yet. Add your phone number or website, or upload your logo.', null, true];
    if (st.many > 1 && regs().length > st.many) return [$('vd2-regs-note').textContent, $('vd2-regs')];
    var no = rideLacks(); if (no) return [(/^(Tell|Add)/.test(no[0]) ? 'Still to do: ' : 'Fix this first: ') + no[0].charAt(0).toLowerCase() + no[0].slice(1), $('vd2-' + no[1])];
  }
  function goTo(no) { say(no[0]); if (no[1]) { no[1].focus({ preventScroll: true }); no[1].scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
  VEFiles.ready(missing, $('vd2-add'));
  $('vd2-add').addEventListener('click', function () {
    var btn = this, holes = emptyLines(), no = missing();
    if (no && no[2]) return goTo(no);
    if (!logoFile && !logoData && st.E.logo.on && !st.logoLater && !st.E.name.v && mark() === V.MARKS.badge) holes.push({ k: 'logo', n: 'Logo' });   /* no name: the letter in the circle is our example too */
    if (holes.length) {
      var drawn = shown() === st.E || holes.some(function (e) { return e.k !== 'services'; });   /* an empty tagline alone was never in the picture: nothing to check again */
      dropEmpty(holes);
    }
    if (drawn) {
      say('Check this: we left off what you had not filled in (' + holes.map(function (e) { return e.k === 'qr' ? 'QR code' : e.n.toLowerCase(); }).join(', ') + '). Look at the picture, then press again.');
      return;
    }
    if (sizeWrong()) return;
    if (no) return goTo(no);
    /* one kit at a price the kit product has: that product. Any other total, and more than one: a price-each line, as in the other designers (ve-piece.js) */
    var q = deal(), own = q && q.qty === 1 && (CFG.variants || {})[q.total], id = !q || byHand() ? null : own || q.variant;
    if (!id) { say('Not on sale online yet: send us this design and we’ll price it.'); return; }
    /* first on the list, so the cart shows it without "See all the details" */
    var p = Object.assign({ Fitting: 'Kit posted to you, you fit it' }, brief());
    p['Designer price'] = '£' + q.total;
    if (!own) p = Object.assign({ Product: (st.veh === 'trailer' ? 'Trailer' : 'Van') + ' graphics kit' }, p, { 'Unit price': '£' + q.each.toFixed(2), 'Price': '£' + q.total.toFixed(2), _editor: 'van' });   /* what the cart and the workshop read on a price-each line */
    var up = uploads(), mine = {};
    up.forEach(function (f) { mine[f.label] = f.file; });
    p._design = VEFiles.hold('van', memo(), mine, function () { return VEPics.shrink(wholePic(onView()), 1500, 1000); });   /* the van in the cart, not a stock picture */
    btn.disabled = true; say(VEFiles.swapping() ? 'Saving…' : 'Adding to cart…');
    /* Shopify stores the uploaded files and puts their links on the order line */
    pictures().then(function (pics) {
      return fetch('/cart/add.js', { method: 'POST', body: VEFiles.form(id, p, up.concat(pics), q.qty), headers: { Accept: 'application/json' } });
    }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.description || 'Cart error'); });
      say('Done. Taking you to the cart…');
      return VEFiles.toCart();
    }).catch(function (e) { btn.disabled = false; say('Not in your cart yet: ' + VEFiles.sorry(e)); });
  });
  $('vd2-quote').addEventListener('click', function (e) {
    e.preventDefault();
    if (sizeWrong()) return;
    if (st.E.name.v || logoImg) dropEmpty(emptyLines());
    var up = uploads(), vars = CFG.variants || {};
    say('Saving your design…');
    var pc = postcode();
    var url = this.getAttribute('href'), p = brief();
    p.Fitting = byHand() && !picked ? 'Please price it posted and fitted' + (pc ? ' at ' + pc : '') : fitMode === 'fitted' || !picked ? 'Please price it fitted' + (pc ? ' at ' + pc : '') : 'I will fit it myself';
    if (price()) p['Price shown online'] = priceSaid();
    pictures().then(function (pics) {
      VEFiles.toQuote({ variant: vars[Object.keys(vars)[0]], lines: VEFiles.lines(p), files: pics.concat(up), url: url,
        pic: (pics[0] || {}).url || '', fields: { 'q-v-make': [rideSaid(), st.reg].filter(Boolean).join(', '), 'q-v-colour': paintNow()[0], 'q-postcode': pc } });
    });
  });
  /* a link that opens this design on another phone or computer (all but the logo file, which is too big for a link) */
  function shareLink() { return location.origin + '/pages/van-designer#v=' + btoa(unescape(encodeURIComponent(JSON.stringify(memo())))); }
  /* phones: the share sheet (WhatsApp, email, photos); everything else: a download */
  function savePicture() {
    var say = (st.veh === 'trailer' ? 'My trailer: ' : 'My van: ') + design().n + (price() ? ', ' + priceSaid() : '') + '. Open it: ' + shareLink();
    var name = 'my-van-' + st.veh + '-' + st.design + '.jpg', data = now ? wholePic(now.v, now.q).toDataURL('image/jpeg', .9) : '', file = null; if (!data) return; if (!now) render();
    try { file = new File([dataBlob(data)], name, { type: 'image/jpeg' }); } catch (e) {}
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'My van design', text: say }).catch(function () {}); return; }
    var a = document.createElement('a'); a.download = name; a.href = data; a.click();
  }
  $('vd2-share').addEventListener('click', savePicture);
  /* the large pictures of the named kits, further down the page */
  document.querySelectorAll('.vd2-kit').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); openKit(a.getAttribute('data-kit'), ownVeh ? '' : a.getAttribute('data-on')); viewIdx = 0; goNear(null); syncRows(); syncVehicle(); syncDesign(); changed(true);
      root.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
      var c = dcard(st.design); if (c) c.focus({ preventScroll: true });
    });
  });
  /* an old message goes as soon as something changes */
  root.addEventListener('input', function () { msg.textContent = ''; }, true);
  root.addEventListener('click', function (e) { if (!e.target.closest('.vd2-buy')) msg.textContent = ''; }, true);
  VEFiles.reopen(function (f) {
    takeLogo(f['Logo file'], true);
    takeBadges(Object.keys(f).filter(function (k) { return k !== 'Logo file'; }).map(function (k) { return f[k]; }), true);
  });
  goNear(null); syncVehicle(); syncDesign(); syncRows();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { thumbs(); });
  changed(true);
  /* designs drawn in Illustrator (ve-vd2-art-*.svg): fetched once, redrawn when they arrive */
  V.VD2_DESIGNS.forEach(function (d) {
    if (/\.svg$/i.test(d.livery || '')) V.loadArt((CFG.base || '') + d.livery, d.livery).then(function () { changed(true); }, function () {});
  });
})(window.VED4);
