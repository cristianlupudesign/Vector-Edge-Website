/* ============================================================
   VECTOR EDGE - UNIFIED DESIGNER ENGINE
   Products register themselves (ve-designer-products-*.js); this
   file owns state, the step controls, the production size limits,
   pricing (bracket tiers, charged per piece: ve-piece.js) and
   the cart. Data + drawing helpers live in ve-designer-draw.js.
   ============================================================ */
(function () {
  'use strict';
  /* Load order: draw (registry + data) -> products 1..4 -> core LAST, so every
     product is registered before init runs. */
  var VED = window.VED = window.VED || {};
  /* product files may add their own tier sets before this runs, so merge rather than replace */
  VED.TIERS = Object.assign(VED.TIERS || {}, {
    none:  [{ min: 1, mult: 1 }],
    decal: [{ min: 1, mult: 1 }, { min: 10, mult: .68 }, { min: 25, mult: .5 }, { min: 50, mult: .45 }, { min: 100, mult: .35 }, { min: 250, mult: .28 }, { min: 500, mult: .23 }],
    sign:  [{ min: 1, mult: 1 }, { min: 2, mult: .9 }, { min: 5, mult: .78 }, { min: 10, mult: .65 }, { min: 25, mult: .55 }, { min: 50, mult: .5 }]
  });

  var root, cfg, S, anchors = {}, notes = {}, files = {}, opts = {};
  var flash = null, busy = false, said = '', made = 0;   /* a note under one step; an add on its way; the messages on screen; designs added without leaving */
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var esc = VED.esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  /* a size box reads as one phrase: 60 cm wide. The step's own names (Width, Height) stay for messages and screen readers */
  var READS = { Width: 'wide', Wide: 'wide', Height: 'high', High: 'high', 'Capital letter height': 'tall capitals', Size: '' };
  var together = function (t) { return t.replace(/(\d) (mm|cm|m)\b/g, '$1\u00a0$2'); };   // a number and its unit stay on one line
  var money = function (n) { return '£' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '').replace(/^(\d+)(\d{3})(?!\d)/, '$1,$2'); };
  var quoteLink = function (t) { return '<a href="' + esc(opts.quote) + '">' + (t || 'Get a free mockup and price') + '</a>'; };
  var val = function (o, s) { return typeof o === 'function' ? o(s, api) : o; };
  var fam = null;   /* the family this page belongs to (VED.family), if any */

  /* ---------- api handed to every product config ---------- */
  var api = VED.api = {
    esc: esc, quoteLink: quoteLink, LIMITS: VED.LIMITS,
    colour: function (name, pal) { return VED.colour(name, pal); },
    file: function (id) { return files[cfg.key + ':' + id] || null; },
    /* a size set by the designer itself goes through the same rule as a typed one: resize('sz', { w: 40 }) */
    resize: function (id, v) { Object.keys(v).forEach(function (k) { applySize(sizeStep(id), id + '_' + k, v[k]); }); },
    lines: function (t) { return String(t || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); }
  };

  /* ---------- state ---------- */
  function initState(c) {
    var s = { _view: (VED.EG || {})[c.key] ? 'eg' : '', sitBy: 0 };   /* a finished example first, until the customer changes something */
    c.steps.forEach(function (st) {
      if (st.t === 'size') st.fields.forEach(function (f) { s[st.id + '_' + f.k] = f.v; });
      else if (st.t === 'hours') s[st.id] = { mon: ['09:00', '17:30'], tue: ['09:00', '17:30'], wed: ['09:00', '17:30'], thu: ['09:00', '17:30'], fri: ['09:00', '17:30'], sat: ['10:00', '16:00'], sun: ['', ''] };
      else if (st.t === 'gen') { s.gen_p = ''; s.gen_s = 1; s.gen_n = 50; s.gen_pad = 4; s.gen_x = ''; }
      else if (st.t === 'vehicle') { s.veh_reg = s.veh_make = s.veh_model = s.veh_year = s.veh_more = ''; s.veh_body = 'Hatchback'; }
      else if (st.t === 'qty') s.qty = st.v || 1;
      else if (st.t === 'confirm') s[st.id] = false;
      else if (st.id && st.t !== 'upload') s[st.id] = Array.isArray(st.v) ? st.v.slice() : (st.v == null ? '' : st.v);
    });
    return s;
  }
  /* cfg.remember = answer keys kept in this browser between visits and shared by every designer that lists
     them (2026-10-23: the customer's car and paint carry over between the stripe and numbers designers).
     Storage can be missing or blocked (private windows): then the designer just starts fresh. */
  var MINE = 'ved-mine', guest = false;   /* guest: an order's design is open here, somebody else's, so nothing of it is kept */
  function recall(s) {
    var m; try { m = JSON.parse(localStorage.getItem(MINE) || '{}'); } catch (e) { return; }
    (cfg.remember || []).forEach(function (k) {
      var v = typeof m[k] === 'number' ? String(m[k]) : m[k];   /* the year was kept as a number once */
      if (typeof v !== 'string' || v.length > (k === 'veh_more' ? 2000 : 60)) return;
      if (k === 'veh_body' && (VED.BODIES || []).indexOf(v) < 0) return;   /* a body type no longer offered */
      s[k] = v;
    });
  }
  function keep() {
    if (!cfg.remember || guest) return;
    try { var m = JSON.parse(localStorage.getItem(MINE) || '{}'); cfg.remember.forEach(function (k) { if (S[k] != null) m[k] = S[k]; }); localStorage.setItem(MINE, JSON.stringify(m)); } catch (e) {}
  }
  /* The settings stay while the tab is open, one set per designer, so Back from the cart, a refresh or a change of type
     does not start again from nothing. Never a tick, and only answers this designer still asks for. Their files wait in the browser's
     own cupboard (VEPics.hold) under '!' and the designer: '!' sorts first, so a full cupboard drops these before a file that was
     ordered. lost = { step: file name } this page had, until backFiles() has them again. */
  var NOW = 'ved-now:', lost = {};
  function stash() {
    var f = Object.assign({}, lost), pre = cfg.key + ':';
    Object.keys(files).forEach(function (k) { if (k.indexOf(pre) === 0) f[k.slice(pre.length)] = files[k].name; });
    try { sessionStorage.setItem(NOW + cfg.key, JSON.stringify(Object.assign({}, S, { _files: f }))); } catch (e) {}
  }
  function unstash(s) {
    var m; try { m = JSON.parse(sessionStorage.getItem(NOW + cfg.key)); } catch (e) {}
    lost = m && m._files || {};
    if (m) Object.keys(s).forEach(function (k) { if (typeof s[k] !== 'boolean' && typeof m[k] === typeof s[k] && Array.isArray(m[k]) === Array.isArray(s[k])) s[k] = m[k]; });
    recall(s);   /* after what this tab had here: another designer may have asked since */
    known();
  }
  /* Every design added to the cart is kept in this browser under a short code, and the cart line carries that code (_design).
     ?design=<code> opens it again, so the next piece starts from the last one; with &swap=<cart line> saving it takes the old
     line out. Their files are kept with it (VEPics.hold); a browser that didn't keep them asks for those again. */
  var SAVED = 've-designs', swap = null;
  function saved() { try { return JSON.parse(localStorage.getItem(SAVED) || '{}') || {}; } catch (e) { return {}; } }
  function saveDesign(code) {
    try {
      var all = saved();
      Object.keys(all).sort(function (a, b) { return all[b].at - all[a].at; }).slice(39).forEach(function (k) { delete all[k]; });
      all[code] = { key: cfg.key, at: Date.now(), file: uploads().length > 0, s: S };
      localStorage.setItem(SAVED, JSON.stringify(all));
    } catch (e) {}
  }
  function holdFiles(code) {
    var m = {}, pre = cfg.key + ':';
    Object.keys(files).forEach(function (k) { if (k.indexOf(pre) === 0 && files[k].file) m[k.slice(pre.length)] = files[k].file; });
    return Object.keys(m).length ? VEPics.hold(code, m) : null;
  }
  function backFiles(code) {   /* no code: what this page had before a refresh or Back */
    var d = code ? saved()[code] : { file: Object.keys(lost).length }, was = lost; lost = {}; if (!d || !d.file) return;
    VEPics.held(code || '!' + cfg.key).then(function (m) {
      var ids = Object.keys(m).filter(function (id) { return (code || was[id] === m[id].name) && cfg.steps.some(function (st) { return st.id === id; }); });
      ids.forEach(function (id) { if (!files[cfg.key + ':' + id]) takeFile(id, m[id], true); });
      if (!code) { Object.keys(was).forEach(function (id) { if (!files[cfg.key + ':' + id]) notes[id] = 'Please add ' + esc(was[id]) + ' again: it was lost when the page reloaded.'; }); renderSteps(); paint(); }
      else if (!ids.length) $('.ved-hello').insertAdjacentHTML('beforeend', ' <b>Please add your logo or file again.</b>');
    });
  }
  /* returns what to tell the customer, or nothing when this browser doesn't have that design */
  function openDesign(code) {
    var d = code && saved()[code], nav = (window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (!d || d.key !== cfg.key) return '';
    /* after a refresh or Back, what they have changed since is already in S (unstash) */
    if (nav.type !== 'reload' && nav.type !== 'back_forward') Object.keys(S).forEach(function (k) { if (typeof S[k] !== 'boolean' && typeof d.s[k] === typeof S[k] && Array.isArray(d.s[k]) === Array.isArray(S[k])) S[k] = d.s[k]; });
    known();
    return (swap ? 'This is the design from your cart. Change what you need, then save it.' : 'Starting from your last design. Change what’s different and add it.');
  }
  /* The design as a link on the order line, for the workshop: the saved copy is in the customer's browser, where we can't look. It holds
     what differs from a fresh start, after a "#" so no server sees it; no notes, postcode, vehicle or files (those are on the order).
     Over 400 characters it stays off the order. Same idea as the van designer's #v= */
  function days(v) { return v && typeof v === 'object' && !Array.isArray(v); }   /* opening hours: one answer with seven parts */
  function seeLink(mine) {   /* mine: the customer's own link ("Send yourself this design"): any length, notes and all */
    var was = initState(cfg), d = {}, u, off = function (a, b) { return JSON.stringify(a) !== JSON.stringify(b); };
    Object.keys(S).forEach(function (k) {
      if (!(k in was) || (mine ? k === '_view' : /^(_view|notes|fitpc|veh_(reg|make|model|year|more))$/.test(k)) || typeof S[k] === 'boolean' || !off(S[k], was[k])) return;
      d[k] = days(S[k]) ? Object.keys(S[k]).reduce(function (o, j) { if (off(S[k][j], was[k][j])) o[j] = S[k][j]; return o; }, {}) : S[k];
    });
    var link = function () { return (location.origin + '/pages/design-online?p=' + cfg.key + (mine ? '#my=' : '#d=') + btoa(unescape(encodeURIComponent(JSON.stringify(d))))).replace(/=+$/, ''); }, left = [], long;
    if (mine && uploads().length) d = Object.assign({ _f: 1 }, d);
    u = link();
    /* an order line takes 400 characters. A long list or text stays out of the link then, longest first: the order has it in full */
    while (!mine && u.length > 400) {
      long = Object.keys(d).filter(function (k) { return k !== '_l' && String(d[k]).length > 24; }).sort(function (a, b) { return String(d[b]).length - String(d[a]).length; })[0];
      if (!long) return '';
      delete d[long]; left.push(long); d._l = left; u = link();
    }
    return u;
  }
  function openLink() {
    var m = location.hash.match(/^#(d|my)=([\w+\/=]+)$/), d;
    var clean = function (v) { return typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/(^|\s)"/g, '$1“').replace(/"/g, '”') : Array.isArray(v) ? v.map(clean) : days(v) ? Object.keys(v).reduce(function (o, k) { o[k] = clean(v[k]); return o; }, {}) : v; };
    try { d = JSON.parse(decodeURIComponent(escape(atob(m[2])))); } catch (e) { return ''; }
    S = initState(cfg); S._view = cfg.photoOnly ? '' : 'flat';
    Object.keys(S).forEach(function (k) { if (typeof S[k] !== 'boolean' && typeof d[k] === typeof S[k] && Array.isArray(d[k]) === Array.isArray(S[k])) S[k] = days(S[k]) ? Object.keys(S[k]).reduce(function (o, j) { o[j] = typeof d[k][j] === typeof S[k][j] ? clean(d[k][j]) : S[k][j]; return o; }, {}) : clean(d[k]); });
    known();
    if (m[1] === 'd') guest = true;
    if (guest) return 'This is the design from an order. The customer’s own files are on the order line.' + (Array.isArray(d._l) ? ' <b>Too long for this link, so not in it: ' + cfg.steps.filter(function (st) { return st.id && d._l.indexOf(st.id) > -1; }).map(function (st) { return esc(st.label || st.id); }).join(', ') + '. Read it on the order.</b>' : '');
    history.replaceState(null, '', location.pathname + location.search);   /* from here on a refresh keeps their changes */
    return 'This is the design you were sent, ready to carry on.' + (d._f ? ' <b>A link can’t carry a file: please add the logo or picture again.</b>' : '');
  }
  /* a design kept from before, or an old link, can hold a choice we no longer offer: that question goes back to where it starts */
  function known() {
    var first = initState(cfg);
    cfg.steps.forEach(function (st) {
      if (!/^(chips|cards|picker|font|colour)$/.test(st.t) || !st.id || S[st.id] === first[st.id]) return;
      if (st.t === 'colour') { if (!/^#/.test(S[st.id]) && VED.colour(S[st.id], st.palette).name !== S[st.id]) S[st.id] = first[st.id]; return; }
      var O; try { O = st.t === 'font' ? Object.keys(VED.FONTS) : val(st.opts, S).map(function (o) { return Array.isArray(o) ? o[0] : o; }); } catch (e) { O = []; }
      if (Array.isArray(S[st.id])) S[st.id] = S[st.id].filter(function (v) { return O.indexOf(v) > -1; }); else if (O.indexOf(S[st.id]) < 0) S[st.id] = first[st.id];
    });
  }
  /* demo = our example words. They fill the preview and the opening price until the customer types their own; the checks and
     the order only ever see what was really typed, so an example can't be bought. */
  function seen() {
    var v = S;
    cfg.steps.forEach(function (st) { if (st.demo && !String(S[st.id] || '').trim() && (!st.when || st.when(S, api))) { if (v === S) v = Object.assign({}, S); v[st.id] = st.demo; } });
    return v;
  }
  function qtyOf() { return Math.max(1, cfg.qty ? cfg.qty(seen(), api) : (S.qty || 1)); }

  /* ---------- pricing ---------- */
  /* UK delivery. Keep these two the same as Settings > Shipping and delivery in Shopify. */
  var POST = 5.99, POST_FREE = 120, inCart = 0, sent = '', SENT = 'ved-sent:';
  function withPost(total) {
    if (total >= POST_FREE) return 'Free UK delivery';
    if (total + inCart >= POST_FREE) return 'Free UK delivery with your cart';
    return inCart ? 'One ' + money(POST) + ' delivery for your whole cart' : money(total + POST) + ' with UK delivery';
  }
  /* what is in the cart already: its money, so delivery is not added twice, and whether the design they just added from
     this page is one of them (they pressed Back to put a mistake right) */
  function readCart() {
    var k; try { k = sessionStorage.getItem(SENT + cfg.key); } catch (e) {}
    fetch('/cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
      inCart = c.items.reduce(function (t, i) { return i.key === swap ? t : t + i.final_line_price / 100; }, 0);
      sent = k && c.items.some(function (i) { return i.key === k; }) ? k : '';
      paint();
    }).catch(function () {});
  }
  /* tiers, minTotal, qty presets and qty minimum may be functions of the answers */
  function tiers() { return VED.TIERS[val(cfg.tiers, S) || 'none']; }
  function qtyMin(st) { return val(st.min, S) || 1; }
  function rawTotal(unit, qty) {
    var T = tiers(), sum = 0;
    for (var i = 0; i < T.length && qty >= T[i].min; i++) {
      var end = i + 1 < T.length ? T[i + 1].min - 1 : Infinity;
      sum += (Math.min(qty, end) - T[i].min + 1) * unit * T[i].mult;   /* marginal bands: total never falls */
    }
    /* minTotal is what one piece costs at least: the set-up rides on the first piece, so every
       extra piece still adds its own price. A flat minimum made 3 and 5 cost the same. */
    return sum + Math.max(0, (val(cfg.minTotal, S) || 0) - unit);
  }
  function priceNow() {
    var unit = Math.max(0, cfg.unit(seen(), api));
    return VEPiece.quote(function (q) { return rawTotal(unit, q); }, qtyOf());
  }

  /* What a choice would do to the total, worked out as the pay bar does it: "+£21.90". Nothing when the price stays the same.
     set(s) makes the choice on a copy of the answers. base is this redraw's own price, so it is only worked out once. */
  var base = null;
  function extra(set) {
    var was = S, off = cfg.quoteOnly, now, then, d, ask;   /* trying "my vehicle isn't listed" switches quoteOnly on: put it back */
    if (off) return '';
    now = base = base || priceNow(); if (!now.variant) return '';
    S = Object.assign({}, was);
    try { set(S); aside(S, {}); then = priceNow(); } catch (e) { then = now; }
    S = was; ask = cfg.quoteOnly; cfg.quoteOnly = off;
    if (ask || !then.variant) return 'by quote';
    d = Math.round((then.total - now.total) * 100) / 100;
    return d ? (d > 0 ? '+' : '−') + money(Math.abs(d)) : '';
  }
  function choice(st, v) {
    if (st.free) return '';   /* a choice about how to tell us, not about what we make: "from my list" is not cheaper than "numbered run" */
    if (st.multi ? S[st.id].indexOf(v) > -1 : S[st.id] === v) return '';
    return extra(function (s) { s[st.id] = st.multi ? s[st.id].concat(v) : v; if (cfg.onSet && !st.multi) cfg.onSet(st.id, s, api, {}); });
  }
  function small(t) { return t ? '<small>' + esc(t) + '</small>' : ''; }

  /* ---------- tiles ----------
     Choices stand in equal columns, one style for all of them. How many go side by side is measured, not guessed: the longest name
     decides, so no name is broken over two lines, and rows come out full where they can (four choices: 4 or 2 to a row, not 3 and 1). */
  var pen = document.createElement('canvas').getContext('2d'), widths = {}, room = 0, one = 1, dear = {};   /* room = the width the tiles have, one = 1 px at the visitor's own text size: both measured by inner() */
  var CHIP = '700 16px "VE Short", "Arial Narrow", sans-serif', CARD = 'px "VE Display", "Arial Narrow", sans-serif';   /* the lettering of ve-editor-brand.css: change both together */
  var PRICE = 58;   /* room for "+£12.50" beside a name */
  function wide(t, font) { var k = font + '|' + t; if (!(k in widths)) { pen.font = font; widths[k] = pen.measureText(t).width; } return widths[k]; }
  function perRow(n, need) {
    var gap = 10, w = (room || 340) / one, most = Math.max(1, Math.min(n, Math.floor((w + gap) / (need + gap)))), c;
    for (c = most; c > most / 2; c--) if (!(n % c) || (c > 2 && n % c === c - 1)) return c;
    return n === 3 ? 1 : most;
  }
  /* T = the names (or their widths); more = what else stands on that line; least = the narrowest a tile may be; px = size of a card's title, nothing for plain values */
  function tiles(T, more, least, px) {
    var w = T.map(function (t) { t = typeof t === 'number' ? t : px ? wide(String(t).toUpperCase(), '400 ' + px + CARD) + String(t).length * px * .02 : wide(String(t), CHIP); return Math.ceil(t); });
    return ' style="--c:' + perRow(T.length, Math.max(least || 0, Math.max.apply(null, w.concat(0)) + (more || 0) + 32)) + '"';
  }
  var PICS = /^(glass|fit|mat|film|face|refl|lam|acr|edge|sit)$/;   /* steps whose choices carry a small picture: ve-editor-brand.css draws it */
  /* a step that has shown a price once keeps the room for it, so the tiles don't jump about while choosing */
  function costs(st, html) { var k = cfg.key + '.' + st.id; if (/<small>/.test(html)) dear[k] = true; return dear[k] ? PRICE : 0; }
  /* metallic colours, the ones with a yellow corner: what they really add to this order. It is not always half as much again */
  function metal(st, pal, cur) {
    var c = pal.filter(function (x) { return !!x.premium !== !!cur.premium; })[0]; if (!c || cfg.quoteOnly) return cur.premium ? ' · metallic' : '';
    var d = choice(st, c.name), same = base && base.variant ? 'same price' : '';
    return cur.premium ? ' · metallic, ' + (/£/.test(d) ? d.slice(1) + ' more than' : same ? same + ' as' : 'dearer than') + ' a plain colour' : '<br>Yellow corner: metallic, ' + (d || same || 'costs more');
  }

  /* What the usual quantities really cost, priced exactly as the pay bar does it: the numbers on the quick buttons, or
     where each discount starts. Never the bands' own percentages: those only apply to the pieces inside the band.
     Each one is a button that sets the quantity, or how many labels a numbered run has. */
  var bands = '';   /* how many of them to a row */
  function breaks() {
    bands = '';
    var qs = cfg.steps.filter(function (x) { return x.t === 'qty'; })[0], k = qs ? 'qty' : 'gen_n', T = tiers(), unit = Math.max(0, cfg.unit(seen(), api)), per = qs ? qtyOf() / (S.qty || 1) : 1;
    if (T.length < 2) return '';
    var price = function (n) { return VEPiece.quote(function (q) { return rawTotal(unit, q); }, n * per); };
    var cell = function (n, a, b, tip) { return '<button type="button" class="ved-tier' + (tip ? ' is-tip' : '') + '" data-qset="' + n + '"' + (tip ? '' : ' aria-pressed="' + (+S[k] === n) + '"') + '><b>' + a + '</b>' + (b ? '<span>' + b + '</span>' : '') + '</button>'; };
    var lo = qs ? qtyMin(qs) : 1, set = qs && val(qs.presets, S), n = lo + 1, more = +S[k] || lo, now = price(more), tip = '', p;
    var one = price(lo).each, Q = (qs ? [lo] : []).concat((set || T.map(function (t) { return Math.ceil(t.min / per); })).filter(function (x) { return x > lo; })).map(function (x) { return [x, price(x)]; }).filter(function (x) { return x[1].variant || set; });
    if (Q.length < 2 || !Q[1][1].variant) return '';
    /* where one starts to cost less: with most lettering that is the tenth, not the second */
    while (n < lo + 100 && price(n).each >= one) n++;
    /* just short of free delivery, a few more can cost less in all */
    if (now.variant && now.total + inCart < POST_FREE && now.total + inCart + POST > POST_FREE) {
      do p = price(++more); while (p.variant && p.total + inCart < POST_FREE && more < 5000);
      if (p.variant && now.total + POST - p.total > .004) tip = cell(more, 'Make it ' + more + ' for ' + money(p.total), 'Delivery is then free, so you pay ' + money(now.total + POST - p.total) + ' less in all.', true);
    }
    var says = function (x) { return x[0] > 1 ? x[0] + ' at ' + money(x[1].total / x[0]) + ' each' : '1 for ' + money(x[1].total); };
    bands = tiles(Q.map(says), 0, 108);
    return Q.map(function (x) { return x[1].variant ? cell(x[0], says(x), x[0] > 1 && money(x[1].total) + ' in total') : cell(x[0], says(x), 'we confirm it first'); }).join('') + tip +
      '<span>' + (n === lo + 1 ? 'The more you order, the less each one costs.' : 'Each one costs less from ' + n + ' up.') + '</span>';
  }

  /* How urgent a message is stands in words in front of it, so nobody has to know what a red box means. A note without one can wait.
     Some already begin with what to do ("Check line 3: ...") */
  function note(level, msg, attrs) {
    var say = level === 'warn' ? 'Check this:' : level !== 'error' ? '' : /^(Enter|Upload|Type|Tell|Tick|Add|Pick|Choose|Paste)\b/.test(msg) ? 'Still to do:' : 'Fix this first:';
    if (say && !/^(Check|Please) /.test(msg)) msg = '<b>' + say + '</b> ' + msg.replace(/^(Enter|Upload|Type|Tell|Tick|Add|Pick|Choose|Paste|Keep|Your?|The|That|That’s|This|These|There|We|With|Without|An?|At|On|One|Three|Some|Every|None|Nothing|No|Only|Line|Posters|Stickers)(?=[ ’])/, function (w) { return w.toLowerCase(); });   /* it goes on after the colon */
    return '<div class="ved-note is-' + level + '"' + (attrs || '') + '>' + msg + '</div>';
  }

  /* ---------- the vehicle ----------
     One question for everything that is made for a vehicle: { t: 'vehicle', id: 'veh' }. The reg on its own will do, or else make, model and
     year. many(answers) = how many vehicles: over one, the others can be listed too. got(answers) = we know it already, in a sentence (their
     list has the regs). dress() gives the step its words, keeps the answer for the other designers and puts it on the order. */
  var RIDE = ['veh_reg', 'veh_make', 'veh_model', 'veh_year', 'veh_more'], typing = '';   /* typing = the box being typed in: not told off half way through a word */
  VED.MOCKUP = 'Before we make anything, we contact you with the final mockup: your design on your vehicle, to its real size. We start once you say yes.';
  /* a reg as it stands on the plate: capitals and one space. New ones, prefix, suffix, older and Northern Irish */
  VED.reg = function (t) {
    var r = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), m = r.match(/^([A-Z]{2}\d\d)([A-Z]{3})$/) || r.match(/^([A-Z]\d{1,3})([A-Z]{3})$/) || r.match(/^([A-Z]{3})(\d{1,3}[A-Z])$/) || r.match(/^([A-Z]{1,3})(\d{1,4})$/) || r.match(/^(\d{1,4})([A-Z]{1,3})$/);
    return m ? m[1] + ' ' + m[2] : r;
  };
  /* in a few words, for a drawing or a summary: "Ford Fiesta 2019", or else the reg */
  VED.vehicle = function (s) { return [s.veh_make, s.veh_model, s.veh_year].filter(Boolean).join(' ') || VED.reg(s.veh_reg); };
  function ride() { return cfg.steps.filter(function (st) { return st.t === 'vehicle' && (!st.when || st.when(S, api)); })[0]; }   /* the one on the page now */
  /* what is still missing, or wrong, in words. near = said at the step straight away */
  function rideLacks(st) {
    var r = VED.reg(S.veh_reg).replace(' ', ''), y = +S.veh_year, want = ['make', 'model', 'year'].filter(function (k) { return !String(S['veh_' + k]).trim(); });
    if (st.got && st.got(S, api)) return;
    if (r && !(r.length > 1 && r.length < 8 && /[A-Z]/.test(r) && /\d/.test(r))) return { near: true, msg: 'That reg doesn’t look right. A UK one is like AB12 CDE. Correct it, or leave it empty and give the make, model and year.' };
    if (r) return;
    if (want.length === 3) return { msg: 'Tell us your reg number, or the make, model and year.' };
    if (want.length) return { msg: 'Add the ' + want.join(' and the ') + ', or just your reg number.' };
    if (!(y > 1899 && y < new Date().getFullYear() + 2)) return { near: true, msg: 'Type the year in full, like 2021.' };
  }

  /* ---------- step controls ---------- */
  var ID = function (st, k) { return 'ved-' + cfg.key + '-' + (st.id || st.t) + (k ? '-' + k : ''); };
  var C = {
    /* st.code: what is typed here is a code, so its zeros carry a slash (0 or O?) */
    text: function (st) { return '<input class="ved-field' + (st.code ? ' ved-code' : '') + '" id="' + ID(st) + '" data-k="' + st.id + '" maxlength="' + (st.max || 60) + '" value="' + esc(S[st.id]) + '" placeholder="' + esc(st.ph || '') + '" aria-label="' + esc(st.label) + '">'; },
    area: function (st) { return '<textarea class="ved-area' + (st.code ? ' ved-code' : '') + '" id="' + ID(st) + '" data-k="' + st.id + '" placeholder="' + esc(val(st.eg, S) || st.ph || '') + '" aria-label="' + esc(st.label || 'List') + '">' + esc(S[st.id]) + '</textarea>'; },
    upload: function (st) {
      var f = files[cfg.key + ':' + st.id];
      return '<label class="ved-upload"><span>' + esc(st.cap || 'Upload artwork') + '</span><small>' + esc(st.types || 'PDF · SVG · PNG · JPG · max 20 MB') + '</small><input type="file" id="' + ID(st) + '" data-up="' + st.id + '" accept="' + esc(st.accept || '.pdf,.svg,.png,.jpg,.jpeg,.jfif,.webp,.ai,.eps,.heic') + '"></label>' +
        (st.sample ? '<a class="ved-sample" download="' + esc(cfg.key) + '-example.csv" href="data:text/csv;charset=utf-8,' + encodeURIComponent(val(st.sample, S)) + '">Download a filled-in example</a>' : '') +
        (f ? '<div class="ved-file"><span>' + esc(f.name) + (f.w && !f.vec ? ' · ' + f.w + ' × ' + f.h + ' px' : '') + '</span><button type="button" data-rm="' + st.id + '">Remove</button></div>' : '');
    },
    size: function (st) {
      var pre = st.presets ? '<div class="ved-chips"' + tiles(st.presets.map(function (p) { return p.join(' × '); }), PRICE) + '>' + st.presets.map(function (p) { var on = p.every(function (v, i) { return S[st.id + '_' + st.fields[i].k] === v; }); return '<button type="button" class="ved-chip" data-preset="' + st.id + '" data-v="' + p.join(',') + '" aria-pressed="' + on + '"><span>' + p.join(' × ') + '</span>' + small(on ? '' : extra(function (s) { p.forEach(function (v, i) { s[st.id + '_' + st.fields[i].k] = v; }); })) + '</button>'; }).join('') + '</div>' : '';
      /* the width (or the only measurement) gets a slider; the box beside it still takes a typed size */
      var slid = st.fields.filter(function (f) { return /wid/i.test(f.l); })[0] || (st.fields.length === 1 ? st.fields[0] : null);
      var range = !slid || st.slider === false ? '' : '<input type="range" class="ved-range" id="' + ID(st, slid.k) + '-r" data-k="' + st.id + '_' + slid.k + '" data-size="' + st.id + '" min="' + val(slid.min, S) + '" max="' + val(slid.max, S) + '" step="' + (slid.slide || slid.step || 1) + '" value="' + S[st.id + '_' + slid.k] + '" aria-label="' + esc(slid.l) + '">';
      return range + '<div class="ved-dims">' + st.fields.map(function (f) { return '<label class="ved-dim"><input type="number" inputmode="decimal" id="' + ID(st, f.k) + '" data-k="' + st.id + '_' + f.k + '" data-size="' + st.id + '" min="' + val(f.min, S) + '" max="' + val(f.max, S) + '" step="' + (f.step || 1) + '" value="' + S[st.id + '_' + f.k] + '" aria-label="' + esc(f.l + ' in ' + (st.unit || 'cm')) + '"><span>' + (st.unit || 'cm') + ' ' + esc(f.l in READS ? READS[f.l] : f.l.toLowerCase()) + '</span></label>'; }).join('') +
        /* follows(answers) = the other side, worked out: shown, not typed */
        (st.follows ? '<output class="ved-dim ved-dim-set" id="' + ID(st, 'f') + '" for="' + ID(st, st.fields[0].k) + '"><b>' + val(st.follows, S) + '</b><span>' + (st.unit || 'cm') + ' high</span></output>' : '') + '</div>' + pre;
    },
    cards: function (st, picker) {
      return '<div class="ved-cards' + (picker ? ' ved-picker' : '') + '"' + tiles(val(st.opts, S).map(function (o) { return o[0]; }), 0, picker ? 104 : 164, picker ? 16 : 19) + '>' + val(st.opts, S).map(function (o) {
        var off = o[3] ? ' disabled title="' + esc(o[3]) + '"' : '', cost = o[2] || (o[3] ? '' : choice(st, o[0]));
        return '<button type="button" class="ved-card" data-set="' + st.id + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (S[st.id] === o[0]) + '"' + off + '>' + (picker && o[4] ? '<svg viewBox="0 0 100 60" aria-hidden="true">' + o[4] + '</svg>' : '') + '<span class="h">' + together(esc(o[0])).replace('A-board', '<span style="white-space:nowrap">A-board</span>') + '</span>' + (o[1] ? '<span class="s">' + esc(o[1]) + '</span>' : '') + (cost ? '<span class="x">' + esc(cost) + '</span>' : '') + '</button>';
      }).join('') + '</div>' + val(st.opts, S).map(function (o) { return o[3]; }).filter(function (t, i, all) { return t && all.indexOf(t) === i; }).map(function (t) { return '<span class="ved-sub">Greyed out: ' + esc(t) + '.</span>'; }).join('');   /* the reason in words: a phone has no hover */
    },
    picker: function (st) { return C.cards(st, true); },
    chips: function (st) {
      var why = '', O = val(st.opts, S), pics = PICS.test(st.id) && O.length > 1;   /* off(option, answers) = why this one can't be had now */
      var all = O.map(function (o) { var on = st.multi ? S[st.id].indexOf(o) > -1 : S[st.id] === o, no = !on && st.off ? st.off(o, S) : '', add = no ? '' : choice(st, o); why = no || why; return '<button type="button" class="ved-chip" data-set="' + st.id + '" data-v="' + esc(o) + '"' + (st.multi ? ' data-multi="1"' : '') + ' aria-pressed="' + on + '"' + (no ? ' disabled' : '') + '><span>' + esc(o) + '</span>' + small(add) + '</button>'; }).join('');
      return '<div class="ved-chips' + (pics ? ' has-pics' : '') + '"' + tiles(O, pics ? 0 : costs(st, all), pics ? 120 : 0) + '>' + all + '</div>' + (why ? '<span class="ved-sub">Greyed out: ' + esc(why) + '.</span>' : '');
    },
    font: function (st) {
      var F = st.fonts || Object.keys(VED.FONTS).filter(function (k) { return !VED.FONTS[k].only; });
      var all = F.map(function (k) { var f = VED.FONTS[k]; return '<button type="button" class="ved-chip" data-set="' + st.id + '" data-v="' + esc(k) + '" aria-pressed="' + (S[st.id] === k) + '"><span style="font-family:' + esc(f.css) + ';font-weight:' + f.w + '">' + esc(k) + '</span>' + small(choice(st, k)) + '</button>'; }).join('');
      return '<div class="ved-chips ved-fonts"' + tiles(F.map(function (k) { return wide(k, VED.FONTS[k].w + ' 19px ' + VED.FONTS[k].css); }), costs(st, all)) + '>' + all + '</div>';
    },
    colour: function (st) {
      /* as: a colour can have another name in the vinyl they picked */
      var as = function (c) { return st.as && st.as(c, S) || c; }, few = st.only && st.only(S), pal = VED.PALETTES[st.palette || 'oracal'].filter(function (c) { return !few || few.indexOf(c.name) > -1; }), cur = VED.colour(S[st.id], st.palette);
      if (pal.length < 5 && !st.custom) {
        var all = pal.map(function (c) { return '<button type="button" class="ved-chip" data-set="' + st.id + '" data-v="' + esc(c.name) + '" aria-pressed="' + (S[st.id] === c.name) + '"><i style="background:' + c.hex + '"></i><span>' + esc(as(c).name) + '</span>' + small(choice(st, c.name)) + '</button>'; }).join('');
        return '<div class="ved-chips"' + tiles(pal.map(function (c) { return as(c).name; }), costs(st, all) + 34) + '>' + all + '</div>';
      }
      var m = metal(st, pal, cur); cur = as(cur);
      return '<div class="ved-swatches">' + pal.map(function (c) { return '<button type="button" class="ved-sw" style="background:' + c.hex + '" data-set="' + st.id + '" data-v="' + esc(c.name) + '" title="' + esc(as(c).name) + '" aria-label="' + esc(as(c).name) + '"' + (c.premium ? ' data-prem="1"' : '') + ' aria-pressed="' + (S[st.id] === c.name) + '"></button>'; }).join('') + (st.custom ? '<label class="ved-sw ved-sw-custom" title="Pick any colour" aria-pressed="' + (/^#/.test(S[st.id])) + '"><input type="color" data-k="' + st.id + '" value="' + esc(cur.hex) + '" aria-label="Pick any colour"></label>' : '') + '</div><span class="ved-sub"><b>' + esc(cur.name).replace(/#[0-9A-F]{6}$/, '<span class="ve-code">$&</span>') + '</b>' + (cur.code ? ' · <span class="ve-code">' + cur.code + '</span>' : '') + m + (/<br>/.test(m) ? '. ' : '<br>') + 'Screen colours are a guide.</span>';
    },
    hours: function (st) {
      var first = VED.DAYS.filter(function (d) { var v = S[st.id][d.slice(0, 3).toLowerCase()]; return v[0] || v[1]; })[0];
      return VED.DAYS.map(function (d) {
        var k = d.slice(0, 3).toLowerCase(), v = S[st.id][k], open = v[0] || v[1];
        var box = function (i, w) { return '<input class="ved-field" type="time" id="' + ID(st, k + w[0]) + '" data-hr="' + st.id + '" data-day="' + k + '" data-i="' + i + '" value="' + esc(v[i]) + '" aria-label="' + d + ' ' + w + '">'; };
        return '<div class="ved-dayrow"><label class="ved-check ved-day"><input type="checkbox" data-open="' + st.id + '" data-day="' + k + '"' + (open ? ' checked' : '') + ' aria-label="Open on ' + d + '"><span>' + d + '</span></label>' + (open ? box(0, 'opens') + box(1, 'closes') : '<span class="ved-shut">Closed</span>') + '</div>' +
          (d === first ? '<button type="button" class="ved-link ved-same" data-same="' + st.id + '" data-day="' + k + '">Use ' + d + '’s times for every open day</button>' : '');
      }).join('');
    },
    gen: function (st) {
      var f = function (k, l, type, extra) { return '<label class="ved-sub">' + l + '<input class="ved-field' + (/n|pad/.test(k) ? '' : ' ved-code') + '" id="' + ID(st, k) + '" data-k="gen_' + k + '" ' + (type === 'n' ? 'type="number" ' : '') + (extra || '') + ' value="' + esc(S['gen_' + k]) + '"></label>'; };
      return '<div class="ved-row">' + f('p', 'Letters in front', 't', 'maxlength="12"') + f('s', 'First number', 'n', 'min="0"') + f('n', 'How many', 'n', 'min="1" max="1000"') + f('pad', 'Digits in each', 'n', 'min="1" max="8"') + f('x', 'Letters after', 't', 'maxlength="6"') + '</div>' + function (row) { return '<div class="ved-tiers"' + bands + '>' + row + '</div>'; }(breaks());
    },
    vehicle: function (st) {
      var eg = val(st.eg, S) || ['Ford', 'Transit Custom', '2021'], more = st.many && st.many(S, api) > 1, got = st.got && st.got(S, api); if (got) return '<span class="ved-sub"><b>' + esc(got) + '</b></span>';
      var box = function (k, name, ph, attrs) { return '<label class="ved-sub">' + name + '<input class="ved-field' + (k === 'reg' ? ' ved-code ved-reg' : '') + '" id="' + ID(st, k) + '" data-k="veh_' + k + '" autocomplete="off" ' + attrs + ' placeholder="e.g. ' + esc(ph) + '" value="' + esc(S['veh_' + k]) + '"></label>'; };
      return box('reg', 'Reg number' + (more ? ' of the first one' : ''), 'AB12 CDE', 'maxlength="10" autocapitalize="characters" spellcheck="false"' + (/reg doesn/.test((!typing && rideLacks(st) || {}).msg) ? ' aria-invalid="true"' : '')) +
        '<span class="ved-sub">Don’t have it to hand? Make, model and year will do.</span><div class="ved-row">' + box('make', 'Make', eg[0], 'maxlength="30" list="ved-makes"') + box('model', 'Model', eg[1], 'maxlength="40"') + box('year', 'Year', eg[2], 'maxlength="4" inputmode="numeric"') + '</div>' +
        '<datalist id="ved-makes">' + VED.MAKES.concat('DAF', 'Ifor Williams', 'Isuzu', 'Iveco', 'LDV', 'MAN', 'Maxus', 'Piaggio', 'Scania', 'Triumph', 'Vespa', 'Yamaha').sort().map(function (m) { return m === 'Other' ? '' : '<option value="' + esc(m) + '">'; }).join('') + '</datalist>' +
        (more ? '<label class="ved-sub">The others, if you have them: one on each line<textarea class="ved-field ved-area" id="' + ID(st, 'more') + '" data-k="veh_more" maxlength="2000" placeholder="CD34 EFG\n' + esc(eg.join(' ')) + '">' + esc(S.veh_more) + '</textarea></label>' : '') +
        /* the body type only where it sets the price: a designer that asks for it also remembers it */
        ((cfg.remember || []).indexOf('veh_body') < 0 ? '' : '<div class="ved-chips"' + tiles(VED.BODIES) + '>' + VED.BODIES.map(function (o) { return '<button type="button" class="ved-chip" data-set="veh_body" data-v="' + o + '" aria-pressed="' + (S.veh_body === o) + '"><span>' + o + '</span></button>'; }).join('') + '</div>');
    },
    qty: function (st) {
      var q = S.qty, presets = val(st.presets, S);
      var pre = presets ? '<div class="ved-chips"' + tiles(presets.map(String), 0, 72) + '>' + presets.map(function (p) { return '<button type="button" class="ved-chip" data-qset="' + p + '" aria-pressed="' + (q === p) + '"><span>' + p + '</span></button>'; }).join('') + '</div>' : '', row = breaks();
      if (row) pre = '';   /* the priced buttons below do the same */
      return '<div class="ved-qty"><button type="button" data-q="-1" aria-label="One fewer">−</button><input class="ved-field" id="' + ID(st) + '" type="number" min="' + qtyMin(st) + '" data-k="qty" value="' + q + '" aria-label="Quantity"><button type="button" data-q="1" aria-label="One more">+</button></div>' + pre + (qtyMin(st) > 1 ? '<span class="ved-sub">Smallest order: ' + qtyMin(st) + '</span>' : '') +
        '<div class="ved-tiers"' + bands + '>' + row + '</div>';
    },
    confirm: function (st) { return '<label class="ved-check"><input type="checkbox" autocomplete="off" id="' + ID(st) + '" data-tick="' + st.id + '"' + (S[st.id] ? ' checked' : '') + '><span>' + esc(val(st.text, S)) + '</span></label>'; },
    info: function (st) { return '<div class="ved-note is-info">' + val(st.html, S) + '</div>'; }   /* the step's own text, not a message */
  };

  /* ---------- update in place ----------
     Every click re-renders the steps and the preview as HTML strings. Swapping them in wholesale
     rebuilt ~700 nodes (93 style thumbnails), reset the style box's scroll and re-created the
     car photo layers, so the browser re-decoded and re-blended them. morph() keeps every node
     that did not change and patches only what did (usually a couple of attributes). */
  function syncAttrs(o, n) {
    var i, a;
    for (i = o.attributes.length - 1; i >= 0; i--) { a = o.attributes[i].name; if (!n.hasAttribute(a)) o.removeAttribute(a); }
    for (i = 0; i < n.attributes.length; i++) { a = n.attributes[i]; if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }
    if (o.nodeName === 'TEXTAREA' && o !== document.activeElement && o.value !== n.value) o.value = n.value;
    if (o.nodeName === 'INPUT') { if (o.type === 'checkbox') o.checked = n.checked; else if (o.type !== 'file' && o !== document.activeElement && o.value !== n.value) o.value = n.value; }
  }
  /* one node (old, in o) is made to match c. What is the same already is not touched at all: a slow phone pays for every touch */
  function match(o, old, c) {
    if (old.nodeType === 3 && c.nodeType === 3) { if (old.data !== c.data) old.data = c.data; return; }
    if (/ved-(swatches|fonts)/.test(o.className) && old.nodeType === 1 && c.nodeType === 1 && old.hasAttribute('tabindex')) c.setAttribute('tabindex', old.getAttribute('tabindex'));   /* one Tab stop for the row: ve-editor-a11y.js puts it there */
    if (old.isEqualNode(c)) return;
    if (old.nodeType === 1 && c.nodeType === 1 && old.nodeName === c.nodeName && !(old.nodeName === 'INPUT' && old.type !== c.type)) {
      syncAttrs(old, c); syncKids(old, c);
      if (old.nodeName === 'SELECT') old.selectedIndex = c.selectedIndex;
      return;
    }
    if (old.parentNode === o) try { o.replaceChild(c, old); } catch (e) {}   /* a box that still has the cursor in it says so when it goes, and that redraws the steps from in here: it can be gone by then, and renderSteps draws once more */
  }
  function syncKids(o, n) {
    var nk = Array.prototype.slice.call(n.childNodes), ok = o.childNodes;
    nk.forEach(function (c, i) { if (ok[i]) match(o, ok[i], c); else o.appendChild(c); });
    while (ok.length > nk.length) o.removeChild(o.lastChild);
  }
  function morph(el, html) { var t = document.createElement('div'); t.innerHTML = html; syncKids(el, t); }

  /* how wide the tiles can be: the steps' box without its side padding */
  function inner() { var s = $('.ved-steps'), c = getComputedStyle(s); one = parseFloat(getComputedStyle(document.documentElement).fontSize) / 10 || 1; return s.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); }
  var drawn = [], draws = 0;   /* the HTML each step was last drawn from: a step that comes out the same is skipped */
  function renderSteps() {
    base = null; settle(); room = room || inner();
    var n = 0, now = [], box = $('.ved-steps'), mine = ++draws, near = messages().filter(function (m) { return m.near && !m.quiet; });
    cfg.steps.forEach(function (st) {
      if (st.when && !st.when(S, api)) return;
      var lab = st.t === 'qty' ? 'Quantity' : val(st.ask, S) || (st.t === 'colour' && !/colour/i.test(st.label) ? st.label + ' colour' : st.label);   /* ask = the question on the page; label stays the name in lists and orders */
      if (lab) n++;
      var tall = /^(hours|cards|picker|vehicle)$/.test(st.t), say = flash && flash.id && flash.id === st.id ? (flash.err ? note('error', flash.html, ' role="alert"') : '<div class="ved-note" role="status">' + flash.html + '</div>') : '';
      var side = [val(st.opt, S) ? 'optional' : '', st.t === 'text' && st.max > 14 ? '<span data-count="' + st.id + '">' + String(S[st.id]).length + ' / ' + st.max + '</span>' : ''].filter(Boolean).join(' · ');
      /* the group name is read out with each choice: "Size, A4, not pressed" */
      now.push('<div class="ved-step" data-step="' + (st.id || '') + '"' + (lab && /^(chips|cards|picker|font|colour|size|hours|qty)$/.test(st.t) ? ' role="group" aria-label="' + esc(lab) + '"' : '') + '>' + (lab ? '<div class="ved-label"><span><b>' + ('0' + n).slice(-2) + '</b> ' + esc(lab) + (st.unit ? ', ' + st.unit : '') + '</span>' + (side ? '<span class="ved-opt">' + side + '</span>' : '') + '</div>' : '') +
        (tall ? '<div class="ved-say">' + say + '</div>' : '') + C[st.t](st) + (st.help && val(st.help, S) ? '<span class="ved-sub">' + esc(val(st.help, S)).replace(/`([^`]+)`/g, '<span class="ved-code">$1</span>').replace('Get a free mockup and price', quoteLink()) + '</span>' : '') +
        (st.t === 'upload' && VED.REDRAW && /^(logo|art|front)$/.test(st.id) && !(files[cfg.key + ':' + st.id] || {}).vec ? '<span class="ved-sub">' + VED.REDRAW + '</span>' : '') +
        (st.pages ? '<span class="ved-sub"><b>Several designs, all this size?</b> Send one PDF with a ' + st.pages + ' on each page and set the quantity to the number of pages: it costs less each. Separate pictures, or different sizes? Use “Add This and Do Another” at the end.</span>' : '') + (notes[st.id] ? '<div class="ved-note" role="status">' + notes[st.id] + '</div>' : '') +
        near.filter(function (m) { return m.id === st.id && !say; }).map(function (m) { return note(m.level, m.msg); }).join('') + (tall ? '' : say) + '</div>');
    });
    if (drawn.box !== box || drawn.length !== now.length || box.childNodes.length !== now.length) { drawn = now.slice(); drawn.box = box; morph(box, now.join('')); }
    else now.forEach(function (h, i) { if (h === drawn[i]) return; drawn[i] = h; var t = document.createElement('div'); t.innerHTML = h; match(box, box.childNodes[i], t.firstChild); });
    if (mine !== draws) { drawn = []; return renderSteps(); }   /* a box that went redrew the steps half way through this: once more, from the answers as they are now */
    Array.prototype.forEach.call(root.querySelectorAll('.ved-steps [data-tick]'), function (c) { c.checked = !!S[c.dataset.tick]; });   /* a tick made by hand is not in the HTML, so the redraw can't see it */
  }

  /* The customer's picture and the shape it goes on are seldom alike. How much filling the shape would trim (the worst, where
     there are two pictures), and the choice they get: all of it with white round it, or filled. A circle always takes corners. */
  var WHOLE = 'Show all of it', FILL = 'Fill it';
  /* what is trimmed off comes off both sides alike, until they say which part has to stay */
  var KEEP = { Left: 'xMinYMid', Right: 'xMaxYMid', Top: 'xMidYMin', Bottom: 'xMidYMax' };
  function parts(k) { return k.wide ? ['Left', 'Middle', 'Right'] : ['Top', 'Middle', 'Bottom']; }
  /* too few dots for the size it is made at? (floor = dots per inch). An SVG never runs out */
  VED.soft = function (c, id, s, floor) {
    var f = api.file(id), d = c.dims(s, api), a, b; if (!f || !f.w || f.vec) return false;
    a = f.w / d[0]; b = f.h / d[1]; return (s.sit === WHOLE ? Math.max(a, b) : Math.min(a, b)) * 2.54 < floor;
  };
  VED.SOFT = { level: 'warn', msg: 'Your picture is a bit small for this size, so it will look soft up close. Pick a smaller size, or upload a bigger picture.' };
  function settle() {
    aside(S, notes); var k = trim(cfg, S);
    if (cfg.pics && !S.sitBy) S.sit = k.cut > 10 ? WHOLE : FILL;
    if (k.cut > 3 && parts(k).indexOf(S.keep) < 0) S.keep = 'Middle';   /* another size can trim the other two sides */
  }   /* until they choose, the safe one for the size they are on */
  /* auto: the chosen card can be greyed out by another answer (a laminate that is too narrow for the new size). It then gives way to the
     first one that can be had, says so under the question, and comes back when the size fits it again. s['_' + id] = what they had */
  function aside(s, say) {
    cfg.steps.forEach(function (st) {
      if (!st.auto || (st.when && !st.when(s, api))) return;
      var O = val(st.opts, s), k = '_' + st.id, had = s[k], why = function (v) { return (O.filter(function (o) { return o[0] === v; })[0] || [])[3]; }, free = O.filter(function (o) { return !o[3]; })[0];
      if (had && !why(had)) { s[st.id] = had; s[k] = ''; say[st.id] = esc(had) + ' is on again: it fits this size.'; }
      else if (free && why(s[st.id])) { s[k] = s[st.id]; s[st.id] = free[0]; say[st.id] = esc(s[k]) + ' is now off, for the reason above. It comes back when it fits.'; }
    });
  }
  function trim(c, s) {
    var out = { cut: 0, side: '', round: false };
    [].concat(c.fills || []).forEach(function (id) {
      var st = c.steps.filter(function (x) { return x.id === id; })[0], f = files[c.key + ':' + id], d, a, b, cut;
      if (!f || !f.w || (st.when && !st.when(s, api)) || !(d = (c.area || c.dims).call(c, s, api))) return;   /* area(answers) = the picture gets only a part of it: words go under it */
      a = f.w / f.h; b = d[0] / d[1]; cut = Math.round((1 - Math.min(a / b, b / a)) * 100); out.round = s.shape === 'Circle';
      if (cut >= out.cut) { out.cut = cut; out.wide = a > b; out.side = out.wide ? { Left: 'the right', Right: 'the left' }[s.keep] || 'the sides' : { Top: 'the bottom', Bottom: 'the top' }[s.keep] || 'the top and bottom'; }
    });
    return out;
  }
  function trimmed(k) { return k.cut > 3 ? 'About ' + k.cut + '% is trimmed off ' + k.side + (k.round ? ', and the corners' : '') : 'The corners are trimmed'; }

  function messages() {
    var out = [];
    cfg.steps.forEach(function (st) {
      if (st.when && !st.when(S, api)) return;
      if (st.req && st.t === 'upload' && !files[cfg.key + ':' + st.id]) out.push({ id: st.id, level: 'error', msg: 'Upload ' + (st.reqName || 'your artwork') + ' to continue.' });
      else if (val(st.req, S) && st.t !== 'upload' && !String(S[st.id] || '').trim()) out.push({ id: st.id, level: 'error', msg: 'Enter ' + (st.reqName || String(st.label).toLowerCase()) + '.' });
      /* the choice made (or the one the page opened with) can stop being possible, like a canvas size once a small photo is in */
      var off = /^(cards|picker)$/.test(st.t) && val(st.opts, S).filter(function (o) { return o[0] === S[st.id] && o[3]; })[0];
      if (off) out.push({ id: st.id, level: 'error', msg: esc(off[0]) + ' can’t be ordered: ' + esc(off[3]) + '.' });
      if (st.t === 'confirm' && !S[st.id]) out.push({ id: st.id, level: 'error', msg: 'Tick this box to continue.', quiet: true });
      if (st.t === 'hours') VED.DAYS.forEach(function (d) { var v = S[st.id][d.slice(0, 3).toLowerCase()]; if (!v[0] !== !v[1]) out.push({ id: st.id, level: 'error', msg: d + ' needs an opening and a closing time. Closed that day? Take its tick off.' }); });
      var lacks = st.t === 'vehicle' && rideLacks(st);
      if (lacks) out.push({ id: st.id, level: 'error', msg: lacks.msg, near: lacks.near, quiet: lacks.near && /^veh_(reg|year)$/.test(typing) });
    });
    /* words the colour of what is behind them make a blank sticker. The ID labels check their own list, row by row */
    var on = function (id) { return cfg.steps.filter(function (x) { return x.t === 'colour' && x.id === id && (!x.when || x.when(S, api)); })[0]; }, ink = on('ink') || (!on('ocol') && on('bg') && on('col')), bg = on('bg'), back = cfg.behind ? cfg.behind(S, api) : bg && api.colour(S.bg, bg.palette).hex;
    if (ink && back && cfg.key !== 'id-labels') {
      var gap = Math.abs(VED.D.lum(api.colour(S[ink.id], ink.palette).hex) - VED.D.lum(back));
      if (gap < 45) out.push({ id: ink.id, near: true, level: gap < 8 ? 'error' : 'warn', msg: gap < 8 ? 'This is the same colour as the background, so your words won’t show. Pick a lighter or darker one.' : 'This is close to the background colour, so your words will be hard to read. Pick a lighter or darker one.' });
    }
    /* the same for a picture with no background of its own: we have no white ink, so white on white is a blank sticker. cut = only its shape is used */
    cfg.steps.forEach(function (st) {
      var f = st.t === 'upload' && !st.cut && (!st.when || st.when(S, api)) && files[cfg.key + ':' + st.id], under = back == null ? '#FFFFFF' : back, off = f && f.flat > .6 && under ? Math.abs(VED.D.lum(under) - f.tone) : 99, same = off < 20 && f.flat > .97;
      if (off < 45) out.push({ id: st.id, near: true, level: same ? 'error' : 'warn', msg: (same ? 'This is the same colour as the background, so it won’t show.' : 'Most of this is close to the background colour, so it will be hard to see.') + ' Upload a darker or lighter version of it' + (bg ? ', or pick another background' : '') + '.' });
    });
    var cut = trim(cfg, S);
    if (cut.cut > 3 && S.sit !== WHOLE) out.push({ level: 'warn', msg: 'Your picture is a different shape from this size. ' + trimmed(cut) + '. The preview shows what stays.' });
    /* letters or an emoji the lettering doesn't have: the preview borrows them from some other font. Cut from vinyl we can't make that,
       printed it may look different. A printed design has a palette of its own */
    var odd = Object.keys(VED.D.odd), shown = function (st) { return !st.when || st.when(S, api); }, typed = cfg.steps.filter(function (st) { return st.t === 'text' && shown(st) && odd.some(function (c) { return String(S[st.id]).toUpperCase().indexOf(c.toUpperCase()) > -1; }); })[0];
    var other = cfg.steps.some(function (st) { return st.t === 'font' && shown(st); }) && Object.keys(VED.FONTS).some(function (f) { return !VED.D.lacks(odd.join('\uFE0F') + '\uFE0F', f).length; }) ? 'Pick another font' : 'Take it out';
    var printed = cfg.steps.some(function (st) { return st.t === 'colour' && st.palette && shown(st); });
    if (odd.length) out.push({ id: typed && typed.id, level: printed ? 'warn' : 'error', msg: 'The ' + esc(VED.D.odd[odd[0]]) + ' font doesn’t have ' + esc(odd.join(' ')) + ', so ' + (printed ? 'it may look different when we make it. ' + other + ' if that matters.' : 'we can’t make it as you see it here. ' + other + ', or ' + quoteLink('send it to us as a quote') + '.') });
    return out.concat(cfg.check ? cfg.check(S, api) || [] : []);
  }

  /* bring one step to the middle of the screen, between the held preview and the pay bar, with a note under it */
  function goTo(id, html, err) {
    if (document.activeElement) document.activeElement.blur();   /* a box that is still being typed in says so as it is left, and that would take the note away again (an iPhone leaves it only now) */
    flash = { id: id, html: html, err: err }; renderSteps();
    var box = id && $('.ved-steps [data-step="' + id + '"]') || $('.ved-msgs'), el = box.querySelector('input, textarea, select, button:not([disabled])') || box;
    (box.querySelector('.ved-say') || el).scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
  }
  /* pressed before it is ready: go to the first thing missing. True when something was */
  function showMissing() {
    var all = messages().filter(function (x) { return x.level === 'error'; }), m = all.filter(function (x) { return !x.quiet; })[0] || all[0];   /* a missing answer comes before the tick box */
    if (m) goTo(m.id, m.msg, true);
    return !!m;
  }

  /* Photo scenes: scale the photo to the stage keeping the scene's view in sight, then bend each
     artwork plane onto its corners. Re-run after every paint (the stage HTML is rewritten) and
     whenever the stage changes size. */
  var stage = null;   /* the stage's size, measured again only when it changes: asking on every redraw costs a slow phone a third of the time */
  function size() { var st = $('.ved-stage'); stage = stage || [st.clientWidth, st.clientHeight]; return stage; }
  /* small print is 12 of the drawing's 600 across: how much bigger it has to be drawn to stand 11px high here (at most twice, 1 on a computer) */
  function fine() { var k = Math.min(size()[0] / 600, stage[1] / 400); return k > 0 ? Math.max(1, Math.min(2, Math.round(1100 / 12 / k) / 100)) : 1; }
  function clear(draw, v) { VED.D.said = []; return VED.D.room(draw.call(cfg, v, api)); }   /* a drawing whose words stand clear of the ground's chevrons */
  function fitScene() {
    var st = $('.ved-stage'), sc = st && st.querySelector('.ved-scene'); if (!sc) return;
    var Z = VED.SCENES[sc.dataset.scene], v = Z.view || [0, 0, Z.w, Z.h], w, h;
    size(); w = stage[0]; h = stage[1];
    var k = Math.min(Math.max(w / Z.w, h / Z.h), w / (v[2] - v[0]), h / (v[3] - v[1]));
    var place = function (size, view, c) { var s = size * k; return s <= view ? (view - s) / 2 : Math.min(0, Math.max(view - s, view / 2 - c * k)); };
    sc.style.transform = 'translate(' + place(Z.w, w, (v[0] + v[2]) / 2) + 'px,' + place(Z.h, h, (v[1] + v[3]) / 2) + 'px) scale(' + k + ')';
    Array.prototype.forEach.call(sc.querySelectorAll('.ved-scene-art'), function (a) { var P = Z.planes[+a.dataset.plane]; a.style.transform = 'matrix3d(' + VED.D.homography(P.aw || 600, P.ah || 600, P.quad) + ')'; });
  }
  function resized() { stage = null; if (Math.abs(fine() - VED.D.big) > .03) paint(); else fitScene(); }
  function views(on, avail) {
    var v = $('.ved-views'), eg = (VED.EG || {})[cfg.key], egOn = !!eg && S._view === 'eg', both = avail && !cfg.photoOnly; if (!v) return;
    var chip = function (k, name, pressed) { return '<button type="button" class="ved-tab" data-view="' + k + '" aria-pressed="' + pressed + '">' + esc(name) + '</button>'; };
    var html = (eg ? chip('eg', 'Example', egOn) : '') + (both ? chip('photo', cfg.photoLabel || 'In place', on && !egOn) + chip('flat', cfg.flatLabel || 'To scale', !on && !egOn) : eg ? chip('photo', 'Your design', !egOn) : '');
    hide(v, !html);
    if (v.innerHTML !== html) v.innerHTML = html;
    put('.ved-foot2', egOn ? 'A made-up example · yours shows here as you design it' : cfg.quoteOnly ? 'A first idea · not to scale' : on && !cfg.flatLabel ? 'Shown in place · not to scale' : val(cfg.foot, S) || 'Preview to scale · not a print proof');
  }

  function put(q, words) { var e = $(q); if (e.textContent !== words) e.textContent = words; }
  function hide(e, off) { if (e.hidden !== !!off) e.hidden = !!off; }
  function paint() {
    settle(); keep(); stash();   /* every change ends in a paint, so this is where remembered answers are saved */
    VED.D.odd = {}; VED.D.big = fine();
    var v = seen(), photo = cfg.photo && S._view !== 'flat' && VED.SCENES ? clear(cfg.photo, v) : '', svg = '<svg viewBox="0 0 600 400" role="img" aria-label="' + esc(cfg.name) + ' preview">' + clear(cfg.draw, v) + '</svg>';
    var eg = S._view === 'eg' && (VED.EG || {})[cfg.key];
    morph($('.ved-stage'), eg ? '<img class="ved-eg" src="' + esc(eg.src) + '" alt="' + esc(eg.alt) + '" width="1200" height="800">' : photo || svg);
    views(!!photo, !!photo || (cfg.photo && VED.SCENES && S._view === 'flat' && !!cfg.photo(v, api))); fitScene();
    morph($('.ved-meta'), eg ? '' : '<b>' + together(esc(cfg.meta(v, api))) + '</b>');
    var p = priceNow(), msgs = messages(), blocked = msgs.some(function (m) { return m.level === 'error'; });
    put('.ved-total', money(p.total));
    put('.ved-post', p.variant ? withPost(p.total) : '');
    var row = $('.ved-tiers'), cols; if (row) { morph(row, breaks()); cols = String((bands.match(/\d+/) || [1])[0]); if (row.style.getPropertyValue('--c') !== cols) row.style.setProperty('--c', cols); }
    put('.ved-unit', p.qty > 1 ? p.qty + ' × ' + money(p.each) + ' each' : '');
    var tell = function (h) { if (h !== said) $('.ved-msgs').innerHTML = said = h; }, words = msgs.filter(function (m) { return !m.quiet && !m.near; }).map(function (m) { return note(m.level, m.msg); }).join('');   /* only when it changes: a screen reader reads this box out */
    var btn = $('.ved-add'), q = $('.ved-quote');
    hide(btn, !p.variant || cfg.quoteOnly); hide(q, p.variant && !cfg.quoteOnly);
    var again = $('.ved-again'); hide(again, btn.hidden || swap); hide($('.ved-made'), again.hidden); again.disabled = busy; again.setAttribute('aria-disabled', blocked);
    morph($('.ved-made'), (made ? '<b>' + made + (made === 1 ? ' design' : ' designs') + ' added.</b> <a href="/cart">Go to cart</a>' : 'Keeps your size and settings, ready for the next one.') +
      (p.total + inCart < POST_FREE ? (made ? '. One ' : ' One ') + money(POST) + ' delivery for your whole cart, free from ' + money(POST_FREE) + '.' : ''));
    btn.disabled = busy; btn.setAttribute('aria-disabled', blocked);   /* pressable even when something is missing: showMissing() says what */
    /* quoteOnly: nothing is priced online, the only way on is the quote button */
    hide($('.ved-pricerow'), cfg.quoteOnly); hide($('.ved-mockup'), !ride()); hide($('.ved-proof'), cfg.quoteOnly || ride());
    if (cfg.quoteOnly) return tell(words);
    if (sent && !swap) words += '<div class="ved-note"><b>You have one of these in your cart already.</b> Spotted a mistake? <button type="button" class="ved-link" data-fix>Change the one in your cart</button>. Want another one? Carry on and add it.</div>';
    if (enquiry()) words += '<div class="ved-note">Happy with it? Send us this design and we’ll confirm the price and get it cut. Your design details are copied for you to paste into the message.</div>';
    else if (!p.variant) words += '<div class="ved-note">This order is bigger than we take online. Send it to us: we check it and confirm the price.</div>';
    tell(words);
  }

  /* ---------- enquiry mode ----------
     A store without the price-anchor product (another shop reusing a designer) can't bill
     through the cart, so the quote button opens the contact page with the design summary
     on the customer's clipboard. */
  function enquiry() { return !Object.keys(anchors[cfg.anchor] || {}).length; }
  function summary() {
    return wanted().concat(cfg.name + ': ' + cfg.meta(S, api)).concat(cfg.quoteOnly ? [] : 'Price shown: ' + money(priceNow().total), cfg.quoteOnly && !cfg.qty && !cfg.steps.some(function (st) { return st.t === 'qty'; }) ? [] : 'Quantity: ' + qtyOf(), VEFiles.lines(cfg.props(S, api)), uploads().filter(function (f) { return !f.file; }).map(function (f) { return f.label + ': ' + f.name + ' (over 20 MB, I will email it)'; }));
  }
  function uploads() {
    var out = [];
    cfg.steps.forEach(function (st) { var f = st.t === 'upload' && (!st.when || st.when(S, api)) && files[cfg.key + ':' + st.id]; if (f) out.push({ label: st.prop || st.label || 'Artwork', file: f.file, name: f.name }); });
    return out;
  }
  /* every link to the quote page takes the design and the customer's files with it */
  function sendDesign(e) {
    var a = e.target.closest('a'), map = anchors[cfg.anchor] || {}, lines;
    if (a && a.hasAttribute('data-ask')) try { a.href = VEFiles.whatsapp(S._view === 'eg' || seen() !== S ? [cfg.name] : summary().concat(uploads().filter(function (f) { return f.file; }).map(function (f) { return f.label + ': ' + f.name + ' (I can send it here)'; }))); } catch (x) {}   /* the plain link still works */
    if (!a || a.getAttribute('href') !== opts.quote) return;
    e.preventDefault(); if (cfg.quoteOnly && a.classList.contains('ved-quote') && showMissing()) return;   /* we can't draw it for a vehicle or a gym we don't know */
    try { lines = summary(); } catch (x) { lines = [cfg.name]; }
    if (uploads().length && a.classList.contains('ved-quote')) a.textContent = 'Saving your file…';
    VEFiles.toQuote({ variant: map[Object.keys(map)[0]], lines: lines, files: uploads(), url: opts.quote, fields: cfg.fields ? cfg.fields(S, api) : {} });   /* fields = boxes of the quote form that are answered here already */
  }

  /* ---------- the size rule ---------- */
  var want = {};   /* sizes typed over our limits, by the box they were typed in */
  function wanted() {
    return cfg.steps.filter(function (st) { return st.t === 'size' && (!st.when || st.when(S, api)) && st.fields.some(function (f) { return want[st.id + '_' + f.k]; }); }).map(function (st) {
      return 'Size I need: ' + st.fields.map(function (f) { var k = st.id + '_' + f.k; return f.l.toLowerCase() + ' ' + (want[k] || S[k]) + ' ' + (st.unit || 'cm'); }).join(', ') + ' (more than the online designer makes)';
    });
  }
  function applySize(st, key, raw) {
    var f = st.fields.filter(function (x) { return st.id + '_' + x.k === key; })[0], step = f.step || 1;
    var v = +(Math.round(raw / step) * step).toFixed(2), msg = '';
    if (isNaN(v)) v = f.v;
    var max = val(f.max, S), min = val(f.min, S);
    delete want[key];
    if (v > max) { want[key] = raw; v = max; msg = 'Changed from ' + raw + ' to ' + max + ' ' + (st.unit || 'cm') + ': that is ' + (val(f.why, S) || 'the most you can order online') + '. Need ' + raw + '? ' + quoteLink() + ' and your size goes with you.'; }
    if (v < min) { v = min; if (st.follows) msg = 'Changed from ' + raw + ' to ' + min + ' ' + (st.unit || 'cm') + ': that is the smallest you can order here.'; }
    S[key] = v;
    /* ratio(S, api) = width / height: the other side follows, and the smaller side is the one held to pairMax */
    var rt = st.ratio && st.fields.length === 2 && st.ratio(S, api);
    if (rt) {
      var ka = st.id + '_' + st.fields[0].k, kb = st.id + '_' + st.fields[1].k, r1 = function (n) { return Math.max(1, Math.round(n)); };
      if (key === ka) S[kb] = r1(S[ka] / rt); else S[ka] = r1(S[kb] * rt);
      if (st.pairMax && Math.min(S[ka], S[kb]) > st.pairMax) {
        want[ka] = S[ka]; want[kb] = S[kb];
        if (rt >= 1) { S[kb] = st.pairMax; S[ka] = r1(st.pairMax * rt); } else { S[ka] = st.pairMax; S[kb] = r1(st.pairMax / rt); }
        msg = 'The shorter side can be ' + st.pairMax + ' cm at most, so the largest this can be is ' + S[ka] + ' × ' + S[kb] + ' cm. Need it bigger? ' + quoteLink() + ' and your size goes with you.';
      }
      var top = st.fields.map(function (x) { return val(x.max, S); });   /* a long thin logo: the side that follows has a longest too */
      if (S[ka] > top[0] || S[kb] > top[1]) {
        want[ka] = want[ka] || S[ka]; want[kb] = want[kb] || S[kb];
        if (rt >= 1) { S[ka] = top[0]; S[kb] = r1(top[0] / rt); } else { S[kb] = top[1]; S[ka] = r1(top[1] * rt); }
        msg = 'The longer side can be ' + Math.max(top[0], top[1]) + ' cm at most, so the largest this can be is ' + S[ka] + ' × ' + S[kb] + ' cm. Need it bigger? ' + quoteLink() + ' and your size goes with you.';
      }
      notes[st.id] = msg;
      return;
    }
    if (st.pairMax && st.fields.length === 2) {
      var a = st.id + '_' + st.fields[0].k, b = st.id + '_' + st.fields[1].k;
      if (S[a] > st.pairMax && S[b] > st.pairMax) {
        var other = key === a ? b : a, of = st.fields[key === a ? 1 : 0];
        want[other] = S[other]; S[other] = st.pairMax;
        msg = 'One side has to be ' + st.pairMax + ' cm or less (that’s the widest we ' + (st.pairVerb || (st.pairMax === VED.LIMITS.cut ? 'cut' : 'print')) + '), so the ' + of.l.toLowerCase() + ' is now ' + st.pairMax + ' cm. Need both bigger? ' + quoteLink() + ' and your sizes go with you.';
      }
    }
    notes[st.id] = msg;
  }
  /* What comes in from outside (a link, the last design, this page before a refresh) never went through the boxes, so the limits are checked
     here, with the note a typed size gets. A size that is allowed is not touched, not even rounded. */
  function within() {
    cfg.steps.forEach(function (st) {
      if (st.t === 'qty') S.qty = Math.max(qtyMin(st), Math.min(9999, Math.floor(S.qty) || 1));
      if (st.t !== 'size') return;
      var on = !st.when || st.when(S, api), K = st.fields.map(function (f) { return st.id + '_' + f.k; }), two = st.pairMax && K.length === 2, say = [];
      var out = function (i) {   /* a side that followed the shape of their logo can be under the smallest, never both */
        var f = st.fields[i], v = S[K[i]], lo = val(f.min, S), side = st.ratio && K.length === 2 && v >= 1 && S[K[1 - i]] >= lo;
        return v > val(f.max, S) || (v < lo && !side);
      };
      st.fields.forEach(function (f, i) {
        if (!out(i) && !(two && !i && Math.min(S[K[0]], S[K[1]]) > st.pairMax)) return;
        if (on) { applySize(st, K[i], S[K[i]]); if (notes[st.id]) say.push(notes[st.id]); return; }
        S[K[i]] = Math.max(val(f.min, S), Math.min(val(f.max, S), S[K[i]]));   /* not asked now: put right without a word */
        if (two && Math.min(S[K[0]], S[K[1]]) > st.pairMax) S[K[1]] = st.pairMax;
      });
      if (say.length) notes[st.id] = say.join(' ');
    });
  }
  /* a limit can depend on other answers (letters with tails cut shorter), so
     re-check every visible size after any change - without re-rendering, which
     would steal focus from the field being typed in */
  function reclamp() {
    cfg.steps.forEach(function (st) {
      if (st.t === 'chips' && !st.multi && typeof st.opts === 'function' && (!st.when || st.when(S, api))) { var O = st.opts(S, api).map(function (o) { return Array.isArray(o) ? o[0] : o; }); if (O.length && O.indexOf(S[st.id]) < 0) S[st.id] = O.indexOf(st.v) > -1 ? st.v : O[O.length - 1]; return; }
      if (st.t !== 'size' || (st.when && !st.when(S, api))) return;
      st.fields.forEach(function (f) {
        var key = st.id + '_' + f.k, mx = val(f.max, S), el = document.getElementById(ID(st, f.k)), rg = document.getElementById(ID(st, f.k) + '-r');
        if (el) el.max = mx;
        if (rg) rg.max = mx;
        if (S[key] > mx) { S[key] = mx; if (el) el.value = mx; }
        if (rg) rg.value = S[key];
      });
    });
  }
  function sizeStep(id) { return cfg.steps.filter(function (x) { return x.t === 'size' && x.id === id; })[0]; }

  /* ---------- uploads ---------- */
  /* Excel on Windows saves a CSV in its own old code, not UTF-8. Read as UTF-8 all the same, every é and ñ is a black diamond, on the sign too */
  function decode(buf) {
    var b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength)), t;
    try { t = new TextDecoder(b[0] === 255 && b[1] === 254 ? 'utf-16le' : 'utf-8', { fatal: true }).decode(buf); } catch (e) { t = new TextDecoder('windows-1252').decode(buf); }
    return t.replace(/\r\n?/g, '\n');
  }
  /* What is really in a picture. With no background of its own it has a shade: rec.tone, and rec.flat = how much of it is that shade
     (see messages: a white logo on white is a blank sticker). A logo also loses the empty space saved round it, see-through or white,
     or it comes out tiny in the middle of the size they pay for: then this is true, and what is left loads. rec.bare = it was a lot, so say so. rec.file stays as sent */
  function look(rec, img, st) {
    rec.one = st.cut;   /* cut from one colour: only its shape is used */
    var k = 800 / Math.max(rec.w, rec.h), W = Math.max(1, Math.round(rec.w * k)), H = Math.max(1, Math.round(rec.h * k)), c = document.createElement('canvas'), x = c.getContext('2d'), bins = [], all = 0, l = W, t = H, r = 0, b = 0, d, i, n, g, q, at, clear;
    c.width = W; c.height = H; x.drawImage(img, 0, 0, W, H); d = x.getImageData(0, 0, W, H).data;
    at = [0, W - 1, (H - 1) * W, H * W - 1].map(function (n) { return [].slice.call(d, n * 4, n * 4 + 4); }); q = at[0];
    clear = at.every(function (p) { return p[3] < 20; });
    if (!clear && !at.every(function (p) { return p[3] > 250 && (st.cut || Math.min(p[0], p[1], p[2]) > 235) && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 30; })) return;
    for (n = 0; n < 16; n++) bins.push(0);
    for (n = 0; n < W * H; n++) {
      i = n * 4; if (clear ? d[i + 3] < 100 : Math.abs(d[i] - q[0]) + Math.abs(d[i + 1] - q[1]) + Math.abs(d[i + 2] - q[2]) < 60) continue;
      g = n % W; if (g < l) l = g; if (g > r) r = g; b = (n - g) / W; if (b < t) t = b;
      all++; bins[(.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) >> 4]++;
    }
    if (!all) return;
    if (clear) { g = bins.indexOf(Math.max.apply(null, bins)); rec.tone = g * 16 + 8; rec.flat = ((bins[g - 1] || 0) + bins[g] + (bins[g + 1] || 0)) / all; }
    g = (r - l + 1) * (b - t + 1) / (W * H); if (st.id !== 'logo' || g > (st.tight || .85)) return;   /* tight = its size is worked out from its shape, so a little empty space counts too */
    l = Math.max(0, l - 1) / k; t = Math.max(0, t - 1) / k; r = Math.min(W, r + 2) / k - l; b = Math.min(H, b + 2) / k - t;   /* from here r and b are its width and height */
    k = 1600 / Math.max(r, b); if (!rec.vec) k = Math.min(1, k);
    n = rec.w * k; i = rec.h * k; rec.bare = g < .6; rec.w = Math.round(r); rec.h = Math.round(b); c.width = Math.round(r * k); c.height = Math.round(b * k);
    if (rec.vec) x.drawImage(img, -l * k, -t * k, n, i); else x.drawImage(img, l, t, r, b, 0, 0, c.width, c.height);   /* an SVG with no size of its own comes out zoomed when only a part of it is asked for */
    c.toBlob(function (f) { img.src = rec.url = URL.createObjectURL(f); });
    return true;
  }
  function unseen() { return 'We can’t show this file here, but it comes to us with your ' + (cfg.quoteOnly ? 'request.' : 'order.'); }
  function takeFile(id, file, back) {   /* back = their own file, put back with the settings it was sold with */
    var st = cfg.steps.filter(function (x) { return x.id === id; })[0], key = cfg.key + ':' + id;
    notes[id] = '';
    if (!file) return;
    if (!(st.accept || '.pdf,.svg,.png,.jpg,.jpeg,.jfif,.webp,.ai,.eps,.heic').split(',').some(function (x) { return file.name.toLowerCase().slice(-x.length) === x; })) {   /* "all files" in the file box lets anything through */
      notes[id] = 'We can’t use ' + esc(file.name) + ' here. Upload one of these: ' + esc(st.types || 'PDF, SVG, PNG, JPG, AI or EPS') + '.' + (st.readText ? ' In Excel or Numbers, save your list as a CSV first.' : ''); renderSteps(); return paint();
    }
    if (!file.size) { notes[id] = esc(file.name) + ' is empty, so there is nothing in it to make. Choose it again, or save a new copy of it first.'; renderSteps(); return paint(); }
    /* over 20 MB the cart can't carry it: the order goes ahead and says the file is coming by email */
    var big = file.size > 20 * 1024 * 1024, rec = files[key] = { name: file.name, file: big ? null : file, url: '', w: 0, h: 0 };
    if (big) notes[id] = 'That file is ' + Math.round(file.size / 1048576) + ' MB and we can take 20 MB here. You can still order: email it to <a href="mailto:support@vectoredge.co.uk">support@vectoredge.co.uk</a> with your order number. Or save a smaller copy and upload that.';
    else if (st.pages && /\.pdf$/i.test(file.name)) notes[id] = 'Got it. We can’t show a PDF in the preview. If it has more than one page, each page is made as one ' + st.pages + ', so set the quantity to the number of pages.';
    else if (!st.readText && !/^image\//.test(file.type)) notes[id] = unseen();
    if (/^image\//.test(file.type)) {
      rec.url = URL.createObjectURL(file);
      var img = new Image();
      rec.vec = /svg/.test(file.type);
      img.onerror = function () { rec.url = ''; notes[id] = notes[id] || unseen() + ' If it doesn’t open for you either, choose another one.'; renderSteps(); paint(); };
      img.onload = function () {
        if (!rec.w) { rec.w = img.naturalWidth || 1000; rec.h = img.naturalHeight || 1000; try { if (look(rec, img, st)) return; } catch (e) {} }
        if (rec.bare) notes[id] = 'We took off the empty space round your logo, so it doesn’t come out small.';
        rec.img = img; if (!back) { if (S.ori && st.id !== 'logo' && rec.w !== rec.h) S.ori = rec.w > rec.h ? 'Landscape' : 'Portrait'; if (cfg.onFile) cfg.onFile(id, rec, S); S.sitBy = 0; } if (st.minpx && (st.id === 'logo' ? Math.max : Math.min)(rec.w, rec.h) < st.minpx && !rec.vec) notes[id] = (rec.bare ? notes[id] + ' ' : '') + 'This picture is small (' + rec.w + ' × ' + rec.h + ' px), so it may look soft when it is made. A bigger picture or a PDF is safer.'; renderSteps(); paint(); };
      img.src = rec.url;
    } else if (st.readText && /\.(csv|txt)$/i.test(file.name)) {
      var r = new FileReader();
      r.onload = function () { rec.text = decode(r.result); renderSteps(); paint(); };
      r.readAsArrayBuffer(file);
    }
    holdFiles('!' + cfg.key); renderSteps(); paint();
  }

  /* ---------- cart ---------- */
  /* the flat drawing, with any uploaded picture shrunk into it: the cart shows it beside the line (ve-cart-pics.js) */
  function picture() {
    VED.D.big = 1;
    var svg = '<svg viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg">' + clear(cfg.draw, S) + '</svg>';
    Object.keys(files).forEach(function (k) { var f = files[k]; if (f && f.img && svg.indexOf(f.url) > -1) svg = svg.split(f.url).join(VEPics.shrink(f.img, f.w, f.h)); });
    return svg;
  }
  /* "Add This and Do Another": what makes this design its own goes, everything else stays as the customer set it, and the
     page goes back to the first thing to fill in. VED.OPTIONS next lists what that is; without it, the required uploads. */
  function nextDesign() {
    var N = val(cfg.next, S) || ((VED.OPTIONS || {})[cfg.key] || {}).next || cfg.steps.filter(function (st) { return st.t === 'upload' && st.req; }).map(function (st) { return st.id; });
    N.concat('notes').forEach(function (k) {
      var st = cfg.steps.filter(function (x) { return x.id === k; })[0];
      delete files[cfg.key + ':' + k];
      if (typeof S[k] === 'string' && (!st || /^(text|area)$/.test(st.t))) S[k] = '';   /* only words: a choice or a size stays */
    });
    cfg.steps.forEach(function (st) { if (st.t === 'confirm') S[st.id] = false; });
    notes = {}; want = {}; made++; paint();
    var to = cfg.steps.filter(function (st) { return st.id && N.indexOf(st.id) > -1 && (!st.when || st.when(S, api)); })[0];
    goTo((to || cfg.steps.filter(function (st) { return st.id; })[0]).id, '<b>Added to your cart.</b> Your settings are still here: ' + (!to || !/^(upload|text|area)$/.test(to.t) ? 'change what’s different for the next one' : to.t === 'upload' ? 'upload the next one' : 'type the next one') + '. <a href="/cart">Go to cart</a>');
  }
  /* the count on the cart at the top of the page, as the theme's own add button does it */
  function cartCount(r) { try { $('#cart-icon-bubble', document).innerHTML = new DOMParser().parseFromString(r.sections['cart-icon-bubble'], 'text/html').querySelector('.shopify-section').innerHTML; } catch (e) {} }
  function label() { return swap ? 'Save the Change ' : 'Add to Cart '; }
  function sending(btn, on) { busy = on; ['.ved-add', '.ved-again'].forEach(function (c) { $(c).disabled = on; }); $('.ved-add').firstChild.textContent = on && !btn ? (swap ? 'Saving… ' : 'Adding… ') : label(); $('.ved-again').textContent = on && btn ? 'Adding…' : 'Add This and Do Another'; }
  function addToCart(again) {
    var p = priceNow();
    if (busy || cfg.quoteOnly || !p.variant || showMissing()) return;
    var fd = new FormData(), props = cfg.props(S, api), k;
    fd.append('id', p.variant); fd.append('quantity', p.qty);
    fd.append('properties[Product]', cfg.name);
    for (k in props) if (props[k] !== '' && props[k] != null) {
      if (String(props[k]).length > 400) fd.append('properties[' + k + ' (file)]', new File([String(props[k])], k.toLowerCase().replace(/\W+/g, '-') + '.txt', { type: 'text/plain' }));
      else fd.append('properties[' + k + ']', props[k]);
    }
    fd.append('properties[Unit price]', money(p.each));
    fd.append('properties[Price]', money(p.total));
    uploads().forEach(function (f) { if (f.file) fd.append('properties[' + f.label + ']', f.file, f.name); else fd.append('properties[' + f.label + ']', f.name + ' (over 20 MB, customer will email it)'); });
    fd.append('properties[_designer]', cfg.key);
    try { if (k = seeLink()) fd.append('properties[_See the design]', k); } catch (e) {}   /* may never stop an order */
    var code = Date.now().toString(36), held = holdFiles(code); fd.append('properties[_design]', code);
    if (again) fd.append('sections', 'cart-icon-bubble');
    sending(again, true);
    /* a design we lay out ourselves (a show board, a price list) can bring the file we print from: cfg.printFiles(S, api) gives
       [{ label, file }], or a promise of them. Whatever goes wrong there, the order still goes through */
    Promise.resolve().then(function () { return cfg.printFiles ? cfg.printFiles(S, api) : []; }).catch(function () { return []; })
      .then(function (made) { (made || []).forEach(function (m) { if (m && m.file && m.file.size < 20 * 1024 * 1024) fd.append('properties[' + m.label + ']', m.file, m.file.name); });
        return fetch('/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: fd }); })
      .then(function (r) { if (!r.ok) return r.json().then(function (e) { throw new Error(e.description || 'Cart error'); }); 
        saveDesign(code); try { VEPics.keep(picture(), code); } catch (e) {}   /* only for this browser's cart page: neither may ever stop an order */
        return Promise.all([r.json().catch(function () { return {}; }), held]).then(function (x) { return x[0]; }); })
      .then(function (j) {
        try { if (again) sessionStorage.removeItem(SENT + cfg.key); else sessionStorage.setItem(SENT + cfg.key, (j.items ? j.items[0] : j).key || ''); } catch (e) {}
        if (swap) return fetch('/cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: swap, quantity: 0 }) }).catch(function () {}).then(function () {
          try { var u = new URL(location.href); u.searchParams.delete('swap'); u.searchParams.delete('design'); history.replaceState(null, '', u); } catch (e) {}   /* Back must not save over a line that has gone */
          window.location.href = '/cart';
        });
        if (!again) { window.location.href = '/cart'; return; }
        sending(again, false); cartCount(j); nextDesign(); readCart(); })
      .catch(function (e) { sending(again, false); $('.ved-msgs').innerHTML = said = '<div class="ved-note is-error"><b>Not in your cart yet:</b> ' + esc(VEFiles.sorry(e)) + ' Or ' + quoteLink('send it to us as a quote') + '.</div>'; $('.ved-msgs').scrollIntoView({ block: 'center' }); });
  }

  /* ---------- events ---------- */
  function bind() {
    var steps = $('.ved-steps');
    ['input', 'change', 'click'].forEach(function (t) { steps.addEventListener(t, function (e) { if (S._view === 'eg' && (t !== 'click' || e.target.closest('button'))) S._view = ''; }, true); });
    steps.addEventListener('input', function (e) {
      var el = e.target, k = el.dataset.k;
      if (el.dataset.hr) { S[el.dataset.hr][el.dataset.day][+el.dataset.i] = el.value; return paint(); }
      if (el.dataset.tick) { S[el.dataset.tick] = el.checked; return paint(); }   /* now, not only on change: clearing the reminder redraws in between and took the tick off again */
      if (!k) return;
      if (k === 'qty') {   /* the price follows as it is typed; the box itself is tidied when it is left */
        var n = parseInt(el.value, 10); if (n >= qtyMin(cfg.steps.filter(function (x) { return x.t === 'qty'; })[0])) { S.qty = Math.min(9999, n); renderSteps(); paint(); }
        return;
      }
      if (el.dataset.size) {
        var st = sizeStep(el.dataset.size), f = st.fields.filter(function (x) { return st.id + '_' + x.k === k; })[0], v = parseFloat(el.value);
        if (el.type === 'range') {   /* a drag runs the size rule as it goes; the other side and the typed box follow */
          applySize(st, k, v);
          st.fields.forEach(function (x) { var a = document.getElementById(ID(st, x.k)); if (a) a.value = S[st.id + '_' + x.k]; });
          if (st.follows) document.getElementById(ID(st, 'f')).firstChild.textContent = val(st.follows, S);
          return paint();
        }
        if (isNaN(v) || v < val(f.min, S) || v > val(f.max, S)) return;
        S[k] = v; var rg = document.getElementById(ID(st, f.k) + '-r'); if (rg) rg.value = v;
        renderSteps(); return paint();   /* the "+£" on the choices follow now: when the box was left they jumped, and the tap that left it was lost */
      }
      typing = k; var was = S[k]; S[k] = el.type === 'number' ? (el.value === '' ? '' : +el.value) : el.value;
      if (VED.follow) VED.follow(cfg, S, k, was);
      var c = steps.querySelector('[data-count="' + k + '"]'); if (c) c.textContent = el.value.length + ' / ' + el.maxLength;
      reclamp(); renderSteps(); paint();   /* redraw now, not when the box is left: that moved the page and lost the next click */
    });
    steps.addEventListener('change', function (e) {
      var el = e.target, k = el.dataset.k; typing = '';
      if (el.dataset.up) { takeFile(el.dataset.up, el.files && el.files[0]); el.value = ''; return; }   /* emptied once read, or a browser ignores the same file picked again after Remove or for another size */
      if (el.dataset.tick) { S[el.dataset.tick] = el.checked; return paint(); }
      if (el.dataset.open) { var H = S[el.dataset.open], dy = el.dataset.day, was = S._shut = S._shut || {}; if (!el.checked) was[dy] = H[dy]; H[dy] = el.checked ? was[dy] || ['09:00', '17:30'] : ['', '']; renderSteps(); return paint(); }
      if (el.dataset.hr) return renderSteps();
      if (k === 'qty') { var qs = cfg.steps.filter(function (x) { return x.t === 'qty'; })[0]; S.qty = Math.max(qtyMin(qs), Math.min(9999, parseInt(el.value, 10) || 1)); el.value = S.qty; }
      else if (el.dataset.size) { applySize(sizeStep(el.dataset.size), k, parseFloat(el.value)); el.value = S[k]; }   /* the box shows what will be made */
      else if (k === 'veh_reg') el.value = S[k] = VED.reg(el.value);
      else if (!k) return;
      renderSteps(); paint();
    });
    steps.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var d = b.dataset, qs = cfg.steps.filter(function (x) { return x.t === 'qty'; })[0];
      if (d.q) S.qty = Math.max(qtyMin(qs), S.qty + (+d.q));
      else if (d.qset) S[qs ? 'qty' : 'gen_n'] = +d.qset;
      else if (d.rm) { delete files[cfg.key + ':' + d.rm]; notes[d.rm] = ''; }
      else if (d.preset) { var st = sizeStep(d.preset); d.v.split(',').forEach(function (v, i) { S[st.id + '_' + st.fields[i].k] = +v; delete want[st.id + '_' + st.fields[i].k]; }); notes[st.id] = ''; }
      else if (d.same) { var H = S[d.same]; Object.keys(H).forEach(function (x) { if (H[x][0] || H[x][1]) H[x] = H[d.day].slice(); }); }
      else if (d.multi) { var a = S[d.set], i = a.indexOf(d.v); if (i > -1) { if (a.length > 1 || cfg.steps.some(function (x) { return x.id === d.set && x.none; })) a.splice(i, 1); } else a.push(d.v); }   /* none: nothing chosen is an answer too */
      else if (d.set) { S[d.set] = d.v; if ('_' + d.set in S) { delete S['_' + d.set]; notes[d.set] = ''; } if (d.set === 'sit') S.sitBy = 1; if (cfg.onSet) cfg.onSet(d.set, S, api, notes); }
      else return;
      var at = document.activeElement; if (at && at.dataset.size) at.value = S[at.dataset.k];   /* the box with the cursor in it is not redrawn, but a button like Make it fit can change it */
      renderSteps(); paint();
    });
    /* the note under a step goes as soon as something is answered */
    ['input', 'change', 'click'].forEach(function (t) { steps.addEventListener(t, function (e) { if (flash && (t !== 'click' || e.target.closest('button'))) { flash = null; renderSteps(); } }); });
    $('.ved-views').addEventListener('click', function (e) { var b = e.target.closest('[data-view]'); if (!b) return; S._view = b.dataset.view; paint(); });
    if (window.ResizeObserver) {
      new ResizeObserver(resized).observe($('.ved-stage'));
      new ResizeObserver(function () { var w = inner(); if (!(w > 0) || w === room) return; room = w; if (fam) familyPick(); renderSteps(); }).observe($('.ved-rail'));   /* the tiles' columns follow the width they have */
    } else window.addEventListener('resize', resized);
    $('.ved-add').addEventListener('click', function () { addToCart(false); });
    $('.ved-again').addEventListener('click', function () { addToCart(true); });
    /* Back from the cart can bring this page out of the browser's memory with the button still saying Adding… */
    window.addEventListener('pageshow', function (e) { if (!e.persisted) return; sending(false, false); cfg.steps.forEach(function (st) { if (st.t === 'confirm') S[st.id] = false; }); renderSteps(); paint(); readCart(); });
    root.addEventListener('click', sendDesign);
    /* phones open their own share sheet (WhatsApp, email, notes), computers copy the link */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-send]'), u, show; if (!b) return;
      u = seeLink(true); show = function () { window.prompt('Copy this link. It opens your design again.', u); };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: cfg.name, text: cfg.name + ', ' + $('.ved-meta').textContent, url: u }).catch(function (x) { if (x.name !== 'AbortError') show(); }); return; }
      if (!navigator.clipboard) return show();   /* pages opened inside Facebook or Instagram */
      navigator.clipboard.writeText(u).then(function () { b.nextSibling.textContent = '. Link copied: paste it into an email or a message. It opens this design on any phone or computer.'; }, show);
    });
    /* "Change the one in your cart": from here on this page saves over that line, as if they had come from the cart */
    root.addEventListener('click', function (e) {
      if (!e.target.closest('[data-fix]')) return;
      swap = sent; sending(false, false); readCart(); paint();
      $('.ved-msgs').insertAdjacentHTML('afterbegin', '<div class="ved-note" role="status">You are changing the one in your cart. Put it right, tick the box, then press <b>Save the Change</b>.</div>');
      $('.ved-add').focus({ preventScroll: true });
    });
    var more = document.querySelector('.ved-seo__cta'); if (more) more.addEventListener('click', sendDesign);
  }

  /* ---------- shell + hub ---------- */
  /* brand rule: one highlighted phrase in a headline, here the last word */
  function headline(t) { var i = t.lastIndexOf(' ') + 1; return esc(t.slice(0, i)) + '<em>' + esc(t.slice(i)) + '</em>'; }
  /* a family is one product with a first question: the answer swaps in that member's own designer */
  function familyPick() {
    var el = $('.ved-family'); if (!el) return;
    room = room || inner();
    el.innerHTML = '<div class="ved-step"><div class="ved-label"><span>' + esc(fam.ask || 'What do you need') + '</span></div><div class="ved-cards"' + tiles(fam.members.map(function (m) { return m[0]; }), 0, 164, 19) + '>' + fam.members.map(function (m) { return '<button type="button" class="ved-card" data-fam="' + esc(m[1]) + '" aria-pressed="' + (m[1] === cfg.key) + '"><span class="h">' + esc(m[0]) + '</span>' + (m[2] ? '<span class="s">' + esc(m[2]) + '</span>' : '') + '</button>'; }).join('') + '</div></div>';
  }
  function useMember(k) { cfg = VED.products[k]; S = initState(cfg); unstash(S); notes = {}; want = {}; sent = ''; flash = null; within(); familyPick(); renderSteps(); paint(); readCart(); backFiles(); }
  /* self in VED.OPTIONS: worn, hung up or stuck on by whoever ordered it. Nobody has that fitted, so the page doesn't offer it */
  function fitline() {
    var own = root.dataset.fitted || cfg.fitted;
    return !own && ((VED.OPTIONS || {})[cfg.key] || {}).self ? '' : '<span class="ved-fitted">' + (own ? esc(own) : 'Supplied ready to fit. Want it fitted? ' + quoteLink('Get a free mockup') + '. We come to you across West London.') + '</span>';
  }
  function shell() {
    root.innerHTML = '<a class="ved-back" href="' + esc(opts.hub) + '">← All designers</a><div class="ved-shell">' + (root.dataset.head === 'off' ? '' : '<div class="ved-head"><div><h1 class="ved-name">' + headline(root.dataset.title || (fam || cfg).name) + '</h1></div><div class="ved-facts">' + esc((fam || cfg).facts).replace(/ \u00b7 /g, '\u00a0\u00b7 ') + '</div></div>') +   /* data-head="off": the page renders its own H1 */
      '<div class="ved-grid"><div class="ved-stagecol"><div class="ved-stagewrap"><div class="ved-stage"></div><div class="ved-views" role="group" aria-label="Preview view" hidden></div><div class="ved-stagefoot ved-mono"><span class="ved-meta"></span><span class="ved-foot2">Preview to scale · not a print proof</span></div></div></div>' +
      '<div class="ved-rail"><div class="ved-family"></div><div class="ved-steps"></div><div class="ved-msgs" aria-live="polite"></div><div class="ved-pricebar"><div class="ved-pricerow"><span class="ved-eyebrow">Total</span><span><span class="ved-total">£0</span><div class="ved-unit"></div><div class="ved-post"></div></span></div>' +
      '<button class="ved-btn ved-add" type="button">' + label() + '</button><a class="ved-btn is-quote ved-quote" href="' + esc(opts.quote) + '" hidden>' + esc(root.dataset.quoteLabel || 'Get a Free Mockup') + '</a></div>' +
      '<div class="ved-next"><span class="ved-mockup" hidden>' + VED.MOCKUP + '</span><button class="ved-btn is-quote ved-again" type="button">Add This and Do Another</button><span class="ved-sub ved-made"></span><span class="ved-fitted ved-proof">We email you a proof before we make anything.</span><span class="ved-fitted">Not ready yet? <button type="button" class="ved-link" data-send>Send yourself this design</button><span role="status"> and carry on later, on any phone or computer.</span></span>' + fitline() + '<span class="ved-fitted ved-stuck">Stuck, or not sure what to pick? Call <a href="tel:+447348580359">07348 580 359</a> or <a href="https://wa.me/447348580359" target="_blank" rel="noopener" data-ask>ask on WhatsApp</a>. Your design details go with the message.</span></div></div></div></div>';
  }
  function hub() {
    var go = function () { if (location.hash.length > 1) { var at = document.getElementById(location.hash.slice(1)); if (at) at.scrollIntoView(); } };
    /* the All designers page is printed by the server (snippets/ve-hub-list.liquid), so it can be read without scripts: leave it as it is */
    var printed = root.querySelector('.ved-hublist'); if (printed) { printed.style.visibility = ''; return go(); }
    var groups = {}, html = '<div class="ved-hubhead"><h1>Design it here. <em>We make it.</em></h1><p>Pick a product, set it up to size and see it before you pay. If it’s bigger than the page allows, we’ll quote it. UK delivery ' + money(POST) + ', free from ' + money(POST_FREE) + '.</p></div>';
    /* On a real designer page (its handle is mapped, or it is the hub) link to each designer's own
       page; anywhere else (?view=designer previews, the harness) fall back to ?p= on this page.
       VED.SOON = pages that are still hidden in the shop: those designers open with ?p= as well. */
    var byKey = {}, H = VED.HANDLES || {}, soon = VED.SOON || [], onSite = root.dataset.handle === 'design-online' || !!H[root.dataset.handle];
    Object.keys(H).forEach(function (h) { if (soon.indexOf(h) < 0) byKey[H[h]] = h; });
    var link = function (k) { if (onSite && byKey[k]) return '/pages/' + byKey[k]; var u = new URL(location.href); u.searchParams.set('p', k); return u.pathname + u.search; };
    var draft = VED.DRAFT || [];
    var from = VED.FROM || {}, pics = VED.PICS || {};
    var tile = function (url, name, s, key) { return '<a class="ved-tile" href="' + esc(url) + '">' + (key && VED.ASSET_BASE ? '<img class="ved-tile-img" src="' + esc(pics[key] || VED.ASSET_BASE + 've-hub-' + key + '.jpg') + '" alt="" width="580" height="435" loading="lazy">' : '') + '<span class="h">' + esc(name) + '</span>' + (key && from[key] ? '<span class="p">' + esc(from[key]) + '</span>' : '') + '<span class="s">' + esc(s) + '</span></a>'; };
    if (VED.HUB) {
      html += '<nav class="ved-jump" aria-label="Kinds of designer">' + VED.HUB.map(function (g, i) { return '<a href="#' + esc(g[2] || 'ved-g' + i) + '">' + esc(g[0]) + '</a>'; }).join('') + '</nav>';
      VED.HUB.forEach(function (g, i) {
        var tiles = g[1].map(function (x) {
          /* q = what opens on the All designers page while its own page is still hidden: view=<page template>, or p=<designer> */
          if (typeof x !== 'string') return tile(x.q && soon.indexOf(x.url.split('/').pop()) > -1 ? '/pages/design-online?' + x.q : x.url, x.name, x.s, x.key);
          var c = VED.families[x] || VED.products[x];
          return c && draft.indexOf(x) < 0 ? tile(link(x), c.name, c.tile || c.facts, x) : '';
        }).join('');
        if (tiles) html += '<h2 class="ved-group" id="' + esc(g[2] || 'ved-g' + i) + '">' + esc(g[0]) + '</h2><div class="ved-hub">' + tiles + '</div>';
      });
      root.innerHTML = html;
      /* the page is drawn after it loads, so a link such as /pages/design-online#windows needs a nudge */
      go();
      return;
    }
    VED.order.forEach(function (k) { var c = VED.families[k] || VED.products[k]; if (VED.memberOf[k] || draft.indexOf(k) > -1) return; (groups[c.group] = groups[c.group] || []).push(tile(link(k), c.name, c.tile || c.facts)); });
    (VED.EXTRA || []).forEach(function (x) { (groups[x.group] = groups[x.group] || []).push(tile(x.url, x.name, x.s)); });
    (VED.GROUPS || Object.keys(groups)).forEach(function (g) { if (groups[g]) html += '<h2 class="ved-group">' + esc(g) + '</h2><div class="ved-hub">' + groups[g].join('') + '</div>'; });
    root.innerHTML = html;
  }

  /* ---------- the options every designer can carry ----------
     VED.OPTIONS[key] (ve-designer-options.js): note = what the notes box asks for, air = the air
     release surcharge (.2 = +20%), fit = offer a fitting quote. Put in at load, so a product config
     says nothing about them. */
  var POSTCODE = /^[a-z]{1,2}\d[a-z\d]?\s*(\d[a-z]{2})?$/i;   /* all of it, or the first part */
  function dress(c) {
    var o = (VED.OPTIONS || {})[c.key] || {}, add = [], at, u = c.unit, p = c.props, check = c.check;
    var by = function (t) { for (var i = 0; i < c.steps.length; i++) if (c.steps[i].t === t) return i; return -1; };
    var fits = function (s) { return s.fitting === 'Request a fitting quote' && !(c.nofit && c.nofit(s)); };   /* nofit(answers) = this one is not something we fit, like a poster for their own frame */
    /* a board, a magnet or Correx has no glue on it: nothing to ask, nothing to charge */
    var glued = function (s, a) { var m = c.steps.filter(function (st) { return st.id === 'mat'; })[0]; return !m || (m.when && !m.when(s, a)) || !/alumin|magnet|correx/i.test(s.mat); };
    if (o.air) add.push({ t: 'chips', id: 'air', label: 'Air release vinyl', v: 'No', opts: ['No', 'Yes'], when: glued, help: 'Easier to put on yourself, most of all on bigger pieces: tiny channels in the glue let trapped air out, so bubbles are easier to press flat.' });
    if (o.fit) add.push({ t: 'cards', id: 'fitting', label: 'Fitting', v: 'Supply only', when: c.nofit && function (s) { return !c.nofit(s); }, opts: [['Supply only', 'We post it, ready to fit'], ['Request a fitting quote', 'For West London and nearby. We price it after your order, nothing extra to pay now']] },
      { t: 'text', id: 'fitpc', label: 'Fitting postcode', v: '', max: 10, ph: 'HA4 8NQ', when: fits, reqName: 'the postcode for the fitting quote', req: true });
    /* a picture of another shape is shown whole or fills the space: asked straight under the upload, only when it matters. A photo on canvas always fills */
    var pics = [].concat(c.fills || []).filter(function (f) { return f !== 'photo'; });
    if (pics.length) {
      c.pics = pics;
      at = c.steps.map(function (st) { return st.id; }).indexOf(pics[0]) + 1;
      c.steps.splice(at, 0, { t: 'cards', id: 'sit', label: 'Your picture is a different shape', v: FILL, opts: function (s) { return [[WHOLE, 'Nothing is lost. White shows round it'], [FILL, 'No white edge. ' + trimmed(trim(c, s))]]; }, when: function (s) { var k = trim(c, s); return k.cut > 3 || k.round; } });
      ['draw', 'photo'].forEach(function (m) { var was = c[m]; if (was) c[m] = function (s) { VED.D.whole = s.sit === WHOLE && (s.shape === 'Circle' ? 'round' : 'square'); try { return was.apply(this, arguments); } finally { VED.D.whole = ''; } }; });
    }
    /* trimmed to fill: which part stays is asked too, or the top of someone's head goes */
    if (c.fills) {
      at = c.steps.map(function (st) { return st.id; }).indexOf(pics.length ? 'sit' : 'ori') + 1;
      c.steps.splice(at, 0, { t: 'chips', id: 'keep', label: 'Which part to keep', v: 'Middle', opts: function (s) { return parts(trim(c, s)); }, when: function (s) { return s.sit !== WHOLE && trim(c, s).cut > 3; }, help: 'This size is a different shape from your picture, so some of it has to go. Pick what stays.' });
      ['draw', 'photo'].forEach(function (m) { var was = c[m]; if (was) c[m] = function (s) { VED.D.keep = KEEP[s.keep] || ''; try { return was.apply(this, arguments); } finally { VED.D.keep = ''; } }; });
    }
    var veh = c.steps.filter(function (st) { return st.t === 'vehicle'; });
    veh.forEach(function (st) { if (!st.label) { st.label = 'Your vehicle'; st.ask = function (s, a) { return 'Your vehicle' + (st.many && st.many(s, a) > 1 ? 's' : ''); }; } st.help = st.help || 'So we can check the size and the place on that exact vehicle.'; });
    if (veh.length) c.remember = (c.remember || []).concat(RIDE).filter(function (k, i, all) { return all.indexOf(k) === i; });
    at = by('qty') > -1 ? by('qty') : by('confirm') > -1 ? by('confirm') : c.steps.length;
    c.steps.splice.apply(c.steps, [at, 0].concat(add));
    if (!c.steps.some(function (st) { return st.id === 'notes'; })) { at = by('confirm') > -1 ? by('confirm') : c.steps.length; c.steps.splice(at, 0, { t: 'area', id: 'notes', label: 'Notes for us', opt: true, v: '', ph: o.note || 'Anything we should know: deadlines, a colour match, a question…' }); }
    if (o.air) c.unit = function (s, a) { return u.call(this, s, a) * (s.air === 'Yes' && glued(s, a) ? 1 + o.air : 1); };
    c.check = function (s, a) { var out = check ? check.call(this, s, a) || [] : []; if (String(s.notes || '').length > 1000) out = out.concat({ level: 'error', msg: 'Keep the notes under 1,000 characters.' });
      var pc = String(s.fitpc || '').trim();
      if (o.fit && fits(s) && pc && !POSTCODE.test(pc)) out = out.concat({ id: 'fitpc', near: true, level: 'error', quiet: typing === 'fitpc', msg: 'That does not look like a UK postcode. Try the first part, like HA4.' });
      /* a full box may have cut a longer text that was pasted in: the browser does that without a word (VED.filled in products 8 says it for a few designers already) */
      c.steps.forEach(function (st) { var t = String(s[st.id] || ''); if (st.t === 'text' && st.max > 9 && t.length >= st.max && (!st.when || st.when(s, a)) && !out.some(function (m) { return m.id === st.id && /^We stopped at/.test(m.msg); })) out = out.concat({ id: st.id, near: true, level: 'info', msg: 'We stopped at ' + st.max + (/[a-z]{3}/i.test(t) ? ' letters' : ' characters') + ', the most this box takes. Check that nothing is missing.' }); });
      /* "the second one 60 cm wide" in the notes, with 2 ordered: every piece on this line is made and priced the same */
      if (s.qty > 1 && String(s.notes || '').trim() && c.steps.some(function (st) { return st.t === 'qty' && (!st.when || st.when(s, a)); })) out = out.concat({ id: 'notes', near: true, level: 'info', msg: (s.qty > 2 ? 'All ' + s.qty : 'Both') + ' will be made the same. If one is different, give it a design of its own' + (swap ? '' : ' with “Add This and Do Another”') + ', so you see it and its price.' });
      return out; };
    c.props = function (s, a) {
      var r = p.call(this, s, a);
      if (o.air && s.air === 'Yes' && glued(s, a)) r['Air release vinyl'] = 'Yes';
      /* the name our cutting program knows: "Barlow" on the button is Barlow Condensed Bold, and plain Barlow is another font */
      var ft = VED.FONTS[r.Font]; if (ft) r.Font = ft.css.split(',')[0].replace(/"/g, '') + ({ 500: ' Medium', 600: ' SemiBold', 700: ' Bold' }[ft.w] || '');
      var k = c.fills && trim(c, s);   /* a photo on canvas has no choice, but the order still says that its edges go */
      if (k && (k.cut > 3 || k.round)) r.Picture = s.sit === WHOLE ? 'Show all of it, white round it' : 'Fill the shape, edges trimmed';
      var part = c.fills && s.sit !== WHOLE && trim(c, s);
      if (part && part.cut > 3) r['Part to keep'] = s.keep + ', ' + part.side + ' trimmed off';
      var on = veh.filter(function (st) { return !st.when || st.when(s, a); })[0];
      if (on && !(on.got && on.got(s, a))) { r.Reg = VED.reg(s.veh_reg); ['Make', 'Model', 'Year'].forEach(function (k) { r[k] = String(s['veh_' + k.toLowerCase()]).trim(); }); if (on.many && on.many(s, a) > 1) r['Other vehicles'] = a.lines(s.veh_more).join(';\n'); }
      if (o.fit && fits(s)) r.Fitting = 'Quote requested, ' + String(s.fitpc || '').trim();
      if (String(s.notes || '').trim()) r.Notes = String(s.notes).trim();
      return r;
    };
  }
  Object.keys(VED.products).forEach(function (k) { dress(VED.products[k]); });

  VED.init = function () {
    root = document.querySelector('.ved'); if (!root) return;
    opts = { quote: root.dataset.quote || '/pages/get-a-quote', hub: root.dataset.hub || '?' };
    try { anchors = JSON.parse(document.getElementById('ved-anchors').textContent); } catch (e) { anchors = {}; }
    var key = root.dataset.key, here = new URL(location.href), p = here.searchParams.get('p'), design = here.searchParams.get('design');
    swap = here.searchParams.get('swap'); here.searchParams.delete('design'); here.searchParams.delete('swap');
    /* reached with ?p= : the same page without it is the hub (keeps ?view= and preview params) */
    if (p) { here.searchParams.delete('p'); opts.hub = here.pathname + here.search; }
    if (!key || key === 'auto') key = p || (VED.HANDLES || {})[root.dataset.handle] || '';
    fam = VED.families[key] || VED.families[VED.memberOf[key]] || null;
    cfg = VED.products[VED.families[key] ? fam.members[0][1] : key];
    if (!cfg) return hub();
    S = initState(cfg); unstash(S); notes = {};
    var hello = openDesign(design); if (!hello) { swap = null; hello = openLink(); } within();
    shell(); if (hello) $('.ved-steps').insertAdjacentHTML('beforebegin', '<div class="ved-note ved-hello">' + hello + '</div>');
    if (hello && !swap) try { sessionStorage.removeItem(SENT + cfg.key); } catch (e) {}   /* "Design another" means another: no question about the last one */
    if (fam) familyPick(); renderSteps(); bind(); paint(); readCart();
    var nav = performance.getEntriesByType('navigation')[0] || {}; backFiles(hello && !/^(reload|back_forward)$/.test(nav.type) ? design : '');
    if (fam) $('.ved-family').addEventListener('click', function (e) { var b = e.target.closest('[data-fam]'); if (b) useMember(b.dataset.fam); });
    var redraw = function () { widths = {}; if (fam) familyPick(); renderSteps(); paint(); };   /* letters are measured, so prices settle once the fonts are in */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', redraw);
  };
  if (document.readyState !== 'loading') setTimeout(VED.init, 0); else document.addEventListener('DOMContentLoaded', VED.init);
})();
