/* Vector Edge quote form: turns the long form into three short steps. Without JS the full form shows and still sends. */
(function () {
  var form = document.getElementById('ve-quote-form'); if (!form) return;
  var $ = function (s) { return form.querySelector(s); }, wrap = $('.ve-q__form'), KEY = 've-quote-draft', done = $('[data-posted]');
  if (done) {
    try { [KEY, 've-design-brief', 've-design-brief-fields', 've-design-brief-pic'].forEach(function (k) { sessionStorage.removeItem(k); }); } catch (x) {}   /* only once it has really gone */
    wrap.classList.add('is-off'); done.tabIndex = -1; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center' }); return;
  }
  var sel = $('#q-service'), chips = $('[data-chips]'), nav = $('[data-nav]'), prog = $('[data-prog]'), els = Array.from(form.querySelectorAll('[data-step]'));
  form.querySelectorAll('.ve-q__svc select').forEach(function (s) { var o = new Option('Choose one', '', true, true); s.insertBefore(o, s.firstChild); s.value = ''; });
  /* keep what they typed: a phone call, the Back button or a lost signal must not cost them their answers */
  function boxes() { return Array.from(form.querySelectorAll('[name^="contact["]')).filter(function (e) { return e.type !== 'hidden' && !e.disabled; }); }
  function save() { var d = {}; boxes().forEach(function (e) { if (e.value) d[e.name] = e.value; }); try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch (x) {} }
  function restore() {
    var d = {}; try { d = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (x) {}
    if (!sel.value && d[sel.name]) sel.value = d[sel.name];
    sel.dispatchEvent(new Event('change'));
    boxes().forEach(function (e) { if (!e.value && d[e.name]) e.value = d[e.name]; });
  }
  form.addEventListener('input', save); form.addEventListener('change', save); restore();
  if ($('[data-errors]')) return;
  var names = ['', 'Step 1 of 3: what is it for?', 'Step 2 of 3: a few details, skip any you like', 'Step 3 of 3: where should we send your mockup?'], step = 1, p = new URLSearchParams(location.search);
  $('[data-select]').classList.add('is-off'); els = els.filter(function (e) { return !e.hasAttribute('data-select'); });
  chips.hidden = prog.hidden = nav.hidden = false; $('[data-wa-alt]').hidden = false;
  /* four answers to choose from first; the fourth opens the rest */
  var few = ['Van or vehicle', 'Shop window', 'Office glass', 'Online design'], rest = [], more = document.createElement('button');
  Array.from(sel.options).forEach(function (o) {
    if (o.disabled) return;
    var b = document.createElement('button'); b.type = 'button'; b.textContent = o.text; b.dataset.v = o.value; if (o.text.length > 20) b.className = 'is-long';
    b.addEventListener('click', function () { if (sel.value !== o.value) dropPick(); sel.value = o.value; restore(); save(); mark(); go(2); });
    if (few.indexOf(o.value) < 0) rest.push(b);
    chips.appendChild(b);
  });
  more.type = 'button'; more.className = 'is-more'; more.textContent = 'Signs, stickers, clothing or something else'; more.setAttribute('aria-expanded', 'false');
  chips.insertBefore(more, rest[0] || null);
  function open(on) { rest.forEach(function (b) { b.hidden = !on; }); more.hidden = on; chips.classList.toggle('is-few', !on); }
  more.addEventListener('click', function () { open(true); if (rest[0]) rest[0].focus(); });
  open(false);
  function dropPick() { var i = $('[data-pick-in]'); i.value = ''; i.disabled = true; $('[data-pick]').hidden = true; }
  function mark() { chips.querySelectorAll('button[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === sel.value)); }); if (rest.some(function (b) { return b.dataset.v === sel.value; })) open(true); }
  function show(n, move) {
    step = n;
    els.forEach(function (e) { e.classList.toggle('is-off', e.dataset.step !== String(n)); });
    prog.textContent = / website design$/.test(sel.value) ? names[n].replace('mockup', 'price') : names[n];
    nav.classList.toggle('is-off', n === 1);
    $('[data-next]').classList.toggle('is-off', n !== 2);
    if (move) { prog.focus({ preventScroll: true }); prog.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  /* each step is a step for the phone's own Back button too, so Back goes to the last step, not off the page */
  function go(n) { try { history.pushState({ veStep: n, from: step }, ''); } catch (x) {} show(n, true); }
  function back() { if (history.state && history.state.from) history.back(); else show(step - 1, true); }
  window.addEventListener('popstate', function (e) { mark(); show((e.state && e.state.veStep) || first, true); });
  function next() {
    var bad = els.filter(function (e) { return e.dataset.step === '2' && !e.hidden; }).reduce(function (a, e) { return a.concat(Array.from(e.querySelectorAll('input,select,textarea'))); }, []).find(function (i) { return !i.disabled && !i.checkValidity(); });
    if (bad) bad.reportValidity(); else go(3);
  }
  $('[data-back]').addEventListener('click', back);
  $('[data-next]').addEventListener('click', next);
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && step < 3 && e.target.tagName === 'INPUT') { e.preventDefault(); next(); } });
  var pick = (p.get('pick') || '').slice(0, 120), pc = (p.get('postcode') || '').replace(/[^A-Za-z0-9 ]/g, '').slice(0, 8).toUpperCase();
  if (pick) { var i = $('[data-pick-in]'); i.disabled = false; i.value = pick; $('[data-pick]').hidden = false; $('[data-pick]').textContent = 'You picked: ' + pick + ' '; var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Remove'; x.addEventListener('click', function () { dropPick(); prog.focus(); }); $('[data-pick]').appendChild(x); }
  if (pc) $('#q-postcode').value = pc;
  $('[data-wa-send]').addEventListener('click', function () {
    var lines = [/ website design$/.test(sel.value) ? 'Hi Vector Edge, I would like a price for a design.' : 'Hi Vector Edge, I would like a free mockup and price.'];
    new FormData(form).forEach(function (v, k) {
      var m = k.match(/^contact\[(.+)\]$/); if (!m || !String(v).trim() || m[1] === 'Came from' || m[1] === 'Heard about us') return;
      lines.push((m[1] === 'body' ? 'Notes' : m[1].charAt(0).toUpperCase() + m[1].slice(1)) + ': ' + v);
    });
    this.href = this.href.split('?')[0] + '?text=' + encodeURIComponent(lines.join('\n'));
  });
  /* never leave them looking at a button that did nothing */
  var btn = $('button[type="submit"]'), label = btn.textContent, slow = $('[data-slow]'), wait;
  btn.addEventListener('click', function () {
    if (!form.checkValidity()) return;
    btn.textContent = 'Sending\u2026'; slow.hidden = true; clearTimeout(wait);
    wait = setTimeout(function () { btn.textContent = label; slow.hidden = false; slow.scrollIntoView({ block: 'center' }); }, 10000);
  });
  var first = sel.value ? 2 : 1, was = history.state && history.state.veStep;
  mark(); show(sel.value && was ? was : first, false);
  /* the browser puts some answers back after this runs: line the questions up with them again */
  window.addEventListener('pageshow', function () { setTimeout(function () { restore(); mark(); if (sel.value && step === 1 && !was) show(2, false); btn.textContent = label; }, 0); });
})();
