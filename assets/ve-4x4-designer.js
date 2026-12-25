/* ============================================================
   VECTOR EDGE - 4x4 DESIGNER: PAGE
   Vehicles (VED4.VEHICLES): the Defender with seven camera views, and small / medium / large van
   (side view each) as alternate shapes. 23 designs. Used by Vector Edge and Speed Army.
   Needs ve-4x4-views.js, ve-4x4-render.js, ve-4x4-designs.js first, and VED4.BASE (asset url
   prefix) set by the snippet. Markup: snippets/ve-4x4-ui.liquid (both themes).
   ============================================================ */
(function (V) {
  var ORACAL = [
    ['White', '#FFFFFF'], ['Golden Yellow', '#F6A800'], ['Yellow', '#FFCC00'], ['Brimstone Yellow', '#E6DC32'],
    ['Dark Red', '#8C1D20'], ['Red', '#CC2229'], ['Orange Red', '#E2472C'], ['Orange', '#F5731A'],
    ['Purple', '#38197B'], ['Violet', '#6C2B84'], ['Pink', '#D42F87'], ['Light Pink', '#F49AC1'],
    ['Dark Blue', '#152F63'], ['Brilliant Blue', '#1B57A5'], ['Blue', '#14477D'], ['Light Blue', '#1F9CD9'],
    ['Dark Green', '#0C4E37'], ['Green', '#0B8457'], ['Yellow Green', '#33A457'], ['Lime Green', '#7CBB45'],
    ['Black', '#121215'], ['Dark Grey', '#4B4B4D'], ['Grey', '#86888A'], ['Silver', '#C6C7C9'],
    ['Gold', '#C2963D'], ['Copper', '#AD6A2F'], ['Fluor. Yellow', '#E8F73C'], ['Fluor. Orange', '#FF9B21']
  ];
  /* vehicle (base) colours: the common UK van / 4x4 paints, plus a custom picker in buildPaint */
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
  var FIELDS = ['name', 'services', 'phone', 'web', 'email', 'num', 'insta', 'fb', 'tiktok', 'reg'];
  function hexOf(name) { for (var i = 0; i < ORACAL.length; i++) if (ORACAL[i][0] === name) return ORACAL[i][1]; return '#000000'; }
  function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function $(id) { return document.getElementById(id); }

  var root = $('v4'), canvas = $('v4-canvas'), msg = $('v4-msg');
  var R;
  try { R = new V.Renderer(canvas); } catch (e) { msg.textContent = 'Your browser cannot show the 3D preview (WebGL is off).'; return; }
  var sel = V.DESIGNS[0], viewIdx = 0, paint = VCOLOURS[0], paintPicked = false, fontValue = '', logoImg = null, logoName = '', logoFile = null;
  var picks = {};            /* design key -> [oracal name per colour slot] */
  var imgCache = {};

  function load(src) {
    return new Promise(function (res, rej) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { res(im); }; im.onerror = rej; im.src = V.BASE + src; });
  }
  function viewImages(v) {
    if (!imgCache[v.id]) imgCache[v.id] = Promise.all([load(v.k), load(v.w), load(v.p)].concat(v.areas.map(function (a) { return load(a.mask); })))
      .then(function (l) { return { k: l[0], w: l[1], p: l[2], masks: l.slice(3) }; });
    return imgCache[v.id];
  }
  function state() {
    var S = { font: fontValue || sel.font, logo: logoImg, col: (picks[sel.k] || sel.cols.map(function (c) { return c[1]; })).map(hexOf) };
    FIELDS.forEach(function (f) { var e = $('v4-' + f); S[f] = e ? e.value.trim() : ''; });
    return S;
  }
  var VIEW_BY_ID = {};
  V.VIEWS.forEach(function (v) { VIEW_BY_ID[v.id] = v; });
  var veh = V.VEHICLES[0];
  function views() { return veh.views.map(function (id) { return VIEW_BY_ID[id]; }); }
  var timer = null;
  function render() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var v = views()[viewIdx];
      root.classList.add('v4-loading');
      viewImages(v).then(function (imgs) {
        if (views()[viewIdx] !== v) return;
        var S = state();
        return document.fonts.load('700 40px ' + S.font).then(function () {
          R.draw(v, imgs, V.buildPanels(sel, S, veh.k), rgb(paint[1]));
          root.classList.remove('v4-loading');
        });
      }).catch(function () { msg.textContent = 'The preview images did not load — please refresh.'; });
    }, 30);
  }

  /* ---------- views ---------- */
  var vtabs = $('v4-views');
  function buildTabs() {
    vtabs.innerHTML = '';
    var list = views();
    vtabs.classList.toggle('v4-hide', list.length < 2);
    list.forEach(function (v, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'v4-vw' + (i === viewIdx ? ' on' : ''); b.textContent = v.label;
      b.addEventListener('click', function () {
        viewIdx = i;
        vtabs.querySelectorAll('.v4-vw').forEach(function (x) { x.classList.toggle('on', x === b); });
        render();
        /* fetch the next view in the background so tabbing feels instant */
        if (list[i + 1]) viewImages(list[i + 1]);
      });
      vtabs.appendChild(b);
    });
  }

  /* ---------- vehicles ---------- */
  var vwrap = $('v4-vehicles');
  function selectVehicle(k) {
    veh = V.VEHICLES.filter(function (x) { return x.k === k; })[0] || V.VEHICLES[0];
    viewIdx = 0;
    vwrap.querySelectorAll('.v4-card').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-k') === veh.k); });
    buildTabs();
    render();
  }
  V.VEHICLES.forEach(function (x) {
    var c = document.createElement('div');
    c.className = 'v4-card'; c.setAttribute('data-k', x.k);
    c.innerHTML = '<span class="n">' + x.n + '</span><span class="d">' + x.d + '</span>';
    c.addEventListener('click', function () { selectVehicle(x.k); });
    vwrap.appendChild(c);
  });

  /* ---------- designs ---------- */
  var dwrap = $('v4-designs');
  function selectDesign(d) {
    sel = d;
    /* each layout shows on its own vehicle colour until the customer picks one */
    if (!paintPicked) { paint = VCOLOURS.filter(function (c) { return c[0] === (d.paint || 'White'); })[0] || VCOLOURS[0]; buildPaint(); }
    dwrap.querySelectorAll('.v4-card').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-k') === d.k); });
    root.querySelectorAll('.v4-f[data-f]').forEach(function (el) { el.classList.toggle('show', d.f.indexOf(el.getAttribute('data-f')) > -1); });
    buildSlots();
    render();
  }
  V.DESIGNS.forEach(function (d) {
    var c = document.createElement('div');
    c.className = 'v4-card'; c.setAttribute('data-k', d.k);
    c.innerHTML = '<span class="n">' + d.n + '</span><span class="d">' + d.d + '</span>';
    c.addEventListener('click', function () { selectDesign(d); });
    dwrap.appendChild(c);
  });

  /* ---------- colours ---------- */
  function chips(row, list, isOn, onPick) {
    row.innerHTML = '';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'v4-chip' + (isOn(c) ? ' on' : '');
      b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', c[0]);
      b.addEventListener('click', function () { onPick(c); });
      row.appendChild(b);
    });
  }
  function buildSlots() {
    var box = $('v4-slots'), cur = picks[sel.k] = picks[sel.k] || sel.cols.map(function (c) { return c[1]; });
    box.innerHTML = '';
    sel.cols.forEach(function (slot, i) {
      var d = document.createElement('div'); d.className = 'v4-slot';
      d.innerHTML = '<div class="sl-head"><span class="sl-cur" style="background:' + hexOf(cur[i]) + '"></span><span class="sl-name">' + slot[0] + ' · ' + cur[i] + '</span></div>';
      var row = document.createElement('div'); row.className = 'v4-swrow';
      chips(row, ORACAL, function (c) { return c[0] === cur[i]; }, function (c) { cur[i] = c[0]; buildSlots(); render(); });
      d.appendChild(row); box.appendChild(d);
    });
  }
  function buildPaint() {
    var row = $('v4-paint');
    chips(row, VCOLOURS, function (c) { return c === paint; }, function (c) { paint = c; paintPicked = true; buildPaint(); render(); });
    /* any other colour: the browser's own colour picker */
    var cu = document.createElement('label'), inp = document.createElement('input'), custom = VCOLOURS.indexOf(paint) < 0;
    cu.className = 'v4-chip v4-custom' + (custom ? ' on' : ''); cu.title = 'Any other colour';
    cu.style.background = custom ? paint[1] : 'conic-gradient(#e33,#ec3,#3c5,#39e,#a3e,#e33)';
    inp.type = 'color'; inp.value = custom ? paint[1] : '#3366aa';
    inp.addEventListener('input', function () { paint = ['Custom ' + inp.value.toUpperCase(), inp.value]; paintPicked = true; cu.style.background = inp.value; $('v4-paint-name').textContent = paint[0]; render(); });
    inp.addEventListener('change', function () { buildPaint(); });
    cu.appendChild(inp); row.appendChild(cu);
    var nm = $('v4-paint-name'); if (nm) nm.textContent = paint[0];
  }
  buildPaint();

  /* ---------- font, fields, logo ---------- */
  var fsel = $('v4-font');
  FONTS.forEach(function (f) { var o = document.createElement('option'); o.value = f[1]; o.textContent = f[0]; fsel.appendChild(o); });
  fsel.addEventListener('change', function () { fontValue = fsel.value; render(); });
  FIELDS.forEach(function (f) { var e = $('v4-' + f); if (e) e.addEventListener('input', render); });
  $('v4-reg').addEventListener('input', function () { this.value = this.value.toUpperCase(); });
  $('v4-logo').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    if (!/\.(png|svg|jpe?g)$/i.test(f.name)) { msg.textContent = 'PNG, SVG or JPG please.'; return; }
    var rd = new FileReader();
    rd.onload = function () {
      var im = new Image();
      im.onload = function () { logoImg = im; logoName = f.name; logoFile = f; $('v4-logo-name').textContent = f.name; $('v4-logo-clear').classList.remove('v4-hide'); render(); };
      im.src = rd.result;
    };
    rd.readAsDataURL(f);
  });
  $('v4-logo-clear').addEventListener('click', function () {
    logoImg = null; logoName = ''; logoFile = null; $('v4-logo').value = '';
    $('v4-logo-name').textContent = 'No logo yet — the design\'s own mark shows.';
    this.classList.add('v4-hide'); render();
  });

  /* ---------- save picture + quote ---------- */
  $('v4-save').addEventListener('click', function () {
    var a = document.createElement('a');
    a.download = (root.getAttribute('data-brand') || 'vehicle') + '-design-' + sel.k + '-' + views()[viewIdx].label.replace(/\W+/g, '-').toLowerCase() + '.jpg';
    a.href = canvas.toDataURL('image/jpeg', .9);
    a.click();
  });
  $('v4-quote').addEventListener('click', function () {
    var S = state(), cols = picks[sel.k] || sel.cols.map(function (c) { return c[1]; });
    var said = function (glow) { return sel.cols.map(function (c, i) { return /^Fluor/.test(cols[i]) === glow ? c[0] + ' ' + cols[i] : ''; }).filter(Boolean).join(', '); };
    var lines = ['Vehicle: ' + veh.n, 'Design: ' + sel.n, 'Vehicle colour: ' + paint[0],
      'Vinyl colours (Oracal 651): ' + said(false), 'Fluorescent vinyl (not in 651): ' + said(true),
      'Font: ' + (fsel.options[fsel.selectedIndex] || {}).textContent];
    lines = lines.filter(function (l) { return !/: $/.test(l); });
    FIELDS.forEach(function (f) { if (S[f]) lines.push(f + ': ' + S[f]); });
    var quote = this.getAttribute('data-quote') || '/pages/get-a-quote';
    if (window.VEFiles) return VEFiles.toQuote({ variant: root.getAttribute('data-file-variant'), lines: lines, files: logoFile ? [{ label: 'Logo file', file: logoFile, name: logoName }] : [], url: quote });
    if (logoName) lines.push('Logo file: ' + logoName + ' (please attach it to your reply)');
    var text = lines.join('\n');
    try { sessionStorage.setItem('ve-design-brief', text); } catch (e) {}
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
    window.location.href = quote;
  });

  buildTabs();
  selectVehicle(V.VEHICLES[0].k);
  selectDesign(sel);
})(window.VED4);
