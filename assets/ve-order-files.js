/* ============================================================
   VECTOR EDGE - CUSTOMER FILES ON EVERY ROUTE
   A file the customer uploads has to reach us however the design
   leaves the page. Cart: /cart/add.js only stores a file when it
   is posted as FormData (JSON can carry the file name, nothing
   more). Quote: Shopify's contact form cannot take an attachment,
   so the files go up on a throwaway cart line, the links come back
   and the line is removed. The quote page fills its message box
   from the brief saved here (sections/ve-quote.liquid).
   ============================================================ */
(function () {
  'use strict';
  var BRIEF = 've-design-brief';

  function json(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
  }
  /* cart line body: props = { name: value }, files = [{ label, file, name }], qty = pieces */
  function form(variant, props, files, qty) {
    var fd = new FormData();
    fd.append('id', variant); fd.append('quantity', qty || 1);
    Object.keys(props).forEach(function (k) { if (props[k] !== '' && props[k] != null) fd.append('properties[' + k + ']', props[k]); });
    (files || []).forEach(function (f) { if (f && f.file) fd.append('properties[' + f.label + ']', f.file, f.name || f.file.name || 'file'); });
    return fd;
  }
  /* the design as the customer checked it, a JPG to send with the order. Nothing when the browser can't: it may never stop an order */
  function shot(canvas) {
    try {
      var k = Math.min(1, 1200 / Math.max(canvas.width, canvas.height)), c = document.createElement('canvas'), x = c.getContext('2d'), i, b, a;
      c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
      x.fillStyle = '#00205C'; x.fillRect(0, 0, c.width, c.height);
      x.fillStyle = window.getComputedStyle(canvas.parentNode).backgroundColor; x.fillRect(0, 0, c.width, c.height);   /* the ground from the page: white letters on white would be an empty picture */
      x.drawImage(canvas, 0, 0, c.width, c.height);
      b = atob(c.toDataURL('image/jpeg', .85).split(',')[1]); a = new Uint8Array(b.length);
      for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
      return [{ label: 'Design picture', file: new Blob([a], { type: 'image/jpeg' }), name: 'design.jpg' }];
    } catch (e) { return []; }
  }
  /* resolves to { label: url }; {} when it can't, and the brief then asks for the file instead */
  function park(variant, files) {
    if (!variant || !files.length) return Promise.resolve({});
    return fetch('/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: form(variant, { _parked: Date.now() }, files) })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (line) {
        var links = line.properties || {};
        return line.key ? json('/cart/change.js', { id: line.key, quantity: 0 }).then(function () { return links; }, function () { return links; }) : links;
      })
      .catch(function () { return {}; });
  }
  function toQuote(o) {
    var files = (o.files || []).filter(function (f) { return f && f.file; });
    return park(o.variant, files).then(function (links) {
      var text = (o.lines || []).concat(files.map(function (f) {
        return f.label + ': ' + (links[f.label] || (f.name || f.file.name) + ' (please send us this file)');
      })).join('\n');
      try { sessionStorage.setItem(BRIEF, text); sessionStorage.setItem(BRIEF + '-fields', JSON.stringify(o.fields || {})); sessionStorage.setItem(BRIEF + '-pic', o.pic || ''); } catch (e) {}
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
      window.location.href = o.url || '/pages/get-a-quote';
    });
  }
  /* { name: value } as brief lines, leaving out private (_) and empty properties */
  function lines(props) {
    return Object.keys(props).filter(function (k) { return k.charAt(0) !== '_' && props[k] !== '' && props[k] != null; }).map(function (k) { return k + ': ' + props[k]; });
  }
  /* settings carried to the next design, in this tab only */
  function keep(k, o) { try { sessionStorage.setItem('ve-keep-' + k, JSON.stringify(o)); } catch (e) {} }
  function kept(k) { try { return JSON.parse(sessionStorage.getItem('ve-keep-' + k)) || {}; } catch (e) { return {}; } }
  /* "Change this design" in the cart. A design that goes in the cart stays in this browser under a short code, its file with it
     (ve-cart-pics.js), and the cart line carries the code (_design). ?design=<code> opens it again; with &swap=<cart line>, saving
     it takes the old line out. The shared designers do the same in ve-designer-core.js: same cupboard, same addresses. */
  var ask = new URLSearchParams(location.search), swap = ask.get('swap'), mine = null, holding = null;
  function designs() { try { return JSON.parse(localStorage.getItem('ve-designs') || '{}') || {}; } catch (e) { return {}; } }
  function hold(kind, s, file, pic) {   /* file = one file, or { name: file } for more. pic() = the design as a small picture, for the cart */
    var code = Date.now().toString(36), all = designs(), files = file instanceof Blob ? { file: file } : file && Object.keys(file).length ? file : null;
    try { VEPics.keep(pic(), code); } catch (e) {}   /* nothing here may ever stop an order */
    try {
      Object.keys(all).sort(function (a, b) { return all[b].at - all[a].at; }).slice(39).forEach(function (k) { delete all[k]; });
      all[code] = { key: kind, at: Date.now(), file: !!files, s: s };
      localStorage.setItem('ve-designs', JSON.stringify(all));
    } catch (e) {}
    holding = files ? VEPics.hold(code, files) : null;
    return code;
  }
  /* a refresh or Back empties the boxes. What they wrote waits in this tab, the file they picked in the browser's own cupboard under
     '!' and the editor ('!' sorts first: a full cupboard drops these before a file that was ordered) */
  var here = '', left = {};
  function leave(k, v) { left[k] = v; keep(here + '-left', left); }
  document.addEventListener('input', function (e) { if (here && e.target.matches('textarea, #se-fitpc, #se-fit-pc')) leave(e.target.id, e.target.value); }, true);
  document.addEventListener('click', function (e) { if (e.target.id === 've-rpe-clearlogo') leave('file'); }, true);
  ['change', 'drop'].forEach(function (t) {
    document.addEventListener(t, function (e) {
      var f = ((e.dataTransfer || e.target).files || [])[0];
      if (!here || !f || !f.size || f.size > 20 * 1024 * 1024 || !/\.(png|jpe?g|jfif|webp|svg|pdf|ai|eps)$/i.test(f.name) || !e.target.closest('.se-root, .ve-rpe-root')) return;
      leave('file', [f.name, f.size]); VEPics.hold('!' + here, { file: f });
    }, true);
  });
  /* what an editor starts from: the design asked for, else the last settings used in this tab. After a refresh or Back, what was changed since wins */
  function start(kind) {
    var d = designs()[ask.get('design')], nav = performance.getEntriesByType('navigation')[0] || {};
    here = kind; left = /^(reload|back_forward)$/.test(nav.type) || document.wasDiscarded ? kept(kind + '-left') : {}; keep(kind + '-left', left);
    mine = d && d.key === kind ? d : null; if (!mine) { swap = null; return kept(kind); }
    return nav.type === 'reload' || nav.type === 'back_forward' ? Object.assign({}, mine.s, kept(kind)) : mine.s;
  }
  /* once the editor is ready: say which design this is, and take(file) puts their own file (or files) back */
  function reopen(take) {
    var box = document.querySelector('.se-controls, .ve-rpe-controls, .vd2 .v4-controls'), p = document.createElement('p'), b = document.querySelector('.se-cart, .ve-rpe-addbtn');
    var was = left.file;
    Object.keys(left).forEach(function (id) { var e = document.getElementById(id); if (e && !e.value) { e.value = left[id]; e.dispatchEvent(new Event('input', { bubbles: true })); } });
    if (was) {
      if (mine) mine.file = false;   /* what they picked since wins over the file it was sold with */
      VEPics.held('!' + here).then(function (f) {
        if (f.file && f.file.name === was[0] && f.file.size === was[1]) return take(f.file);
        var n = document.createElement('p'); n.className = 'se-note'; n.setAttribute('role', 'status'); tell(n, 'Still to do: add ' + was[0] + ' again. It was lost when the page reloaded.');
        if (box) box.insertBefore(n, box.firstChild);
      });
    }
    if (!mine || !box) return;
    p.className = 'se-note ve-hello'; p.setAttribute('role', 'status');
    p.textContent = swap ? 'This is the design from your cart. Change what you need, then save it.' : 'Starting from your last design. Change what’s different and add it.';
    box.insertBefore(p, box.firstChild);
    if (swap && b && b.firstElementChild) b.firstElementChild.textContent = 'Save the Change';
    if (mine.file) VEPics.held(ask.get('design')).then(function (f) { if (Object.keys(f).length) take(f.file || f); else p.insertAdjacentHTML('beforeend', ' <b>Still to do:</b> add your file again.'); });
  }
  /* the design is in: on to the cart, once its file is safely kept. A changed design's old line goes first, and Back must not
     save over a line that has gone */
  function toCart() {
    return Promise.resolve(holding).then(function () { return swap && json('/cart/change.js', { id: swap, quantity: 0 }); }).catch(function () {}).then(function () {
      if (swap) try { history.replaceState(null, '', location.pathname); } catch (e) {}
      window.location.href = '/cart';
    });
  }
  /* "+£3.40": what picking v would do to the total. total() reads the editor's own state */
  function extra(state, k, v, total) {
    var was = state[k], now = total(), d;
    if (was === v) return '';
    state[k] = v; d = total() - now; state[k] = was;
    return worth(d);
  }
  function worth(d) { return Math.abs(d) < .005 ? 'Same price' : (d > 0 ? '+£' : '−£') + Math.abs(d).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, ''); }
  /* artwork on a plain background, with that background taken off from the edges inwards. The inside of an "O" stays, because it does
     not touch the edge; all = that goes too. null when the edge is not one colour (a photo), or is see-through already.
     { art, bg, white: the background is white, inside: share of the picture that is that colour but shut in, up: how much it was scaled down } */
  function cutout(img, all) {
    var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height, k = Math.min(1, 2000 / Math.max(sw, sh));
    var w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k)), c = document.createElement('canvas'), cx = c.getContext('2d');
    c.width = w; c.height = h; cx.drawImage(img, 0, 0, w, h);
    var id = cx.getImageData(0, 0, w, h), d = id.data, TOL = 42, i, x, y, p;
    var corners = [0, w - 1, (h - 1) * w, h * w - 1].map(function (n) { return n * 4; });
    var bg = [0, 1, 2].map(function (ch) { return corners.map(function (n) { return d[n + ch]; }).sort(function (a, b) { return a - b; }).slice(1, 3).reduce(function (a, b) { return a + b; }, 0) / 2; });
    var isBg = function (n) { var r = d[n] - bg[0], g = d[n + 1] - bg[1], b = d[n + 2] - bg[2]; return r * r + g * g + b * b < TOL * TOL; };
    var rim = [];
    for (x = 0; x < w; x++) rim.push(x, (h - 1) * w + x);
    for (y = 0; y < h; y++) rim.push(y * w, y * w + w - 1);
    if (rim.filter(function (n) { return isBg(n * 4) && d[n * 4 + 3] > 200; }).length / rim.length < 0.9) return null;
    var seen = new Uint8Array(w * h), stack = [], push = function (n) { if (!seen[n] && isBg(n * 4)) { seen[n] = 1; stack.push(n); } };
    rim.forEach(push);
    while (stack.length) { p = stack.pop(); x = p % w; if (x > 0) push(p - 1); if (x < w - 1) push(p + 1); if (p >= w) push(p - w); if (p < w * (h - 1)) push(p + w); }
    var minX = w, minY = h, maxX = -1, maxY = -1, shut = 0;
    for (i = 0; i < w * h; i++) {
      if (!seen[i] && isBg(i * 4)) { shut++; if (all) seen[i] = 1; }
      if (seen[i]) { d[i * 4 + 3] = 0; continue; }
      x = i % w; y = (i - x) / w;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    if (maxX < 0) return null;
    cx.putImageData(id, 0, 0);
    var pad = Math.max(4, Math.round(Math.max(maxX - minX, maxY - minY) * 0.02)), l = Math.max(0, minX - pad), t = Math.max(0, minY - pad), art = document.createElement('canvas');
    art.width = Math.min(w - l, maxX - minX + 1 + pad * 2); art.height = Math.min(h - t, maxY - minY + 1 + pad * 2);
    art.getContext('2d').drawImage(c, -l, -t);
    return { art: art, bg: 'rgb(' + bg.map(Math.round) + ')', white: Math.min(bg[0], bg[1], bg[2]) > 214, inside: shut / (w * h), up: 1 / k };
  }
  /* a logo in one colour. A picture or words on a coloured shape (an arrow in a disc, a name on a badge) would vanish into it, so they
     are left open, as a signwriter cuts them: a colour shut in by another turns the ink off, one shut in by that turns it on again. The
     fill inside an outline stays filled, and a glow or a photo is left as it is. img = the logo, ink = its silhouette, a canvas of the
     same shape, which is changed. The work is done on a copy 700 px long */
  function insides(img, ink) {
    var k = 700 / Math.max(ink.width, ink.height), w = Math.round(ink.width * k) + 6, h = Math.round(ink.height * k) + 6, n = w * h, near = [-1, 1, -w, w];
    var px = function (im) { var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; x.drawImage(im, 3, 3, w - 6, h - 6); return x.getImageData(0, 0, w, h); };
    var id = px(img), C = id.data, A = px(ink).data, at = new Uint8Array(n), deep = new Uint8Array(n), part = new Int32Array(n), q = new Int32Array(n), ref = new Float32Array(n * 4);
    var sum = [], all = 0, soft = 0, end = 0, i, m, t, lev;
    var apart = function (F, i, j) { i *= 4; j *= 4; var r = F[i] - C[j], g = F[i + 1] - C[j + 1], b = F[i + 2] - C[j + 2]; return r * r + g * g + b * b; };
    var pale = function (i) { i = A[i * 4 + 3]; return i > 40 && i < 215; };
    /* s and every pixel of its kind joined to it (kind 9 = all ink), left in q up to "end" */
    var piece = function (s, seen, v, kind) { end = 0; seen[s] = v; q[end++] = s; for (var a = 0; a < end; a++) for (var t = 0; t < 4; t++) { var j = q[a] + near[t]; if (!seen[j] && (kind > 8 ? at[j] : at[j] === kind)) { seen[j] = v; q[end++] = j; } } };
    /* at: 0 no ink, 1 not known yet, 2 the outer colour, 3 shut in by it, 4 shut in by that, and so on */
    for (i = 0; i < n; i++) if (A[i * 4 + 3] > 40) { at[i] = 1; all++; if (pale(i) && near.every(function (d) { return pale(i + d); })) soft++; }
    if (soft > all * .01) return ink;
    /* a few see-through dots are not the edge of anything */
    for (i = 0; i < n; i++) if (!at[i] && !part[i]) { piece(i, part, 1, 0); if (end < 60) while (end) at[q[--end]] = 1; }
    for (i = 0; i < n; i++) part[i] = 0;
    for (i = 0; i < n; i++) if (at[i] && !part[i]) piece(i, part, sum.push([0, 0, 0]), 9);
    for (lev = 2; lev < 7; lev++) {
      for (i = end = 0; i < n; i++) if (at[i] === 1 && near.some(function (d) { return at[i + d] !== 1; })) { q[end++] = i; deep[i] = 1; }
      if (!end) break;
      for (i = 0; i < end; i++) at[q[i]] = lev;
      /* in from the edge, through its soft pixels to the first flat one, then over all that is the same colour or slowly turns into another */
      for (var a = 0; a < end; a++) {
        var p = q[a], j;
        if (deep[p] && near.every(function (d) { return at[p + d] && apart(C, p, p + d) < 250; })) { deep[p] = 0; for (m = 0; m < 3; m++) ref[p * 4 + m] = C[p * 4 + m]; }
        for (t = 0; t < 4; t++) {
          j = p + near[t];
          if (at[j] !== 1 || (deep[p] ? deep[p] >= 3 + 2 * k : apart(ref, p, j) >= 1600)) continue;
          at[j] = lev; q[end++] = j;
          if (deep[p]) deep[j] = deep[p] + 1; else for (m = 0; m < 3; m++) ref[j * 4 + m] = ref[p * 4 + m] * .98 + C[j * 4 + m] * .02;
        }
      }
      /* what is left is another colour if its edge is sharp nearly all the way round. If not, it is a seam or shading */
      var seen = new Int8Array(n), edge, sharp;
      for (i = 0; i < n; i++) if (at[i] === 1 && !seen[i]) {
        piece(i, seen, 1, 1);
        for (m = edge = sharp = 0; m < end; m++) for (t = 0; t < 4; t++) if (at[q[m] + near[t]] === lev && at[q[m] - 3 * near[t]] === 1) { edge++; if (apart(C, q[m] + near[t], q[m] - 3 * near[t]) > 5000) sharp++; }
        if (end < 60 || sharp <= edge * .7) while (m) at[q[--m]] = lev;
      }
    }
    /* [outer colour, shut in, deeper] of the parts that have an inside: mostly fill with nothing in it = outlined letters */
    for (i = 0; i < n; i++) if (at[i]) sum[part[i] - 1][Math.min(2, at[i] - 2)]++;
    sum = sum.filter(function (z) { return z[1]; }).reduce(function (t, z) { return [t[0] + z[0], t[1] + z[1], t[2] + z[2]]; }, [0, 0, 0]);
    if (!sum[1] || (sum[1] > sum[0] && sum[2] < sum[1] * .05)) return ink;
    for (i = 0; i < n; i++) C[i * 4 + 3] = at[i] === 3 || at[i] === 5 ? 255 : 0;
    var c = document.createElement('canvas'), x = ink.getContext('2d'); c.width = w; c.height = h; c.getContext('2d').putImageData(id, 0, 0);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(c, 3, 3, w - 6, h - 6, 0, 0, ink.width, ink.height); x.globalCompositeOperation = 'source-over';
    return ink;
  }
  /* A message starts with how urgent it is, in words: "Still to do:", "Fix this first:", "Check this:", "Not added:". Those are set in bold,
     as the shared designers do (note() in ve-designer-core.js), so nobody has to know what a red line means */
  function tell(box, msg) {
    var m = /^[A-Z][a-z ]{4,22}:/.exec(msg), b;
    box.textContent = m ? msg.slice(m[0].length) : msg;
    if (m) { b = document.createElement('b'); b.textContent = m[0]; box.insertBefore(b, box.firstChild); }
  }
  /* why an order didn't go in, in words that help. It follows "Not in your cart yet: ". The shop's own reason is passed on; a lost connection or a broken reply only
     has the browser's, like "Failed to fetch" */
  function sorry(e) {
    return e instanceof TypeError || e instanceof SyntaxError || e.message === 'Cart error' ? 'check your connection, then press the button again. Your design is still here.' : String(e.message).replace(/\.$/, '') + '. Your design is still here.';
  }
  /* a see-through logo saved with empty space round it, without that space, so it fills the place it goes in. air = how much to leave,
     as a share of its longer side */
  function snug(img, air) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = 800 / Math.max(w, h), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), c = document.createElement('canvas'), x = c.getContext('2d'), l = W, t = H, r = 0, b = 0, d, i, q;
    c.width = W; c.height = H; x.drawImage(img, 0, 0, W, H); d = x.getImageData(0, 0, W, H).data;
    for (i = 0; i < W * H; i++) if (d[i * 4 + 3] > 20) { q = i % W; if (q < l) l = q; if (q > r) r = q; b = (i - q) / W; if (b < t) t = b; }
    if (l > r || (r - l + 1) * (b - t + 1) > .85 * W * H) return img;
    q = 1 + (air || 0) * Math.max(r - l, b - t); l = (l - q) / k; t = (t - q) / k; r = (r + q + 1) / k - l; b = (b + q + 1) / k - t;   /* from here r and b are its width and height */
    k = 1600 / Math.max(r, b); if (!/^data:image\/svg/.test(img.src)) k = Math.min(1, k);
    c.width = Math.max(1, Math.round(r * k)); c.height = Math.max(1, Math.round(b * k)); x.drawImage(img, -l * k, -t * k, w * k, h * k);   /* all of it, moved: asked for a piece of an SVG with no size of its own, a browser gives the wrong piece */
    return c;
  }
  /* the pay bar speaks for itself: what is missing, what went wrong and "added to your cart" are its first line, right above the button that was pressed */
  var payBar = document.querySelector('.ve-paybar, .ve-rpe-cart'), payBtn = payBar && payBar.querySelector('.se-cart, .ve-rpe-addbtn'), missing = null;
  if (payBar && document.querySelector('.se-flash')) payBar.insertBefore(document.querySelector('.se-flash'), payBar.firstChild);
  /* the button is an outline until nothing is missing, as in the shared designers. fn gives what is still missing, or nothing. It can always be pressed: then the editor says it */
  function ready(fn, btn) {
    missing = fn; payBtn = btn || payBtn; check();
    ['input', 'change', 'click', 'drop'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(check, 0); }); });
  }
  function check() { if (missing && payBtn) payBtn.setAttribute('aria-disabled', !!missing()); }
  /* the box the keyboard jumps to stops clear of the pay bar, however tall its message makes it, and on a phone clear of the picture held at the top. The stylesheet has a fixed distance until this has run */
  function clearOf() {
    var bar = document.querySelector('.ved-pricebar, .ve-paybar, .ve-rpe-cart'), pic = document.querySelector('.ved-stagecol, .se-canvas-area, .ve-rpe-previewcol'), page = document.documentElement.style, eye;
    if (!bar || !window.ResizeObserver) return;
    eye = new ResizeObserver(function () {
      page.scrollPaddingBottom = bar.offsetHeight + 20 + 'px';
      page.scrollPaddingTop = pic && pic.offsetWidth > .9 * window.innerWidth ? pic.offsetHeight + 12 + 'px' : '';
    });
    eye.observe(bar); if (pic) eye.observe(pic);
    /* a browser only shows the first line of a notes box, and nothing of the frame round a hidden file button: show all of it */
    document.addEventListener('focusin', function (e) {
      var t = e.target, box = t.type === 'file' ? t.closest('label') || t.parentNode : t.tagName === 'TEXTAREA' && t;
      if (box && t.matches(':focus-visible')) box.scrollIntoView({ block: 'nearest' });
    });
  }
  if (document.readyState === 'complete') clearOf(); else window.addEventListener('load', clearOf);
  /* a line is in the cart: go there, or stay and make another. o = { what, more, again } */
  function added(o) {
    if (swap) return toCart();
    var d = document.getElementById('ve-added') || document.createElement('div'), all = ['input', 'change', 'click'];
    d.id = 've-added'; d.className = 've-added'; d.tabIndex = -1; d.setAttribute('role', 'status');
    document.querySelectorAll('.se-flash').forEach(function (f) { f.className = 'se-flash'; });
    d.innerHTML = '<p><b>Added to your cart</b><span></span></p><a class="ved-btn ve-added-go" href="/cart">View Cart</a><button type="button" class="ved-btn ghost"></button>';
    d.querySelector('span').textContent = o.what.replace(/\.00$/, '');
    d.querySelector('button').textContent = o.more;
    d.querySelector('button').onclick = function () { d.remove(); left = {}; leave('file'); o.again(); var next = document.querySelector('.se-root input[type=file], .se-root input'); if (next) next.focus({ preventScroll: true }); };
    /* it takes the place of the price and the button; whoever goes on changing the design gets them back */
    (payBar || document.body).insertBefore(d, payBar && payBar.firstChild);
    function gone(e) { if (d.contains(e.target)) return; all.forEach(function (ev) { document.removeEventListener(ev, gone, true); }); d.remove(); }
    setTimeout(function () { all.forEach(function (ev) { document.addEventListener(ev, gone, true); }); }, 0);
    d.focus({ preventScroll: true });
    d.onkeydown = function (e) { if (e.key !== 'Escape') return; d.remove(); var b = document.querySelector('.se-cart, .ve-rpe-addbtn'); if (b) b.focus({ preventScroll: true }); };
    readCart();
    /* the number on the cart icon */
    fetch('/?section_id=cart-icon-bubble').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var n = new DOMParser().parseFromString(t, 'text/html').querySelector('.shopify-section'), b = document.getElementById('cart-icon-bubble');
      if (n && b) b.innerHTML = n.innerHTML;
    }).catch(function () {});
  }
  /* after Back the browser refills the boxes without telling the page, so the price and the order
     could differ from what is on the screen: tell it */
  window.addEventListener('pageshow', function () {
    var nav = performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type === 'navigate') return;
    document.querySelectorAll(':is(.se-root, .ve-rpe-root) :is(input:not([type=file]), select, textarea)').forEach(function (el) {
      if (el.type === 'checkbox' ? el.checked === el.defaultChecked : el.value === el.defaultValue) return;
      ['input', 'change'].forEach(function (t) { el.dispatchEvent(new Event(t, { bubbles: true })); });
    });
  });
  /* UK delivery. Keep these two the same as Settings > Shipping and delivery in Shopify. */
  var POST = 5.99, POST_FREE = 50, inCart = 0, shown = 0;
  function post(total) {
    shown = total; check();
    /* the pay bar says it too, as in the shared designers: a total on its own looks like all there is to pay */
    var bar = document.querySelector('.ve-paybar .se-summary, .ve-rpe-price');
    if (bar) bar.dataset.post = !total ? '' : total >= POST_FREE ? 'Free UK delivery' : total + inCart >= POST_FREE ? 'Free UK delivery with your cart' : inCart ? 'One £' + POST + ' delivery for your whole cart' : '£' + (total + POST).toFixed(2) + ' with UK delivery';
    if (!total) return 'UK delivery £' + POST + ', free on orders from £' + POST_FREE + '.';
    if (total >= POST_FREE) return 'Free UK delivery on this order.';
    if (total + inCart >= POST_FREE) return 'Free UK delivery with your cart.';
    return inCart ? 'One £' + POST + ' delivery for your whole cart. Free from £' + POST_FREE + '.' : '£' + (total + POST).toFixed(2) + ' with UK delivery. Free from £' + POST_FREE + '.';
  }
  /* what is in the cart already, so delivery is not counted twice */
  function readCart() {
    return fetch('/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
      inCart = c.items.reduce(function (t, i) { return i.key === swap ? t : t + i.final_line_price / 100; }, 0);
      var p = document.getElementById('se-post'); if (p) p.textContent = post(shown);
    }).catch(function () {});
  }
  readCart();
  /* an error message stays until the customer changes or taps something */
  function until(clear) {
    setTimeout(function () { ['input', 'change', 'click'].forEach(function (ev) { document.addEventListener(ev, clear, { capture: true, once: true }); }); }, 0);
  }
  /* "ask on WhatsApp" takes the details along, so nobody has to describe them again. A link can't carry a file, only its name */
  function whatsapp(lines) { return 'https://wa.me/447348580359?text=' + encodeURIComponent('Hi Vector Edge, I have a question about this:\n' + lines.join('\n').slice(0, 1200) + '\n\nMy question: '); }
  /* the bigger editors get the help line the shared designers have under their button (ve-designer-core.js) */
  var under = document.querySelector('.se-root .se-disclaimer, .ve-rpe-cart');
  if (under) {
    under.insertAdjacentHTML('afterend', '<p class="se-post se-ask">Stuck, or not sure what to pick? Call <a href="tel:+447348580359">07348 580 359</a> or <a href="https://wa.me/447348580359" target="_blank" rel="noopener">ask on WhatsApp</a>.</p>');
    under.nextElementSibling.lastElementChild.addEventListener('click', function () { this.href = whatsapp([document.querySelector('.se-headline, .ve-rpe-title').textContent.trim() + ', ' + document.querySelector('#se-total, #smt-total, #rp-total').textContent.trim()]); });
  }
  /* a small yellow label on a drawing. x is its left end, or its right end when right is set; u = canvas dots per screen dot */
  function badge(c, words, x, y, u, right) {
    var r = 12 * u, w;
    c.save(); c.font = '700 ' + Math.round(14 * u) + 'px "VE Zero Short", "Barlow Condensed", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    w = c.measureText(words).width + 2 * r; if (right) x = Math.max(4 * u, x - w);
    c.fillStyle = '#E5E521'; c.beginPath(); c.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); c.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); c.closePath(); c.fill();
    c.fillStyle = '#00205C'; c.fillText(words, x + r, y + r + u); c.restore();
  }
  window.VEFiles = { badge: badge, whatsapp: whatsapp, post: post, until: until, ready: ready, sorry: sorry, tell: tell, form: form, shot: shot, toQuote: toQuote, lines: lines, snug: snug, keep: keep, start: start, hold: hold, reopen: reopen, swapping: function () { return !!swap; }, toCart: toCart, extra: extra, worth: worth, cutout: cutout, insides: insides, added: added };
})();
