/* Vector Edge postcode check: do we come to you? No prices here: fitted work is quoted. */
(function () {
  var NEAR = ['UB', 'HA', 'W', 'NW', 'WD', 'TW', 'SL'];
  document.querySelectorAll('[data-ve-postcode]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var typed = f.querySelector('input').value.toUpperCase().trim(), out = f.querySelector('[data-pc-out]');
      var raw = (/^[A-Z]{1,2}\d[A-Z\d]? /.test(typed) ? typed.split(' ')[0] : typed).replace(/[^A-Z0-9]/g, '');
      var m = raw.match(/^([A-Z]{1,2}(?:\d[A-Z]|1\d|\d|[2-9]\d))(?:\d[A-Z]{2})?$/), a = document.createElement('a'), msg;
      if (!m) { out.textContent = 'That does not look like a UK postcode. Try the first part, like HA4.'; return; }
      var code = m[1], area = code.replace(/\d.*$/, '');
      if ((area === 'HA' || area === 'UB') && parseInt(code.slice(2), 10) > 11) code = code.slice(0, 3);
      a.href = '/pages/get-a-quote?postcode=' + code; a.textContent = 'Get a free mockup';
      msg = NEAR.indexOf(area) > -1 ? 'Yes, we come to ' + code + '. ' : code + ' is further out, so ask us for a quote. Stickers, labels and lettering kits are posted anywhere in the UK. ';
      out.textContent = msg; out.appendChild(a);
    });
  });
})();
