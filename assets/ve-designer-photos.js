/* ============================================================
   VECTOR EDGE - DESIGNER PHOTOS: the "In place" view
   Puts each designer's artwork on a photo of where it goes. The
   photos and their artwork planes are in ve-designer-scenes.js,
   made from the mockup PSDs by scripts/ve-scene-extract.py.
   Loads after every products file and before the core.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, F = VED.SET, P = VED.products;
  if (!D || !D.scene) return;
  var plane = function (key) { var Z = VED.SCENES[key]; return Z && Z.planes[0]; };
  /* a w x h piece (any units) fitted into a share f of the plane, centred on at = [x, y] shares */
  var place = function (key, w, h, f, at, art) {
    var Q = plane(key); if (!Q) return '';
    at = at || [.5, .5];
    var k = Math.min(Q.aw * f / w, Q.ah * f / h);
    return '<g transform="translate(' + (Q.aw * at[0] - w * k / 2).toFixed(1) + ' ' + (Q.ah * at[1] - h * k / 2).toFixed(1) + ') scale(' + k.toFixed(5) + ')">' + art + '</g>';
  };
  var cm = function (t) { return String(t).match(/[\d.]+/g).map(Number); };
  var set = function (key, fn) { if (P[key]) P[key].photo = fn; };

  /* ---------- one-piece-per-entry designers (VED.SET) ---------- */
  if (F) {
    var M = F.PHOTOS;
    M['fleet-numbers'] = { scene: 'drive-stickers', fit: .34, at: [.5, .42], bare: true };
    M['drive-stickers'] = { scene: 'drive-stickers', fit: .42, at: [.5, .42] };
    M['key-labels'] = { scene: 'key-labels', fit: .92, at: [.5, .6] };
    M['vehicle-check-qr'] = { scene: 'windscreen-sticker', fit: .8 };
    M['garage-service'] = { scene: 'windscreen-car-front', fit: .3, at: [.8, .25] };
    M['wayfinding-signs'] = { scene: 'wayfinding-signs', fill: true };
    M['flat-door-numbers'] = { scene: 'fanlight-numbers', fit: .5, at: [.5, .3] };
    M['fire-door-tags'] = M['door-name-signs'] = M['resident-door-signs'] = { scene: 'door-signs', fill: true };
    M['hot-desk-numbers'] = M['exam-desk-numbers'] = { scene: 'hot-desk-numbers', fill: true };
    M['seat-numbers'] = { scene: 'seat-numbers', fit: 1 };
    M['bay-numbers'] = function (s) { return s.type === 'Door or locker' ? { scene: 'bay-numbers', fit: .45, at: [.5, .3] } : { scene: 'flat-door-numbers', fill: true }; };
    M['table-qr'] = { scene: 'table-qr', fill: true };
    M['fault-qr'] = { scene: 'fault-qr', fill: true };
    M['stable-plates'] = { scene: 'stable-plates', fill: true };
    M['marshal-vests'] = { scene: 'marshal-vests', fit: .85, bare: true };
    M['sail-numbers'] = { scene: 'sail-numbers', fit: .55, at: [.55, .3], bare: true };
    M['race-bibs'] = M['ring-numbers'] = { scene: 'race-bibs', fill: true };
    M['stand-numbers'] = { scene: 'stand-numbers', fit: .4, at: [.5, .3] };
  }

  /* ---------- glass door bands: bands at their heights on a glass door ---------- */
  set('glass-door-bands', function (s, api) {
    var Q = plane('glass-door-bands'); if (!Q) return '';
    var me = this, k = Q.ah / 205, fill = s.film === 'Frosted' ? '#fff' : api.colour(s.col).hex, bh = parseInt(s.bh, 10) / 10;   /* the glass is about 205 cm tall */
    var art = this.bands(s).map(function (b, i) { return me.strip(s, api, 0, Q.ah - b[1] * k, Q.aw, bh * k, fill, 'vedpb' + i); }).join('');
    return art ? D.scene('glass-door-bands', art, { fx: 'vinyl', opacity: s.film === 'Frosted' ? .85 : 0 }) : '';
  });

  /* ---------- wall lettering: the lines as one block on a wall ---------- */
  set('wall-lettering', function (s, api) {
    var L = api.lines(s.text).slice(0, 4); if (!L.length) return '';
    var h = s.sz_h, px = h / D.cap(s.font), lead = h * 1.45, w = L.reduce(function (m, l) { return Math.max(m, D.runCm(l, s.font, h)); }, 0);
    var x = s.align === 'Left' ? 0 : s.align === 'Right' ? w : w / 2, anchor = { Left: 'start', Centre: 'middle', Right: 'end' }[s.align], c = api.colour(s.col).hex;
    var art = L.map(function (l, i) { return D.text(x, h + i * lead, l, px, c, s.font, anchor); }).join('');
    return D.scene('wall-lettering', place('wall-lettering', w, h + (L.length - 1) * lead, .9, null, art), { fx: 'vinyl' });
  });

  /* ---------- service due sticker on a boiler: the flat preview's sticker, cut out ---------- */
  set('service-stickers', function (s, api) {
    var d = cm(s.size).map(function (n) { return n / 10; }), k = Math.min(440 / d[0], 300 / d[1]), w = d[0] * k, h = d[1] * k, x = 300 - w / 2, y = 196 - h / 2;
    var Q = plane('service-labels-boiler'); if (!Q) return '';
    var u = Q.aw / 40, sw = d[0] * u, sh = d[1] * u;   /* the boiler is about 40 cm wide */
    return D.scene('service-labels-boiler', '<svg x="' + (Q.aw - sw) / 2 + '" y="' + Q.ah * .12 + '" width="' + sw + '" height="' + sh + '" viewBox="' + [x, y, w, h].join(' ') + '"><clipPath id="vedsvc"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + w * .03 + '"/></clipPath><g clip-path="url(#vedsvc)">' + this.draw(s, api) + '</g></svg>');
  });

  /* ---------- service record labels: on the boiler, or inside the windscreen ---------- */
  var L = VED.LABELS;
  if (L && L.opts) set('service-labels', function (s, api) {
    var d = L.byId(s.design); if (!d || d.mount === 'under-bonnet') return '';
    var H = L.isTall(d) ? 180 : 90, art = L.draw(d, L.opts(s, api));
    if (d.mount === 'windscreen') return D.scene('windscreen-sticker', place('windscreen-sticker', 50, H, .8, null, art));
    var Q = plane('service-labels-boiler'); if (!Q) return '';
    var u = Q.aw / 400;   /* mm: the boiler is about 400 mm wide */
    return D.scene('service-labels-boiler', '<g transform="translate(' + (Q.aw - 50 * u) / 2 + ' ' + Q.ah * .12 + ') scale(' + u + ')">' + art + '</g>');
  });

  /* ---------- rally plate on the back of a car, club sticker on a rear window ---------- */
  set('rally-plates', function (s, api) {
    var d = cm(s.size), e = this.list(s, api)[0] || { n: '', name: '', extra: '' };
    return D.scene('rally-plates', place('rally-plates', d[0], d[1], .98, null, this.piece(s, api, e, 0, 0, d[0], d[1])));
  });
  set('club-stickers', function (s, api) {
    var d = this.dims(s), e = this.list(s, api)[0] || { n: '', name: '', extra: '' };
    return D.scene('club-stickers', place('club-stickers', d[0], d[1], .9, null, this.piece(s, api, e, 0, 0, d[0], d[1])));
  });

  /* ---------- delivery box: the side that faces the camera ---------- */
  set('delivery-box', function (s, api) {
    var Q = plane('delivery-box'); if (!Q) return '';
    var p = s.panels.indexOf('Left side') > -1 ? 'Left side' : s.panels[0]; if (!p) return '';
    var f = s.mode === 'Different on each panel' ? api.file('art_' + { 'Left side': 'l', 'Right side': 'r', 'Back': 'b', 'Front': 'f', 'Lid': 't' }[p]) : s.mode === 'Different lid' && p === 'Lid' ? api.file('art_t') : api.file('art');
    return D.scene('delivery-box', this.face(f, Q.aw, Q.ah, p.toUpperCase()));
  });
})(window.VED);
