/* ============================================================
   VECTOR EDGE - HOW MANY
   Everything is sold in single pieces, and each one costs less when more are bought.
   The sums behind the "How many" box on the product pages (snippets/ve-each.liquid), and
   behind the number of such a line in the cart (cart.js). They are the designers' own sums, so a
   product page and its designer ask the same: decal, sign and nfc are VED.TIERS in
   ve-designer-core.js, wear is the table in page.workwear-editor-1.liquid. Change them together.
   Needs ve-piece.js. Under 15 KB, or Shopify won't write it into the page.
   ============================================================ */
(function () {
  'use strict';
  var V = window.VEEach = window.VEEach || {}, TIERS = {   /* from this many pieces on, each further piece costs this share */
    decal: [[1, 1], [10, .68], [25, .5], [50, .45], [100, .35], [250, .28], [500, .23]],
    sign: [[1, 1], [2, .9], [5, .78], [10, .65], [25, .55], [50, .5]],
    nfc: [[1, 1], [10, .85], [25, .75], [50, .65], [100, .55]],
    wear: [[1, 1], [5, .92], [10, .82], [25, .72], [50, .62], [100, .55]],
    design: [[1, 1], [3, 7 / 9], [4, 1]]   /* £45 a piece: £55 for the first, £50 each for two, £45 each from three */
  };
  /* rule = "table|what the first piece costs at least in £|£ for each piece|pieces in a set|piece, vehicle or set", n = how many of those.
     Gives the pieces (qty), what one of them and all of them cost in £, big when that is over £1000 (it goes to a quote),
     and the cart line to put them on (variant) */
  V.quote = function (rule, n) {
    var a = String(rule).split('|'), T = TIERS[a[0]], first = +a[1], unit = +a[2], per = +a[3] || 1, q;
    n = Math.max(1, Math.floor(+n) || 1);
    q = window.VEPiece.quote(function (qty) {
      var sum = Math.max(0, first - unit), i;
      for (i = 0; i < T.length && qty >= T[i][0]; i++) sum += (Math.min(qty, T[i + 1] ? T[i + 1][0] - 1 : Infinity) - T[i][0] + 1) * unit * T[i][1];
      return sum;
    }, n * per);
    return { n: n, qty: q.qty, each: q.each * per, piece: q.each, total: q.total, big: q.total > 1000, variant: q.variant };
  };
  V.gbp = function (n) { return '£' + n.toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* what the order says about the number and the price */
  V.props = function (rule, n) {
    var a = String(rule).split('|'), q = V.quote(rule, n), out = {};
    if (a[4] && a[4] !== 'piece') out['How many'] = q.n + ' ' + a[4] + (q.n === 1 ? '' : 's') + (a[3] === '2' ? ' of two' : '');
    out['Unit price'] = V.gbp(q.piece);
    out.Price = V.gbp(q.total);
    return out;
  };
})();
