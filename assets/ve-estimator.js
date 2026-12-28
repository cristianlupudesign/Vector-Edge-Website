/* Vector Edge price picker: works out a price from the published prices and passes it to the quote form. */
(function () {
  document.querySelectorAll('[data-ve-est]').forEach(function (root) {
    var q = function (s) { return root.querySelector(s); };
    var opts = Array.from(root.querySelectorAll('.ve-est__opt')), tabs = Array.from(root.querySelectorAll('.ve-est__tab')), n = 1;
    var go = q('[data-est-go]'), goText = go.textContent, after = q('[data-est-after]'), afterText = after.textContent;
    var money = function (v) { return '£' + v.toLocaleString('en-GB', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
    function draw(announce) {
      var i = q('.ve-est__opt input:checked'); if (!i) return;
      var group = i.closest('.ve-est__opt').dataset.group, d = i.dataset, ask = !d.amount, each = parseFloat(d.amount) || 0;
      if (!d.qty) n = 1;
      var xb = q('[data-est-extra]'), xi = xb.querySelector('input'); xb.hidden = !d.extra; if (!d.extra) xi.checked = false; xb.querySelector('span').textContent = d.extra || ''; if (xi.checked) each += parseFloat(d.extraAmount) || 0;
      var off = group === 'van' && n >= 3, total = Math.round(each * n * (off ? 90 : 100)) / 100, many = n > 1 ? n + ' × ' : '';
      q('[data-est-for]').textContent = many + d.name;
      var unit = d.unit + (off ? ', with 10% off for 3 or more matching vans' : '');
      q('[data-est-pre]').textContent = d.prefix || '';
      q('[data-est-total]').textContent = ask ? 'Free quote' : money(total);
      q('[data-est-unit]').textContent = unit.charAt(0).toUpperCase() + unit.slice(1);
      q('[data-est-qty]').hidden = !d.qty; q('[data-est-qty-label]').textContent = d.qty; q('[data-est-n]').textContent = n;
      var pick = many + d.name + (xi.checked ? ', ' + d.extra : '') + ': ' + (ask ? 'free quote' : (d.prefix ? d.prefix + ' ' : '') + money(total) + ' ' + d.unit);
      go.href = d.link || root.dataset.quote + '?service=' + group + '&pick=' + encodeURIComponent(pick);
      go.textContent = d.link && d.linkLabel || goText; after.textContent = d.link ? d.after || '' : afterText;
      if (announce) q('[data-est-live]').textContent = pick;
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
        var first = null;
        opts.forEach(function (o) { var on = o.dataset.group === t.dataset.group; o.hidden = !on; if (on && !first) first = o; });
        n = 1; if (first) first.querySelector('input').checked = true; draw(true);
      });
    });
    opts.forEach(function (o) { o.querySelector('input').addEventListener('change', function () { draw(true); }); });
    root.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () { n = Math.min(20, Math.max(1, n + parseInt(b.dataset.step, 10))); draw(true); });
    });
    q('[data-est-extra] input').addEventListener('change', function () { draw(true); });
    draw(false);
  });
})();
