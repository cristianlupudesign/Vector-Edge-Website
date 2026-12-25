/* For people who don't use a mouse: tells screen readers which option is chosen and the new price, and keeps the way through the designers short on a keyboard. */
window.addEventListener('load', function () {
  var box = document.querySelector('.ved, .se-root, .ve-rpe-root'); if (!box) return;
  var OPT = '.se-preset, .se-fcard, .se-swatch-btn, button.se-tier, .smt-plat, .smt-tile, .smt-font, .smt-way, .rp-chip, .ve-rpe-swatch';
  /* the bigger editors: a step's question is read before its answers, and a box or a − / + says what it counts */
  function call(e, name) { if (e && name && !e.hasAttribute('aria-label') && !(e.labels && e.labels.length)) e.setAttribute('aria-label', name); }
  function names() {
    box.querySelectorAll('.se-block, .ve-rpe-block, .v4-step, .v4-swrow').forEach(function (g) {
      var row = g.matches('.v4-swrow'), l = row ? g.previousElementSibling : g.querySelector('.se-label, .ve-rpe-label, .v4-label'); if (!l || g.hasAttribute('role')) return;
      /* only the question: not the step's number, a running count or the colour chosen just now */
      var q = row ? l.textContent.split('\u00B7')[0] : [].map.call(l.childNodes, function (n) { return n.nodeType === 3 ? n.data : ''; }).join(' ');
      g.setAttribute('role', 'group'); g.setAttribute('aria-label', q.replace(/^[\s\/]+|\s+$/g, ''));
    });
    box.querySelectorAll('.se-qty-row, .rp-qty, .se-size-cell').forEach(function (r) {
      var b = r.querySelectorAll('button'), of = r.dataset.size ? ' ' + r.dataset.size : '';
      call(b[0], 'One fewer' + of); call(b[1], 'One more' + of); call(r.querySelector('input'), 'Quantity');
    });
    call(box.querySelector('#se-width-input'), 'Width in centimetres'); call(box.querySelector('#se-height-input'), 'Height in centimetres'); call(box.querySelector('#smt-headsel'), 'Lead word');
  }
  box.querySelectorAll('.ve-rpe-gate, #vd2-msg').forEach(function (e) { e.setAttribute('role', 'status'); });   /* what stops an order is said out loud */
  function mark() { names(); box.querySelectorAll(OPT).forEach(function (b) { var v = /(^|\s)(is-active|is-on|on)(\s|$)/.test(b.className) ? 'true' : 'false'; if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }); }
  new MutationObserver(mark).observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); mark();
  /* one Tab stop for each long row of choices (colours, fonts): the arrow keys move along it, Enter or Space picks */
  var ROW = '.ved-swatches, .ved-fonts', row = function (g) { return [].slice.call(g.querySelectorAll('button')); };
  function stops() {
    box.querySelectorAll(ROW).forEach(function (g) {
      var b = row(g), at = b.indexOf(document.activeElement);
      if (at < 0) at = Math.max(0, b.findIndex(function (x) { return x.getAttribute('aria-pressed') === 'true'; }));
      b.forEach(function (x, i) { var v = i === at ? '0' : '-1'; if (x.getAttribute('tabindex') !== v) x.setAttribute('tabindex', v); });
    });
  }
  box.addEventListener('keydown', function (e) {
    var g = e.target.closest(ROW), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], b, i;
    if (!g || !d || e.target.nodeName !== 'BUTTON') return;
    b = row(g); i = b.indexOf(e.target) + d; if (!b[i]) return;
    e.preventDefault(); b[i].focus(); stops();
  });
  new MutationObserver(stops).observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'tabindex'] }); stops();
  /* pressing a box that holds a number picks the number, so typing replaces it: 60 typed after a 10 made 1060 */
  box.addEventListener('focusin', function (e) {
    var b = e.target, had = b.value, pick = function () { if (b.value === had) b.select(); }; if (b.nodeName !== 'INPUT' || !/^[\d.,]{1,6}$/.test(b.value)) return;
    setTimeout(pick, 0); b.addEventListener('click', pick, { once: true });
  });
  var say = document.createElement('p'), price = box.querySelector('.ved-total, #se-total, .ve-rpe-price, #vd2-pp'), t;
  say.className = 'visually-hidden'; say.setAttribute('role', 'status'); box.appendChild(say);
  if (price) new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { say.textContent = 'Price now ' + price.textContent.trim(); }, 900); }).observe(price, { subtree: true, childList: true, characterData: true });
});

/* How many choices go side by side in the older editors (.se-root, .ve-rpe-root) and the van and 4x4 designers (.v4d). The longest name decides, so no button breaks its name
   over two lines, and rows come out full where they can. The shared designers do the same while they draw: tiles() in ve-designer-core.js. */
document.addEventListener('DOMContentLoaded', function () {
  var box = document.querySelector('.se-root, .ve-rpe-root, .ved.v4d, .v4d > .ved'); if (!box || !window.ResizeObserver) return;
  /* the group, the name inside a choice ('' = the choice's own words), room for what stands beside the name, the narrowest a choice may be */
  var KINDS = [['.se-size-chips, .smt-fonts, .rp-chips:not(.rp-opens)', '', 0, 72], ['.rp-opens', '', 28, 72], ['.se-fcards:not(.se-fcards-lam), .smt-mat', '.head', 0, 150], ['.se-fcards-lam', '.head', 0, 100], ['.se-tiers', 'b', 0, 108],
    ['.smt-plats:not(.vd2-plats)', '.nm', 54, 130], ['.smt-styles', 'span', 0, 130], ['.smt-ways', '', 0, 110], ['.ve-rpe-styles', '.rp-tname', 0, 100],
    ['.v4-cards, .vd2-fitmode', '.h', 0, 140], ['.vd2-tiles', '.n', 0, 90], ['.vd2-plats', '.nm', 31, 0], ['.vd2-backs', '', 0, 100]];
  var pen = document.createElement('canvas').getContext('2d'), seen = {}, all = [];
  function wide(e) {
    var c = getComputedStyle(e), t = e.textContent.trim(), f = c.fontStyle + ' ' + c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily, k;
    if (c.textTransform === 'uppercase') t = t.toUpperCase();
    k = f + '|' + t; if (!(k in seen)) { pen.font = f; seen[k] = Math.ceil(pen.measureText(t).width + t.length * (parseFloat(c.letterSpacing) || 0)); }
    return seen[k];
  }
  function perRow(n, need, room, gap) {
    var most = Math.max(1, Math.min(n, Math.floor((room + gap) / (need + gap)))), c;
    for (c = most; c > most / 2; c--) if (!(n % c) || (c > 2 && n % c === c - 1)) return c;
    return n === 3 ? 1 : most;
  }
  function fit(g) {
    var T = [].filter.call(g.el.children, function (t) { return t.offsetWidth; }), need = g.least, c;
    if (!T.length) return;
    T.forEach(function (t) {
      var s = getComputedStyle(t), e = g.name ? t.querySelector(g.name) : t; if (!e) return;
      need = Math.max(need, (t.classList.contains('is-named') ? Math.max.apply(0, [].map.call(t.children, wide)) : wide(e)) + g.more + (t.classList.contains('is-multi') ? 31 : 0) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + 6);
    });
    c = String(perRow(T.length, need, g.el.clientWidth, parseFloat(getComputedStyle(g.el).columnGap) || 0));
    if (g.el.style.getPropertyValue('--c') !== c) { g.el.style.setProperty('--c', c); g.el.dataset.c = c; }   /* data-c: for the rules that only hold when they stand one under the other */
  }
  function soon(g) { if (!g.due) g.due = requestAnimationFrame(function () { g.due = 0; fit(g); }); }
  function look() {
    KINDS.forEach(function (k) {
      box.querySelectorAll(k[0]).forEach(function (el) {
        if (el.veFit) return;
        var g = el.veFit = { el: el, name: k[1], more: k[2], least: +el.dataset.least || k[3] }, again = function () { soon(g); };
        all.push(g); fit(g);
        new ResizeObserver(again).observe(el);
        new MutationObserver(again).observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'style'] });
      });
    });
  }
  look();
  if (box.querySelector('#ss-open')) new MutationObserver(look).observe(box.querySelector('#ss-open'), { childList: true, subtree: true });   /* sticker sheets write these choices anew for each picture */
  if (document.fonts) document.fonts.addEventListener('loadingdone', function () { seen = {}; all.forEach(soon); });
});
