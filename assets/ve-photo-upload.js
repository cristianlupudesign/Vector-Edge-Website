/* Vector Edge: photos on the quote forms (snippets/ve-photo-upload.liquid).
   A photo goes up as soon as it is picked: on a throwaway cart line, which is taken out again. Its link goes in the form. */
(function () {
  'use strict';
  if (window.vePhotoUpload) return; window.vePhotoUpload = 1;
  var MAX = 4, BIG = 20 * 1024 * 1024, OK = /\.(png|jpe?g|jfif|webp|gif|heic|heif|svg|pdf|ai|eps)$/i;

  function post(url, body) { return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); }
  /* a phone photo is 4 to 12 MB. 2400 px is plenty to draw on and goes up on a weak signal */
  function shrink(f) {
    if (!/^image\/(jpeg|webp|heic|heif)$/.test(f.type) || f.size < 1.5e6 || !window.createImageBitmap) return Promise.resolve(f);
    return createImageBitmap(f, { imageOrientation: 'from-image' }).then(function (b) {
      var k = Math.min(1, 2400 / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      return new Promise(function (go) { c.toBlob(function (x) { go(x && x.size < f.size ? new File([x], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', .85); });
    }).catch(function () { return f; });
  }
  /* the throwaway line must never stay in their cart: if taking it out fails, look for it and try again */
  function clean(key) {
    return post('/cart/change.js', { id: key, quantity: 0 }).then(function (r) { if (!r.ok) throw 0; }).catch(function () {
      return fetch('/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
        var up = {}; (c.items || []).forEach(function (i) { if (i.properties && i.properties._parked) up[i.key] = 0; });
        return Object.keys(up).length ? post('/cart/update.js', { updates: up }) : null;
      }).catch(function () {});
    });
  }
  function send(variant, f) {
    var fd = new FormData(); fd.append('id', variant); fd.append('quantity', 1);
    fd.append('properties[_parked]', Date.now()); fd.append('properties[Photo]', f, f.name || 'photo.jpg');
    return fetch('/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: fd }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var line = d.items ? d.items[0] : d, url = (line.properties || {}).Photo;
      return clean(line.key).then(function () { if (!/^(https?:)?\/\//.test(url || '')) throw 0; return url.indexOf('//') === 0 ? 'https:' + url : url; });
    });
  }

  document.querySelectorAll('[data-ve-up]').forEach(function (box) {
    var form = box.closest('form'), input = box.querySelector('input[type="file"]'), list = box.querySelector('[data-up-list]'), say = box.querySelector('[data-up-say]');
    var KEY = 've-photos-' + location.pathname, got = [], busy = 0, queue = Promise.resolve(), held = null;
    if (!form || !input) return;
    if (form.querySelector('[data-posted]')) { try { sessionStorage.removeItem(KEY); } catch (e) {} return; }
    function store() { try { sessionStorage.setItem(KEY, JSON.stringify(got.map(function (g) { return { name: g.name, url: g.url }; }))); } catch (e) {} number(); }
    function number() { got.forEach(function (g, i) { g.hid.name = 'contact[Photo ' + (i + 1) + ']'; }); }
    function row(name) {
      var li = document.createElement('li'), t = document.createElement('span'), s = document.createElement('b');
      t.textContent = name; s.textContent = 'Uploading\u2026'; li.appendChild(t); li.appendChild(s); list.appendChild(li); return { li: li, s: s };
    }
    function add(r, name, url) {
      var h = document.createElement('input'), x = document.createElement('button'), g;
      h.type = 'hidden'; h.value = url; box.appendChild(h); g = { name: name, url: url, hid: h }; got.push(g);
      r.s.textContent = 'Added'; x.type = 'button'; x.textContent = 'Remove'; x.setAttribute('aria-label', 'Remove ' + name);
      x.addEventListener('click', function () { got.splice(got.indexOf(g), 1); h.remove(); r.li.remove(); store(); say.textContent = name + ' removed.'; input.focus(); });
      r.li.appendChild(x); store();
    }
    function end() {
      busy--; if (busy) return;
      if (held) { var b = held; held = null; form.requestSubmit(b); }
    }
    input.addEventListener('change', function () {
      var files = Array.from(input.files || []), left = ''; input.value = ''; say.textContent = '';
      files.forEach(function (f) {
        if (got.length + busy >= MAX) { say.textContent = left = 'You can add ' + MAX + ' files here. Send any more on WhatsApp.'; return; }
        if (!OK.test(f.name) && !/^image\//.test(f.type)) { say.textContent = left = f.name + ' is not a picture or artwork file we can open.'; return; }
        if (f.size > BIG) { say.textContent = left = f.name + ' is over 20 MB. Please send it on WhatsApp.'; return; }
        var r = row(f.name); busy++;
        queue = queue.then(function () { return shrink(f); }).then(function (s) { return send(box.dataset.variant, s); })
          .then(function (url) { add(r, f.name, url); say.textContent = f.name + ' added.' + (left && ' ' + left); }, function () { r.li.remove(); say.textContent = f.name + ' did not upload. Try again, or send it on WhatsApp.'; if (held) held = null, form.dispatchEvent(new CustomEvent('ve-up-failed')); })
          .then(end);
      });
    });
    /* pressed Send while a photo is still going up: wait for it, then send */
    document.addEventListener('submit', function (e) {   /* on the document, so it comes before Shopify's own spam check */
      if (e.target !== form || !busy) return;
      e.preventDefault(); e.stopImmediatePropagation(); held = e.submitter || null; if (!held) held = form.querySelector('[type="submit"]');
      say.textContent = 'Your photo is still uploading. We send your request as soon as it is in.'; say.scrollIntoView({ block: 'center' });
    }, true);
    try { JSON.parse(sessionStorage.getItem(KEY) || '[]').forEach(function (g) { if (/^https:\/\//.test(g.url)) add(row(g.name), g.name, g.url); }); } catch (e) {}
  });
})();
