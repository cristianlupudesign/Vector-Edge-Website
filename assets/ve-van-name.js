/* Vector Edge home page: the typed business name on the van, and on to the van designer with it (sections/ve-van-name.liquid) */
(function () {
  /* the van designer's place for the name on this van, in the picture's own 1240 x 520: centre, middle line, widest, tallest */
  var AT = { x: 757, y: 168, w: 272, h: 92, max: 39 }, KEY = 've-vd2-state-1', EMPTY = 'Your name here', NS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('[data-vn]').forEach(function (root) {
    if (root.dataset.on) return; root.dataset.on = '1';
    var form = root.querySelector('[data-vn-form]'), box = form.querySelector('input'), svg = root.querySelector('[data-vn-svg]');
    var c = document.createElement('canvas').getContext('2d'), asked = false;
    function wide(t) { c.font = '400 100px Anton, Impact, sans-serif'; return c.measureText(t).width / 100; }   /* width at size 1 */
    /* one line, or two or three of even length: whichever lets the letters be biggest */
    function split(words, n) {
      if (n === 1) return [words.join(' ')];
      var best = null;
      for (var i = 1; i <= words.length - n + 1; i++) {
        var l = [words.slice(0, i).join(' ')].concat(split(words.slice(i), n - 1)), w = Math.max.apply(null, l.map(wide));
        if (!best || w < best.w) best = { l: l, w: w };
      }
      return best.l;
    }
    function draw() {
      var name = box.value.trim().replace(/\s+/g, ' '), words = (name || EMPTY).toUpperCase().split(' '), pick = null;
      for (var n = 1; n <= Math.min(3, words.length); n++) {
        var l = split(words, n), s = Math.min(AT.max, AT.w / Math.max.apply(null, l.map(wide)), AT.h / (n * 1.12));
        if (!pick || s > pick.s * 1.15) pick = { l: l, s: s };
      }
      svg.textContent = '';
      pick.l.forEach(function (t, i) {
        var e = document.createElementNS(NS, 'text'); e.textContent = t; e.setAttribute('x', AT.x); e.setAttribute('font-size', pick.s.toFixed(1));
        e.setAttribute('y', (AT.y + pick.s * .43 + (i - (pick.l.length - 1) / 2) * pick.s * 1.12).toFixed(1)); svg.appendChild(e);
      });
      svg.setAttribute('aria-label', 'A white van with ' + (name || 'your business name') + ' on the side');
    }
    /* the van lettering's font comes when the van is nearly on screen, not with the page */
    function font() {
      if (asked) return; asked = true;
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap';
      l.onload = function () { document.fonts.load('400 40px Anton').then(draw, draw); }; document.head.appendChild(l);
    }
    if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); font(); } }, { rootMargin: '600px' }); o.observe(root); } else font();
    /* what they typed in the designer before */
    var had = null; try { had = JSON.parse(localStorage.getItem(KEY) || 'null'); if (had && had.E && had.E.name && had.E.name.v && !box.value) box.value = String(had.E.name.v).slice(0, 60); } catch (e) {}
    box.addEventListener('input', draw); window.addEventListener('pageshow', draw); draw();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = box.value.trim(), go = { start: 'name', E: { name: { on: true, v: name } } };
      function ask() { return { on: true, v: '', asked: true }; }
      /* the first time, the designer opens on the van in this picture; a design they already have there stays theirs */
      if (!had) { go.veh = 'medium-panel'; go.design = 'call-box'; go.picks = { letter: 'Dark Blue', accent: 'Blue', graphic: 'Blue' }; go.E.logo = { on: false }; if (!name) go.E.name = ask(); go.E.phone = ask(); go.E.web = ask(); }
      else if (!name) { location.href = form.action; return; }
      location.href = form.action + '#v=' + btoa(unescape(encodeURIComponent(JSON.stringify(go))));
    });
  });
})();
