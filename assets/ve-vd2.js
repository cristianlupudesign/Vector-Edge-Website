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
    ['Roboto Slab', "'Roboto Slab',serif"], ['Permanent Marker', "'Permanent Marker',cursive"], ['Pacifico', "'Pacifico',cursive"]
  ];
  var ROLES = ['letter', 'accent', 'graphic', 'graphic2'];
  var LOGO_AT = [['', 'As the design has it'], ['lockup', 'Beside the name'], ['above', 'Above the name'], ['mark', 'In its own spot']];
  var FIT = { lat: 51.566309, lng: -0.415905, roadFactor: 1.35, r1: 11, r2: 28, r3: 72,
    bands: [{ name: 'Zone 1 · within ~30 min', price: 80 }, { name: 'Zone 2 · within ~1 hr', price: 110 }, { name: 'Zone 3 · within ~2 hrs', price: 140 }] };

  function $(id) { return document.getElementById(id); }
  function hexOf(n) { for (var i = 0; i < ORACAL.length; i++) if (ORACAL[i][0] === n) return ORACAL[i][1]; return '#000000'; }
  function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var root = $('vd2'), canvas = $('vd2-canvas'), msg = $('vd2-msg'), R;
  try { R = new V.Renderer(canvas); } catch (e) { root.querySelector('.v4-grid').classList.add('v4-hide'); $('vd2-nopic').classList.remove('v4-hide'); return; }   /* no 3D graphics: a way forward instead of an empty designer */
  /* the price and two buttons stay on one line: small phones get shorter words */
  var slim = matchMedia('(max-width: 389px)'); if (slim.addEventListener) slim.addEventListener('change', function () { updPrice(); });
  /* chosen or not, to the eye and to a screen reader */
  function pick(e, on) { e.classList.toggle('on', on); e.setAttribute('aria-pressed', !!on); }
  /* messages start with how urgent they are, in words ("Still to do:", "Fix this first:", "Check this:"). VEFiles.tell sets those in bold */
  function say(t) { VEFiles.tell(msg, t); }
  function note(e, t) { VEFiles.tell(e, t); e.classList.toggle('v4-hide', !t); }
  /* a phone short of memory can drop the picture: draw it again when it comes back */
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', function () { try { R = new V.Renderer(canvas); render(); } catch (e) {} });

  /* ---------- the one state ---------- */
  var st = { veh: 'medium-van', design: V.VD2_DESIGNS[0].k, paint: null, picks: {}, font: '', logoAt: '', reg: '', make: '', size: {}, many: 1, run: false, regs: '', regOff: null, logoLater: false, E: {} };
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
      ['veh', 'design', 'paint', 'picks', 'font', 'logoAt', 'logoOne', 'reg', 'make', 'fit', 'trade', 'own', 'size', 'many', 'run', 'regs', 'regOff', 'logoLater'].forEach(function (k) { if (saved[k] !== undefined) st[k] = saved[k]; });
      Object.keys(st.E).forEach(function (k) { if (saved.E && saved.E[k]) Object.assign(st.E[k], saved.E[k]); });
      (saved.badgeLogos || []).forEach(function (b) { var bi = new Image(), o = { name: b.name, data: b.data, img: bi }; bi.onload = function () { badges.push(o); syncBadges(); changed(true); }; bi.src = b.data; });
      if (saved.logo && saved.logo.data) { logoData = saved.logo.data; var im = new Image(); im.onload = function () { setLogo(im); logoName = saved.logo.name; syncLogo(); changed(true); }; im.src = saved.logo.data; }
    }
    if (begin) startFrom(begin);
  } catch (e) {}
  tidy();
  /* an old or half-copied link can name a van, design, colour or font we do not have: our first choice then, never an empty page */
  function tidy() {
    function known(l, v, k) { return l.some(function (x) { return x[k] === v; }); }
    function obj(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
    if (!known(V.VD2_VEHICLES, st.veh, 'k')) st.veh = 'medium-van';
    if (!known(V.VD2_DESIGNS, st.design, 'k')) st.design = V.VD2_DESIGNS[0].k;
    if (!known(FONTS, st.font, 1)) st.font = '';
    if (!known(LOGO_AT, st.logoAt, 0)) st.logoAt = '';
    if (!known(V.VD2_TRADES || [], st.trade, 'k')) delete st.trade;
    if (!(Array.isArray(st.paint) && /^#[0-9a-f]{6}$/i.test(st.paint[1]))) st.paint = null;
    st.picks = obj(st.picks); Object.keys(st.picks).forEach(function (r) { if (!known(ORACAL, st.picks[r], 0)) delete st.picks[r]; });
    ['reg', 'make', 'regs'].forEach(function (k) { if (typeof st[k] !== 'string') st[k] = ''; });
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
     themselves are kept too: "Put my own services back" */
  function startFrom(o) {
    var own = {}, ours = function (v) { return (V.VD2_TRADES || []).some(function (t) { return t.line === v || t.list === v; }); };
    setVeh(o.veh || st.veh);
    if (o.design) { st.design = o.design; st.picks = Object.assign({}, o.picks); st.font = st.logoAt = ''; st.trade = o.start; }   /* {start, veh} alone (the links to a trailer or a box van) only changes the vehicle */
    Object.keys(o.E || {}).forEach(function (k) {
      var x = st.E[k], n = o.E[k]; if (!x) return;
      if (n.v && x.v && x.v !== n.v && !ours(x.v)) own[k] = x.v;
      st.E[k] = Object.assign({}, x, n, { v: n.v || x.v });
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
  function paintNow() { return st.paint || VCOLOURS.filter(function (c) { return c[0] === (design().paint || 'White'); })[0] || VCOLOURS[0]; }
  /* contrast of two colours, 1 (same) to 21 (black on white) */
  function contrast(a, b) { var l = [a, b].map(function (h) { return rgb(h).map(function (v) { return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce(function (t, v, i) { return t + v * [.2126, .7152, .0722][i]; }, 0); }).sort(function (x, y) { return y - x; }); return (l[0] + .05) / (l[1] + .05); }
  /* a design's own lettering colour that would not show on the van colour the customer picked becomes
     white or black (stripes and icons only when they would vanish). Left alone: colours they picked
     themselves, and a name that sits on its own colour block */
  function roleName(D, r) {
    var c = D.cols[r], n = D.name || {}, block = n.block || n.pill, own = block && (block === r || n.role === r);
    var limit = r === 'letter' || (n.role === r && !block) ? 3 : 1.5;
    if (st.picks[r] || !st.paint || own || contrast(hexOf(c), st.paint[1]) >= limit) return st.picks[r] || c;
    return contrast('#FFFFFF', st.paint[1]) > contrast('#000000', st.paint[1]) ? 'White' : 'Black';
  }
  function stateFor(D) {
    var C = {};
    ROLES.forEach(function (r) { C[r] = hexOf(roleName(D, r)); });
    return { E: shown(), logo: logoNow(C.letter), badgeImgs: badges.map(function (b) { return b.img; }), logoAt: st.logoAt, font: st.font || D.font, C: C, reg: st.reg || st.many > 1 && regs()[0] || '' };
  }

  /* ---------- rendering ---------- */
  var VIEW_BY_ID = {}, imgCache = {};
  V.VIEWS.forEach(function (v) { VIEW_BY_ID[v.id] = v; });
  function load(src) { return new Promise(function (res, rej) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { res(im); }; im.onerror = rej; im.src = (CFG.base || '') + src; }); }
  var pics = {}, drawn = {};
  function pic(src) { return pics[src] || (pics[src] = load(src)); }
  function viewImages(v) {
    /* drawn here: a trailer or box van to the size it has now, the medium van without side windows once */
    if (v.draw) {
      if (!drawn[v.id] || drawn[v.id].stamp !== v.stamp) drawn[v.id] = { stamp: v.stamp, imgs: Promise.all(v.pics.map(pic)).then(function (l) { return v.draw(l); }) };
      return drawn[v.id].imgs;
    }
    if (!imgCache[v.id]) imgCache[v.id] = Promise.all([load(v.k), load(v.w), load(v.p)].concat(v.areas.map(function (a) { return load(a.mask); })))
      .then(function (l) { return { k: l[0], w: l[1], p: l[2], masks: l.slice(3) }; });
    return imgCache[v.id];
  }
  /* new sizes: the drawing engine still holds the pictures of the old ones */
  function drawOn(r, v, imgs, P, col) {
    if (imgs.stamp && r[v.id] !== imgs.stamp) {
      r[v.id] = imgs.stamp;
      ['k', 'w', 'p'].forEach(function (n) { r.texture(imgs[n], 'img:' + v[n]); });
      v.areas.forEach(function (a, i) { var m = r.meshes[v.id + ':' + i]; if (m) { [m.bp, m.bu, m.bi].forEach(function (b) { r.gl.deleteBuffer(b); }); delete r.meshes[v.id + ':' + i]; } });
    }
    r.draw(v, imgs, P, col);
  }
  function views() { return vehicle().views.map(function (id) { return VIEW_BY_ID[id]; }); }
  var viewIdx = 0, timer = null;
  function render() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var v = views()[viewIdx] || views()[0], D = design(), S = stateFor(D);
      root.classList.add('vd2-loading');
      var font = document.fonts.load('700 40px ' + S.font);   /* asked for together with the pictures, not after them */
      viewImages(v).then(function (imgs) {
        return font.then(function () {
          if (views()[viewIdx] !== v) return;
          var P = V.vd2Panels(D, S, vehicle().side);
          drawOn(R, v, imgs, P, rgb(paintNow()[1]));
          noteDropped(P.dropped || [], P.rearDropped);
          root.classList.remove('vd2-loading', 'vd2-wait');
          views().forEach(function (o) { viewImages(o); });   /* now the other angles, so their tabs are instant */
        });
      }).catch(function () { root.classList.remove('vd2-wait'); say('Not showing: the picture of the van did not load. Refresh the page.'); });
    }, 30);
  }

  /* what the chosen design has no room for on this vehicle's side (it still goes on the rear doors) */
  var NAMES = { qr: 'the QR code', badges: 'the accreditations', promo: 'the highlight badge', list: 'the services list', number: 'the number', services: 'the tagline' };
  var noSpot = null;   /* what found no room in the picture: [on the side, on the back (when we draw it)] */
  /* what they call the back of it */
  function backSays() { return /van|panel/.test(st.veh) && !vehicle().size ? 'the back doors' : 'the back'; }
  /* where the numbers are, next to the switch in step 06: never "in the picture" when they are not */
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
    var rear = views().some(function (v) { return /^Rear/.test(v.label); }) && !(back && d.some(function (k) { return back.indexOf(k) > -1; }));
    note(n, d.length ? 'Check this: no room on the side for ' + d.map(function (k) { return NAMES[k]; }).join(' or ') + ', so it goes on ' + backSays() + (rear ? '' : ' (you see it in the proof)') + '. Want it on the side? Untick something else in step 03.' : '');
  }

  /* design thumbnails: each design in sight drawn on THIS vehicle with THIS customer's content. The ones behind "Show all" wait: 29 at a time made typing slow */
  var thumbR = null, thumbTimer = null, thumbRun = 0;
  function thumbs() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(function () {
      if (root.classList.contains('vd2-wait')) return thumbs();   /* the big picture first */
      var run = ++thumbRun, v = views()[0], veh = vehicle();
      if (!thumbR) { try { var c = document.createElement('canvas'); c.width = 1500; c.height = 1000; thumbR = new V.Renderer(c); c.addEventListener('webglcontextlost', function () { thumbR = null; }); } catch (e) { return; } }
      viewImages(v).then(function (imgs) {
        var q = v.areas[0].quad, x0 = Math.max(0, q[0] - 40), x1 = Math.min(1500, q[2] + 40), y0 = Math.max(0, q[1] - 90), y1 = Math.min(1000, q[5] + 140);
        var list = V.VD2_DESIGNS.filter(function (d) { return !dcard(d.k).hidden; }), i = 0;
        (function next() {
          if (run !== thumbRun || i >= list.length) return;
          var D = list[i++], S = stateFor(D), card = dcard(D.k).querySelector('canvas');
          document.fonts.load('700 40px ' + S.font).then(function () {
            if (run !== thumbRun) return;
            var p = st.paint || VCOLOURS.filter(function (c) { return c[0] === (D.paint || 'White'); })[0];
            if (!thumbR) return thumbs();
            drawOn(thumbR, v, imgs, V.vd2Panels(D, S, veh.side, { scale: .16, sideOnly: true }), rgb(p[1]));
            if (card) { var g = card.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#EAEEF4'; g.fillRect(0, 0, card.width, card.height); g.globalCompositeOperation = 'multiply'; g.drawImage(thumbR.canvas, x0, y0, x1 - x0, y1 - y0, 0, 0, card.width, card.height); card.drawn = true; }
            setTimeout(next, 0);
          });
        })();
      });
    }, 500);
  }
  function changed(all) { save(); render(); noteRoom(design()); if (all) thumbs(); updPrice(); }

  /* ---------- 01 vehicle ---------- */
  var vwrap = $('vd2-vehicles'), vtabs = $('vd2-views');
  V.VD2_VEHICLES.forEach(function (x) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'v4-card ved-card'; c.setAttribute('data-k', x.k);
    c.innerHTML = '<span class="h">' + (x.card ? x.card[0] : x.n) + '</span><span class="s">' + (x.card ? x.card[1] : x.d) + '</span><span class="x">' + (x.from || x.price ? 'Kit from £' + (x.from || x.price) : 'Free mockup') + '</span>';
    c.addEventListener('click', function () { setVeh(x.k); $('vd2-reg').value = st.reg; if ($('vd2-regs')) $('vd2-regs').value = st.regs; viewIdx = 0; syncVehicle(); changed(true); });
    vwrap.appendChild(c);
  });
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
  function priceTo() { var v = vehicle(); return v.price ? V.SIZED[v.k].price.filter(function (p) { return v.size.w <= p[0]; })[0][0] : 0; }
  /* what the price is for, in words */
  function sizeFor(v) { return 'both sides' + (v.size.back === 'none' ? '' : v.k === 'box-van' ? ', the back' : ' and the back') + (v.k === 'box-van' ? ' and both cab doors' : ''); }
  function syncSize() {
    var v = vehicle(), z = v.size, d = V.SIZED[v.k], box = $('vd2-size'), row = $('vd2-size-backs'), bad = '';
    if (sizeVeh !== st.veh) { sizeVeh = st.veh; badSize = {}; }   /* another vehicle: its boxes show its own sizes */
    box.classList.toggle('v4-hide', !z); root.classList.toggle('vd2-sized', !!z); $('vd2-makel').textContent = z ? 'Make & model, if you like' : 'Make & model';
    $('vd2-make').placeholder = 'e.g. ' + (v.k === 'trailer' ? 'Ifor Williams box trailer' : z ? 'Ford Transit Luton 2021' : 'Ford Transit Custom 2021');
    var tow = v.k === 'trailer'; root.classList.toggle('vd2-tow', tow); root.classList.toggle('vd2-noreg', tow && !st.reg); root.classList.toggle('vd2-noregs', tow && !st.regs); if (!z) return;
    Object.keys(sizeIn).forEach(function (n) { if (document.activeElement !== sizeIn[n] && !badSize[n]) sizeIn[n].value = measured(n) ? z[n] : ''; sizeIn[n].placeholder = z[n]; sizeIn[n].classList.toggle('bad', !!badSize[n]); sizeIn[n].parentNode.classList.toggle('is-bad', !!badSize[n]); sizeIn[n].setAttribute('aria-invalid', !!badSize[n]); if (badSize[n] && !(z.back === 'none' && n.charAt(0) === 'b')) bad = badSize[n]; });
    if (row.getAttribute('data-k') !== st.veh) {
      row.innerHTML = ''; row.setAttribute('data-k', st.veh);
      d.backs.forEach(function (b) { var c = document.createElement('button'); c.type = 'button'; c.className = 'ved-chip'; c.textContent = b[1]; c.addEventListener('click', function () { setSizes({ back: b[0] }); }); row.appendChild(c); });
    }
    d.backs.forEach(function (b, i) { pick(row.children[i], b[0] === z.back); });
    $('vd2-size-back').classList.toggle('v4-hide', z.back === 'none');
    var eg = sizeEg('w', 'h');
    $('vd2-size-eg').textContent = eg && eg + 'Type yours if you know it.' + (priceTo() && !measured('w') ? ' This price is for a side up to ' + priceTo() + ' cm wide.' : '');
    $('vd2-size-bhint').textContent = (z.back === 'none' ? '' : sizeEg('bw', 'bh')) + { panel: '', doors: 'Both doors together. Nothing goes across the gap. ', shutter: 'We cut the letters at each slat. ', none: '' }[z.back] + (z.back === 'none' ? '' : 'Lamps, reflectors and the number plate stay clear.');
    var p = d.price, up = p.filter(function (x) { return z.w <= x[0]; })[0], line = $('vd2-size-line');
    VEFiles.tell(line, bad || (!v.price ? 'Over ' + V.SIZES.w[1] + ' cm wide or ' + V.SIZES.h[1] + ' cm high we look at a photo first. Get the free mockup: this design and your sizes go with it.' :
      'Kit £' + v.price + ': ' + sizeFor(v) + '.' + (p.length > 1 ? (up === p[0] ? ' Over ' + p[0][0] + ' cm wide: £' + p[1][1] + '.' : ' Up to ' + p[0][0] + ' cm wide: £' + p[0][1] + '.') : '')));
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
      b.addEventListener('click', function () { viewIdx = i; vtabs.querySelectorAll('.v4-vw').forEach(function (x) { pick(x, x === b); }); render(); });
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
  ['make', 'reg'].forEach(function (k) {
    var e = $('vd2-' + k); e.value = st[k] || '';
    e.addEventListener('input', function () { if (k === 'reg') e.value = e.value.toUpperCase(); st[k] = e.value.trim(); if (k === 'reg') render(); save(); });
  });

  /* ---------- 02 design ---------- */
  /* a design named after its code or number, with that line still switched off */
  function noteRoom(D) {
    var k = D.qrPanel && !st.E.qr.on ? 'QR code' : D.number && !st.E.number.on ? 'race or fleet number' : '';
    note($('vd2-room'), k ? 'Still to do: this design is built round your ' + k + '. Tick it in step 03 to see it.' : '');
  }
  var dwrap = $('vd2-designs'), more = $('vd2-all'), FEW = 6, all = false;
  function dcard(k) { return dwrap.querySelector('[data-k="' + k + '"]'); }
  V.VD2_DESIGNS.forEach(function (d) {
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'v4-card ved-card vd2-dcard'; c.setAttribute('data-k', d.k);
    c.innerHTML = '<canvas width="260" height="128" aria-hidden="true"></canvas><span class="h">' + d.n + '</span><span class="s">' + d.d + '</span>';
    c.addEventListener('click', function () { st.design = d.k; syncDesign(); changed(false); });
    dwrap.appendChild(c);
  });
  /* six of them to begin with, the chosen one always among them, and a button for the rest */
  function few() {
    var l = [].slice.call(dwrap.children), at = l.indexOf(dcard(st.design)), fresh = false;
    l.forEach(function (c, i) { c.hidden = !all && i !== at && i >= FEW - (at >= FEW ? 1 : 0); if (!c.hidden && !c.querySelector('canvas').drawn) fresh = true; });
    more.textContent = 'Show All ' + l.length + ' Designs'; more.classList.toggle('v4-hide', all || l.length <= FEW);
    if (fresh) thumbs();
  }
  more.addEventListener('click', function () {
    var was = [].filter.call(dwrap.children, function (c) { return c.hidden; })[0];
    all = true; few(); if (was) was.focus({ preventScroll: true });
  });
  function syncDesign() {
    dwrap.querySelectorAll('.v4-card').forEach(function (c) { pick(c, c.getAttribute('data-k') === st.design); }); few();
    buildPaint(); buildSlots();
    var D = design();
    noteRoom(D);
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
    cb.addEventListener('change', function () { st.E[e.k].on = st.E[e.k].asked = cb.checked; row.classList.toggle('off', !cb.checked); if (e.k === 'logo') syncLogo(); changed(true); });
    if (inp) {
      var said = row.querySelector('.vd2-gap');
      if (said) inp.addEventListener('change', function () { var t = gapSaid(e.k, inp.value); inp.value = address(e.k, inp.value); said.textContent = t; });
      inp.value = st.E[e.k].v || '';
      inp.addEventListener('input', function () {
        st.E[e.k].v = address(e.k, inp.value); if (said) said.textContent = '';
        /* typing into a switched-off line switches it back on */
        if (!st.E[e.k].on && st.E[e.k].v) { st.E[e.k].on = cb.checked = true; row.classList.remove('off'); }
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
  /* accreditation logos: up to 4, shown before any typed badges */
  function syncBadges() {
    var l = $('vd2-badge-list'); if (!l) return;
    l.innerHTML = badges.map(function (b, i) { return '<p class="ved-file"><span>' + esc(b.name) + '</span><button type="button" data-i="' + i + '" aria-label="Remove ' + esc(b.name) + '">Remove</button></p>'; }).join('');
    l.querySelectorAll('[data-i]').forEach(function (b) { b.addEventListener('click', function () { badges.splice(+b.getAttribute('data-i'), 1); syncBadges(); changed(true); }); });
  }
  $('vd2-badge-up').addEventListener('change', function () { takeBadges(Array.prototype.slice.call(this.files || [])); this.value = ''; });
  function turnOn(k) { var r = ewrap.querySelector('[data-k="' + k + '"]'); st.E[k].on = r.querySelector('input[type=checkbox]').checked = true; r.classList.remove('off'); }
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
    st.logoLater = logoNo.value === 'later'; st.E.logo.on = r.querySelector('input[type=checkbox]').checked = !none; r.classList.toggle('off', none); changed(true);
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

  /* ---------- start from your trade: open on a first visit, folded away once they picked one or came back ---------- */
  var tbox = $('vd2-trades');
  (V.VD2_TRADES || []).forEach(function (t, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'vd2-tile'; b.setAttribute('data-k', t.k);
    b.innerHTML = '<span class="p" style="background-image:url(' + (CFG.base || '') + 've-van-trades.svg);background-position:' + i * 100 / 7 + '% 0"></span><span class="n">' + t.n + '</span>';
    b.addEventListener('click', function () { var o = V.tradeStart(t); if (vehicle().size) o.veh = st.veh; startFrom(o); viewIdx = 0; syncRows(); syncVehicle(); syncDesign(); syncLogo(); foldTrades(false); changed(true); tradeSeen(); });
    $('vd2-tiles').appendChild(b);
  });
  function foldTrades(open) {
    tbox.classList.toggle('open', open); $('vd2-topen').setAttribute('aria-expanded', open);
    tradeLine();
  }
  $('vd2-topen').addEventListener('click', function () { foldTrades(!tbox.classList.contains('open')); });
  /* the tiles fold up under the thumb: bring the line that is left out from behind the picture (phone) or the menu */
  function tradeSeen() {
    var b = tbox.getBoundingClientRect(), s = root.querySelector('.v4-side').getBoundingClientRect(); if (!s.width) s = canvas.parentNode.getBoundingClientRect();   /* on a short screen only the picture itself is held */
    var low = s.left < b.right && s.right > b.left ? s.bottom + 8 : 110;
    if (b.top < low) window.scrollBy(0, b.top - low);
    $('vd2-topen').focus({ preventScroll: true });
  }
  /* the boxes under step 03, after something else than typing filled them */
  function syncRows() {
    V.ELEMENTS.forEach(function (e) {
      var r = ewrap.querySelector('[data-k="' + e.k + '"]'), i = r.querySelector('.vd2-eb input[type=text], .vd2-eb textarea');
      r.querySelector('input[type=checkbox]').checked = st.E[e.k].on; r.classList.toggle('off', !st.E[e.k].on);
      if (i) i.value = st.E[e.k].v || '';
    });
    first.value = nameInp.value; fsel.value = st.font || ''; logoAt.value = st.logoAt || '';
  }
  /* after a choice: the trade, and in words what the price buys as the van stands now */
  function tradeLine() {
    var t = (V.VD2_TRADES || []).filter(function (x) { return x.k === st.trade; })[0], open = tbox.classList.contains('open'), v = vehicle(), D = design(), l = [], where = v.size ? sizeFor(v) : 'both sides and the back';
    tbox.classList.toggle('v4-hide', !(V.VD2_TRADES || []).length);
    $('vd2-tname').textContent = t && !open ? 'Your trade: ' + t.n : 'Start from your trade';
    $('vd2-tgo').textContent = open ? 'Close' : t ? 'Change' : 'Show';
    tbox.querySelectorAll('.vd2-tile').forEach(function (b) { pick(b, b.getAttribute('data-k') === st.trade); });
    $('vd2-tmine').classList.toggle('v4-hide', open || !t || !st.own);
    if (open || !t) { $('vd2-tline').textContent = open ? 'It puts a design and a list of services on the van. Change anything after.' : ''; return; }
    V.ELEMENTS.forEach(function (e) {
      if (st.E[e.k].on) l.push(e.k === 'list' ? V.listItems({ E: st.E }).length + ' services' : e.k === 'name' || e.k === 'logo' ? 'your ' + e.k : e.k === 'qr' ? 'QR code' : e.n.toLowerCase());
    });
    if (D.stripe || D.livery) l.push('the stripes');
    $('vd2-tline').textContent = 'On the ' + v.n.toLowerCase() + ' now: ' + l.join(', ').replace(/, ([^,]*)$/, ' and $1') + '. ' + (!v.price ? 'Free mockup first, then a price.' : fitMode === 'fitted' && fitPriced && st.many < 2 ? '£' + price() + ' for all of it on ' + where + ', fitted.' : st.many > 1 ? (byHand() ? 'We price ' + st.many + ' together.' : '£' + deal().each + ' each for all of it on ' + where + ', ' + st.many + ' kits in the post.') : '£' + v.price + ' for all of it on ' + where + ', as a kit in the post.') + ' The services are examples: change them in step 03.';
  }
  $('vd2-tmine').addEventListener('click', function () { Object.keys(st.own || {}).forEach(function (k) { st.E[k].v = st.own[k]; st.E[k].on = true; }); st.own = null; syncRows(); changed(true); });

  /* ---------- 04 colours (by role, kept across designs) + font ---------- */
  /* a colour the customer picked that will not show: against the block when the name sits on one, else against the van */
  function weak(D, r) {
    var n = D.name || {}, block = n.block || n.pill, me = hexOf(roleName(D, r));
    if (!st.picks[r] && !(block && st.picks[block])) return '';
    if (block && r === (n.role || 'letter')) return contrast(me, hexOf(roleName(D, block))) < 2 ? 'the block behind it' : '';
    return contrast(me, paintNow()[1]) < (r === 'letter' ? 2 : 1.4) ? 'the van' : '';
  }
  function buildSlots() {
    var box = $('vd2-slots'), D = design();
    box.innerHTML = '';
    D.roles.forEach(function (r) {
      var cur = roleName(D, r[0]), d = document.createElement('div');
      d.className = 'v4-slot';
      d.innerHTML = '<p class="se-lab sl-name">' + r[1] + ' <span>· ' + cur + '</span></p>';
      var row = document.createElement('div'); row.className = 'ved-swatches v4-swrow';
      chips(row, ORACAL, function (c) { return c[0] === cur; }, function (c) { st.picks[r[0]] = c[0]; buildSlots(); syncLogo(); changed(true); });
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

  /* ---------- 05 fitting + price + cart ---------- */
  var fitMode = 'supply', fitCharge = 0, fitBand = '', fitPostcode = '', fitPriced = false, picked = false, fitFar = false, fitDrive = '', asked = false;
  function price() { return (vehicle().price || 0) + (fitMode === 'fitted' && fitPriced ? fitCharge : 0); }
  function updPrice() {
    var v = vehicle(), can = !!v.price, q = deal(), hand = byHand(), n = st.many;
    var wait = can && !hand && fitMode === 'fitted' && !fitPriced;   /* no postcode yet: the nearest zone's price, never the kit's under "fitted" */
    $('vd2-add').classList.toggle('v4-hide', !can || hand || wait && fitFar);
    $('vd2-kitnote').classList.toggle('v4-hide', !(can && picked && fitMode === 'supply'));
    if (fitMode === 'fitted' && fitPriced) setFit('ok', '<strong>' + esc(fitPostcode) + '</strong>: ' + fitDrive + (n > 1 ? '. We price fitting ' + n + ' ' + unit(n) + ' as one job.' : '. Graphics £' + v.price + ' + fitting £' + fitCharge + ' = <strong>£' + price() + ' fitted</strong>. You approve the proof first, then we agree a day.'));
    /* the yellow button follows what they chose: nothing yet or no price -> ask us; a choice with a price -> buy */
    var buy = can && !hand && picked && (fitMode === 'supply' || fitPriced);
    $('vd2-add').textContent = VEFiles.swapping() ? (slim.matches ? 'Save Change' : 'Save the Change') : fitMode === 'fitted' ? 'Buy It Fitted' : q ? 'Buy ' + n + ' Kits' : 'Buy the Kit';
    $('vd2-quote').textContent = !can ? 'Get a Free Mockup' : hand ? (fitMode === 'fitted' ? 'Ask for a Price' : 'Get a Fleet Price') : buy ? 'Ask Us First' : wait && fitFar ? 'Ask for a Price' : slim.matches ? 'Fitted Price' : 'Get a Fitted Price';
    $('vd2-add').classList.toggle('ghost', !buy); $('vd2-quote').classList.toggle('ghost', buy);
    $('vd2-pp').textContent = !can ? 'Free mockup' : hand ? (fitMode === 'fitted' ? 'Ask us' : 'Fleet price') : wait && fitFar ? 'Ask us' : '£' + ((q ? q.total : price()) + (wait ? FIT.bands[0].price : 0));
    $('vd2-pt').textContent = !can ? 'Quoted for your vehicle' : hand ? n + ' ' + unit(n) + (fitMode === 'fitted' ? ', fitted' : ' the same') : q ? n + ' kits, posted' : fitMode === 'fitted' ? (wait && !fitFar ? 'Fitted, from' : 'Fitted') : 'Kit, posted';
    tradeLine(); syncMany();
  }
  var fitRes = $('vd2-fitresult');
  function setFit(cls, html) { fitRes.className = 'vd2-fitresult ' + (cls ? cls + ' ved-note' + ({ err: ' is-error', warn: ' is-warn' }[cls] || '') : 'ved-sub'); fitRes.innerHTML = html; }
  function miles(aLat, aLng, bLat, bLng) {
    var tr = Math.PI / 180, dLat = (bLat - aLat) * tr, dLng = (bLng - aLng) * tr;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(aLat * tr) * Math.cos(bLat * tr) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * 3958.8 * Math.asin(Math.sqrt(h));
  }
  function mins(mi) { return mi <= FIT.r1 ? Math.max(10, Math.round(30 * mi / FIT.r1)) : mi <= FIT.r2 ? Math.round(30 + 30 * (mi - FIT.r1) / (FIT.r2 - FIT.r1)) : Math.round(60 + 60 * (mi - FIT.r2) / (FIT.r3 - FIT.r2)); }
  function drive(m) { if (m < 60) return 'about ' + Math.round(m / 5) * 5 + ' min away'; var h = Math.floor(m / 60), q = Math.round((m % 60) / 15) * 15; if (q === 60) { h++; q = 0; } return 'about ' + h + (q ? '¼½¾'.charAt(q / 15 - 1) : '') + ' hr' + (h > 1 || q ? 's' : '') + ' away'; }
  root.querySelectorAll('.vd2-fitopt').forEach(function (b) {
    b.addEventListener('click', function () {
      fitMode = b.getAttribute('data-fit'); picked = true; keepFit();
      root.querySelectorAll('.vd2-fitopt').forEach(function (x) { pick(x, x === b); });
      $('vd2-fitpc').classList.toggle('v4-hide', fitMode === 'supply');
      updPrice();
    });
  });
  function keepFit() { st.fit = { by: fitMode, at: fitPriced ? fitPostcode : '', band: fitBand, far: fitDrive }; save(); }
  if (st.fit) {
    var was = st.fit, band = FIT.bands.filter(function (b) { return b.name === was.band; })[0];
    if (was.at && band) { fitPostcode = $('vd2-postcode').value = was.at; fitBand = band.name; fitCharge = band.price; fitDrive = was.far; fitPriced = true; }
    root.querySelector('.vd2-fitopt[data-fit="' + (was.by === 'fitted' ? 'fitted' : 'supply') + '"]').click();
  }
  function checkPostcode() {
    var raw = ($('vd2-postcode').value || '').replace(/\s+/g, '').toUpperCase();
    var full = /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(raw), out = /^[A-Z]{1,2}\d[A-Z\d]?$/.test(raw);
    fitFar = false;
    if (!full && !out) { fitPriced = false; setFit('err', '<b>Check the postcode:</b> it doesn’t look like a UK one. Type all of it, for example <span class="ve-code">HA4 8NQ</span>.'); updPrice(); return; }
    setFit('', 'Checking…');
    fetch((full ? 'https://api.postcodes.io/postcodes/' : 'https://api.postcodes.io/outcodes/') + raw).then(function (r) { return r.json(); }).then(function (d) {
      if (d.status !== 200 || !d.result || d.result.latitude == null) { fitPriced = false; setFit('err', '<b>Check the postcode:</b> we couldn’t find it. Type it again.'); updPrice(); return; }
      fitPostcode = d.result.postcode || d.result.outcode + ' area';
      var mi = miles(FIT.lat, FIT.lng, d.result.latitude, d.result.longitude) * FIT.roadFactor, m = mins(mi), idx = mi <= FIT.r1 ? 0 : mi <= FIT.r2 ? 1 : mi <= FIT.r3 ? 2 : 3;
      if (idx === 3) { fitPriced = false; fitFar = true; setFit('warn', '<b>Too far to fit:</b> ' + esc(fitPostcode) + ' is further than we normally travel. Choose <strong>I fit it myself</strong>, or press the button below and we will tell you what we can do.'); updPrice(); return; }
      var b = FIT.bands[idx]; fitBand = b.name; fitCharge = b.price; fitPriced = true; fitDrive = drive(m); keepFit();
      updPrice();
    }).catch(function () { fitPriced = false; setFit('err', '<b>Not checked:</b> the postcode search is not answering. Message us your postcode and we’ll confirm the price.'); updPrice(); });
  }
  $('vd2-pccheck').addEventListener('click', checkPostcode);
  $('vd2-postcode').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); checkPostcode(); } });
  $('vd2-postcode').addEventListener('input', function () { this.value = this.value.toUpperCase(); if (fitPriced || fitFar) { fitPriced = fitFar = false; setFit('', '<b>Still to do:</b> press Check for the new fitting price.'); updPrice(); } });

  /* the logo restored from a previous visit only exists as a data URL */
  function dataBlob(d) {
    var p = d.split(','), type = (p[0].match(/:(.*?);/) || [])[1] || 'image/png', b = atob(p[1]), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new Blob([u], { type: type });
  }
  /* ---------- 06 several vans the same ---------- */
  /* Kits in the post only. From three, 10% off each, as the shop promises on its price list: rounded down to the whole pound, so it is
     never less than 10%. The order product has fixed totals only, so these go on the price-each lines the other designers use
     (ve-piece.js): £170 x 3. Over £1,000, and fitting, we price by hand */
  function unit(n) { return ({ car: 'car', pickup: 'pickup', suv: '4x4', trailer: 'trailer' }[st.veh] || 'van') + (n > 1 ? 's' : ''); }
  function pounds(n) { return '£' + String(n).replace(/(\d)(\d{3})$/, '$1,$2'); }
  function deal() {
    var b = vehicle().price;
    return st.many > 1 && b && window.VEPiece ? VEPiece.quote(function (n) { return n * (n > 2 ? Math.floor(b * 9 / 10) : b); }, st.many) : null;
  }
  function byHand() { var q = deal(); return st.many > 1 && !!vehicle().price && (fitMode === 'fitted' || !q || !q.variant); }
  function priceSaid() {
    var q = deal();
    return q ? pounds(q.total) + ' for ' + st.many + ' kits, posted' + (q.variant ? '' : ' (over £1,000, so we price it)') : '£' + price() + (fitPriced && fitMode === 'fitted' ? ' fitted' : ' for the kit, posted');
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
    var n = st.many, q = deal(), b = vehicle().price, num = st.E.number, go = st.run && num.on && !!num.v, l = counts() ? numbers() : null, r = regs(), from = $('vd2-run-from'), note = $('vd2-regs-note');
    $('vd2-many-q').textContent = 'How many ' + unit(2) + ' like this?';
    $('vd2-many').querySelectorAll('button').forEach(function (x, i) { pick(x, i + 1 === n); });
    $('vd2-many-line').textContent = n < 2 ? 'Three or more the same, posted: 10% off each.' : !b ? 'We price the ' + n + ' together, with your free mockup.' :
      fitMode === 'fitted' ? 'Fitting ' + n + ' ' + unit(n) + ' is one job, so we price it by hand: press Ask us for a price.' + (q && q.variant ? ' Or take the kits by post: ' + pounds(q.total) + ' for ' + n + '.' : '') :
      !q || !q.variant ? n + ' kits at £' + (q ? q.each : b) + ' come to ' + pounds(q ? q.total : b * n) + '. Over £1,000 we price it with you: press Get a fleet price.' :
      n + ' kits at £' + q.each + ', posted: ' + pounds(q.total) + '.' + (n > 2 ? ' One alone is £' + b + '.' : ' From three the same, 10% off each.');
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
    var D = design(), S = stateFor(D), v = vehicle(), rear = 'rear-' + v.side, sz = V.END_PANELS[rear] && V.PANELS[rear];
    return [V.composeSide(D, S, V.SIDES[v.side]).dropped, sz && V.composeEnd(D, S, 'rear', sz[0], sz[1], rear).dropped];
  }
  /* where the number goes: as drawn, or on the back doors when the side has no room for it */
  function numberAt(no) {
    var back = no[1] && no[1].indexOf('number') < 0;
    return no[0].indexOf('number') < 0 ? ', on both sides' + (back ? ' and ' + backSays() : '') : back || !vehicle().size ? ', on ' + backSays() : ', no room at this size';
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
    p['Make & model'] = st.make; p['Registration'] = p['Registrations'] ? '' : st.reg;
    V.ELEMENTS.forEach(function (e) {
      if (e.k === 'logo' || e.k === 'number' && st.many > 1) return;
      var x = st.E[e.k];
      if (x.on && (x.v || e.k !== 'badges' || !badges.length)) p[e.n] = (e.k === 'social' ? '@' + (x.v || '(not filled in)').replace(/^@/, '') + ' on ' + x.p.map(function (k) { return V.SOCIALS.filter(function (s) { return s[0] === k; })[0][1]; }).join(', ') : x.v || '(not filled in)');
    });
    if (st.E.qr.on && !st.E.qr.v) p[V.ELEMENTS.filter(function (e) { return e.k === 'qr'; })[0].n] = 'Opens ' + V.qrLink({ E: st.E });
    if (st.many < 2 && st.E.number.on && st.E.number.v) p[named(['number'])] += at;
    if (!v.size) p['On ' + backSays() + ' only'] = named(no[0].filter(function (k) { return k !== 'number'; }));
    if (st.E.badges.on && badges.length) p['Accreditation logos'] = badges.map(function (b) { return b.name; }).join(', ');
    p['Left off'] = V.ELEMENTS.filter(function (e) { return !st.E[e.k].on; }).map(function (e) { return e.n; }).join(', ');
    p['No room at this size, left off'] = named(off);
    p['Logo'] = !st.E.logo.on ? (logoName ? 'No logo' : 'none, leave it out') : logoName ? logoName + ' · ' + (LOGO_AT.filter(function (o) { return o[0] === st.logoAt; })[0][1]).toLowerCase() + (logoOff() ? ' · plain background taken off' : '') + (st.logoOne ? ' · in one colour, ' + roleName(D, 'letter') : '') : st.logoLater ? 'customer sends it later' : mark() !== V.MARKS.badge ? 'none sent, ' + mark().say[1] + ' as in the picture' : st.E.name.v ? 'none sent, ' + (/\d/.test(V.markLetter(st)) ? 'number ' : 'letter ') + V.markLetter(st) + ' ' + mark().say[1] + ' as in the picture' : 'none sent';
    /* Oracal 651 has no fluorescent colours: those are on a line of their own */
    [['Vinyl colours (Oracal 651)', false], ['Fluorescent vinyl', true]].forEach(function (l) { p[l[0]] = D.roles.filter(function (r) { return /^Fluor/.test(roleName(D, r[0])) === l[1]; }).map(function (r) { return r[1] + ': ' + roleName(D, r[0]); }).join('; '); });
    p['Name size on the side'] = st.E.name.on ? nameSize() + (guess ? ', at the example size' : '') : '';
    p['Lettering font'] = st.font ? (fsel.options[fsel.selectedIndex] || {}).textContent : 'As designed';
    return p;
  }
  /* a JPG of every side, exactly as the customer saw it, for the order and for the quote */
  function pictures() {
    return Promise.all(views().map(function (v) { return viewImages(v).then(function (imgs) { return [v, imgs]; }); })).then(function (l) {
      var D = design(), P = V.vd2Panels(D, stateFor(D), vehicle().side), was = views()[viewIdx], pics = l.map(function (x, i) {
        drawOn(R, x[0], x[1], P, rgb(paintNow()[1]));
        var u = canvas.toDataURL('image/jpeg', .85);
        return { label: 'Design picture ' + (i + 1), file: dataBlob(u), name: 'design-' + (i + 1) + '.jpg', url: u };
      });
      if (was) render();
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
  function emptyLines() { return V.ELEMENTS.filter(function (e) { return e.k !== 'logo' && (e.k !== 'qr' || !st.E.web.v) && st.E[e.k].on && !st.E[e.k].v && !(e.k === 'badges' && badges.length); }); }
  /* our sample words leave the van once the customer has typed two lines of their own. A line they switched on
     themselves keeps its sample, so they see where it goes; the QR code stays, it is a picture */
  function shown() {
    var E = st.E;
    if (V.ELEMENTS.filter(function (e) { return E[e.k].v && !(st.run && e.k === 'number'); }).length < 2) return E;
    E = Object.assign({}, E);
    emptyLines().forEach(function (e) { if (e.k !== 'qr' && !E[e.k].asked) E[e.k] = Object.assign({}, E[e.k], { on: false }); });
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
    if (!st.make && !st.reg && !vehicle().size && !(st.many > 1 && regs().length)) return ['Still to do: add your make and model, or just your registration, so we cut it to fit.', $('vd2-make')];
    if (fitMode === 'fitted' && !fitPriced) return ['Still to do: type your postcode and press Check for the fitted price, or choose I fit it myself.', $('vd2-postcode')];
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
    var q = deal(), total = q ? q.total : price(), id = byHand() ? null : q ? q.variant : (CFG.variants || {})[total];
    if (!id) { say('Not on sale online yet: send us this design and we’ll price it.'); return; }
    /* first on the list, so the cart shows it without "See all the details": a visit or a parcel */
    var p = Object.assign({ Fitting: fitMode === 'fitted' ? 'Fitted by us at ' + fitPostcode + ' (' + fitBand + ', +£' + fitCharge + ')' : 'Kit posted to you, you fit it' }, brief());
    p['Designer price'] = '£' + total;
    if (q) p = Object.assign({ Product: (st.veh === 'trailer' ? 'Trailer' : 'Van') + ' graphics kit' }, p, { 'Unit price': '£' + q.each.toFixed(2), 'Price': '£' + total.toFixed(2), _editor: 'van' });   /* what the cart and the workshop read on a price-each line */
    var up = uploads(), mine = {};
    up.forEach(function (f) { mine[f.label] = f.file; });
    p._design = VEFiles.hold('van', memo(), mine, function () { return VEPics.shrink(canvas, canvas.width, canvas.height); });   /* the van in the cart, not a stock picture */
    btn.disabled = true; say(VEFiles.swapping() ? 'Saving…' : 'Adding to cart…');
    /* Shopify stores the uploaded files and puts their links on the order line */
    pictures().then(function (pics) {
      return fetch('/cart/add.js', { method: 'POST', body: VEFiles.form(id, p, up.concat(pics), q ? q.qty : 1), headers: { Accept: 'application/json' } });
    }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.description || 'Cart error'); });
      say('Done. Taking you to the cart…');
      return VEFiles.toCart();
    }).catch(function (e) { btn.disabled = false; say('Not in your cart yet: ' + VEFiles.sorry(e)); });
  });
  $('vd2-quote').addEventListener('click', function (e) {
    e.preventDefault();
    /* most postcodes are priced on this page: show where, once. The next press sends us the design */
    if (vehicle().price && !asked && !fitPriced && !(byHand() && fitMode !== 'fitted') && !(picked && fitMode === 'supply') && !$('vd2-postcode').value.trim()) {
      asked = true; root.querySelector('.vd2-fitopt[data-fit="fitted"]').click();
      $('vd2-postcode').scrollIntoView({ block: 'center' }); $('vd2-postcode').focus({ preventScroll: true });
      say(st.many > 1 ? 'Still to do: type your postcode, so we can price fitting ' + st.many + ' ' + unit(2) + '. Then press again to send us the design.' : 'Still to do: type your postcode and press Check, and the fitted price shows here. Or press again to send us the design.'); return;
    }
    if (sizeWrong()) return;
    if (st.E.name.v || logoImg) dropEmpty(emptyLines());
    var up = uploads(), vars = CFG.variants || {};
    say('Saving your design…');
    var pc = fitPostcode || $('vd2-postcode').value.trim().toUpperCase();
    var url = this.getAttribute('href'), p = brief(), pic = canvas.toDataURL('image/jpeg', .7);
    p.Fitting = byHand() && !picked ? 'Please price it posted and fitted' + (pc ? ' at ' + pc : '') : fitMode === 'fitted' || !picked ? 'Please price it fitted' + (pc ? ' at ' + pc : '') : 'I will fit it myself';
    if (vehicle().price) p['Price shown online'] = priceSaid();
    pictures().then(function (pics) {
      VEFiles.toQuote({ variant: vars[Object.keys(vars)[0]], lines: VEFiles.lines(p), files: pics.concat(up), url: url,
        pic: (pics[0] || {}).url || pic, fields: { 'q-v-make': st.make || st.reg, 'q-v-colour': paintNow()[0], 'q-postcode': pc } });
    });
  });
  /* a link that opens this design on another phone or computer (all but the logo file, which is too big for a link) */
  function shareLink() { return location.origin + '/pages/van-designer#v=' + btoa(unescape(encodeURIComponent(JSON.stringify(memo())))); }
  /* phones: the share sheet (WhatsApp, email, photos); everything else: a download */
  function savePicture() {
    var say = (st.veh === 'trailer' ? 'My trailer: ' : 'My van: ') + design().n + (vehicle().price ? ', ' + priceSaid() : '') + '. Open it: ' + shareLink();
    var name = 'my-van-' + st.veh + '-' + st.design + '.jpg', data = canvas.toDataURL('image/jpeg', .9), file = null;
    try { file = new File([dataBlob(data)], name, { type: 'image/jpeg' }); } catch (e) {}
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'My van design', text: say }).catch(function () {}); return; }
    var a = document.createElement('a'); a.download = name; a.href = data; a.click();
  }
  $('vd2-share').addEventListener('click', savePicture);
  /* an old message goes as soon as something changes */
  root.addEventListener('input', function () { msg.textContent = ''; }, true);
  root.addEventListener('click', function (e) { if (!e.target.closest('.vd2-buy')) msg.textContent = ''; }, true);
  /* tap the picture to look closer, tap again to go back */
  canvas.addEventListener('click', function (e) {
    var r = canvas.parentNode.getBoundingClientRect(), big = root.classList.toggle('vd2-close');
    $('vd2-tip').textContent = big ? 'Press again to go back' : 'Press the van to look closer';
    canvas.style.transformOrigin = big ? (e.clientX - r.left) / r.width * 100 + '% ' + (e.clientY - r.top) / r.height * 100 + '%' : '';
  });

  VEFiles.reopen(function (f) {
    takeLogo(f['Logo file'], true);
    takeBadges(Object.keys(f).filter(function (k) { return k !== 'Logo file'; }).map(function (k) { return f[k]; }), true);
  });
  syncVehicle(); syncDesign(); syncLogo(); foldTrades(!saved && !begin);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { thumbs(); });
  changed(true);
  /* designs drawn in Illustrator (ve-vd2-art-*.svg): fetched once, redrawn when they arrive */
  V.VD2_DESIGNS.forEach(function (d) {
    if (/\.svg$/i.test(d.livery || '')) V.loadArt((CFG.base || '') + d.livery, d.livery).then(function () { changed(true); }, function () {});
  });
})(window.VED4);
