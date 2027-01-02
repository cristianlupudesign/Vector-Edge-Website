/* ============================================================
   VECTOR EDGE - VAN DESIGNER v2: ELEMENTS + LAYOUT ENGINE (2026-10-24)
   One element set for EVERY design and vehicle (V.ELEMENTS). The customer switches each one on or
   off and types it once; a design never owns the content, it only arranges whatever is on. So a
   logo, a phone number or a removed line stays the same when the design or the vehicle changes.
   His rules: decals plus bottom stripes only (no wrap panels); nothing ever overlaps (stripes split
   around anything, V.clearOf; the text block steps clear of handles and stripes, V.dodge); each
   decal fits across the vinyl roll: its shorter side is at most 55 cm (G.mm = mm per panel unit).
   Where things go: nothing may cross a crease or a door gap, so every decal sits inside one flat
   panel of the vehicle (G.panels, see V.composePanels); stripes run in a crease-free band, cut at
   each door gap. Needs ve-4x4-views/render/designs/designs-2/sides.js and
   ve-vd2-parts.js first; stripe styles are in ve-vd2-designs.js.
   S: E = {key: {on, v}}, logo (Image|null), badgeImgs [Image], logoAt, font, C = role colours, reg.
   ============================================================ */
(function (V) {
  var H = V.H, el = H.el, text = H.text, up = H.up, GAP = 50;

  V.ELEMENTS = [
    { k: 'logo', n: 'Logo', on: true },
    { k: 'name', n: 'Business name', on: true, ph: 'Your Business', max: 60 },
    { k: 'services', n: 'Tagline', on: true, ph: 'Domestic & commercial', max: 60 },
    { k: 'list', n: 'Services list', on: true, ph: 'Extensions, Loft conversions, Kitchens, Bathrooms', max: 200, multi: true, hint: 'Up to 8, one per line or separated by commas' },
    { k: 'phone', n: 'Phone', on: true, ph: '07123 456 789', max: 16, icon: 'phone' },
    { k: 'web', n: 'Website', on: true, ph: 'yoursite.co.uk', max: 50, icon: 'web' },
    { k: 'email', n: 'Email', on: false, ph: 'you@yoursite.co.uk', max: 50, icon: 'mail' },
    { k: 'social', n: 'Social handle', on: false, ph: 'yourbusiness', max: 24 },
    { k: 'qr', n: 'QR code', on: false, ph: 'Link it opens (your website if left empty)', max: 120 },
    { k: 'badges', n: 'Accreditations', on: false, ph: 'Gas Safe registered, Checkatrade', max: 160, hint: 'Type them, or upload the scheme logos you are entitled to use' },
    { k: 'promo', n: 'Highlight badge', on: false, ph: 'Free quotes', max: 22 },
    { k: 'stripeText', n: 'Text in the stripe', on: false, ph: 'Free quotes · Fully insured · Local & reliable', max: 70 },
    { k: 'number', n: 'Race / fleet number', on: false, ph: '27', max: 8, hint: 'Big on the race-style designs, small on the others' }
  ];
  var PH = {};
  V.ELEMENTS.forEach(function (e) { PH[e.k] = e.ph; });
  V.SOCIALS = [['insta', 'Instagram'], ['fb', 'Facebook'], ['tiktok', 'TikTok']];
  function on(S, k) { return !!(S.E[k] && S.E[k].on); }
  function val(S, k) { return (S.E[k] && S.E[k].v) || PH[k]; }
  V.on = on; V.val = val;
  /* a long name over n lines: the split whose longest line is shortest (null: too few words) */
  V.nameLines = function (t, n) {
    var w = t.trim().split(/\s+/), best = null;
    if (w.length < n) return null;
    (function cut(from, left, acc) {
      if (left === 1) { var ls = acc.concat(w.slice(from).join(' ')), m = Math.max.apply(null, ls.map(function (s) { return s.length; })); if (!best || m < best.m) best = { m: m, ls: ls }; return; }
      for (var i = from + 1; i <= w.length - left + 1; i++) cut(i, left - 1, acc.concat(w.slice(from, i).join(' ')));
    })(0, n, []);
    return best.ls;
  };
  function icoOf(k) { return V.ELEMENTS.filter(function (x) { return x.k === k; })[0].icon; }

  /* widest free stretch of [x0, x1] at a height, clear of keep-outs */
  function free(KO, x0, x1, yy, hh) {
    var segs = [[x0, x1]];
    (KO || []).forEach(function (q) {
      if (q.y >= yy + hh + GAP || yy >= q.y + q.h + GAP) return;
      var a = q.x - GAP, b = q.x + q.w + GAP, next = [];
      segs.forEach(function (s) { if (b <= s[0] || a >= s[1]) next.push(s); else { if (a > s[0]) next.push([s[0], a]); if (b < s[1]) next.push([b, s[1]]); } });
      segs = next;
    });
    return segs.reduce(function (m, s) { return s[1] - s[0] > m[1] - m[0] ? s : m; }, [x0, x0]);
  }

  /* ---------- the flow: every design arranges the same elements this way ----------
     B: block (panel units); base: natural heights {name, sub, row}; o: {align, logo (lockup|above|
     mark|none), valign, mark (box), spans fn(y,h)->{x,w}, keepOut, mm, bandMin (units; a band of
     columns needs this width), qrMain (QR may sit in the band), grow}. */
  V.flow = function (S, D, B, base, o) {
    var F = S.font, C = S.C, al = o.align || D.align || 'left', nst = D.name || {}, sst = D.sub || {};
    var nF = nst.font && F === D.font ? nst.font : F;   /* a font of its own for the name, until the customer picks one for all */
    var nameCol = C[nst.role || 'letter'], subCol = C.tag || C[sst.role || 'letter'], txtCol = C[D.textRole || 'letter'];
    var iconBg = C[D.iconRole || 'accent'], iconFg = V.ink(iconBg), cap = 550 / (o.mm || 1);
    var nH = base.name * (nst.k || 1), sH = base.sub * (sst.k || 1), rH = base.row * (D.rowK || 1);
    var hasName = on(S, 'name'), hasSub = on(S, 'services'), logoMode = on(S, 'logo') ? o.logo || 'none' : 'none';
    if (logoMode === 'lockup' && !hasName && !hasSub) logoMode = 'above';
    if (logoMode === 'lockup' && B.w < base.name * 7) logoMode = 'above';
    if (logoMode === 'mark' && !o.mark) logoMode = 'above';
    if (o.tight && !(S.logo && logoMode === 'lockup')) nH *= o.tight;   /* their own logo beside the name keeps its size */
    var items = [];
    if (logoMode === 'above') items.push({ k: 'logo', h: (o.flat ? base.name * (nst.k || 1) : nH) * (hasName || hasSub ? 1.6 : 2.6), gap: nH * .18 });
    /* D.headline: the tagline leads as a big headline above the name ("MOBILE TYRE FITTING") */
    if (hasSub && D.headline) items.push({ k: 'services', head: true, h: nH * (D.headline.k || .85), gap: nH * .2 });
    var nm = (o.lines && V.nameLines(val(S, 'name'), o.lines)) || [val(S, 'name')], like = nm.reduce(function (a, b) { return b.length > a.length ? b : a; });
    if (hasName && nst.rise && nm.length > 1) { items.push({ k: 'name', t: nm.join('\n'), i: 0, h: nH * (nm.length * .82 + .1), gap: nH * .1 }); like = nm.join('\n'); }
    else if (hasName) nm.forEach(function (t, i) { items.push({ k: 'name', t: t, i: i, h: nH, gap: nH * (i < nm.length - 1 ? (nst.block || nst.pill ? .08 : 0) : .14) }); });
    if (hasName && D.underline) items.push({ k: 'rule', h: nH * .09, gap: nH * .16 });
    if (hasName && D.crosses) items.push({ k: 'crosses', h: nH * .24, gap: nH * .16 });
    if (hasSub && !D.headline) items.push({ k: 'services', h: sH, gap: rH * .5 });
    var contact = ['phone', 'web', 'email'].filter(function (k) { return on(S, k); }), cm = D.contact || 'rows', social = on(S, 'social');
    var bigK = bigOf(D, contact);
    if (cm === 'big' && bigK) { items.push({ k: 'bigphone', h: nH * 1.05, gap: rH * .3 }); contact = contact.filter(function (k) { return k !== bigK; }); cm = 'inline'; }
    var list = on(S, 'list') && !o.listOut ? V.listItems(S) : [], qr = on(S, 'qr') && o.qrMain, band = false;
    if (B.w >= (o.bandMin || 0) && (list.length || qr) && (contact.length || social || list.length)) {
      /* the lower band: contact | services | QR side by side */
      var cRows = (cm === 'inline' ? (contact.length ? 1 : 0) : contact.length) + (social ? 1 : 0);
      var lRows = list.length > 4 ? Math.ceil(list.length / 2) : list.length, rows = Math.max(cRows, lRows, qr ? 3 : 1);
      items.push({ k: 'band', h: rows * rH + (rows - 1) * rH * .3, gap: 0, cm: cm, contact: contact, list: list, qr: qr });
      band = true;
    } else {
      if (contact.length) {
        if (cm === 'inline') items.push({ k: 'inline', list: contact, h: sH * 1.02, gap: rH * .3 });
        else contact.forEach(function (k) { items.push({ k: k, h: rH, gap: rH * .26 }); });
      }
      if (social) items.push({ k: 'social', h: rH * .95, gap: rH * .26 });
      if (list.length) items.push({ k: 'inlineList', h: sH, gap: 0 });
    }
    if (items.length) items[items.length - 1].gap = 0;

    B = Object.assign({}, B, { w: Math.max(B.w, 200), h: Math.max(B.h, 80) });
    var total = items.reduce(function (a, it) { return a + it.h + it.gap; }, 0) || 1;
    /* the tagline at least 1.5 cm high: what stands above it gives way (o.least: that row) */
    var small = o.least && o.least < B.h / 3 && items.filter(function (it) { return it.k === 'services' && !it.head && it.h * Math.min(o.grow || 1.8, B.h / total) < o.least; })[0];
    if (small) { total -= small.h; small.h = Math.max(o.least * total / (B.h - o.least), o.least / (o.grow || 1.8)); total += small.h; }
    /* as large as the space allows: up to 1.8x when few lines are on, smaller when many are */
    var k = Math.min(o.grow || 1.8, B.h / total); if (o.flat) k = Math.min(k, cap / nH);
    var lock = null, inner = { x: B.x, w: B.w };
    var y = o.valign === 'top' ? B.y : B.y + (B.h - total * k) / 2, els = [], used = { x0: Infinity, x1: -Infinity, y0: y, y1: y };
    if (logoMode === 'lockup') {
      var gh = 0, grp = items.filter(function (it) { return it.k === 'name' || it.k === 'rule' || it.k === 'crosses' || it.k === 'services'; });
      grp.forEach(function (it, i) { gh += it.h * k + (i < grp.length - 1 ? it.gap * k : 0); });
      var lh = Math.min(gh, cap), lw = Math.min(lh * V.logoAspect(S, D), B.w * .32);
      var lf = free(o.keepOut, al === 'right' ? B.x + B.w - lw : B.x, al === 'right' ? B.x + B.w : B.x + lw, y, gh);
      lw = Math.min(lw, Math.max(0, lf[1] - lf[0]));
      lock = { w: lw, h: lh, gh: gh };
      inner = al === 'right' ? { x: B.x, w: B.w - lw - gh * .2 } : { x: B.x + lw + gh * .2, w: B.w - lw - gh * .2 };
    }
    var tO = function (extra) { return Object.assign({ font: F, colour: txtCol, align: al, iconBg: iconBg, iconFg: iconFg, iconShape: D.iconShape, weight: D.textWeight || '700' }, extra || {}); };
    function span(yy, hh, lockRow) {
      var s = o.spans ? o.spans(yy, hh) : { x: B.x, w: B.w }, x0 = Math.max(s.x, B.x), x1 = Math.min(s.x + s.w, B.x + B.w);
      if (lockRow) { x0 = Math.max(x0, inner.x); x1 = Math.min(x1, inner.x + inner.w); }
      var f = free(o.keepOut, x0, x1, yy, hh);
      return { x: f[0], w: Math.max(40, f[1] - f[0]) };
    }
    items.forEach(function (it) {
      var h = it.h * k, sp = span(y, h, lock && (it.k === 'name' || it.k === 'rule' || it.k === 'crosses' || it.k === 'services')), e = null;
      if (it.k === 'logo') { var lh2 = Math.min(h, cap); e = V.logoEl(S, D, { x: sp.x, y: y + (h - lh2) / 2, w: sp.w, h: lh2 }, al); }
      else if (it.k === 'crosses') e = V.crossesEl(sp.x, y, sp.w, h, C[D.crosses], al);
      else if (it.k === 'rule') { var rw = sp.w * .4; e = H.rect(al === 'center' ? sp.x + (sp.w - rw) / 2 : al === 'right' ? sp.x + sp.w - rw : sp.x, y, rw, h, C.accent); }
      else if (it.k === 'name') e = V.line(sp.x, y, sp.w, Math.min(h, cap), [], nst.caps === false ? it.t : up(it.t), tO({ like: nst.caps === false ? like : up(like), colour: it.i && nst.split ? C[nst.split] : nameCol, weight: nst.weight || '800', skew: nst.skew, k: .82, stroke: nst.stroke && C[nst.stroke], block: nst.block && C[nst.block], split: !it.i && nst.split && C[nst.split], pill: nst.pill && C[nst.pill],
        font: nF, rise: nst.rise, boxed: nst.boxed && (nm.length < 2 || it.i) && { from: nm.length < 2 ? it.t.indexOf(' ') + 1 : 0, bg: C[nst.boxed[0]], fg: nst.boxed[1] ? C[nst.boxed[1]] : V.ink(C[nst.boxed[0]]) } }));
      else if (it.k === 'services' && it.head) e = V.line(sp.x, y, sp.w, Math.min(h, cap), [], up(val(S, 'services')), tO({ colour: D.headline.bar ? C[D.headline.on || 'graphic2'] : subCol, weight: '800', k: .8, bar: D.headline.bar && C[D.headline.bar] }));
      else if (it.k === 'services') e = V.line(sp.x, y, sp.w, h, [], sst.caps ? up(val(S, 'services')) : val(S, 'services'), tO({ colour: subCol, weight: sst.weight || '600', pill: sst.pill && C[sst.pill] }));
      else if (it.k === 'bigphone') e = V.line(sp.x, y, sp.w, Math.min(h, cap), [], val(S, bigK), tO({ weight: '800', k: .86, box: D.phoneBox && C[D.phoneBox] }));
      else if (it.k === 'inline') e = V.line(sp.x, y, sp.w, h, [], it.list.map(function (c) { return val(S, c); }).join('   ·   '), tO());
      else if (it.k === 'inlineList') e = V.line(sp.x, y, sp.w, h, [], V.listItems(S).join('  ·  '), tO({ colour: subCol, weight: '600', dots: D.dots && C[D.dots] }));
      else if (it.k === 'social') e = V.line(sp.x, y, sp.w, h, (S.E.social.p || ['insta']).slice(0, 3), '@' + val(S, 'social').replace(/^@/, ''), tO({ weight: '600' }));
      else if (it.k === 'band') { bandEls(it, sp, y, h).forEach(function (b) { els.push(b); }); }
      else e = V.line(sp.x, y, sp.w, h, D.icons === false ? [] : [icoOf(it.k)], val(S, it.k), tO());
      if (e) { e.role = it.k; els.push(e); }
      used.x0 = Math.min(used.x0, sp.x); used.x1 = Math.max(used.x1, sp.x + sp.w);
      y += h + it.gap * k; used.y1 = y;
    });
    function bandEls(it, sp, y0, bh) {
      var out = [], rh = rH * k, gx = rh * .9, qw = it.qr ? Math.min(bh, cap) : 0;
      var avail = sp.w - (qw ? qw + gx : 0), hasC = it.contact.length || social, cw = hasC ? (it.list.length ? avail * .5 : avail) : 0;
      var lw = it.list.length ? avail - cw - (hasC ? gx : 0) : 0, cy = y0, cx = sp.x;
      if (it.cm === 'inline' && it.contact.length) { out.push(V.line(cx, cy, cw, rh, [], it.contact.map(function (c) { return val(S, c); }).join('  ·  '), tO({ align: 'left' }))); cy += rh * 1.3; }
      else it.contact.forEach(function (c) { out.push(V.line(cx, cy, cw, rh, D.icons === false ? [] : [icoOf(c)], val(S, c), tO({ align: 'left' }))); cy += rh * 1.3; });
      if (social) out.push(V.line(cx, cy, cw, rh * .95, (S.E.social.p || ['insta']).slice(0, 3), '@' + val(S, 'social').replace(/^@/, ''), tO({ align: 'left', weight: '600' })));
      if (lw > 0) V.listEls(S, { x: sp.x + cw + (hasC ? gx : 0), y: y0, w: lw, h: bh }, tO({ align: 'left', weight: '600', rowH: rh })).forEach(function (l) { out.push(l); });
      if (qw) out.push(V.qrEl(S, { x: sp.x + sp.w - qw, y: y0, w: qw, h: qw }, D.qrPanel && C[D.qrPanel]));
      return out;
    }
    if (lock) {
      var top = items.filter(function (it) { return it.k === 'name' || it.k === 'services'; })[0];
      var gy = used.y0 + items.slice(0, items.indexOf(top)).reduce(function (a, it) { return a + (it.h + it.gap) * k; }, 0);
      var lx = al === 'right' ? B.x + B.w - lock.w : B.x;
      if (al === 'center' && lock.w > 0) {
        var tx = Math.min.apply(null, els.filter(function (e) { return e.role === 'name' || e.role === 'services' || e.role === 'rule' || e.role === 'crosses'; }).map(function (e) { return V.inkOf(e).x; })), lc = tx - lock.gh * .2 - lock.w;
        var fr = free(o.keepOut, lc, lc + lock.w, gy, lock.gh); if (lc > lx && fr[1] - fr[0] > lock.w - 1) lx = lc;
      }
      if (lock.w > 0) els.push(Object.assign(V.logoEl(S, D, { x: lx, y: gy + (lock.gh - lock.h) / 2, w: lock.w, h: lock.h }, al === 'right' ? 'right' : 'left'), { role: 'logo' }));
      used.x0 = Math.min(used.x0, lx);
    }
    if (logoMode === 'mark') { var m = o.mark; els.push(V.logoEl(S, D, { x: m.x, y: m.y + (m.h - Math.min(m.h, cap)) / 2, w: m.w, h: Math.min(m.h, cap) }, 'center')); }
    var box = used.x0 === Infinity ? null : { x: used.x0, y: used.y0, w: used.x1 - used.x0, h: used.y1 - used.y0 };
    return { els: els, box: box, mark: logoMode === 'mark' ? o.mark : null, qrPlaced: band && qr };
  };

  /* ---------- the extras: QR code, accreditations, roundel into the free spots ---------- */
  /* ---------- flat panels: every decal sits inside ONE (his rule, 2026-10-25) ----------
     Nothing may cross a crease, a door gap or a panel edge, so each vehicle side (and the large
     van's rear doors) is described as the flat panels between them (ve-vd2-vehicles.js):
       P = {panels: [{id, x, y, w, h, main, mark}], band: {y, h} (crease-free stripe band),
            seams: [x] (door gaps the stripe is cut at), span: [x0, x1] (stripe ends), mm, keepOut}
     The identity (logo, name, tagline) takes the main panel. Contact and services stay with it
     only when that panel is tall enough (42 cm); otherwise each takes a panel of its own. The
     logo spot, QR code, accreditations, roundel and slashes then take the panels left over, in
     the design's order; what finds no panel is reported (els.dropped). */
  function take(list, score, kind) {   /* a panel made for one thing (p.kind, V.flatPlans) goes to that thing only */
    var bi = -1, bs = -Infinity;
    list.forEach(function (p, i) { var s = p.kind ? (p.kind === kind ? 1e15 : -Infinity) : score(p); if (s > bs) { bs = s; bi = i; } });
    return bi > -1 && bs > -Infinity ? list.splice(bi, 1)[0] : null;
  }
  function without(S, keys) {
    var E = {};
    Object.keys(S.E).forEach(function (k) { E[k] = keys.indexOf(k) > -1 ? { on: false } : S.E[k]; });
    return Object.assign({}, S, { E: E });
  }
  function bigOf(D, ks) { return [D.big || 'phone', 'phone', 'web'].filter(function (k) { return ks.indexOf(k) > -1; })[0]; }
  function contactKeys(S) { return ['phone', 'web', 'email'].filter(function (k) { return on(S, k); }); }
  function rowsFit(r, n, mm) { return !!r.kind || r.h * mm >= n * 45 + (n - 1) * 14 && r.w * mm >= 450; }
  function lineFit(r, mm) { return r.h * mm >= 40 && r.w * mm >= 600; }
  function txtOpts(S, D, mm) {
    var C = S.C, ib = C[D.iconRole || 'accent'];
    return { font: S.font, colour: C[D.textRole || 'letter'], align: D.align === 'center' ? 'center' : 'left', iconBg: ib, iconFg: V.ink(ib), iconShape: D.iconShape, weight: D.textWeight || '700' };
  }
  /* contact in a panel of its own. r.read: where it comes out too small to read from the road (pickup, 4x4, the backs), it is laid out again */
  V.contactEls = function (S, D, r, mm) {
    var els = contactEls(S, D, r, mm), now = r.read && !els.rh ? legible(els, S, mm, r.read) : 1, lead = D.contact === 'big' && contactKeys(S).length > 1;
    if (now > .99 && !(r.read && lead && D.phoneBox)) return els;
    var l = (lead ? leadEls : gridEls)(S, D, r, mm);
    return now > .99 ? (l[0].fs() > els[0].fs() * 1.25 ? l : els) : legible(l, S, mm, r.read) > now ? l : els;
  };
  /* how much of r.read = [phone number, the other lines], the height of the letters in mm, these pieces reach. 1: all of it */
  function legible(els, S, mm, read) {
    return ['phone', 'web', 'email', 'social'].reduce(function (m, k) {
      if (!on(S, k)) return m;
      var v = val(S, k).replace(/^@/, ''), f = els.reduce(function (a, e) { return e.fs && e.say.indexOf(v) > -1 ? Math.max(a, e.fs()) : a; }, 0);
      return Math.min(m, f * mm * .71 / read[k === 'phone' ? 0 : 1]);
    }, 1);
  }
  function restOf(S) { return contactKeys(S).concat(on(S, 'social') ? ['social'] : []); }
  function sayOf(S, k) { return k === 'social' ? '@' + val(S, k).replace(/^@/, '') : val(S, k); }
  /* a row as high as the others, with the phone number in bigger figures when it needs them */
  function bigger(o, r, mm, h) { return Object.assign({}, o, { k: Math.min(1.22, Math.max(.74, r.read[0] / .71 / mm / h * 1.01)) }); }
  /* the lines under each other in one column or in two, all rows equally high, so that their icons and their letters stay in line */
  function gridEls(S, D, r, mm) {
    var o = Object.assign(txtOpts(S, D, mm), { align: 'left' }), ks = restOf(S), best = null;
    function row(k, x, y, w, h) { return V.line(x, y, w, h, k === 'social' ? (S.E.social.p || ['insta']).slice(0, 3) : D.icons === false ? [] : [icoOf(k)], sayOf(S, k), k === 'phone' ? bigger(o, r, mm, h) : k === 'social' ? Object.assign({}, o, { weight: '600' }) : o); }
    [1, 2].forEach(function (c) {
      var per = Math.ceil(ks.length / c), h = Math.min(r.h / (per * 1.3 - .3), (r.cap || 110 * (D.contactK || 1)) / mm), ws, tot, i = 0;
      if (ks.length <= per && c > 1) return;
      do {
        ws = []; ks.forEach(function (k, j) { var q = Math.floor(j / per), w = row(k, 0, 0, 1e5, h).ink().w + 2; (ws[q] = ws[q] || []).push(w); });
        /* one very long line (under each other, three or more) comes out smaller than the rest, it doesn't pull them down */
        if (c < 2 && ks.length > 2) { var s = ws[0].sort(function (a, b) { return b - a; }); if (s[0] * .75 < r.w) s[0] = Math.min(s[0], r.w); }
        ws = ws.map(function (l) { return Math.max.apply(null, l); });
        tot = ws.reduce(function (a, b) { return a + b + h * 1.1; }, -h * 1.1);
      } while (tot > r.w && i++ < 80 && (h *= .97));
      if (!best || h > best.h * 1.15) best = { h: h, per: per, ws: ws, tot: tot };
    });
    var b = best, x0 = r.x + (D.align === 'center' ? Math.max(0, r.w - b.tot) / 2 : 0), y0 = r.y + (r.h - b.h * (b.per * 1.3 - .3)) / 2;
    return ks.map(function (k, j) { var q = Math.floor(j / b.per), x = x0 + b.ws.slice(0, q).reduce(function (a, w) { return a + w + b.h * 1.1; }, 0); return row(k, x, y0 + (j % b.per) * b.h * 1.3, Math.min(b.ws[q], r.w), b.h); });
  }
  /* a design with one big line: that one on top, the others under it on as few lines as can be read */
  function leadEls(S, D, r, mm) {
    var o = txtOpts(S, D, mm), K = bigOf(D, contactKeys(S)), rest = restOf(S).filter(function (k) { return k !== K; }), best = null, top = Object.assign({}, o, { weight: '800', k: .86, box: D.phoneBox && S.C[D.phoneBox] });
    for (var m = 0; m < 1 << (rest.length - 1); m++) [2.4, 2, 1.7, 1.45, 1.25].forEach(function (q) {   /* m: after which of them a new line starts */
      var ls = rest.reduce(function (a, k, i) { if (i && !(m >> (i - 1) & 1)) a[a.length - 1].push(k); else a.push([k]); return a; }, []);
      var h = Math.min(r.h / (q + ls.length * 1.28), 90 / mm), y = r.y + (r.h - h * (q + ls.length * 1.28)) / 2 + h * q, l = [V.line(r.x, y - h * q, r.w, h * q, [], val(S, K), top)];
      ls.forEach(function (g) { l.push(V.line(r.x, y + h * .28, r.w, h, [], g.map(function (k) { return sayOf(S, k); }).join('   ·   '), g.length < 2 && g[0] === 'phone' ? bigger(o, r, mm, h) : o)); y += h * 1.28; });
      var s = Math.min(.99, legible(l, S, mm, r.read)) * 50 + Math.log(l[0].fs()) + Math.log(Math.min.apply(null, l.slice(1).map(function (e) { return e.fs(); })));
      if (!best || s > best.s) best = { s: s, l: l };
    });
    return best.l;
  }
  /* big phone, rows, or one line when the panel is low */
  function contactEls(S, D, r, mm) {
    var ks = contactKeys(S), social = on(S, 'social'), o = txtOpts(S, D, mm), out = [], cap = 550 / mm, C = S.C;
    var soc = social ? '@' + val(S, 'social').replace(/^@/, '') : '';
    if (D.contactFrame && ks.length + social) { var fr = framedEls(S, D, r, mm, ks.map(function (k) { return [val(S, k), []]; }).concat(soc && !D.socialFrame ? [[soc, (S.E.social.p || ['insta']).slice(0, 3)]] : []), C[D.contactFrame], o); if (fr) return fr; }
    var bigK = bigOf(D, ks);
    if (D.contact === 'big' && bigK) {
      var rest = ks.filter(function (k) { return k !== bigK; }).map(function (k) { return val(S, k); }).concat(soc ? [soc] : []);
      var ph = Math.min(r.h * (rest.length ? .62 : 1), cap);
      if (D.kit && rest.length && r.h * mm < 300) { var bo = Object.assign({}, o, { weight: '800' }), row = sideEls(r, mm, [val(S, bigK)].concat(rest).map(function (t) { return [t, []]; }), bo, 170 / mm, V.line(0, 0, r.w, ph, [], val(S, bigK), Object.assign({}, bo, { k: .86 })).fs() / 1.2); if (row) return row; }
      if (D.kit && rest.length) {
        ph = Math.min(ph, V.line(0, 0, r.w, ph, [], val(S, bigK), Object.assign({}, o, { weight: '800', k: .86 })).fs() / .86 * 1.04);
        var hs = Math.min(ph * .55, 110 / mm, r.h - ph * 1.16), y1 = r.y + (r.h - ph * 1.16 - hs) / 2;
        return [V.line(r.x, y1, r.w, ph, [], val(S, bigK), Object.assign({}, o, { weight: '800', k: .86 })), V.line(r.x, y1 + ph * 1.16, r.w, hs, [], rest.join('   ·   '), o)];
      }
      out.push(V.line(r.x, r.y, r.w, ph, [], val(S, bigK), Object.assign({}, o, { weight: '800', k: .86, box: D.phoneBox && C[D.phoneBox] })));
      if (rest.length) { var rh = Math.min(r.h - ph - r.h * .08, 90 / mm); out.push(V.line(r.x, r.y + r.h - rh, r.w, rh, [], rest.join('   ·   '), o)); }
      return out;
    }
    var n = ks.length + (social ? 1 : 0), rh2 = Math.min(r.h / (n + (n - 1) * .3), (r.cap || 110 * (D.contactK || 1)) / mm), y = r.y + (r.h - (n * rh2 + (n - 1) * rh2 * .3)) / 2;
    if (D.contact === 'inline' || !rowsFit(r, n, mm)) {
      var h = Math.min(r.h, (r.cap || 100 * (D.contactK || 1)) / mm), one = V.line(r.x, r.y + (r.h - h) / 2, r.w, h, [], ks.map(function (k) { return val(S, k); }).concat(soc ? [soc] : []).join('   ·   '), o);
      /* one line, unless it has to shrink a lot to fit: then under each other */
      if (!rowsFit(r, n, mm) || one.fs() > rh2 * .5) return [one];
    }
    /* the rows are as high as their letters need, so that they all come out the same size. One very long line doesn't pull the rest down: it is smaller than they are */
    var high = ks.map(function (k) { var h = rh2, i = 0; while (i++ < 40 && V.line(0, 0, r.w, h, D.icons === false ? [] : [icoOf(k)], val(S, k), o).fs() < h * .7) h *= .95; return h; });
    if (high.length) rh2 = Math.max(Math.min.apply(null, high), Math.max.apply(null, high) * .62);
    y = r.y + (r.h - (n * rh2 + (n - 1) * rh2 * .3)) / 2;
    if (D.kit && n > 1) {
      var be = sideEls(r, mm, ks.map(function (k) { return [val(S, k), D.icons === false ? [] : [icoOf(k)]]; }).concat(soc ? [[soc, (S.E.social.p || ['insta']).slice(0, 3)]] : []), o, (r.cap || 110 * (D.contactK || 1)) / mm, V.line(0, 0, r.w, rh2, D.icons === false ? [] : [icoOf(ks[0] || 'web')], ks.length ? val(S, ks[0]) : soc, o).fs());
      if (be) return be;
    }
    /* in the middle of its panel the group stands on one left edge, so the icons are under each other */
    if (o.align === 'center' && D.icons !== false && ks.length > 1) {
      o = Object.assign({}, o, { align: 'left' });
      var gw = Math.max.apply(null, ks.map(function (k) { return V.line(0, 0, r.w, rh2, [icoOf(k)], val(S, k), o).ink().w; }));
      r = Object.assign({}, r, { x: r.x + Math.max(0, r.w - gw) / 2, w: Math.min(r.w, gw + 2) });
    }
    ks.forEach(function (k) { out.push(V.line(r.x, y, r.w, rh2, D.icons === false ? [] : [icoOf(k)], val(S, k), o)); y += rh2 * 1.3; });
    if (social) out.push(V.line(r.x, y, r.w, rh2, (S.E.social.p || ['insta']).slice(0, 3), soc, Object.assign({}, o, { weight: '600' })));
    return out;
  }
  /* lines inside a slanted open frame, each a step further forward than the one above. In a low panel two or three of them
     share a line, if that makes the letters bigger. null: the panel is too small for it.
     foot: where the other frame stands; top: lines no higher than this */
  function framedEls(S, D, r, mm, lines, colour, o, foot, top) {
    var lean = .42, n = lines.length, best = null;
    o = Object.assign({}, o, { align: 'left' });
    function thick(rh) { return clamp(rh * .2, 14 / mm, 45 / mm); }
    function wide(l, rh) { return V.line(0, 0, 1e5, rh, l[1], l[0], o).ink().w; }
    var pairs = lines.reduce(function (a, l, i) { if (i % 2 && i < n - 1) a[a.length - 1] = [a[a.length - 1][0] + '  ·  ' + l[0], []]; else a.push(l); return a; }, []);   /* two and two on a line, the last one always on its own */
    [lines].concat(n > 2 ? [pairs] : [], n > 1 ? [[[lines.map(function (l) { return l[0]; }).join('  ·  '), []]]] : []).forEach(function (ls) {
      if (ls.some(function (l) { return !l; })) return;
      var m = ls.length, t0 = 14 / mm, rh = Math.min((r.h - t0) / (m * 1.24 + .7), 125 / mm, top || 1e9);
      for (; rh * mm > 38; rh *= .96) {
        var t = thick(rh), fh = t + rh * (m * 1.24 + .5), gw = Math.max.apply(null, ls.map(function (l) { return wide(l, rh); })), pad = rh * .5, q = t * Math.sqrt(1 + lean * lean), fw = lean * fh + 2 * (q + pad) + gw;
        if (fw <= r.w && fh <= r.h) { if (!best || rh > best.rh * 1.08) best = { ls: ls, rh: rh, t: t, fh: fh, gw: gw, pad: pad, q: q, fw: fw }; return; }
      }
    });
    if (!best) return null;
    var b = best, x = r.x + (D.align === 'center' ? (r.w - b.fw) / 2 : 0), y = foot && foot <= r.y + r.h && foot - b.fh >= r.y ? foot - b.fh : r.y + (r.h - b.fh) / 2, out = [V.openFrame(x, y, b.fw, b.fh, b.t, lean, colour)];
    out.foot = y + b.fh; out.rh = b.rh;
    b.ls.forEach(function (l, i) { var y0 = y + b.t + b.rh * (.45 + i * 1.24); out.push(V.line(x + b.q + b.pad + lean * (b.fh - (y0 - y) - b.rh * .5), y0, b.gw + 2, b.rh, l[1], l[0], o)); });
    return out;
  }
  /* the same lines next to each other, each with its icon; null when that is not clearly bigger than under each other (now: their letter size) */
  function sideEls(r, mm, lines, o, max, now) {
    function put(h) { var x = 0; return lines.map(function (l) { var e = V.line(x, r.y + (r.h - h) / 2, 1e5, h, l[1], l[0], Object.assign({}, o, { align: 'left' })), w = e.ink().w; e = [x, w, l]; x += w + h * .9; e.end = x - h * .9; return e; }); }
    for (var h = Math.min(r.h, max), l = put(h), i = 0; i++ < 60 && l[l.length - 1].end > r.w; l = put(h)) h *= .96;
    if (l[l.length - 1].end > r.w) return null;
    var x0 = r.x + (o.align === 'center' ? (r.w - l[l.length - 1].end) / 2 : 0), out = l.map(function (q) { return V.line(x0 + q[0], r.y + (r.h - h) / 2, q[1] + 2, h, q[2][1], q[2][0], Object.assign({}, o, { align: 'left' })); });
    return out[0].fs() >= now * 1.3 ? out : null;
  }
  /* plain lettering: the lines under each other, one size, nothing else (the Minimal kit) */
  var PLAIN = ['name', 'services', 'phone', 'web', 'email'];
  function plainEls(S, D, r, mm) {
    var l = PLAIN.filter(function (k) { return on(S, k); }).map(function (k) { return { k: k, v: val(S, k) }; }), o = Object.assign(txtOpts(S, D, mm), { align: 'left' });
    if (!l.length) return [];
    function st(q) { return q.k === 'name' ? Object.assign({}, o, { weight: '800' }) : o; }
    function wide(l, rh) { return Math.max.apply(null, l.map(function (q) { return V.line(0, 0, 9999, rh, [], q.v, st(q)).ink().w; })); }
    function high(l) { var n = l.length, rh = Math.min(r.h / (n + (n - 1) * .3), Math.max(D.plain, r.h * mm * .08) / mm), i = 0; while (i++ < 60 && wide(l, rh) > r.w) rh *= .95; return rh; }
    /* a low panel (the front door of a small van or a pickup): the last two share a line when that makes all of it clearly bigger */
    var rh = high(l), two = l.length > 2 && rh * mm < 75 && l.slice(0, -2).concat({ k: l[l.length - 2].k, v: l[l.length - 2].v + '  ·  ' + l[l.length - 1].v }), rt = two && high(two);
    if (two && rt > rh * 1.2) { l = two; rh = rt; }
    var n = l.length, gw = wide(l, rh), y = r.y + (r.h - rh * (n + (n - 1) * .3)) / 2;
    return l.map(function (q, j) { var e = V.line(r.x + (r.left ? 0 : (r.w - gw) / 2), y + j * rh * 1.3, gw + 1, rh, [], q.v, st(q)); e.role = q.k; return e; });
  }
  /* the services list in a panel of its own: ticked rows (two columns when wide), or one line */
  /* p.fit: the rows as big as the panel allows, all letters the same size, in one column or two: [row height, columns, rows] */
  function listRows(S, D, r, mm) {
    var l = V.listItems(S), o = Object.assign(txtOpts(S, D, mm), { weight: '600' }), long = l.reduce(function (a, b) { return b.length > a.length ? b : a; });
    var t = (l.length > 3 ? [1, 2] : [1]).map(function (c) {
      var n = Math.ceil(l.length / c), h = Math.min(r.h / (n + (n - 1) * .3), 75 / mm), i = 0;
      while (i++ < 40 && V.line(0, 0, r.w / c - (c > 1 ? h * .6 : 0), h, ['tick'], long, o).fs() < h * .73) h *= .95;
      return [h, c, n];
    });
    return t[1] && t[1][0] > t[0][0] * 1.1 ? t[1] : t[0];
  }
  V.listGroup = function (S, D, r, mm) {
    var items = V.listItems(S), o = Object.assign(txtOpts(S, D, mm), { weight: '600', align: 'left' }), out = [];
    /* one or two lines with dots between, whichever comes out bigger */
    if (D.dots) {
      var two = items.length > 2 ? V.nameLines(items.join('~').replace(/ /g, '\u0001').replace(/~/g, ' '), 2).map(function (t) { return t.replace(/ /g, ' · ').replace(/\u0001/g, ' '); }) : null, od = Object.assign({}, o, { dots: S.C[D.dots], align: D.align === 'center' ? 'center' : 'left' });
      var h1 = Math.min(r.h, 110 / mm), h2 = Math.min(r.h / 2.25, 110 / mm), L1 = V.line(r.x, r.y + (r.h - h1) / 2, r.w, h1, [], items.join(' · '), od);
      if (!two || L1.fs() >= Math.min.apply(null, two.map(function (t) { return V.line(0, 0, r.w, h2, [], t, od).fs(); }))) return [L1];
      return two.map(function (t, i) { return V.line(r.x, r.y + r.h / 2 + (i ? h2 * .125 : -h2 * 1.125), r.w, h2, [], t, od); });
    }
    var cols = items.length > 3 && r.w > r.h * 3.2 ? 2 : 1, per = Math.ceil(items.length / cols);
    var rh = Math.min(r.h / (per + (per - 1) * .3), (r.cap || 90) / mm);
    if (r.fit) { var q = listRows(S, D, r, mm); rh = q[0]; cols = q[1]; per = q[2]; }
    /* too low for one column: two columns before falling back to one line */
    else if (rh * mm < 38 && cols === 1 && items.length > 3 && r.w * mm >= 400) { cols = 2; per = Math.ceil(items.length / 2); rh = Math.min(r.h / (per + (per - 1) * .3), 90 / mm); }
    if (rh * mm < 38 && !r.fit) { var h = Math.min(r.h, 90 / mm); out.push(V.line(r.x, r.y + (r.h - h) / 2, r.w, h, [], items.join('  ·  '), o)); return out; }
    var cw = r.w / cols, y0 = r.y + (r.h - (per * rh + (per - 1) * rh * .3)) / 2;
    items.forEach(function (t, i) {
      var c = Math.floor(i / per), row = i % per;
      out.push(V.line(r.x + c * cw, y0 + row * rh * 1.3, cw - (cols > 1 ? rh * .6 : 0), rh, ['tick'], t, o));
    });
    return out;
  };
  function listFit(r, n, mm) { return (r.h * mm >= Math.min(n, 3) * 38 && r.w * mm >= 450) || lineFit(r, mm); }
  function extraFit(k, r, mm) {
    var short = Math.min(r.w, r.h) * mm;
    if (k === 'qr') return short >= 150 ? short : -Infinity;
    if (k === 'promo') return short >= 120 ? short : -Infinity;
    if (k === 'badges') return r.h * mm >= 70 && r.w >= r.h * 1.8 ? r.w * r.h : -Infinity;
    if (k === 'slashes') return r.h * mm >= 120 && r.w >= r.h * .9 ? r.h : -Infinity;
    if (k === 'number') return short >= 120 ? short : -Infinity;
    if (k === 'shards' || k === 'torn' || k === 'bolts' || k === 'flames') return r.h * mm >= 120 && r.w >= r.h * 1.5 ? r.w * Math.min(r.h, 550 / mm) : -Infinity;
    if (k === 'arrows') return r.h * mm >= 80 && r.w >= r.h * 1.6 ? r.h : -Infinity;
    if (k === 'pinstripes') return r.h * mm >= 110 && r.w >= r.h * .8 ? r.h : -Infinity;
    return -Infinity;
  }

  /* the tagline in a panel of its own: as a headline bar when the design has one, else one line */
  function subEl(S, D, r, mm, above) {
    var sst = D.sub || {}, C = S.C, o = txtOpts(S, D, mm), t = val(S, 'services');
    var h = Math.min(r.h, (D.headline ? 200 : 130) / mm), y = above ? r.y + r.h - h : r.y;   /* hugs the name's side of its panel */
    if (D.headline) return V.line(r.x, y, r.w, h, [], up(t), Object.assign(o, { colour: D.headline.bar ? C[D.headline.on || 'graphic2'] : C.tag || C[sst.role || 'letter'], weight: '800', k: .8, bar: D.headline.bar && C[D.headline.bar] }));
    return V.line(r.x, y, r.w, h, [], sst.caps ? up(t) : t, Object.assign(o, { colour: C.tag || C[sst.role || 'letter'], weight: sst.weight || '600', pill: sst.pill && C[sst.pill] }));
  }
  /* one line over two panels side by side, parted between two words, so that no letter sits on the door gap. null: one panel does it as well */
  function acrossEls(S, D, two, mm) {
    var w = up(val(S, 'services')).split(/\s+/), a = two[0], b = two[1], h = Math.min(a.h, b.h, 200 / mm), best = null, o = Object.assign(txtOpts(S, D, mm), { colour: S.C[(D.sub || {}).role || 'letter'], weight: '800', k: .8 });
    function L(t, r, al) { return V.line(r.x, r.y + (r.h - h) / 2, r.w, h, [], t, Object.assign({}, o, { align: al })); }
    for (var i = 1; i < w.length; i++) {
      var l = [L(w.slice(0, i).join(' '), a, 'right'), L(w.slice(i).join(' '), b, 'left')], f = Math.min(l[0].fs(), l[1].fs());
      if (!best || f > best.f + .5 || (f > best.f - .5 && Math.abs(l[0].ink().w - l[1].ink().w) < best.d)) best = { f: f, d: Math.abs(l[0].ink().w - l[1].ink().w), l: l, h: h * f / Math.max(l[0].fs(), l[1].fs()), i: i };
    }
    if (!best || best.f < L(w.join(' '), b, 'left').fs() * .9) return null;
    /* both parts in one letter size */
    var hh = best.f / .8 * 1.02; h = Math.min(h, Math.max(hh, 40 / mm));
    l = [L(w.slice(0, best.i).join(' '), a, 'right'), L(w.slice(best.i).join(' '), b, 'left')];
    l.forEach(function (e) { e.role = 'services'; });
    return l;
  }
  /* the name over the two doors of a pickup or a car: the first word on one, the rest in its box on the other, on one line.
     null: these doors have no room for it. els.rest: what is left of the first door, for the tagline */
  function doorsEls(S, D, P, mm) {
    var d = P.doors && P.doors.map(function (id) { return P.panels.filter(function (p) { return p.id === id; })[0]; }), t = val(S, 'name').trim(), i = t.indexOf(' '), nst = D.name || {}, C = S.C;
    if (!d || !d[0] || !d[1] || i < 1) return null;
    d = d.map(function (p) { var q = Math.min(30, p.h * .12, p.w * .08); return { x: p.x + q, y: p.y + q, w: p.w - 2 * q, h: p.h - 2 * q, id: p.id }; });
    var y0 = Math.max(d[0].y, d[1].y), y1 = Math.min(d[0].y + d[0].h, d[1].y + d[1].h), bx = C[nst.boxed[0]], T = [up(t.slice(0, i)), up(t.slice(i + 1))];
    if ((y1 - y0) * mm < 90) return null;
    function put(h, y) { return d.map(function (r, j) { return V.line(r.x, y, r.w, h, [], T[j], Object.assign({ align: j ? 'left' : 'right', colour: C[nst.role || 'letter'], k: .8, font: nst.font && S.font === D.font ? nst.font : S.font, weight: nst.weight || '800' }, j ? { boxed: { from: 0, bg: bx, fg: V.ink(bx) } } : {})); }); }
    var h = Math.min(y1 - y0, 300 / mm), l = put(h, y0), f = Math.min(l[0].fs(), l[1].fs());
    h = Math.min(h, f / .8 * 1.02); l = put(h, y0);
    l.forEach(function (e) { e.role = 'name'; });
    l.used = [d[0].id, d[1].id]; l.rest = { x: d[0].x, y: y0 + h + h * .12, w: d[0].w, h: d[0].y + d[0].h - y0 - h * 1.12 };
    return l;
  }
  /* a panel next to the main one (above or below, overlapping it sideways) */
  function nextTo(m) {
    return function (p) {
      var ov = Math.min(p.x + p.w, m.x + m.w) - Math.max(p.x, m.x), gap = p.y >= m.y + m.h ? p.y - m.y - m.h : m.y - p.y - p.h;
      return ov > Math.min(p.w, m.w) * .5 && gap >= 0 && gap < 400 ? -gap : -Infinity;
    };
  }
  function fsOf(els, role) { var e = els.filter(function (x) { return x.role === role && x.fs; })[0]; return e ? e.fs() : 0; }

  function minOther(els) { return Math.min.apply(null, els.filter(function (e) { return e.fs && e.role !== 'name'; }).map(function (e) { return e.fs(); }).concat(9999)); }

  /* the layout with the biggest name and logo. make(o) lays it out with o.lines (the name over 2 or 3 lines), o.tight (lower
     name rows) or o.above (the logo above the name) */
  V.biggest = function (S, make, low) {   /* low: a size that is always big enough for the smaller lines */
    var long = on(S, 'name') && val(S, 'name').trim().length > 12, base = best({});
    /* the width holds a long name back, not the height: with lower rows our own mark beside it comes down too, and the name
       and the other lines get the room */
    function snug(o, first) {
      var size = function (r) { return fsOf(r, 'name') + Math.min(fsOf(r, 'name'), minOther(r)) / 2; }, top = first;
      [.85, .72, .6, .5, .4, .33].every(function (q) {
        var r = make(Object.assign({ tight: q }, o));
        if (r.lost <= first.lost && fsOf(r, 'name') >= fsOf(first, 'name') * .99 && size(r) > size(top)) top = r;
        return size(r) > size(top) * .98;
      });
      return size(top) > size(first) * 1.1 ? top : first;
    }
    /* over two or three lines when that makes the name at least a quarter bigger and no other line ends up under 70% of its size */
    function best(o) {
      var first = make(o), b = first, at = o;
      if (long) [2, 3].forEach(function (n) {
        var v = Object.assign({ lines: n }, o), r = V.nameLines(val(S, 'name'), n) && make(v);
        if (r && fsOf(r, 'name') >= fsOf(b, 'name') * 1.25 && minOther(r) < minOther(first) * .7) r = snug(v, r);
        if (r && r.lost <= b.lost && fsOf(r, 'name') >= fsOf(b, 'name') * 1.25 && minOther(r) >= Math.min(minOther(first) * .7, low || Infinity)) { b = r; at = v; }
      });
      return long ? snug(at, b) : b;
    }
    /* beside the name a logo gets a third of the width at most, so a wide one comes out tiny: it goes above when that makes it
       half as big again and the lettering stays large, or twice as big (not when they chose the place themselves) */
    if (S.logo && on(S, 'logo') && !S.logoAt) {
      var up1 = best({ above: 1 }), one = function (r) { var e = r.filter(function (x) { return x.role === 'logo'; })[0]; return e ? Math.min(e.w / S.logo.width, e.h / S.logo.height) : Infinity; };
      var up = one(up1) / one(base), k = up > 2 ? .6 : .72;
      if (up1.lost <= base.lost && up > 1.5 && fsOf(up1, 'name') >= fsOf(base, 'name') * k && minOther(up1) >= minOther(base) * k) base = up1;
    }
    return base;
  };

  /* On a side, a contact line that could only be tiny goes on the back: the email first, then the social name (els.dropped says so) */
  V.composePanels = function (D, S, P) {
    var best = null, off = [], memo = {}, known = V.quickFit, r, k;
    V.quickFit = known || quick();
    for (;;) {
      r = spreadOut(D, S, P, memo);
      if (!best || r.clear > .99 || r.clear > best.r.clear * 1.05) best = { r: r, S: S, off: off };
      k = P.area && best.r.clear < .99 && ['email', 'social'].filter(function (x) { return on(S, x); })[0];
      if (!k) break;
      S = without(S, [k]); off = off.concat(k);
    }
    V.quickFit = known;
    r = known ? best.r : compose(D, best.S, P, best.r.opt);   /* again, with its side graphic */
    r.dropped = r.dropped.concat(best.off);
    return r;
  };
  /* Low or narrow main panels (P.spread: pickup, 4x4): the identity may also spread out, the
     tagline to the panel next to the main one and/or the logo to the logo spot (lock: beside the name), when that cuts
     name + tagline at least 10% bigger (neither smaller) and loses no extra or slashes. Only with the logo "as the design has it". */
  function spreadOut(D, S, P, memo) {
    function make(v) { return function (o) { return compose(D, S, P, Object.assign({ memo: memo }, v, o)); }; }
    function lay(v) { return make(v)({}); }
    function cost(r) { return r.lost + (r.clear < .99 ? 2 + 8 * (1 - r.clear) : 0); }
    var vars = [{ sub: 1 }, { beside: 1 }], way = {}, low = P.low || P.read && 24 / (P.mm || 1);
    if (!P.spread) {   /* vans: contact lines that are too small under the name get a panel of their own */
      var in1 = V.biggest(S, make(way), P.low), out1 = P.read && in1.clear < .99 && V.biggest(S, make({ out: 1 }), P.low);
      return out1 && cost(out1) < cost(in1) - .01 ? out1 : in1;
    }
    if (D.name && D.name.boxed && P.doors) vars.push({ doors: 1 });
    if (!D.kit && on(S, 'logo') && !S.logoAt && (D.logo === 'lockup' || D.logo === 'above')) vars.push({ logo: 1 }, { sub: 1, logo: 1 }, { lock: 1 });
    var best = lay(way), n0 = fsOf(best, 'name'), s0 = fsOf(best, 'services'), top = (n0 + s0) * 1.1;
    if (on(S, 'name')) vars.forEach(function (v) {
      var r = lay(v), n = fsOf(r, 'name'), s = fsOf(r, 'services'), c = cost(r) - cost(best);
      if (c > .01 || n < n0 * (c < -.01 ? .8 : 1) || c > -.01 && (s < s0 * .95 || n + s < top)) return;
      best = r; way = v; top = n + s; if (c < -.01) { n0 = n; s0 = s; top *= 1.1; }
    });
    /* something found no room, or the contact lines are too small: the same with these on another panel */
    if (cost(best) > .01) P.panels.forEach(function (p) { if (p.main || cost(best) < .01) return; var v = Object.assign({}, way, { at: p.id }), r = lay(v); if (cost(r) < cost(best) - .01) { best = r; vars.push(v); } });
    /* a name that comes out under 42 mm high on one line: over two or three, when that makes it a quarter bigger */
    if (on(S, 'name') && val(S, 'name').trim().length > 12 && fsOf(best, 'name') * .71 * (P.mm || 1) < 42) {
      n0 = fsOf(best, 'name') * ((D.name || {}).rise ? 1.5 : 1.25); s0 = Math.min(minOther(best) * .7, low || Infinity); top = 0;
      [{}].concat(vars).forEach(function (v) {
        var r = V.biggest(S, make(v), low), n = fsOf(r, 'name'), s = n + fsOf(r, 'services') / 2;
        if (cost(r) < cost(best) + .01 && n >= n0 && minOther(r) >= s0 && s > top * 1.05) { best = r; top = s; }
      });
    }
    return best;
  }
  V.composeWith = function (D, S, P, opt) { return compose(D, S, P, opt); };   /* test helper */
  function compose(D, S, P, opt) {
    var mm = P.mm || 1, cap = 550 / mm, C = S.C, F = S.font, out = [], dropped = [], lost = 0;
    var free = P.panels.map(function (p) { var i = Math.min(30, p.h * .12, p.w * .08); return { id: p.id, x: p.x + i, y: p.y + i, w: p.w - 2 * i, h: p.h - 2 * i, main: p.main, mark: p.mark, list: p.list, fit: p.fit, kind: p.kind, cap: p.cap, weak: p.weak, share: p.share, read: P.read }; }), own = P.own || {}, whole = S;
    if (D.kit && P.twin && on(S, 'qr') && contactKeys(S).length + (on(S, 'social') ? 1 : 0)) {
      var tw = free.filter(function (p) { return !p.main && !p.mark && p.h * mm >= 420 && p.w > p.h * 1.5; })[0];
      if (tw) { var qs = tw.h * .62, qa = Object.assign({}, tw, { id: tw.id + '-code', x: tw.x + tw.w - qs, y: tw.y + (tw.h - qs) / 2, w: qs, h: qs }); tw.w -= qs + tw.h * .12; free.push(qa); own = Object.assign({}, own, { contact: 1 }); }
    }
    /* the named kits: a frame low on the side keeps its place free; the plain one goes on the front door */
    if (D.keepFrame && P.area && P.area.frame) { var fb = P.area.frame, off = free.filter(function (p) { return p.main || p.x >= fb.x + fb.w || fb.x >= p.x + p.w || p.y >= fb.y + fb.h || fb.y >= p.y + p.h; }); if (off.length > 1) free = off; }
    if (D.plain) {
      var nP = PLAIN.filter(function (k) { return on(S, k); }).length, door = take(free, function (p) { return (/^(door-(mid|low)|front-door|front-recess|slide-pressed)$/.test(p.id) && rowsFit(p, nP, mm) ? 1e12 : 0) + (p.main ? 1e9 : 0) + p.w * p.h; });
      /* a box or a trailer has no creases: low at the front end, where a hand would letter it */
      if (P.size) { var ph = Math.max(D.plain, P.size[1] * .075), pw = Math.min(P.size[0] * .5, 2400); door = P.split ? { x: 60, y: P.size[1] * .2, w: P.size[0] / 2 - 120, h: P.size[1] * .6 } : { x: P.size[0] * .05, y: P.size[1] * .94 - ph * (nP * 1.3 - .3), w: pw, h: ph * (nP * 1.3 - .3), left: true }; }
      out = plainEls(S, D, door, mm); out.dropped = dropped; out.lost = 0; out.clear = 1; out.opt = opt; return out;
    }
    var main = take(free, function (p) { return p.main ? 1e15 : p.w * p.h * Math.min(1, p.h * mm / 300); });
    /* a door with room for two things (share): the contact lines and, under them, a number, a code, a badge or the services */
    var nC = restOf(S).length, sh = nC && free.filter(function (p) { return p.share; })[0], under = sh && (on(S, 'number') && (D.number || !V.longNumber(S)) ? 'number' : ['qr', 'promo'].concat(V.listItems(S).length ? 'list' : [], 'badges').filter(function (k) { return on(S, k); })[0]);
    if (under) { free.push(Object.assign({}, sh, { id: sh.id + '-low', kind: under, y: sh.y + sh.h * .54, h: sh.h * .46 })); sh.h *= .48; sh.kind = 'contact'; }
    var logoAt = opt.logo ? 'mark' : opt.above ? 'above' : opt.lock ? 'lockup' : S.logoAt || P.logoAt || D.logo || 'lockup', hasLogo = on(S, 'logo'), markP = null, sP = null, lP = null;
    if (D.kit && logoAt === 'above' && !S.logoAt && !opt.above && !P.size && main.h * mm < 420) logoAt = 'lockup';
    /* a big mascot: on a panel of its own when that is high enough, else at the back end of the name's panel */
    if (logoAt === 'end' && free.some(function (p) { return p.mark && Math.min(p.w, p.h) * mm >= 280; })) logoAt = 'mark';
    if (D.headline && D.headline.up && on(S, 'services')) sP = take(free, function (p) { return p.h * mm >= 60 && p.w * mm >= 900 && p.y < main.y ? nextTo(main)(p) : -Infinity; });
    var tops = sP && D.headline.up && free.filter(function (p) { return Math.abs(p.y - sP.y) < 20 && Math.abs(p.h - sP.h) < 20 && (Math.abs(p.x + p.w - sP.x) < 160 || Math.abs(sP.x + sP.w - p.x) < 160); })[0], twoEls = tops && acrossEls(S, D, [tops, sP].sort(function (a, b) { return a.x - b.x; }), mm);
    if (twoEls) free.splice(free.indexOf(tops), 1);
    if (on(S, 'list') && V.listItems(S).length && !D.livery && (D.extras || []).indexOf('slashes') < 0) {
      free.forEach(function (p) { if (p.fit) { p.rows = listRows(S, D, p, mm)[0]; if (p.list && p.rows * mm >= 45) p.rows = 1e9; if (!lP || p.rows > lP.rows) lP = p; } });
      if (lP) free.splice(free.indexOf(lP), 1);
    }
    if (hasLogo && logoAt === 'mark') {
      markP = take(free, function (p) { return Math.min(p.w, p.h) * mm >= 120 ? (p.mark ? 1e15 : Math.min(p.w, p.h * V.logoAspect(S)) * p.h) : -Infinity; }, 'mark');
      if (!markP) logoAt = 'above';
    }
    if (opt.sub && on(S, 'services') && !sP) sP = take(free, function (p) { return p.h * mm >= 60 && p.w * mm >= 450 ? nextTo(main)(p) : -Infinity; });
    /* or on the door behind it */
    if (opt.beside && on(S, 'services') && !sP) sP = take(free, function (p) { var ov = Math.min(p.y + p.h, main.y + main.h) - Math.max(p.y, main.y); return p.x > main.x + main.w && p.x - main.x - main.w < 200 && ov > p.h * .5 && p.h * mm >= 60 && p.w * mm >= 450 ? -p.x : -Infinity; });
    var dE = opt.doors ? doorsEls(S, D, P, mm) : null;
    if (opt.doors && !dE) return none();
    if (dE) free = free.filter(function (p) { return dE.used.indexOf(p.id) < 0; });
    /* race-style designs: the number big, in the best panel after the identity */
    var numP = on(S, 'number') && D.number ? take(free, function (p) { var s = D.number === 'block' ? Math.min(p.h, p.w / 2.4) : Math.min(p.w, p.h); return s * mm >= 150 ? s : -Infinity; }, 'number') : null;
    /* a panel made for one line (the strips beside a tailgate handle), with a smaller one under it (with) */
    var alone = ['phone', 'web', 'email'].map(function (k) {
      var q = P.panels.filter(function (p) { return p.kind === k; })[0], l = q ? [k].concat(q.with || []).filter(function (x) { return on(S, x); }) : [], p = l.length && take(free, function () { return -Infinity; }, k);
      if (p) S = without(S, l); return p && { l: l, p: p };
    }).filter(Boolean);
    /* contact and services: in the main panel when it is tall enough, else in panels of their own */
    nC = restOf(S).length;
    var roomy = main.h * mm >= 420, nL = on(S, 'list') ? V.listItems(S).length : 0, cP = null;
    /* P.read: the biggest panel where all of it can be read. Two frames: the email moves to the second one when it makes the first too small */
    var two = D.socialFrame && !P.size && !opt.one, cS = two ? without(S, ['social']) : S, cD = D.socialFrame && !two ? Object.assign({}, D, { socialFrame: 0 }) : D, memo = opt.memo || {};
    function once(p, what, make) { var k = [what, p.id, Math.round(p.x), Math.round(p.w), Math.round(p.h)].join(); return memo[k] || (memo[k] = make()); }   /* the same lines in the same panel, whatever the name does */
    function told(p) { return once(p, restOf(cS).join(), function () { return V.contactEls(cS, cD, p, mm); }); }
    function room(p) { return p.w * p.h * (p.weak ? .2 : 1); }
    function seen(p) { var e = told(p), c = D.contactFrame && !e.rh ? 0 : e.clear || (e.clear = legible(e, cS, mm, P.read)); return opt.at === p.id ? 1e14 : c > .99 ? 1e9 + room(p) : c * 1e8; }
    if (nC && (!roomy || own.contact || opt.out || D.contactFrame || (P.twin && !on(S, 'qr') && !D.frame))) {
      if (two && P.read && on(S, 'email') && on(S, 'phone') && !free.some(function (p) { return !p.kind && seen(p) >= 1e9; })) cS = without(cS, ['email']);
      cP = take(free, P.read ? seen : function (p) { return rowsFit(p, D.contact === 'big' ? 2 : nC, mm) || lineFit(p, mm) ? room(p) : -Infinity; }, 'contact');
    }
    /* race-style kits: their first decal group comes before the services list and the extras */
    var acc0 = (D.extras || []).filter(function (k) { return k !== 'slashes' && V.ACCENTS.indexOf(k) > -1; })[0];
    var aP = acc0 ? take(free, function (p) { return extraFit(acc0, p, mm); }, acc0) : null;
    /* the services the same way; on a side they go on the back when they would be too small there */
    function rowsAt(p) {
      return once(p, 'list', function () {
        var q = V.listGroup(S, D, p, mm), f = P.read && minOther(q) * mm * .71 < P.read[1] && V.listGroup(S, D, Object.assign({}, p, { fit: true }), mm);
        return f && minOther(f) > minOther(q) ? f : q;
      });
    }
    function listed(p) { var c = Math.min(1, minOther(rowsAt(p)) * mm * .71 / P.read[1]); return c > .99 ? 1e9 + room(p) : P.area ? -Infinity : c * 1e8; }
    if (nL && !lP && (!roomy || own.list || D.listSpot)) {
      lP = take(free, P.read ? listed : function (p) { return listFit(p, nL, mm) ? room(p) : -Infinity; }, 'list');
      if (!lP && P.read && P.area) { dropped.push('list'); lost++; }
    }
    var Sid = without(S, (cP ? ['phone', 'web', 'email', 'social'] : []).concat(lP || dropped.indexOf('list') > -1 ? ['list'] : [], sP ? ['services'] : [], dE ? ['name'] : []));
    /* the identity, in the main panel */
    var B = { x: main.x, y: main.y, w: main.w, h: main.h }, col = null;
    if (dE) { out = out.concat(dE); B = dE.rest; if (logoAt !== 'mark') logoAt = 'none'; if (hasLogo && logoAt !== 'mark' || B.h * mm < 45 && contactKeys(Sid).length + (on(Sid, 'services') ? 1 : 0)) return none(); }
    if (logoAt === 'column' || logoAt === 'end') {
      if (hasLogo) {
        var lh = Math.min(B.h, cap), lw = Math.min(lh * V.logoAspect(S, D), B.w * .3), end = logoAt === 'end';
        col = V.logoEl(S, D, { x: end ? B.x + B.w - lw : B.x, y: B.y + (B.h - lh) / 2, w: lw, h: lh }, end ? 'right' : 'left'); col.role = 'logo';
        B = { x: end ? B.x : B.x + lw + 80, y: B.y, w: B.w - lw - 80, h: B.h };
      }
      logoAt = 'none';
    }
    /* room for the corner brackets; in a low panel they stand at both ends of the lettering, as high as it is */
    var framed = D.frame && B.h - 180 >= 150, ends = D.frame && !framed && 52 + Math.max(12, 16 / mm);
    if (framed) B = { x: B.x + 100, y: B.y + 90, w: B.w - 200, h: B.h - 180 };
    else if (ends) B = { x: B.x + ends, y: B.y, w: B.w - 2 * ends, h: B.h };
    var bar = Math.max(30, 45 / mm);
    if (D.sideBar) B = { x: B.x + bar + 110, y: B.y, w: B.w - bar - 110, h: B.h };
    var f = V.flow(Sid, D, B, { name: B.h * .3, sub: B.h * .12, row: B.h * .11 }, { align: D.align, logo: logoAt, valign: D.valign, mm: mm, bandMin: 1300 / mm,
      qrMain: roomy && D.qrIn !== 'spot' && !own.qr, mark: markP ? (S.logo ? markP : V.sq(markP, .95)) : null, keepOut: P.keepOut, least: P.read && 28.7 / mm, grow: P.spread ? 3.3 : D.grow || 0, lines: opt.lines, tight: opt.tight, flat: P.size });
    if (opt.above) f.els.forEach(function (e) { e.ink = null; });   /* side graphics stay clear of the whole block */
    out = out.concat(f.els, col ? [col] : []);
    if (D.frame && f.box) out = out.concat(V.frameEls(ends ? inkWide(f.els, f.box) : f.box, C[D.frame], mm, ends));
    if (D.sideBar && f.box) out.push(H.rect(f.box.x - 110 - bar, f.box.y, bar, f.box.h, C[D.sideBar]));
    if (twoEls) out = out.concat(twoEls);
    else if (sP) { var se = subEl(S, D, sP, mm, sP.y < main.y); se.role = 'services'; out.push(se); }
    alone.forEach(function (x) {
      var n = x.l.length, h = n > 1 ? x.p.h / 2.3 : Math.min(x.p.h, 110 / mm);
      x.l.forEach(function (k, i) { var e = V.line(x.p.x, x.p.y + (i ? h * 1.3 : 0), x.p.w, n < 2 ? h : i ? h : h * 1.25, [], sayOf(whole, k), Object.assign(txtOpts(S, D, mm), { align: x.p.align || 'center' }, n > 1 && { k: .86 })); e.role = k; out.push(e); });
    });
    var cEls = cP ? told(cP) : [];
    out = out.concat(cEls);
    if (lP) out = out.concat(rowsAt(lP));
    if (numP) out.push(V.numberEl(S, { x: numP.x, y: numP.y + Math.max(0, numP.h - cap) / 2, w: numP.w, h: Math.min(numP.h, cap) }, C, F, D.number));
    else if (on(S, 'number') && D.number) { dropped.push('number'); lost++; }
    /* extras into the panels left (accents: the design's decal groups, as many as it lists) */
    /* the social handle in a frame of its own colour (the Neon Line kit) */
    if (two && cP) {
      var mine = (on(S, 'email') && !on(cS, 'email') ? [[val(S, 'email'), []]] : []).concat(on(S, 'social') ? [[sayOf(S, 'social'), (S.E.social.p || ['insta']).slice(0, 3)]] : []), so = null;
      function fits(p) { return p.w * Math.min(p.h, 300 / mm) * (p.y < main.y - 20 ? .3 : 1) * (p.weak ? .3 : 1); }
      if (mine.length) free.filter(function (p) { return !p.kind && p.h * mm >= 90 && p.w * mm >= 500; }).sort(function (a, b) { return fits(b) - fits(a); }).some(function (p) {
        so = framedEls(S, D, p, mm, mine, C[D.socialFrame], txtOpts(S, D, mm), cEls.foot, cEls.rh && cEls.rh * 1.15);
        if (so) free.splice(free.indexOf(p), 1);
        return so;
      });
      if (so) out = out.concat(so); else if (mine.length) return compose(D, whole, P, Object.assign({}, opt, { one: 1 }));   /* no room for a second frame: all of it in the first */
    }
    var ex = (D.extras || ['qr', 'badges', 'promo']).slice(), acc = V.ACCENTS;
    if (aP) { out.push(V.accentEl(acc0, aP, C, cap, { stars: D.stars })); ex.splice(ex.indexOf(acc0), 1); }
    if (on(S, 'number') && !D.number && ex.indexOf('number') < 0) ex.splice(ex.filter(function (k) { return acc.indexOf(k) < 0; }).length, 0, 'number');
    ex.forEach(function (k) {
      var isAcc = acc.indexOf(k) > -1;
      if (k === 'list' || (!isAcc && !on(S, k)) || (k === 'qr' && f.qrPlaced)) return;
      var tag = k === 'number' && V.longNumber(S), r = tag ? null : take(free, function (p) { return extraFit(k, p, mm); }, k);
      /* a code, or no panel high enough for a roundel: the number on a tag, up to 16 cm high, 6 cm at least */
      if (!r && k === 'number') { tag = true; r = take(free, function (p) { var h = Math.min(p.h, p.w / V.tagShape(S), 160 / mm); return h * mm >= 60 ? h : -Infinity; }, k); }
      if (!r) { if (!isAcc) dropped.push(k); lost++; return; }
      if (k === 'slashes') { var sl = V.slashesEl(r, C, cap); sl.role = 'slashes'; out.push(sl); }
      else if (isAcc) out.push(V.accentEl(k, r, C, cap, { stars: D.stars }));
      else if (tag) { var th = Math.min(r.h, 160 / mm); out.push(V.numberEl(S, { x: r.x, y: r.y + (r.h - th) / 2, w: r.w, h: th }, C, F, 'tag')); }
      else if (k === 'number') { var ns = Math.min(r.w, r.h, cap, 300 / mm); out.push(V.numberEl(S, { x: r.x + (r.w - ns) / 2, y: r.y + (r.h - ns) / 2, w: ns, h: ns }, C, F, 'roundel')); }
      else if (k === 'qr') { var s = Math.min(r.w, r.h, cap); out.push(V.qrEl(S, { x: r.x + (r.w - s) / 2, y: r.y + (r.h - s) / 2, w: s, h: s }, D.qrPanel && C[D.qrPanel])); }
      else if (k === 'promo') { var pr = Math.min(r.w, r.h, cap, 450 / mm); out.push(V.promoEl(S, { x: r.x + (r.w - pr) / 2, y: r.y + (r.h - pr) / 2, w: pr, h: pr }, C, F)); }
      else out.push(V.badgesEl(S, { x: r.x, y: r.y, w: r.w, h: r.h, maxH: 220 / mm }, C, F, 'center'));
    });
    var stripes = V.panelStripe(D, S, P);
    if (D.livery && P.area && !V.quickFit) out = out.concat(V.liveryEls(D, S, P, out.concat(stripes)));
    out = stripes.concat(out);
    out.dropped = dropped; out.lost = lost;   /* lost: dropped extras + slashes with no room */
    out.clear = P.read ? legible(out, without(whole, dropped), mm, P.read) : 1; out.opt = opt;
    return out;
    function none() { var l = []; l.dropped = []; l.lost = 99; l.clear = 1; l.opt = opt; return l; }
  }

  /* ---------- race livery: the design's big side graphic (V.LIVERY), cut into one decal per free
     flat panel and per band segment between door gaps; pieces taller than 55 cm are split in two
     (a join), so every piece fits across the roll. Nothing is drawn where the lettering is. ---------- */
  function bandSegs(P) {
    var segs = [], a = P.span[0], x1 = P.span[1];
    (P.seams || []).filter(function (c) { return c > a + 100 && c < x1 - 100; }).sort(function (p, q) { return p - q; }).forEach(function (c) { segs.push([a, c - 12]); a = c + 12; });
    segs.push([a, x1]);
    return segs.filter(function (s) { return s[1] - s[0] >= 150; }).map(function (s) { return { x: s[0], y: P.band.y, w: s[1] - s[0], h: P.band.h, band: true }; });
  }
  V.inkOf = function (e) { return e.ink ? e.ink() : { x: e.x, y: e.y, w: e.w, h: e.h }; };
  /* the parts of rect q left after cutting out the holes: a grid on the holes' edges, cells kept
     when no hole covers them */
  function cells(q, holes) {
    var xs = [q.x, q.x + q.w], ys = [q.y, q.y + q.h], out = [];
    holes.forEach(function (h) { [h.x, h.x + h.w].forEach(function (v) { if (v > q.x && v < q.x + q.w) xs.push(v); }); [h.y, h.y + h.h].forEach(function (v) { if (v > q.y && v < q.y + q.h) ys.push(v); }); });
    xs.sort(function (a, b) { return a - b; }); ys.sort(function (a, b) { return a - b; });
    for (var i = 0; i < xs.length - 1; i++) for (var j = 0; j < ys.length - 1; j++) {
      var cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2;
      if (xs[i + 1] - xs[i] < .5 || ys[j + 1] - ys[j] < .5) continue;
      if (!holes.some(function (h) { return cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h; })) out.push({ x: xs[i], y: ys[j], w: xs[i + 1] - xs[i], h: ys[j + 1] - ys[j] });
    }
    return out;
  }
  /* boxes next to each other become one, unless that takes in a lot of free space (round a handle or a rail: hardly any) */
  function joined(l) {
    for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) {
      var a = l[i], b = l[j], x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.max(a.x + a.w, b.x + b.w) - x, h = Math.max(a.y + a.h, b.y + b.h) - y;
      if (hits(a, b, a.keep || b.keep ? 0 : 60) && w * h < (a.keep || b.keep ? 1.12 : 1.6) * (a.w * a.h + b.w * b.h)) { l.splice(j, 1); l.splice(i, 1, { x: x, y: y, w: w, h: h, keep: a.keep || b.keep, text: a.text && b.text }); return joined(l); }
    }
    return l;
  }
  /* is there graphic at this point: the livery drawn small, one pixel for 10 units */
  var ghosts = {};
  function ghostOf(kind, A, C) {
    var key = [kind, A.x, A.y, A.w, A.h].join(), g = ghosts[key], W = Math.ceil(A.w / 10), c, ctx;
    if (!g) {
      c = document.createElement('canvas'); c.width = W; c.height = Math.ceil(A.h / 10); ctx = c.getContext('2d');
      ctx.scale(.1, .1); ctx.translate(-A.x, -A.y); V.drawLivery(ctx, kind, A, C);
      g = ctx.getImageData(0, 0, W, c.height).data; if (!/\.svg$/i.test(kind)) ghosts[key] = g;
    }
    return function (x, y) { x = Math.floor((x - A.x) / 10); y = Math.floor((y - A.y) / 10); return x >= 0 && x < W && y >= 0 && g[(y * W + x) * 4 + 3] > 30; };
  }
  function inside(b, x, y) { return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; }
  /* the window w in rect q, made bigger where only a sliver of the graphic (under 5 cm) would stay beside it, and smaller where
     the graphic starts inside the margin round the letters: that stays whole, 2 cm clear of them */
  function tidy(w, q, others, ghost) {
    function left(x, y) { return ghost(x, y) && inside(q, x, y) && !others.some(function (o) { return inside(o, x, y); }); }
    w = Object.assign({}, w);
    var whole = [];
    for (var i = 0; i < 12; i++) {
      var side = i % 4, flat = side > 1, out = side % 2 ? 1 : -1, a = (flat ? w.y : w.x) + 5, end = a - 5 + (flat ? w.h : w.w), b = (flat ? w.x : w.y) + (out > 0 ? flat ? w.w : w.h : 0), deep = 0;
      if (i < 4) {
        for (var m = 0; w.text && m < 3 && !row(m * 10 - 28); m++);
        if (m % 3) { deep = m * 10 - 38; whole[side] = true; }
      } else if (!whole[side]) {
        for (; a < end; a += 10) { for (var n = 0; n < 5 && at(n * 10 + 2); n++); deep = Math.max(deep, n); }
        deep = deep > 4 ? 0 : deep && deep * 10 + 12;
      }
      if (flat) { w.w += deep; if (out < 0) w.x -= deep; } else { w.h += deep; if (out < 0) w.y -= deep; }
    }
    /* no thread of it along a door gap */
    if (Math.abs(w.x - q.x) < 40) { w.w += w.x - q.x + 40; w.x = q.x - 40; }
    if (Math.abs(q.x + q.w - w.x - w.w) < 40) w.w = q.x + q.w + 40 - w.x;
    return w;
    function at(d) { return left(flat ? b + out * d : a, flat ? a : b + out * d); }
    function row(d) { for (var a0 = a, r = false; a < end && !r; a += 10) r = at(d); a = a0; return r; }
  }
  /* the separate pieces of a graphic in rect q, in cells of 10 x 10 units. is(x, y): is there some of it at this point. no: which piece a cell is of,
     l: how many cells they have, their box, and cut: ghost says it went on beyond them */
  function parts(q, is, ghost) {
    var W = Math.ceil(q.w / 10), n = Math.ceil(q.h / 10), no = new Int32Array(W * n), l = [0];
    for (var s = 0; s < W * n; s++) {
      if (no[s] || !is(q.x + s % W * 10 + 5, q.y + Math.floor(s / W) * 10 + 5)) continue;
      var todo = [s], c = { id: l.length, x: q.x + s % W * 10 + 5, y: q.y + Math.floor(s / W) * 10 + 5, size: 0, b: [W, n, 0, 0] }; l.push(c); no[s] = c.id;
      while (todo.length) {
        var p = todo.pop(), i = p % W, j = (p - i) / W; c.size++;
        c.b = [Math.min(c.b[0], i), Math.min(c.b[1], j), Math.max(c.b[2], i), Math.max(c.b[3], j)];
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var u = i + d[0], v = j + d[1], x = q.x + u * 10 + 5, y = q.y + v * 10 + 5;
          if (u < 0 || v < 0 || u >= W || v >= n || !is(x, y)) c.cut = c.cut || ghost(x, y);
          else if (!no[v * W + u]) { no[v * W + u] = c.id; todo.push(v * W + u); }
        });
      }
    }
    return { no: no, l: l, W: W, n: n, size: function (x, y) { return (l[no[Math.floor((y - q.y) / 10) * W + Math.floor((x - q.x) / 10)]] || { size: 0 }).size; } };
  }
  /* what the cutting left over in rect q: boxes round the pieces too small to be worth sticking (about 6 x 7 cm, or a strip of 7 x 20), and, with all
     (the parts of the whole graphic), round a plain block under 16 x 16 cm with less than a seventh of its flame or bolt left */
  function crumbs(q, holes, ghost, all) {
    var P = parts(q, function (x, y) { return ghost(x, y) && !holes.some(function (h) { return inside(h, x, y); }); }, ghost);
    return P.l.filter(function (c) {
      if (!c || !c.cut) return false;
      var b = c.b, w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, block = all && c.size < 250 && c.size > .6 * w * h && Math.max(w, h) < 3 * Math.min(w, h) && c.size * 7 < all.size(c.x, c.y);
      if (!block && !(c.size < 45 || c.size < 160 && Math.min(w, h) < 8)) return false;
      for (var j = Math.max(0, b[1] - 2); j <= Math.min(P.n - 1, b[3] + 2); j++) for (var i = Math.max(0, b[0] - 2); i <= Math.min(P.W - 1, b[2] + 2); i++) if (P.no[j * P.W + i] && P.no[j * P.W + i] !== c.id) return false;   /* another piece reaches into its box */
      return true;
    }).map(function (c) { return { x: q.x + c.b[0] * 10 - 18, y: q.y + c.b[1] * 10 - 18, w: (c.b[2] - c.b[0]) * 10 + 46, h: (c.b[3] - c.b[1]) * 10 + 46 }; });
  }
  /* D.overCreases (the race kits, his choice 2026-10-26): the graphic runs over creases and body
     lines, one piece per door between the door gaps, still cut out round the lettering (one window for a block of it), the
     stripe, the handles, rails and fuel flaps, and in a curve along the wheel arches */
  V.liveryEls = function (D, S, P, els) {
    var cap = 550 / (P.mm || 1), A = P.area, C = S.C, out = [], over = D.overCreases, arches = over && P.arches || [], ghost = ghostOf(D.livery, A, C), rects, wins, strips = [], all = D.livery !== 'belt' && parts(A, ghost, ghost);   /* belt: short bars in line still read as its stripes */
    if (over) {
      var xs = [A.x].concat((P.seams || []).filter(function (s) { return s > A.x + 100 && s < A.x + A.w - 100; }).sort(function (a, b) { return a - b; }), [A.x + A.w]);
      rects = xs.slice(1).map(function (x1, i) { var x0 = xs[i] + (i ? 12 : 0); return { x: x0, y: A.y, w: x1 - (i < xs.length - 2 ? 12 : 0) - x0, h: A.h }; });
    } else rects = P.panels.map(function (p) { var i = Math.min(30, p.h * .12, p.w * .08); return { x: p.x + i, y: p.y + i, w: p.w - 2 * i, h: p.h - 2 * i }; }).concat(!D.stripe && P.band ? bandSegs(P) : []);
    wins = joined(els.filter(function (e) { return over || !e.stripe; }).map(function (e) { var k = V.inkOf(e), g = e.stripe ? 20 : 45; return { x: k.x - g, y: k.y - g, w: k.w + 2 * g, h: k.h + 2 * g, text: !!all && !e.stripe }; })
      .concat(over ? (P.keepOut || []).map(function (q) { return { x: q.x - 20, y: q.y - 20, w: q.w + 40, h: q.h + 40, keep: true }; }) : []));
    /* for V.overlaps: strips inside the curve */
    arches.forEach(function (a) { [.05, .12, .22, .35, .5, .7, 1].forEach(function (t) { var w = a.r * archAt(1 - t); strips.push({ x: a.x - w, y: a.y - a.r * (1 - t), w: 2 * w, h: 3000 }); }); });
    rects.forEach(function (r) {
      var near = wins.filter(function (w) { return hits(w, r, 0); }), n = Math.ceil(r.h / cap - 1e-9);
      near = near.map(function (w) { return tidy(w, r, near.filter(function (o) { return o !== w; }).concat(strips), ghost); });
      near = near.concat(crumbs(r, near.concat(strips, P.glass || []), ghost, all));
      for (var i = 0; i < n; i++) { var e = piece({ x: r.x, y: r.y + r.h * i / n, w: r.w, h: r.h / n, band: r.band }, near); if (e) out.push(e); }
    });
    return out;
    function piece(q, near) {
      var cs = cells(q, near.concat(strips).filter(function (h) { return hits(h, q, 0); }));
      if (!cs.length) return null;
      var e = el(q.x, q.y, q.w, q.h, function (ctx, W, Hh) {
        function cut(path) { ctx.beginPath(); path(); ctx.rect(A.x - 5000, A.y - 5000, A.w + 1e4, A.h + 1e4); ctx.clip('evenodd'); }
        ctx.save(); ctx.scale(W / q.w, Hh / q.h); ctx.translate(-q.x, -q.y); ctx.beginPath(); ctx.rect(q.x, q.y, q.w, q.h); ctx.clip();
        near.forEach(function (w) { cut(function () { V.rrPath(ctx, w.x, w.y, w.w, w.h, Math.min(30, w.w / 2, w.h / 2)); }); });
        arches.forEach(function (a) { cut(function () { for (var i = -20; i <= 20; i++) ctx.lineTo(a.x + a.r * i / 20, a.y - a.r * archAt(i / 20)); ctx.lineTo(a.x + a.r, a.y + 3000); ctx.lineTo(a.x - a.r, a.y + 3000); ctx.closePath(); }); });
        V.drawLivery(ctx, D.livery, A, C); ctx.restore();
      });
      e.role = 'livery'; e.stripe = !!q.band; e.cells = cs;
      return e;
    }
  };
  /* the curve of a wheel arch, a little squarer than a circle: -1 to 1 along it gives 0 to 1 up */
  function archAt(x) { return Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 2.6)), 1 / 2.6); }

  /* ---------- bottom stripe: in the crease-free band, cut at every door gap ---------- */
  V.stripeEl = function (D, S, x, y, w, h, txt) {
    var C = S.C, e = el(x, y, w, h, function (ctx, W, Hh) { e.paint(ctx, W, Hh); if (txt) e.paintText(ctx, 0, W, Hh); }, true);
    e.paint = function (ctx, W, Hh) { if (txt) { ctx.fillStyle = C.graphic; ctx.fillRect(0, 0, W, Hh); } else V.STRIPES[D.stripe.style](ctx, W, Hh, C); };
    e.paintText = function (ctx, x0, W, Hh) {
      var col = Math.abs(V.lum(C.graphic2) - V.lum(C.graphic)) > .4 ? C.graphic2 : V.ink(C.graphic);
      ctx.save(); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      H.fitFont(ctx, txt, S.font, '700', Hh * .62, W * .9); ctx.fillText(txt, x0 + W / 2, Hh / 2 + Hh * .03); ctx.restore();
    };
    e.stripe = true; e.txt = txt;
    return e;
  };
  V.panelStripe = function (D, S, P) {
    if (!D.stripe || !P.band) return [];
    var txt = on(S, 'stripeText') ? val(S, 'stripeText') : '', b = P.band, h = b.h * (txt ? 1 : D.stripe.k || .5), y = b.y + (b.h - h) / 2;
    var x0 = P.span[0], x1 = P.span[1], e = V.stripeEl(D, S, x0, y, x1 - x0, h, txt), segs = [], a = x0;
    (P.seams || []).filter(function (c) { return c > x0 + 100 && c < x1 - 100; }).sort(function (p, q) { return p - q; }).forEach(function (c) { segs.push([a, c - 12]); a = c + 12; });
    segs.push([a, x1]);
    segs = segs.filter(function (s) { return s[1] - s[0] >= 150; });
    var longest = segs.reduce(function (m, s) { return !m || s[1] - s[0] > m[1] - m[0] ? s : m; }, null);
    return segs.map(function (s) { return clipEl(e, s[0], s[1], !!txt && s === longest); });
  };

  /* ---------- nothing overlaps ---------- */
  function hits(a, b, g) { return a.x < b.x + b.w + g && b.x < a.x + a.w + g && a.y < b.y + b.h + g && b.y < a.y + a.h + g; }
  function clipEl(e, x0, x1, withText) {
    var c = el(x0, e.y, x1 - x0, e.h, function (ctx, W, Hh) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, Hh); ctx.clip(); ctx.translate(e.x - x0, 0); e.paint(ctx, e.w, Hh); ctx.restore();
      if (withText) e.paintText(ctx, 0, W, Hh);
    }, e.shape);
    c.stripe = true;
    return c;
  }
  V.overlaps = function (els) {
    var bad = [];
    /* a livery piece is only its cells (cut out round the lettering): test the other decal's ink */
    function real(e) { return e.real ? e.real() : e.cells ? e : V.inkOf(e); }
    function clash(a, b) {
      if (!hits(real(a), real(b), -1)) return false;
      if (a.cells && !b.cells) { var k = V.inkOf(b); return a.cells.some(function (c) { return hits(c, k, -1); }); }
      if (b.cells && !a.cells) return clash(b, a);
      return true;
    }
    for (var i = 0; i < els.length; i++) for (var j = i + 1; j < els.length; j++) if (clash(els[i], els[j])) bad.push([els[i], els[j]]);
    return bad;
  };
  /* test helper: elements not wholly inside one flat panel (stripes: inside the band) */
  V.offPanel = function (els, P) {
    return els.filter(function (e) {
      if (e.stripe) return !(P.band && e.y >= P.band.y - .5 && e.y + e.h <= P.band.y + P.band.h + .5);
      return !P.panels.some(function (p) { return e.x >= p.x - .5 && e.y >= p.y - .5 && e.x + e.w <= p.x + p.w + .5 && e.y + e.h <= p.y + p.h + .5; });
    });
  };

  V.low = function (G) { return G.top < G.belt ? (G.top + G.belt) / 2 : G.belt; };
  V.sq = function (z, f) { var s = Math.min(z.w, z.h) * (f || 1); return { x: z.x + (z.w - s) / 2, y: z.y + (z.h - s) / 2, w: s, h: s }; };
  V.sidePanels = function (G) { return { panels: G.panels, band: G.band, seams: G.seams, span: [G.archF[1] + 40, G.archR[0] - 40], mm: G.mm, low: G.low, keepOut: G.keepOut, glass: G.glass, spread: G.spread, twin: G.twin, read: [25.3, 15.2],
    area: { x: G.nose, y: G.top, w: G.tail - G.nose, h: G.sill - G.top, frame: G.frame, drop: G.drop || 0, span: [G.archF[1], G.archR[0]] },
    /* the wheel arches, 3 cm clear (archAt) */
    arches: [G.archF, G.archR].map(function (a) { var r = (a[1] - a[0]) / 2; return { x: a[0] + r, y: a[2] + r, r: r + 30 }; }) }; };
  /* D.only: a small kit uses these lines and no others */
  V.kitState = function (D, S) { return D.only ? only(S, D.only) : S; };
  V.composeSide = function (D, S, G) { S = V.kitState(D, S); return G.plans ? V.composeFlat(D, S, G.plans) : V.composePanels(D, S, V.sidePanels(G)); };

  /* ---------- a flat side or back of any size (trailers, box vans; 1 unit = 1 mm) ----------
     These have no creases that decide where things go, so the space is shared out here: 8 cm free all round, a band for the stripe
     at the foot, and a panel (kind) for everything that stands apart from the name. Many ways of sharing are compared and the one
     with the biggest lettering is kept. split: two doors, so nothing crosses the middle. */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /* the smallest panel a thing still works in: width, height */
  var LEAST = { mark: [180, 180], number: [210, 210], contact: [300, 80], list: [260, 90], qr: [210, 210], badges: [240, 150], tag: [260, 90], promo: [180, 180], slashes: [220, 170], arrows: [220, 130], pinstripes: [180, 150] };
  /* how wide n rows with an icon come out for their height */
  function rowsShape(l, n) { return (Math.max.apply(null, l.map(function (s) { return s.length; })) * .43 + 1.4) / (n * 1.3); }
  /* what needs a panel of its own, with the shape it likes (width / height) */
  function flatSpots(D, S, H, own, cols, split) {
    var l = [], ex = (D.extras || ['qr', 'badges', 'promo']).slice(), acc = V.ACCENTS, items = on(S, 'list') ? V.listItems(S) : [];
    var say = contactKeys(S).map(function (k) { return val(S, k); }).concat(on(S, 'social') ? ['@@@' + val(S, 'social')] : []);
    var code = V.longNumber(S);   /* a number like KV-1042 goes on a tag */
    function want(k, r, cap) { var tag = k === 'number' && code && D.number !== 'block'; l.push({ kind: k, r: tag ? V.tagShape(S) : r, cap: cap, least: tag && LEAST.tag }); }
    if (own.mark) want('mark', clamp(V.logoAspect(S), 1, 3));
    if (on(S, 'number') && D.number) want('number', D.number === 'block' ? 2.2 : 1);
    if (own.contact && say.length) want('contact', D.contact === 'inline' && !split ? rowsShape([say.join('      ')], 1) : D.contact === 'big' ? 3.6 : rowsShape(say, say.length) * (D.contactFrame ? .95 : 1) + (D.contactFrame ? .6 : 0), clamp(H * .17, 60, 300));
    if (items.length && (own.list || D.listSpot)) want('list', cols > 1 ? Math.max(3.3, 2 * rowsShape(items, Math.ceil(items.length / 2))) : Math.min(3.1, rowsShape(items, items.length)), clamp(H * .1, 45, 160));
    if (on(S, 'number') && !D.number && ex.indexOf('number') < 0) ex.push('number');
    ex.forEach(function (k) {
      if (k === 'list' || (k === 'qr' && !own.qr)) return;
      if (acc.indexOf(k) > -1) { if (!D.livery) want(k, k === 'slashes' ? 1.3 : 2); } else if (on(S, k)) want(k, k === 'badges' ? [2.6, 2.6, 2.9, 2.4, 2.4, 1.6][V.badgeItems(S).length] || 2.4 : 1);
    });
    return l;
  }
  V.flatPlans = function (D, S, W, H, split, rear) {
    var M = Math.min(50, H * .08), G = clamp(Math.min(W, H) * .02, 8, 30), bh = D.stripe ? clamp(H * (on(S, 'stripeText') ? .12 : .1), 40, 200) : 0, foot = H - (bh ? M + 10 + bh : M), head = M, band = bh ? { y: foot, h: bh } : null, area = null, g;
    /* the big side graphic of the race designs gets a strip of its own, as long and as low as on a van, so nothing is cut out of it */
    if (D.livery && !rear) {
      if (D.livery === 'belt') { g = clamp(H * .1, 40, 180); area = { x: M + 30, y: M + 30 - g / 1.8, w: W - 2 * M - 60, h: g / .18 }; head = M + 55 + g; }
      else { g = Math.min((W - 80) / 5.5, (foot - M) * .32); area = { x: 40, y: foot - g, w: W - 80, h: g, flat: true }; foot -= g + G / 2; }
    }
    var w = W - 2 * M, h = foot - head, half = W / 2 - 40 - M, out = [];
    /* the logo beside the name, down the left or above it: whichever makes the lettering biggest, unless they chose the place */
    var at = S.logoAt || D.logo || 'lockup', places = !on(S, 'logo') || S.logoAt || at === 'mark' || at === 'column' ? [at] : D.align === 'center' ? ['above', 'lockup'] : ['lockup', 'column', 'above'];
    function box(x, y, bw, hh) { return { x: x, y: y, w: bw, h: hh }; }
    function plan(main, spots, own) {
      out.push({ panels: [Object.assign({ id: 'main', main: true }, main)].concat(spots), own: own, logoAt: places[0], places: places, mm: 1, band: band, row: spots.length > 2 && spots.every(function (p) { return p.y === spots[0].y; }), seams: split ? [W / 2] : [], span: [M + 30, W - M - 30], size: [W, H], split: split, area: area });
    }
    /* the spots in a rectangle, under each other or side by side; null when one of them comes out too small */
    function fill(R, l, down) {
      var room = (down ? R.h : R.w) - (l.length - 1) * G, need = l.map(function (s) { return down ? R.w / s.r : R.h * s.r; }), sum = need.reduce(function (a, b) { return a + b; }, 0);
      var k = Math.min(room / sum, down ? 1.25 : 1.15), left = room - sum * k, mid = down || D.align === 'center', gap = G + (mid ? 0 : left / l.length), a = (down ? R.y : R.x) + (mid ? left / 2 : 0), ok = true;
      var p = l.map(function (s, i) {
        var t = need[i] * k, q = down ? box(R.x, a, R.w, t) : box(a, R.y, t, R.h), m = s.least || LEAST[s.kind] || [240, 170];
        a += t + gap; q.id = q.kind = s.kind; q.cap = s.cap; if (q.w < m[0] || q.h < m[1]) ok = false; return q;
      });
      return ok ? p : null;
    }
    function share(l, own) {
      function add(main, R, down) { var p = fill(R, l, down); if (p) plan(main, p, own); }
      if (split) {
        /* two doors: the name on the left one, the rest on the right one; or the last of it under the name */
        var R = box(W / 2 + 40, head, half, h); add(box(M, head, half, h), R, true);
        if (l.length > 2) [.24, .36].forEach(function (q) {
          var a = fill(box(M, foot - h * q, half, h * q), l.slice(-1), false), b = fill(R, l.slice(0, -1), true);
          if (a && b) plan(box(M, head, half, h * (1 - q) - G), b.concat(a), own);
        });
        return;
      }
      [.18, .24, .3, .37, .45, .54].forEach(function (q) {
        var R = box(M + w - w * q, head, w * q, h), m = box(M, head, w - w * q - G, h);
        add(m, R, true); if (l.length > 1 && q > .3) add(m, R, false);
      });
      [.16, .22, .28, .35, .43, .52].forEach(function (q) {
        var R = box(M, foot - h * q, w, h * q), m = box(M, head, w, h * (1 - q) - G);
        add(m, R, false); if (l.length > 1 && q > .3 && W < H * 1.4) add(m, R, true);
      });
    }
    var qr = on(S, 'qr'), some = contactKeys(S).length || on(S, 'social'), n = on(S, 'list') ? V.listItems(S).length : 0;
    (qr ? [0, 1] : [0]).forEach(function (qrOut) {
      [[0, 0], [1, 1], [0, 1]].forEach(function (a) {   /* contact and services under the name, both apart, or only the services apart */
        if ((a[0] && !some) || (a[1] && !n && !a[0]) || (a[0] && qr && !qrOut) || (D.contactFrame && some && !a[0])) return;
        (n > 3 && (a[1] || D.listSpot) ? [1, 2] : [1]).forEach(function (cols) {
          var own = { contact: a[0], list: a[1] && n, qr: qrOut, mark: on(S, 'logo') && at === 'mark' }, l = flatSpots(D, S, H, own, cols, split);
          if (l.length) share(l, own); else plan(split ? box(M, head, half, h) : box(M, head, w, h), [], own);
        });
      });
    });
    /* too small for all of it: the name with everything under it, the other things are left off (and said so) */
    if (!out.length) plan(split ? box(M, head, half, h) : box(M, head, w, h), [], {});
    return out;
  };
  /* bigger is better: the name counts most, then the phone number (or what stands in for it), the smallest line and the logo.
     Lettering too small to read from across the road, and anything that found no room, cost a lot. The lines of a long name belong
     together (air), many small things look calmer in one row, and the second door shouldn't stay empty */
  function rate(els, S, P) {
    var ks = contactKeys(S), call = ks.length ? val(S, ks[0]) : '', n = fsOf(els, 'name'), fs = [], lo, ph = 0, g = 0, air = 0, last = null, a = V.logoAspect(S);
    els.forEach(function (e) {
      if (e.role === 'logo') g = Math.min(e.h, e.w / a) * Math.sqrt(a);
      if (e.role === 'name') { if (last !== null) air = Math.max(air, (e.y - last) / n); last = e.y; }
      if (!e.fs || e.role === 'name') return;
      var f = e.fs(); fs.push(f); if (call && e.say.indexOf(call) > -1) ph = Math.max(ph, f);
    });
    P.panels.forEach(function (p) { if (p.kind === 'mark') g = Math.min(p.h, p.w / a) * Math.sqrt(a); });
    if (!n && g) { n = g * .45; g = 0; }   /* no name: the logo is what counts most */
    n = n || Math.max(ph, 60); lo = Math.min.apply(null, fs.concat(n));
    var mean = fs.reduce(function (t, f) { return t + Math.log(Math.min(f, n * .5)); }, 0) / (fs.length || 1);
    return 3 * Math.log(n) + 1.5 * Math.log(Math.min(ph || lo, n * .62)) + 1.2 * Math.log(Math.min(lo, n * .45)) + (g ? (S.logo ? 1.5 : .8) * Math.log(Math.min(g, n * 2.6)) : 0)
      + 3 * Math.log(Math.min(1, lo / P.size[1] / .032)) + (ph ? 1.5 * Math.log(Math.min(1, ph / P.size[1] / .045)) : 0) + .5 * mean
      - .6 * Math.max(0, air - 1.45) + (P.row ? .2 : 0) - (P.split && P.panels.length < 2 ? .6 : 0) - 9 * els.lost;
  }
  /* text widths measured once per comparison: setting the font for every line of every layout would take a phone seconds */
  function quick() {
    var known = {};
    function wide(ctx, str, family, weight) {
      var k = weight + family + str, w = known[k];
      if (w === undefined) { ctx.font = weight + ' 100px ' + family; w = known[k] = ctx.measureText(str).width / 100; }
      return w;
    }
    function fit(ctx, str, family, weight, size, maxW) { var w = wide(ctx, str, family, weight); return w * size > maxW ? maxW / w : size; }
    fit.wide = wide;
    return fit;
  }
  function choose(D, S, plans) {
    V.quickFit = quick();
    var long = on(S, 'name') && val(S, 'name').trim().length > 8, lines = [0].concat(long ? [2, 3].filter(function (n) { return V.nameLines(val(S, 'name'), n); }) : []), best = [];
    function go(i, at, n, t) { var P = Object.assign({}, plans[i], { logoAt: at }), o = { lines: n || undefined, tight: t < 1 ? t : undefined }; return { i: i, at: at, n: n, o: o, s: rate(compose(D, S, P, o), S, P) }; }
    function better(a, b) { return b.s - a.s; }
    var l = plans.map(function (P, i) { return lines.slice(0, 2).map(function (n) { return go(i, P.logoAt, n, 1); }).sort(better)[0]; }).sort(better);
    /* the most promising ones: with the logo in the other places and the name on one, two or three lines; then with lower rows, when
       the width holds the name back and not the height */
    l.slice(0, 5).forEach(function (x) { plans[x.i].places.forEach(function (at) { lines.forEach(function (n) { best.push(go(x.i, at, n, 1)); }); }); });
    best.sort(better).slice(0, 3).forEach(function (x) { [.8, .64, .5, .4].concat(plans[x.i].split ? [.3, .22, .16] : []).forEach(function (t) { best.push(go(x.i, x.at, x.n, t)); }); });
    V.quickFit = null;
    return best.sort(better)[0];
  }
  /* where the logo itself is inside its box */
  function logoBox(e, S, D) {
    var w = Math.min(e.w, e.h * (S.logo ? S.logo.width / S.logo.height : 1));
    return { x: D.align === 'center' ? e.x + (e.w - w) / 2 : e.x, y: e.y, w: w, h: e.h };
  }
  var kept = {}, nKept = 0;
  /* make(D, S): the ways to share the space (V.flatPlans) */
  V.composeFlat = function (D, S, make) {
    /* the same words on the same size again (the picture, the thumbnail, the order): the choice is known */
    var plans = make(D, S), W = plans[0].size[0], key = [D.k, D.logo, S.font, S.logoAt, S.logo ? S.logo.width + ':' + S.logo.height : '', plans.length, W, plans[0].size[1], plans[0].split, document.fonts.check('700 40px ' + S.font), JSON.stringify(S.E)].join('|'), c = kept[key];
    if (!c) { if (++nKept > 300) { kept = {}; nKept = 1; } c = kept[key] = choose(D, S, plans); }
    var best = Object.assign({}, plans[c.i], { logoAt: c.at }), els = compose(D, S, best, c.o), m = best.panels[0], x0 = Infinity, x1 = -Infinity;
    /* letters under 1.5 cm are no use on a road: the services go first, then the tagline */
    var tiny = els.some(function (e) { return e.fs && e.fs() < 21; }), k = tiny && (on(S, 'list') ? 'list' : on(S, 'services') ? 'services' : '');
    if (k) { els = V.composeFlat(D, without(S, [k]), make); els.dropped = els.dropped.concat(k); return els; }
    /* width left over (a short name on a long side): the block and what stands beside it move together to the middle.
       With a row under it, it stays in line with that row on the left */
    els.forEach(function (e) { var q = e.role === 'logo' ? logoBox(e, S, D) : V.inkOf(e); if (!e.stripe && e.role !== 'livery' && q.x < m.x + m.w && q.y < m.y + m.h) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x + q.w); } });
    var beside = best.panels.some(function (p) { return p !== m && p.x >= m.x + m.w; }), below = best.panels.some(function (p) { return p.y >= m.y + m.h; }), slack = m.w - (x1 - x0) - 60;
    if (best.split || !(slack > W * .06) || (below && D.align !== 'center')) return els;
    var give = beside ? Math.max(0, slack - Math.min(250, slack * .3)) : slack, dx = m.x + 30 + give / 2 - x0;
    return compose(D, S, Object.assign({}, best, { panels: best.panels.map(function (p) { return Object.assign({}, p, { x: p === m ? p.x + dx : p.x >= m.x + m.w ? p.x - give / 2 : p.x }); }) }), c.o);
  };
  /* the cab doors of a box van: phone and website, on the flat strip under the handle */
  V.composeCab = function (D, S, W, H) {
    S = V.kitState(D, S); if (D.plain) return [];
    var l = contactKeys(S).slice(0, 2), o = { font: S.font, colour: S.C[D.textRole || 'letter'], align: 'center', weight: '800', k: .82 };
    return l.map(function (k, i) { return l.length < 2 ? V.line(0, H * .15, W, H * .7, [], val(S, k), o) : V.line(0, i ? H * .56 : 0, W, H * (i ? .44 : .52), [], val(S, k), o); });
  };

  /* box b as wide as what is really drawn in it */
  function inkWide(els, b) {
    var l = els.map(function (e) { return e.real ? e.real() : V.inkOf(e); }).filter(function (k) { return inside(b, k.x + k.w / 2, k.y + k.h / 2); }), x0 = Math.min.apply(null, l.map(function (k) { return k.x; }));
    return { x: x0, y: b.y, w: Math.max.apply(null, l.map(function (k) { return k.x + k.w; })) - x0, h: b.h };
  }
  /* corner brackets round the lettering: eight thin cut-vinyl bars, 50 units clear of the text. ends: beside it only, that wide */
  V.frameEls = function (b, colour, mm, ends) {
    var g = 55, t = Math.max(14, 18 / mm), L = Math.min(b.w, b.h) * .3, x0 = b.x - g - t, y0 = b.y - g - t, x1 = b.x + b.w + g, y1 = b.y + b.h + g;
    if (ends) {
      t = ends - 52; L = Math.max(b.h * .3, t * 1.8); x0 = b.x - ends; x1 = b.x + b.w + 52;
      var r = [], A = ends - 18;
      [b.y, b.y + b.h - t].forEach(function (y, i) { r.push([x0, y, A, t], [x0, i ? y + t - L : y + t, t, L - t], [x1 + t - A, y, A, t], [x1, i ? y + t - L : y + t, t, L - t]); });
      return r.map(function (q) { return H.rect(q[0], q[1], q[2], q[3], colour); });
    }
    return [[x0, y0, L, t], [x0, y0 + t, t, L - t], [x1 + t - L, y0, L, t], [x1, y0 + t, t, L - t],
      [x0, y1, L, t], [x0, y1 + t - L, t, L - t], [x1 + t - L, y1, L, t], [x1, y1 + t - L, t, L - t]].map(function (r) { return H.rect(r[0], r[1], r[2], r[3], colour); });
  };

  /* ---------- end panels: bonnet (name + logo), rear doors (their own flat panels) ---------- */
  function only(S, keep) {
    var E = {};
    Object.keys(S.E).forEach(function (k) { E[k] = keep.indexOf(k) > -1 ? S.E[k] : { on: false }; });
    return Object.assign({}, S, { E: E });
  }
  V.composeEnd = function (D, S, kind, W, Hh, pn) {
    S = V.kitState(D, S);
    if (kind === 'bonnet' && (D.plain || D.bonnet === false)) return [];
    if (kind === 'bonnet') return V.biggest(Object.assign({}, S, { logoAt: '' }), function (o) {
      return Object.assign(V.flow(only(S, ['logo', 'name']), D, { x: W * .14, y: Hh * .36, w: W * .72, h: Hh * .42 }, { name: Hh * .2, sub: Hh * .09, row: Hh * .09 }, { align: 'center', logo: o.above ? 'above' : 'lockup', mm: .95, lines: o.lines, tight: o.tight }).els, { lost: 0 });
    });
    var R = V.END_PANELS && V.END_PANELS[pn];
    if (kind !== 'rear' || !R) return [];
    if (D.plain && R.spread) D = Object.assign({}, D, { plain: 0, align: 'center', name: { caps: false, weight: '800' } });
    /* the rear doors: logo above the name on the left door, everything else on the panels round it */
    var r = round(Object.assign({}, D, { align: 'center', logo: 'above', extras: (D.extras || ['qr', 'badges', 'promo']).filter(function (k) { return V.ACCENTS.indexOf(k) < 0; }) }), Object.assign({}, R.skip ? without(S, R.skip) : S, { logoAt: '' }), R);
    r.dropped = r.dropped.concat((R.skip || []).filter(function (k) { return on(S, k); }));
    return r;
    function round(D2, S2, R2) { return R2.plans ? V.composeFlat(D2, S2, R2.plans) : V.composePanels(D2, S2, R2); }
  };
  /* Defender: bonnet with the front lip, rear door stripe + contact */
  V.composeDefender = function (D, S) {
    S = V.kitState(D, S); var Z = V.ZONES, C = S.C, out = { front: [], bonnet: [], rear: [] };
    out.bonnet = V.flow(only(S, ['logo', 'name']), D, { x: Z.bonnet.x + Z.bonnet.w * .07, y: Z.bonnet.y + 200, w: Z.bonnet.w * .86, h: 420 }, { name: 140, sub: 70, row: 70 }, { align: 'center', logo: 'above', mm: 1 }).els;
    var lipK = on(S, 'web') ? 'web' : on(S, 'phone') ? 'phone' : null;
    if (lipK) out.bonnet.push(text(Z.lip.x, Z.lip.y, Z.lip.w, Z.lip.h, val(S, lipK), { font: S.font, colour: C.letter, align: 'center', weight: '800' }));
    out.rear = D.stripe ? [V.stripeEl(D, S, Z.rearBand.x, Z.rearBand.y + 6, Z.rearBand.w, 54, '')] : [];
    var ct = ['phone', 'web'].filter(function (k) { return on(S, k); }).map(function (k) { return val(S, k); }).join('   ·   ');
    if (ct) out.rear.push(text(Z.rearLow.x, Z.rearLow.y + 8, Z.rearLow.w, 112, ct, { font: S.font, colour: C.letter, align: 'center', weight: '800' }));
    out.rear.dropped = V.ELEMENTS.map(function (e) { return e.k; }).filter(function (k) { return on(S, k) && ['logo', 'name', 'phone', 'web', 'stripeText'].indexOf(k) < 0; });
    return out;
  };

  /* ---------- panel canvases for the renderer ---------- */
  var SCALE = 0.4;
  function paint(ctx, els, map) {
    els.forEach(function (e) {
      var x = e.x, y = e.y, w = e.w, h = e.h, mirror = false;
      if (map) { var x1 = map.fx(e.x), x2 = map.fx(e.x + e.w); x = Math.min(x1, x2); w = Math.abs(x2 - x1); y = map.fy(e.y); h = e.h * map.sy; mirror = x2 < x1; }
      ctx.save(); ctx.translate(x, y);
      if (mirror && e.shape) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      ctx.scale(w / e.w, h / e.h);
      e.draw(ctx, e.w, e.h);
      ctx.restore();
    });
  }
  /* part: only this share of the panel, for a close-up (see ve-4x4-render.js) */
  function canvasFor(name, scale, part) {
    var s = V.PANELS[name], c = document.createElement('canvas'), pt = part || { x: 0, y: 0, w: 1, h: 1 }, w = s[0] * pt.w, h = s[1] * pt.h, k = Math.min(scale || SCALE, 2048 / Math.max(w, h));   /* a long trailer: no bigger than a phone can hold */
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    var ctx = c.getContext('2d'); ctx.scale(c.width / w, c.height / h); ctx.translate(-s[0] * pt.x, -s[1] * pt.y);
    if (part) c.share = part;
    return { c: c, ctx: ctx };
  }
  function plate(ctx, S, rear) {
    ctx.fillStyle = rear ? '#F5D400' : '#F4F4F2'; ctx.fillRect(0, 0, 750, 195);
    ctx.fillStyle = '#123E9C'; ctx.fillRect(0, 0, 92, 195);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 46px Arial'; ctx.textAlign = 'center'; ctx.fillText('UK', 46, 160);
    var reg = (S.reg || 'VE24 DGN').toUpperCase();
    ctx.fillStyle = '#111'; ctx.textBaseline = 'middle';
    H.fitFont(ctx, reg, "'Barlow Condensed','Arial Narrow',sans-serif", '700', 150, 610);
    ctx.fillText(reg, 92 + 329, 104);
  }
  /* every piece of lettering on every panel of the vehicle, worked out once: {els: {panel name: pieces}, dropped: the extras with no room on
     the side, rearDropped: with none on the back}. sideOnly: just the side (design thumbnails) */
  V.vd2Pieces = function (D, S, vk, sideOnly) {
    var G = V.SIDES[vk], els = {}, key = G.panel.replace('side-', ''), q = { els: els, side: G.panel }, side = els[G.panel] = V.composeSide(D, S, G);
    q.dropped = side.dropped;
    if (sideOnly) return q;
    if (vk === 'defender') { var F = V.composeDefender(D, S); ['front', 'bonnet', 'rear'].forEach(function (n) { els[n] = F[n]; }); q.rearDropped = F.rear.dropped; return q; }
    ['bonnet', 'rear'].forEach(function (kind) {
      var pn = kind + '-' + key, sz = V.PANELS[pn]; if (!sz) return;
      els[pn] = V.composeEnd(D, S, kind, sz[0], sz[1], pn); if (kind === 'rear') q.rearDropped = els[pn].dropped;
    });
    var cab = 'cab-' + key; if (V.PANELS[cab]) els[cab] = V.composeCab(D, S, V.PANELS[cab][0], V.PANELS[cab][1]);
    return q;
  };
  /* the same as canvases for the renderer. opt.pieces: from V.vd2Pieces, when the page has them already. opt.scale: canvas px per panel unit
     on the side. opt.view: only the panels that view shows. opt.view + opt.box: a close-up of it, each panel drawn only where the box shows
     it, as sharp as the box asks for. out.els: the pieces */
  V.vd2Panels = function (D, S, vk, opt) {
    opt = opt || {};
    var q = opt.pieces || V.vd2Pieces(D, S, vk, opt.sideOnly), out = { els: q.els, dropped: q.dropped, rearDropped: q.rearDropped }, seen = opt.view && opt.view.areas;
    function area(name) { for (var i = 0; seen && i < seen.length; i++) if (seen[i].panel === name) return i; return -1; }
    function sheet(name, scale) {
      var i = area(name), pt = opt.box && i > -1 ? V.panelPart(opt.view, i, opt.box) : null, s = V.PANELS[name];
      if (seen && i < 0 || opt.box && !pt) return null;   /* not in this picture */
      if (!pt) return canvasFor(name, scale);
      var a = V.panelPoint(opt.view, i, s[0] * (pt.x + pt.w / 2) - 50, s[1] * (pt.y + pt.h / 2)), b = V.panelPoint(opt.view, i, s[0] * (pt.x + pt.w / 2) + 50, s[1] * (pt.y + pt.h / 2));
      return canvasFor(name, Math.max(SCALE, Math.hypot(b[0] - a[0], b[1] - a[1]) / 100 * opt.box.W / opt.box.w * 1.25), pt);
    }
    Object.keys(q.els).forEach(function (pn) {
      var c = sheet(pn, pn === q.side ? opt.scale : 0), slat = c && V.END_PANELS && V.END_PANELS[pn] && V.END_PANELS[pn].slat, sz = V.PANELS[pn]; if (!c) return;
      paint(c.ctx, q.els[pn]); out[pn] = c.c;
      if (slat) for (var y = sz[1] - slat; y > 0; y -= slat) c.ctx.clearRect(0, y - 3, sz[0], 6);   /* a roller shutter: the letters are cut at every joint */
    });
    if (opt.sideOnly) return out;
    if (q.els.rear && out.rear) {   /* the Defender's back is seen from the other side */
      var RW = V.PANELS.rear[0], rf = canvasFor('rear');
      paint(rf.ctx, q.els.rear, { fx: function (x) { return RW - x; }, sx: 1, fy: function (y) { return y; }, sy: 1 }); out['rear:flip'] = rf.c;
    }
    [['plateF', false], ['plateR', true]].forEach(function (n) { var c = sheet(n[0]); if (c) { plate(c.ctx, S, n[1]); out[n[0]] = c.c; } });
    return out;
  };

  /* ---------- where a line comes out on the picture, so that the page can go close to it ---------- */
  function plainText(t) { return String(t).toLowerCase().replace(/[^a-z0-9\u00c0-\uffff]/g, ''); }
  /* is this piece (or a part of it: contact lines can share a row) the line k */
  function isFor(e, S, k) {
    if (e.role === k || k === 'stripeText' && e.txt) return true;
    var t = e.say && plainText(e.say), v; if (!t || /^(name|services|promo|badges|qr|number|frame|livery)$/.test(e.role)) return false;
    if (k === 'list') return V.listItems(S).some(function (i) { i = plainText(i); return i && t.indexOf(i) > -1; });
    v = /^(services|phone|web|email|social)$/.test(k) ? plainText(val(S, k)) : '';
    return !!v && t.indexOf(v) > -1;
  }
  /* the box round line k on this view, in view px, with the height of its letters (fs). No k: round all the lettering. A line that is on two
     panels of the view: where it is biggest. null: not on this view */
  V.spotOf = function (q, view, S, k) {
    var best = null;
    view.areas.forEach(function (a, i) {
      var W = V.PANELS[a.panel][0], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0, fs = 1e9;
      (q.els[a.panel] || []).forEach(function (e) {
        if (k ? !isFor(e, S, k) : e.stripe || e.cells || e.role === 'livery' || e.role === 'slashes') return;
        var r = e.real ? e.real() : V.inkOf(e), h = e.fs ? e.fs() : r.h, c = V.panelPoint(view, i, r.x + r.w / 2, r.y), d = V.panelPoint(view, i, r.x + r.w / 2, r.y + h); n++; fs = Math.min(fs, Math.hypot(d[0] - c[0], d[1] - c[1]));
        [0, .5, 1].forEach(function (u) { [0, 1].forEach(function (v) { var x = r.x + r.w * u, p = V.panelPoint(view, i, a.flip ? W - x : x, r.y + r.h * v); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
      });
      if (n && (!best || (x1 - x0) * (y1 - y0) > best.w * best.h)) best = { x: x0, y: y0, w: x1 - x0, h: y1 - y0, fs: fs, area: i };
    });
    return best;
  };
})(window.VED4);
