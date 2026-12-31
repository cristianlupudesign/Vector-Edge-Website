/* Round box stickers, 127 mm: the list and the drawing.
   Used by 55-round-box-stickers.html (print and cut) and 55b-round-pictures.html (the same designs to send).
   Pictures: assets/drawn.js (our own), assets/stock/pictures.js and icons.js (stock, git-ignored). */
window.VE_BOX = (function () {
  'use strict';
  const OX = '#00205C', DEEP = '#0040BD', BLUE = '#0057FF', YE = '#E5E521', PAPER = '#F7F7F5', WHITE = '#FFFFFF';
  const R = 63.5, RB = 66.5;            // cut line, and artwork with 3 mm bleed
  const CARE = 'HANDLE WITH CARE · DO NOT BEND · DO NOT CRUSH', CARE2 = 'NO KNIVES, UNROLL GENTLY';
  const CALL = 'WHATSAPP 07348 580 359 · RUISLIP, WEST LONDON', CALL2 = 'VANS, WINDOWS, SIGNS';

  // ---- the list ----------------------------------------------------------------------------------------------------------
  // [id, look, picture, small line, headline]. Looks: ox, light, yellow, top, bottom, ring. The owner went through these words
  // one by one in December 2026: keep them.
  const SHEETS = [
    ['Vans and cars', [
      ['van-signwriting', 'ox', 'S:van-signwriting', 'Van signwriting, West London', 'YOUR VAN.|YOUR BEST ADVERT.'],
      ['van-kits', 'light', 'S:van-kits', 'Self-fit van lettering kits', 'CUT, WEEDED,|READY TO FIT.'],
      ['fleet-branding', 'ox', 'S:fleet-branding', 'Fleet branding', 'ONE LOOK|FOR EVERY VAN.'],
      ['magnetic-signs', 'bottom', 'I:magnet', 'Magnetic vehicle signs', 'ON FOR WORK.|OFF FOR SUNDAY.'],
      ['number-decals', 'ox', 'I:call', 'Contact number decals', 'YOUR NUMBER,|BIG ENOUGH TO DIAL.'],
      ['website-decals', 'light', 'S:website-decals', 'Website address decals', 'YOUR WEBSITE|ON THE BACK DOORS.'],
      ['printed-logo', 'ox', 'S:printed-logo', 'Printed logo decals', 'YOUR LOGO.|FULL COLOUR.'],
      ['windscreen-banner', 'yellow', 'S:windscreen-banner', 'Windscreen banners', 'YOUR NAME|ACROSS THE TOP.'],
      ['car-kits', 'ox', 'S:car-kits', 'Car graphics kits', 'YOUR CAR|CAN WORK TOO.'],
      ['pickup', 'top', 'S:pickup', 'Pickup graphics', 'PICKUP?|WE’LL BRAND IT.'],
      ['luton', 'ox', 'S:luton', 'Luton box van graphics', 'BIG BOX.|BIG LETTERS.'],
      ['truck-cab', 'light', 'S:truck-cab', 'Truck cab graphics', 'YOUR NAME|ON THE CAB.'],
      ['4x4', 'ox', 'S:4x4', '', '4X4 GRAPHICS.|MADE FOR YOURS.'],
      ['racing-stripes', 'yellow', 'S:racing-stripes', 'Racing stripes', 'STRIPES,|DEAD STRAIGHT.'],
      ['sun-strips', 'bottom', 'S:sun-strips', 'Custom sun strips', 'BLOCKS THE GLARE.|GRABS THE STARE.'],
      ['driving-school', 'top', 'S:driving-school', 'Driving school roof sign panels', 'EVERY LESSON,|AN ADVERT.'],
      ['moped', 'ox', 'S:moped', 'Moped graphics', 'YOUR NAME|ON EVERY DELIVERY.'],
      ['delivery-box', 'light', 'D:delivery-box', 'Delivery box decals', 'THE BOX|IS AN ADVERT.'],
      ['van-designer', 'ring', 'D:laptop', 'Van designer', 'DESIGN YOUR VAN|ONLINE.'],
      ['see-your-van', 'ring', 'I:van', 'Van signwriting', 'SEE YOUR VAN|BEFORE WE START.'],
      ['outdoor-vinyl', 'ox', 'D:roll', 'Outdoor vinyl, lasts about 4 to 5 years', 'BUILT FOR|THE ROAD.'],
    ]],
    ['Fleets and windows', [
      ['fleet-numbers', 'light', 'S:fleet-numbers', 'Fleet numbers', 'NUMBER|EVERY VAN.'],
      ['reflective-numbers', 'ox', 'D:reflective', 'Reflective fleet numbers', 'SEEN|IN THE DARK.'],
      ['hows-my-driving', 'yellow', 'S:hows-my-driving', 'Stickers for vans and fleets', 'HOW’S MY|DRIVING?'],
      ['cab-height', 'ox', 'D:cab-height', 'Vehicle height notices', 'KNOW YOUR|VEHICLE HEIGHT.'],
      ['vehicle-check', 'light', 'S:vehicle-check', 'Vehicle check QR tags', 'SCAN. CHECK.|DRIVE.'],
      ['fuel-labels', 'ox', 'S:fuel-labels', 'Fuel cap labels', 'RIGHT FUEL.|EVERY TIME.'],
      ['tyre-pressure', 'bottom', 'S:tyre-pressure', 'Tyre pressure stickers', 'RIGHT PRESSURE,|ON THE DOOR.'],
      ['window-lettering', 'ox', 'D:window-name', 'Shop window lettering', 'YOUR NAME|ON THE GLASS.'],
      ['opening-hours', 'light', 'I:clock', 'Opening hours decals', 'OPEN?|SAY WHEN.'],
      ['frosted-film', 'ox', 'D:frosted-window', 'Frosted window film', 'FROSTED GLASS.|NO NEW WINDOWS.'],
      ['frosted-decals', 'top', 'D:frosted-logo', 'Frosted logo decals', 'LOOKS ETCHED.|ISN’T.'],
      ['one-way-vision', 'ox', 'D:eye', 'One-way vision film', 'YOU SEE OUT.|THEY SEE YOUR BUSINESS.'],
      ['window-posters', 'yellow', 'D:poster', 'Window posters, A4 to A0', 'POSTERS|THAT STICK.'],
      ['two-sided', 'light', 'I:bothsides', 'Two-sided window stickers', 'PRINTED|BOTH SIDES.'],
      ['static-cling', 'ox', 'I:peel', 'Static cling', 'NO GLUE.|JUST CLING.'],
      ['glass-bands', 'bottom', 'D:glass-doors', 'Glass door safety bands', 'MIND|THE GLASS.'],
      ['window-qr', 'ox', 'I:phone', 'Window QR decals', 'SCAN|THE WINDOW.'],
      ['shop-fronts', 'top', 'I:shop', 'Printed shop fronts', 'SHOP FRONTS|THAT STOP PEOPLE.'],
      ['window-graphics', 'ox', 'D:window-picture', 'Printed window graphics', 'BORING WINDOW?|BRING IT TO LIFE.'],
      ['hoarding', 'light', 'D:hoarding', 'Hoarding graphics', 'BUILDING SITE?|BRAND THE HOARDING.'],
      ['floor-graphics', 'yellow', 'D:footprints', 'Anti-slip floor graphics', 'LOOK|DOWN.'],
    ]],
    ['Shops, stickers and labels', [
      ['see-your-window', 'ring', 'D:two-shops', 'Shop windows', 'SEE YOUR WINDOW|BEFORE WE FIT IT.'],
      ['counter-signs', 'ox', 'D:counter-sign', 'Table and counter signs', 'SAY IT|ON THE COUNTER.'],
      ['table-qr', 'light', 'Q', 'Table QR codes', 'SCAN|TO ORDER.'],
      ['venue-qr', 'bottom', 'D:wifi', 'QR signs for venues', 'WI-FI?|SCAN IT.'],
      ['review-talker', 'ox', 'D:stars', 'Review table talkers', 'MORE REVIEWS.|ONE SCAN.'],
      ['social-tag', 'ox', 'D:heart-bubble', 'Social media tags', 'FOLLOW US.|IT’S ON THE DOOR.'],
      ['printed-stickers', 'yellow', 'I:sticker', 'Printed stickers', 'YOUR STICKERS,|CUT TO SHAPE.'],
      ['cut-vinyl', 'ox', 'I:offcuts', 'Cut vinyl decals', 'ANY TEXT.|ANY COLOUR.'],
      ['cut-vinyl-designer', 'light', 'D:draw-letter', 'Cut vinyl designer', 'YOU DESIGN IT.|WE CUT IT.'],
      ['hard-hat', 'top', 'I:hardhat', 'Hard hat stickers', 'YOUR LOGO|ON EVERY HAT.'],
      ['toolbox', 'ox', 'I:kit', 'Toolbox decals', 'YOUR TOOLBOX.|YOUR NAME.'],
      ['battery-decals', 'bottom', 'I:drill', 'Power tool battery decals', 'BATTERIES GO|WALKABOUT.'],
      ['tape-decals', 'light', 'I:measure', 'Measuring tape decals', 'YOUR TAPE.|NOT THEIRS.'],
      ['asset-id', 'ox', 'B', 'Asset ID labels', 'TAG IT.|TRACK IT.'],
      ['numbered-labels', 'yellow', 'D:numbers-in-order', 'Numbered labels', '001 TO 999.|IN ORDER.'],
      ['plant-id', 'ox', 'D:digger', 'Equipment and plant ID', 'PLANT ID|THAT STAYS ON.'],
      ['qr-stickers', 'light', 'Q', 'QR code stickers', 'ONE SCAN.|RIGHT PAGE.'],
      ['nfc', 'ox', 'I:nfc', 'Smart NFC stickers', 'TAP|FOR DETAILS.'],
      ['fleet-tags', 'top', 'D:key-tag', 'Fleet tags', 'TAG|THE FLEET.'],
      ['fault-qr', 'ox', 'Q', 'Report-a-fault QR stickers', 'BROKEN?|SCAN TO REPORT.'],
      ['glow-markers', 'ox', 'D:torch', 'Glow-in-the-dark markers', 'FIND IT|IN THE DARK.'],
    ]],
    ['Buildings, clubs and events', [
      ['room-numbers', 'ox', 'D:door-number', 'Room, locker and unit numbers', 'ROOM 1|TO ROOM 100.'],
      ['office-doors', 'light', 'D:office-door', 'Office and classroom door stickers', 'WHO’S BEHIND|THE DOOR?'],
      ['wayfinding', 'yellow', 'D:signpost', 'Wayfinding signs', 'THIS WAY.|CLEARLY.'],
      ['warehouse', 'ox', 'D:racks', 'Warehouse location labels', 'AISLE. BAY.|LEVEL.'],
      ['bay-numbers', 'top', 'D:bays', 'Bay numbers', 'EVERY BAY|NUMBERED.'],
      ['hot-desks', 'light', 'D:desk', 'Hot desk numbers', 'DESK 14.|YOURS TODAY.'],
      ['seat-numbers', 'ox', 'D:seats', 'Seat and row numbers', 'ROW F.|SEAT 9.'],
      ['basic-signs', 'light', 'D:no-parking', 'Street, parking and basic signs', 'NO PARKING.|WE MEAN IT.'],
      ['building-numbers', 'ox', 'D:house-number', 'Building numbers and signs', 'NUMBER 12?|MAKE IT BIG.'],
      ['race-numbers', 'ox', 'D:race-flag', '', 'RACE NUMBERS|FOR RACE DAY.'],
      ['roundels', 'yellow', 'D:roundel', 'Competition roundels', 'ROUNDELS|FOR TRACK DAYS.'],
      ['kit-numbers', 'ox', 'D:shirt-number', 'Kit names and numbers', 'YOUR NAME|ON THE BACK.'],
      ['canvas', 'yellow', 'D:canvas', 'Canvas prints', 'YOUR PHOTO,|ON CANVAS.'],
      ['roller-banners', 'ox', 'D:roller-banner', 'Roller banners', 'PULLS UP.|PACKS AWAY.'],
      ['pvc-banners', 'top', 'D:pvc-banner', 'PVC banners', 'BIG BANNER.|BIG NEWS.'],
      ['pitchside', 'light', 'D:pitch', 'Pitchside banners', 'YOUR NAME|ROUND THE PITCH.'],
      ['mobile-fitting', 'ox', 'I:squeegee', 'Mobile fitting, West London', 'WE FIT IT|AT YOUR PLACE.'],
      ['for-trades', 'light', 'D:tools', 'Vans, tools, sites', 'BUILDERS. SPARKS.|PLUMBERS. YOU.'],
      ['for-shops', 'ox', 'D:cup', 'Windows, menus, signs', 'CAFÉ? SALON?|SHOP? YOU.'],
      ['for-clubs', 'yellow', 'D:dumbbell', 'Banners, numbers, stickers', 'GYM? CLUB?|TEAM? YOU.'],
      ['for-sites', 'bottom', 'D:office', 'Labels, signs, wayfinding', 'OFFICE? SITE?|WAREHOUSE? YOU.'],
    ]],
    ['From the workshop', [
      ['mockup-2-working-days', 'ring', '', '', 'FREE MOCKUP|& PRICE IN|2 WORKING DAYS'],
      ['nice-parcel', 'ox', 'I:van', '', 'NICE PARCEL.|NOW IMAGINE|YOUR VAN.', { print: 1 }],
      ['brand-in-here', 'ringox', '', '', 'CAREFUL.|THERE’S A|BRAND IN HERE', { print: 1 }],
      ['make-it-fit-it', 'ox', '', '', 'WE MAKE IT.|WE FIT IT.', { band: [['VANS', 'I:van'], ['SHOP FRONTS', 'I:shop'], ['SIGNS', 'I:sign'], ['CUT VINYL', 'I:offcuts']], list: 1 }],
      ['the-numbers', 'ox', '', '', '', { nums: [['2', 'working days', 'to a mockup'], ['2', 'rounds', 'of changes'], ['0', 'garage', 'drop-offs']] }],
      ['open-this-end', 'light', '', '', 'OPEN|THIS END', { print: 1, steps: ['Peel this sticker off', 'Slide the bag out', 'Unroll gently, no knives'] }],
      ['send-your-logo', 'ox', '', 'Free mockup and price in 2 working days', 'GOT A LOGO?|SEND IT ON|WHATSAPP', { phone: ' ' }],
      ['signed-for', 'ox', 'D:signature', '', 'SIGNED FOR.|NOW GET|SIGNWRITTEN.', { print: 1 }],
      ['made-in-ruislip', 'light', '', 'Fitted across West London, posted UK-wide', 'MADE IN|RUISLIP.'],
      ['your-logo', 'ox', 'D:van-your-logo', '', 'YOUR LOGO.|OUR VINYL.'],
      ['we-come-to-you', 'ox', '', '', 'WE COME|TO YOU.', { zero: ['GARAGE', 'DROP-OFFS'] }],
      ['show-us', 'ox', 'D:phone-photo', '', 'STUCK IT ON?|SHOW US.', { phone: 'WHATSAPP ' }],
      ['name-bigger', 'ox', 'D:letters-growing', 'Signs, graphics, vinyl', 'YOUR NAME,|BIGGER.'],
      ['one-workshop', 'light', '', '', 'ONE WORKSHOP.|START TO FINISH.', { band: [['DESIGN', 'I:ruler'], ['PRINT', 'D:roll'], ['CUT', 'I:knife'], ['FIT', 'I:squeegee']] }],
      ['made-here', 'ox', 'D:pin', 'Made in Ruislip, fitted across West London', 'MADE HERE.|FITTED THERE.'],
      ['tell-us', 'ox', 'D:idea-to-picture', 'Free mockup and price in 2 working days', 'TELL US THE IDEA.|WE’LL SHOW YOU IT.'],
      ['see-it-first', 'ringdeep', '', 'Free mockup and price in 2 working days', 'SEE IT FIRST.|DECIDE AFTER.'],
      ['hello', 'light', 'I:kit', 'Thanks for your order', 'HELLO|FROM THE WORKSHOP.', { print: 1 }],
      ['next-ones-yours', 'ox', 'D:parcel', '', 'THIS ONE’S THEIRS.|NEXT ONE’S YOURS.', { print: 1 }],
      ['pass-it-on', 'bottom', '', 'Pass the name on.', 'KNOW A BUSINESS|THAT NEEDS THIS?'],
      ['posted-uk', 'light', 'D:parcel', 'Made in Ruislip, posted UK-wide', 'MADE HERE.|POSTED ANYWHERE.'],
    ]],
  ].map(([name, rows]) => ({ name, items: rows.map(([id, look, pic, line, words, x]) => ({ id, look, pic, line, lines: words ? words.split('|') : [], ...(x || {}) })) }));
  // words laid over a picture, in the colour of the ground: x, y and width as parts of the picture
  const OVER = { luton: ['YOUR NAME', .318, .49, .56] };

  // ---- type ---------------------------------------------------------------------------------------------------------------
  // family, weight, height of the capitals (part of the type size)
  const FACE = { head: ['VE Headline', 900, .602], num: ['Bebas Neue', 400, .7], cond: ['Barlow Condensed', 700, .7], body: ['Barlow', 600, .7] };
  const seen = {}; let probe;
  const esc = (s) => s.replace(/&/g, '&amp;');
  function tw(s, face, cap) {
    const k = face + s;
    if (!seen[k]) {
      const [f, w] = FACE[face];
      probe.setAttribute('font-family', f); probe.setAttribute('font-weight', w); probe.textContent = s; seen[k] = probe.getComputedTextLength() / 100;
    }
    return seen[k] * cap / FACE[face][2];
  }
  const n = (v) => +v.toFixed(3);
  const tx = (s, x, y, cap, face, fill, anchor) => {
    const [f, w, c] = FACE[face];
    return `<text x="${n(x)}" y="${n(y)}" font-family="${f}" font-weight="${w}" font-size="${n(cap / c)}" fill="${fill}"${anchor === 'start' ? '' : ` text-anchor="${anchor || 'middle'}"`}>${esc(s)}</text>`;
  };
  const half = (y, r) => Math.sqrt(Math.max(0, r * r - y * y));   // half the width of the circle at height y
  const rect = (x, y, w, h, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`;

  // ---- parts ---------------------------------------------------------------------------------------------------------------
  const at = (r, t) => [r * Math.sin(t), r * Math.cos(t)];         // t from straight down, to the right
  let uid = 0;
  function arcWords(s, r, cap, fill, bottom) {
    const id = 'vebox' + (uid++), a = bottom ? Math.PI * .75 : Math.PI * .95;
    const [x0, y0] = bottom ? at(r, -a) : at(r, Math.PI + a), [x1, y1] = bottom ? at(r, a) : at(r, Math.PI - a), [f, w, c] = FACE.cond;
    return `<path id="${id}" fill="none" d="M${n(x0)} ${n(y0)}A${r} ${r} 0 1 ${bottom ? 0 : 1} ${n(x1)} ${n(y1)}"/><text font-family="${f}" font-weight="${w}" font-size="${n(cap / c)}" letter-spacing="${n(cap * .035)}" fill="${fill}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc(s)}</textPath></text>`;
  }
  function strip(s, fill, ink) {                                   // the handling words, along the bottom edge
    const r0 = 53.1, cap = 4.8, rb = (r0 + R) / 2 + cap / 2, a = (tw(s, 'cond', cap) + s.length * cap * .035) / 2 / rb + .085;
    const p = [at(r0, -a), at(r0, a), at(RB, a), at(RB, -a)].map((q) => q.map(n).join(' '));
    return `<path fill="${fill}" d="M${p[0]}A${r0} ${r0} 0 0 0 ${p[1]}L${p[2]}A${RB} ${RB} 0 0 1 ${p[3]}Z"/>` + arcWords(s, n(rb), cap, ink, true);
  }
  const disc = (fill, r = RB - .1) => `<circle r="${r}" fill="${fill}"/>`;  // a hair inside, so no dark line shows along a yellow edge
  function segment(y, fill) {                                      // the part of the circle above (y < 0) or below a straight line
    const x = n(half(y, RB)); return `<path fill="${fill}" d="M${-x} ${y}A${RB} ${RB} 0 0 ${y < 0 ? 1 : 0} ${x} ${y}Z"/>`;
  }
  function ring(fill, ink, inner, r0, dig) {
    const cap = 5.1, m = (r0 + R) / 2, dot = [1, -1].map((s) => { const [x, y] = at(m, s * 1.72); return `<rect x="-1.5" y="-1.5" width="3" height="3" fill="${ink}" transform="translate(${n(x)} ${n(y)}) rotate(45)"/>`; }).join('');
    return disc(fill) + disc(inner, r0) + arcWords(dig ? CALL : CARE, n(m - cap / 2), cap, ink, false) + arcWords(dig ? CALL2 : CARE2, n(m + cap / 2), cap, ink, true) + dot;
  }
  const logo = (kind, w, y) => `<image href="../assets/logo-full${kind}.svg" x="${n(-w / 2)}" y="${n(y)}" width="${w}" height="${n(w * 213 / 655)}"/>`;

  // a headline: one size for all lines, as big as the circle lets it be; the last line on the yellow bar
  const PITCH = 1.5, BAR = .18, PADL = .12, PADR = .2;
  const headH = (count, cap, bar) => ((count - 1) * PITCH + 1 + (bar ? BAR : 0)) * cap;
  function headCap(lines, top, r, max, bar) {
    let cap = max;
    for (; cap > 4; cap -= .05) {
      const c = cap;
      if (lines.every((l, i) => {
        const y0 = top + i * PITCH * c, hi = bar && i === lines.length - 1, w = tw(l, 'head', c) + (hi ? (PADL + PADR) * c : 0);
        return w / 2 <= half(Math.max(Math.abs(y0 - (hi ? BAR * c : 0)), Math.abs(y0 + c * (hi ? 1 + BAR : 1))), r);
      })) break;
    }
    return cap;
  }
  function head(lines, top, cap, ink, bar) {
    return lines.map((l, i) => {
      const y = top + i * PITCH * cap + cap;
      if (!bar || i < lines.length - 1) return tx(l, 0, y, cap, 'head', ink);
      const w = tw(l, 'head', cap), x = -(w + (PADL + PADR) * cap) / 2;
      return rect(x, y - cap * (1 + BAR), w + (PADL + PADR) * cap, cap * (1 + 2 * BAR), YE) + tx(l, x + PADL * cap, y, cap, 'head', OX, 'start');
    }).join('');
  }

  const boxes = {};
  function iconBox(key) {
    if (!boxes[key]) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = window.VE_ICONS[key]; probe.after(g); const b = g.getBBox(); boxes[key] = { x: b.x, y: b.y, width: b.width, height: b.height }; g.remove(); }
    return boxes[key];
  }
  // a picture fitted into w x h, its top at y
  function pic(name, y, w, h, ink, ground, dark) {
    const [src, key] = name.split(':');
    if (src === 'Q' || src === 'B') {                              // codes: dark on a light plate, with a clear edge round them
      const [cw, ch, d] = window.VE_DRAWN[src === 'Q' ? 'qr' : 'barcode'], q = src === 'B' ? 10 : dark ? 4 : 0, k = src === 'Q' ? h / (ch + 2 * q) : w / (cw + 2 * q);
      const pw = (cw + 2 * q) * k, ph = src === 'Q' ? h : ch * k + 5;
      const y1 = y + (h - ph) / 2;
      return (dark ? rect(-pw / 2, y1, pw, ph, WHITE) : '') + `<path fill="${OX}" d="${d}" transform="translate(${n(-cw * k / 2)} ${n(y1 + (ph - ch * k) / 2)}) scale(${n(k * 1000) / 1000})"/>`;
    }
    if (src === 'I') {                                             // the kit's icons, by their real outline
      const b = iconBox(key), k = Math.min(w / b.width, h / b.height);
      return `<g fill="currentColor" color="${ink}" transform="translate(${n(-(b.x + b.width / 2) * k)} ${n(y + h / 2 - (b.y + b.height / 2) * k)}) scale(${+k.toFixed(5)})">${window.VE_ICONS[key]}</g>`;
    }
    const [pw, ph, d] = (src === 'S' ? window.VE_PICTURES : window.VE_DRAWN)[key], k = Math.min(w / pw, h / ph), x0 = -pw * k / 2, y0 = y + (h - ph * k) / 2, o = OVER[key];
    return `<path fill="${ink}" fill-rule="evenodd" d="${d}" transform="translate(${n(x0)} ${n(y0)}) scale(${+k.toFixed(5)})"/>`
      + (o ? tx(o[0], x0 + o[1] * pw * k, y0 + o[2] * ph * k, o[3] * pw * k / tw(o[0], 'head', 1), 'head', ground) : '');
  }

  // ---- one sticker -----------------------------------------------------------------------------------------------------------
  function art(s, dig) {
    const words = dig ? CALL : CARE, look = s.look, isRing = look.startsWith('ring');
    const ground = look === 'light' || look === 'ringox' ? PAPER : look === 'yellow' ? YE : OX, dark = ground === OX;
    const ink = dark ? WHITE : OX, spot = dark ? YE : OX, bar = look !== 'yellow';
    let o = '', r = 56.5, a = -36, b = 35.2, web = 44.8, lw = 41, ly = -54.6, lk = dark ? '-on-dark' : look === 'yellow' ? '-mono-black' : '', webInk = spot;
    if (look === 'ox') o = disc(OX) + strip(words, YE, OX);
    if (look === 'light') { o = disc(PAPER) + strip(words, OX, YE); webInk = BLUE; }
    if (look === 'yellow') o = disc(YE) + strip(words, OX, YE);
    if (look === 'top') { o = disc(OX) + segment(-31, YE) + strip(words, YE, OX); a = -25; ly = -51.4; lk = '-mono-black'; }
    if (look === 'bottom') { o = disc(OX) + segment(27.5, YE) + strip(words, YE, OX); b = 22.6; web = 43; webInk = OX; }
    if (isRing) {
      const f = look === 'ring' ? [YE, OX, OX] : look === 'ringox' ? [OX, YE, PAPER] : [DEEP, YE, OX];
      o = ring(f[0], f[1], f[2], 51.6, dig); r = 47; a = -27.5; b = 31.5; web = 40.6; lw = 34; ly = -43.5; if (look === 'ringox') webInk = BLUE;
    }
    o += logo(lk, lw, ly) + tx('VECTOREDGE.CO.UK', 0, web, look === 'bottom' ? 6 : 5.2, 'num', webInk);

    // what stands between the logo and the web address, and how high each part is
    const parts = [];
    if (s.nums) {
      const h = 33, y = -23;
      o += `<path fill="${DEEP}" d="M${n(-half(y, RB))} ${y}A${RB} ${RB} 0 0 0 ${n(-half(y + h, RB))} ${y + h}H${n(half(y + h, RB))}A${RB} ${RB} 0 0 0 ${n(half(y, RB))} ${y}Z"/>`;
      s.nums.forEach(([big, l1, l2], i) => { const x = (i - 1) * 36; o += tx(big, x, y + 17.5, 12, 'num', YE) + tx(l1, x, y + 24, 3, 'body', WHITE) + tx(l2, x, y + 28.6, 3, 'body', WHITE); });
      return o + tx('Made in Ruislip,', 0, 23.6, 3.5, 'body', WHITE) + tx('fitted across West London', 0, 29.4, 3.5, 'body', WHITE);
    }
    const bare = !s.pic && !s.band && !s.steps && !s.zero && !s.phone;
    const zeroH = 21, max = bare ? (s.lines.length > 2 ? 12.5 : 16.5) : s.lines.length > 2 ? 9.6 : isRing || look === 'top' || look === 'bottom' ? 10.6 : 12;
    let cap = max;
    for (let k = 0; k < 6; k++) {                                  // the size depends on where the headline starts, and the other way round
      const need = headH(s.lines.length, cap, bar);
      parts.length = 0;
      if (s.zero) parts.push(['zero', zeroH, 0]);
      parts.push(['head', need, 0]);
      if (s.phone) parts.push(['phone', s.pic ? 5.6 : 7, 5]);
      if (s.line) parts.push(['line', 3.3, bar ? 4.4 : 5.4]);
      if (s.steps) parts.push(['steps', s.steps.length * 8.2 - 1.6, 6]);
      if (s.band) parts.push(['band', 10, 5.5], ['row', 10, 4.4]);
      if (s.pic) parts.push(['pic', 0, 5]);
      const used = parts.reduce((t, p) => t + p[1] + p[2], 0), room = b - a;
      const p = parts.find((q) => q[0] === 'pic'); if (p) p[1] = Math.min(isRing ? 19 : look === 'top' || look === 'bottom' ? 21 : 25, room - used);
      const rest = Math.max(0, room - used - (p ? p[1] : 0));
      let y = a + rest * .42; const top = y + (s.zero ? zeroH + 5 : 0);
      parts.top = y; const c = headCap(s.lines, top, r, max, bar); if (Math.abs(c - cap) < .06) { cap = c; break; } cap = c;
    }
    let y = parts.top;
    for (const [kind, h, gap] of parts) {
      y += gap;
      if (kind === 'head') { o += head(s.lines, y, cap, ink, bar); y += h; }
      if (kind === 'line') { const c = Math.min(h, h * 2 * half(Math.max(Math.abs(y), Math.abs(y + h)), r - 4) / tw(s.line, 'body', h)); o += tx(s.line, 0, y + h, c, 'body', ink); y += h; }
      if (kind === 'phone') { o += tx(s.phone.trimStart() + '07348 580 359', 0, y + h, h, 'num', spot); y += h; }
      if (kind === 'pic') { o += pic(s.pic, y, isRing ? 54 : 62, h, spot, ground, dark); y += h; }
      if (kind === 'steps') {
        const w = Math.max(...s.steps.map((t) => tw(t, 'body', 3.1))) + 10, x = -w / 2;
        s.steps.forEach((t, i) => { const q = y + i * 8.2; o += rect(x, q, 6.6, 6.6, OX) + tx(String(i + 1), x + 3.3, q + 5.2, 3.8, 'num', YE) + tx(t, x + 10, q + 4.85, 3.1, 'body', OX, 'start'); }); y += h;
      }
      if (kind === 'band') {                                       // a band right across, the words in it one after the other
        const fill = dark ? YE : OX, on = dark ? OX : YE, c = s.list ? 4.4 : 4.8, step = s.list ? 6 : 9.5, xa = half(y, RB), xb = half(y + h, RB);
        o += `<path fill="${fill}" d="M${n(-xa)} ${n(y)}A${RB} ${RB} 0 0 0 ${n(-xb)} ${n(y + h)}H${n(xb)}A${RB} ${RB} 0 0 0 ${n(xa)} ${n(y)}Z"/>`;
        const ws = s.band.map(([w]) => tw(w, 'num', c)); let x = -(ws.reduce((q, v) => q + v, 0) + step * (ws.length - 1)) / 2;
        const even = ws.every((v) => v < 14);
        parts.mid = ws.map((v, k) => { if (even) return (k - (ws.length - 1) / 2) * 20; const m = x + v / 2; x += v + step; return m; });
        s.band.forEach(([w], k) => {
          o += tx(w, parts.mid[k], y + h / 2 + c / 2, c, 'num', on);
          if (k < ws.length - 1) { const m = (parts.mid[k] + ws[k] / 2 + parts.mid[k + 1] - ws[k + 1] / 2) / 2; o += s.list ? rect(m - .6, y + h / 2 - .6, 1.2, 1.2, on) : `<path fill="none" stroke="${on}" stroke-width=".9" d="M${n(m - .8)} ${n(y + h / 2 - 1.6)}l1.6 1.6l-1.6 1.6"/>`; }
        });
        y += h;
      }
      if (kind === 'row') { s.band.forEach(([, q], k) => { o += `<g transform="translate(${n(parts.mid[k])} 0)">${pic(q, y, 12, h, spot, ground, dark)}</g>`; }); y += h; }
      if (kind === 'zero') {
        const zw = tw('0', 'num', h), c = 5.6, lw2 = Math.max(...s.zero.map((t) => tw(t, 'cond', c))), x = -(zw + 5 + lw2) / 2;
        o += tx('0', x, y + h, h, 'num', YE, 'start') + s.zero.map((t, i) => tx(t, x + zw + 5, y + h / 2 - 1.4 + i * 8.4, c, 'cond', WHITE, 'start')).join('');
        y += h + 5;
      }
    }
    return o;
  }
  const svg = (s, dig) => `<svg viewBox="${-RB} ${-RB} ${2 * RB} ${2 * RB}" role="img" aria-label="${esc(s.lines.join(' ') || s.id)}">${art(s, dig)}</svg>`;

  // fonts first: the words are measured before they are drawn. build.js waits for VE_READY.
  function ready(fn) {
    window.VE_READY = Promise.all(Object.values(FACE).map(([f, w]) => document.fonts.load(`${w} 20px "${f}"`))).then(() => {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); probe = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      h.setAttribute('style', 'position:absolute;left:-9999px;width:10px;height:10px'); probe.setAttribute('font-size', '100'); h.append(probe); document.body.append(h); fn(); h.remove();
    });
  }
  return { SHEETS, svg, ready, R, RB };
})();
