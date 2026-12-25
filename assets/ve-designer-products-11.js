/* ============================================================
   VECTOR EDGE - DESIGNER PRODUCTS 11: QR SIGNS FOR VENUES
   Table QR codes and fault-report QR codes. Built with VED.SET
   (products-9). On the hub they are one product, QR signs for
   venues: the family is registered in products-12, once every
   member exists. PRICING is a first pass - review.
   ============================================================ */
(function (VED) {
  'use strict';
  var D = VED.D, F = VED.SET, T = F.T, RUN = F.RUN, LIST = F.LIST;
  var G = 'Buildings and venues';
  F.group(G, 'Signs and boards');
  var col = function (api, s, k) { return api.colour(s[k], 'print').hex; };

  /* ---------- Order-at-table QR codes ----------
     Our layout, or the customer's own design at the ratio they upload, with a real QR code placed
     where they choose. Across and down are shares of the free space, so the code can reach any
     edge of the design but never go over it. */
  var OWN = 'My own design', NUMTAG = 'Table number under the code';
  var own = function (s) { return s.dz === OWN; }, ours = function (s) { return !own(s); };
  var round = function (s) { return ours(s) && /^Round/.test(s.size); };
  var qrBlock = function (s, W, H) {
    var m = Math.min(W, H) * .04, tag = s.qn === NUMTAG ? .24 : 0, q = Math.min(s.qz_s, W - m * 2, (H - m * 2) / (1 + tag)), h = q * (1 + tag);
    return { q: q, h: h, x: m + (W - m * 2 - q) * s.qx_x / 100, y: m + (H - m * 2 - h) * s.qy_y / 100 };
  };
  var dimsOwn = function (s, api) { var f = api.file('art'), w = (s.sz_w || 100), r = f && f.w ? f.h / f.w : 1; return [w, w * r]; };
  F.register('table-qr', {
    name: 'Table QR codes', group: G, word: 'table sticker',
    facts: 'A QR code on every table that opens your ordering, payment or menu page already knowing the table number · our layout, or your own design with the code placed where you want it',
    tile: 'Order-at-table QR codes, one per table',
    top: [
      { t: 'cards', id: 'dz', label: 'Design', v: 'Our design', row: false, opts: [['Our design', 'Pick the colours, we lay it out'], [OWN, 'Upload yours, we add a working QR code']] },
      { t: 'upload', id: 'art', label: 'Your design', cap: 'Upload your design', prop: 'Table design', accept: '.png,.jpg,.jpeg,.webp,.svg', types: 'PNG · JPG · SVG · max 20 MB', minpx: 800, req: true, reqName: 'your design', when: own, help: 'We keep it at the shape you upload: the width below sets the size, and the height follows.' },
      { t: 'text', id: 'url', label: 'Ordering link', v: '', max: 200, ph: 'https://order.yourcafe.co.uk', req: true, reqName: 'your ordering link', rule: 'url', help: 'Each code adds its own table number to the link (…?id=12), so orders arrive at the right table.' },
      { t: 'chips', id: 'cta', label: 'Call to action', ask: 'Line under the code', v: 'Scan to order', opts: ['Scan to order', 'Scan to pay', 'Scan for the menu'], when: ours },
      { t: 'text', id: 'venue', label: 'Venue name', opt: true, v: '', max: 30, ph: 'The Corner Cafe', when: ours }
    ],
    list: { modes: [RUN, LIST], cols: ['Table'], rules: ['code'], n0: '1', nn: '30', prePh: 'T', ph: '1\n2\nBar 1\nGarden 4' },
    sizes: { 'Round': [80, 80], 'Square': [100, 100], 'Portrait': [70, 100] }, sizeWhen: ours, widths: { min: 50, max: 200 },
    ratio: function (s, api) { var f = own(s) && api.file('art'); return f && f.w ? f.h / f.w : 0; },
    mats: { 'Wipe-clean table vinyl': [1, 'Survives the cloth and the spray'] },
    colours: [['bg', 'Background', 'Navy', 'print', ours], ['ink', 'Text', 'White', 'print', ours]],
    end: [
      { t: 'size', id: 'qz', label: 'QR code size', unit: 'mm', row: false, when: own, fields: [{ k: 's', l: 'Size', v: 40, min: 20, max: function (s, api) { var d = dimsOwn(s, api); return Math.max(20, Math.floor(Math.min(d[0], d[1]) * .9)); } }], help: '20 mm or more scans reliably.' },
      { t: 'size', id: 'qx', label: 'QR code across', unit: '%', row: false, when: own, fields: [{ k: 'x', l: 'Across', v: 100, min: 0, max: 100 }], help: '0 is the left edge, 100 the right. It always stays inside your design.' },
      { t: 'size', id: 'qy', label: 'QR code down', unit: '%', row: false, when: own, fields: [{ k: 'y', l: 'Down', v: 100, min: 0, max: 100 }], help: '0 is the top edge, 100 the bottom.' },
      { t: 'chips', id: 'qn', label: 'Table number', v: NUMTAG, opts: [NUMTAG, 'No number'], row: false, when: own, help: 'Every code still knows its table. This only prints the number as well.' }
    ],
    shape: function (s) { return own(s) ? 'square' : round(s) ? 'circle' : 'round'; },
    bg: function (s, api) { return own(s) ? '#FFFFFF' : col(api, s, 'bg'); },
    rate: .03, minEach: .8, codes: function (s) { return s.url; },
    check: function (s, api) {
      var f = own(s) && api.file('art'); if (!f) return [];
      var d = dimsOwn(s, api), b = qrBlock(s, d[0], d[1]);
      return b.q < 20 ? [{ level: 'warn', msg: 'At this size the QR code is only ' + Math.round(b.q) + ' mm, which may not scan. Make the design wider, or ask us to check it.' }] : [];
    },
    props: function (s, api) {
      var p = { Design: s.dz, 'QR link': String(s.url).trim(), 'Call to action': own(s) ? '' : s.cta, 'Venue name': own(s) ? '' : String(s.venue || '').trim() };
      if (own(s)) { var d = dimsOwn(s, api), b = qrBlock(s, d[0], d[1]); p['QR size (mm)'] = Math.round(b.q); p['QR position'] = Math.round(b.x) + ' mm from the left, ' + Math.round(b.y) + ' mm from the top'; p['Table number'] = s.qn; }
      return p;
    },
    face: function (e, s, api, W, H) {
      var n = e.c[0] || '1';
      if (own(s)) {
        var f = api.file('art'), b = qrBlock(s, W, H);
        return (f && f.url ? D.image(f, { x: 0, y: 0, w: W, h: H }) : '<rect width="' + W + '" height="' + H + '" fill="#EEF0F2"/>' + T(W / 2, H * .3, 'YOUR DESIGN', W * .7, H * .08, '#75787B', 'Barlow')) +
          F.qr(b.x, b.y, b.q, F.link(s.url, n)) + (b.h > b.q ? '<rect x="' + b.x + '" y="' + (b.y + b.q) + '" width="' + b.q + '" height="' + (b.h - b.q) + '" fill="#FFFFFF"/>' + T(b.x + b.q / 2, b.y + b.q + (b.h - b.q) * .46, 'TABLE ' + n, b.q * .86, b.q * .12, '#111418', 'Archivo Black') : '');
      }
      var ink = col(api, s, 'ink'), r = round(s), v = String(s.venue || '').trim(), q = W * (r ? (v ? .38 : .42) : .5), y = r ? H * .27 : H * (H > W ? .26 : .22);
      return T(W / 2, H * (r ? .17 : .1), 'TABLE ' + n, W * (r ? .48 : .8), H * .075, ink, 'Archivo Black') + F.qr(W / 2 - q / 2, y, q, F.link(s.url, n)) +
        T(W / 2, y + q + H * .065, s.cta.toUpperCase(), W * (r ? .56 : .84), H * .05, ink, 'Barlow') + T(W / 2, y + q + H * (r ? .13 : .14), v, W * (r ? .5 : .8), H * .04, ink, 'Barlow');
    }
  });

  /* ---------- Report-a-fault QR codes ---------- */
  F.register('fault-qr', {
    name: 'Report-a-fault QR stickers', group: G, word: 'sticker',
    facts: 'A QR sticker on every machine — laundrettes, vending, arcades, hire kit — that reports a fault with its own machine number',
    tile: 'Fault-report QR codes, one per machine',
    top: [
      { t: 'text', id: 'url', label: 'Fault report link', v: '', max: 200, ph: 'https://forms.gle/abc123', req: true, reqName: 'your fault report link', rule: 'url', help: 'Each code adds its own machine ID (…`?id=M-014`), so you know which one to fix.' },
      { t: 'text', id: 'head', label: 'Heading', v: 'NOT WORKING?', max: 20 },
      { t: 'text', id: 'phone', label: 'Or call', opt: true, v: '', max: 20, ph: '0800 000 0000', rule: 'phone' },
      { t: 'text', id: 'biz', label: 'Company name', opt: true, v: '', max: 30, ph: 'Bright Laundry Ltd' }
    ],
    list: { modes: [RUN, LIST], cols: ['Machine ID', 'Location'], rules: ['code'], need: [true, false], pre: 'M-', prePh: 'M-', n0: '001', nn: '20', ph: 'W-01, Washer 1\nD-01, Dryer 1\nV-12, Station foyer' },
    mid: [{ t: 'font', id: 'font', label: 'Font', v: 'Archivo Black' }],
    sizes: { 'Standard': [70, 100] }, widths: { min: 50, max: 150 },
    mats: { 'Laminated vinyl': [1, 'Wipe clean'], 'Tamper-evident vinyl': [1.5, 'Can’t be moved to another machine'] },
    colours: [['acc', 'Band colour', 'Signal Red']],
    bg: function () { return '#FFFFFF'; }, rate: .04, minEach: .7, codes: function (s) { return s.url; },
    face: function (e, s, api, W, H) {
      var acc = col(api, s, 'acc');
      return '<rect width="' + W + '" height="' + H * .2 + '" fill="' + acc + '"/>' + T(W / 2, H * .07, s.head, W * .86, H * .07, F.inkOn(acc), s.font) + T(W / 2, H * .15, 'SCAN AND TELL US', W * .7, H * .035, F.inkOn(acc), 'Barlow') +
        F.qr(W * .17, H * .24, W * .66, F.link(s.url, e.c[0])) + T(W / 2, H * .24 + W * .66 + H * .07, e.c[0] || 'M-001', W * .8, H * .07, '#111418', s.font) +
        T(W / 2, H * .92, [e.c[1], s.phone ? 'OR CALL ' + s.phone : '', s.biz].filter(Boolean).join(' · '), W * .86, H * .03, '#4A4F54', 'Barlow');
    }
  });
})(window.VED);
