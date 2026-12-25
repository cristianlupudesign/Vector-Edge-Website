/* ============================================================
   VECTOR EDGE - OPTIONS PER DESIGNER
   One table, so they can be read and changed in one place. The core
   adds the steps when it loads.
   note = what the notes box asks for
   air  = air release vinyl surcharge (.2 = +20%). Not on glass: the
          channels in the glue show through it. PRICE IS A FIRST PASS.
   fit  = offers a fitting quote (no charge at checkout)
   self = nobody has this one fitted (worn, hung up, stuck on by hand): no "Want it fitted?" under the price
   next = what "Add this and do another" empties (words and files), first one first. A choice or a size
          in the list is only gone back to, not changed. Left out: the uploads the designer asks for
   ============================================================ */
(function (VED) {
  'use strict';
  VED.OPTIONS = {
    'magnetic-signs': { self: true, next: ['sz'], note: 'Car or van make, the colour of the door, a deadline, a colour to match…' },
    'vehicle-lettering': { fit: true, next: ['logo', 'l1', 'l2', 'l3'], note: 'Make and model, where on the panel it goes, a deadline, or if you need matt instead of gloss…' },
    'fridge-magnets': { self: true, next: ['line', 'art'], note: 'A deadline, a colour to match…' },
    'site-boards': { note: 'Which board goes to which site, a deadline, a colour to match…' },
    'price-lists': { next: ['rows'], note: 'A date you need it by, a colour to match…' },
    'show-boards': { self: true, next: ['photo', 'name', 'year', 'facts', 'story'], note: 'The date of the show, a colour to match…' },
    'service-labels': { self: true, note: 'What the labels go on, your brand colour, a deadline…' },
    'weight-stack-labels': { self: true, note: 'The make of the machine, a brand colour, a deadline…' },
    'parking-permits': { self: true, next: ['from', 'list'], note: 'Where the permits are for, a brand colour, a deadline…' },
    'window-lettering': { fit: true, next: ['logo', 'l1', 'l2', 'l3'], note: 'Glass size, which door or window, a deadline, or if you need a matt finish instead of gloss…' },
    'opening-hours': { fit: true, next: ['hrs'], note: 'Door or window size, bank holiday wording, anything different on certain days…' },
    'frosted-decals': { fit: true, next: ['logo', 'l1', 'l2', 'l3'], note: 'Which pane it goes on, height from the floor, a deadline…' },
    'frosted-graphics': { fit: true, next: ['sz', 'band'], note: 'Number of panes, handles or locks to cut around, a deadline…' },
    'window-posters': { fit: true, note: 'Where it goes, how long it stays up, anything we should check in your artwork…' },
    'one-way-vision': { fit: true, note: 'Window frames or seals to work around, the vehicle, a deadline…' },
    'glass-door-bands': { fit: true, next: ['gl'], note: 'Number of doors, glass that is not flat or clear, a deadline…' },
    'small-signage': { fit: true, next: ['art', 'words'], note: 'Wall or fence it goes on, wording that has to match a rule, a deadline…' },
    'floor-graphics': { air: .2, fit: true, note: 'Floor type (tiles, vinyl, sealed concrete), foot traffic, a deadline…' },
    'acrylic-plaques': { fit: true, next: ['art', 'names', 'namesfile', 'l1', 'l2', 'l3'], note: 'Wall type, fixing height, a colour match…' },
    'wayfinding-signs': { air: .2, fit: true, note: 'How many floors, wall finish, which way the arrows should point…' },
    'flat-door-numbers': { air: .2, fit: true, note: 'Door material and colour, anything already fitted on the door…' },
    'postbox-labels': { self: true, note: 'Postbox make or slot size, the numbering order…' },
    'fire-door-tags': { note: 'Door schedule reference, your survey numbering, where the tag sits…' },
    'hot-desk-numbers': { air: .2, note: 'Desk surface, where on the desk it goes…' },
    'door-name-signs': { air: .2, fit: true, note: 'Door material, wording that may change, a deadline…' },
    'seat-numbers': { air: .2, note: 'Seat type and surface, how the rows run…' },
    'warehouse-locations': { note: 'Racking make, beam height, label facing, your numbering rules…' },
    'bay-numbers': { air: .2, note: 'Surface it goes on, the numbering order, indoors or outdoors…' },
    'glow-markers': { self: true, note: 'Where they go, light levels, a safety standard you need to meet…' },
    'table-qr': { self: true, note: 'Link to test, table surface, how you want it to look…' },
    'fault-qr': { self: true, note: 'What people should see when they scan, where the stickers go…' },
    'two-sided-stickers': { self: true, note: 'Which way it reads each side, the window it goes in, a deadline…' },
    'hard-hat-stickers': { self: true, next: ['logo', 'words', 'names'], note: 'Hat make and colour, the rules your site has on hat stickers…' },
    'id-labels': { self: true, next: ['gen', 'gen_p', 'list', 'idfile', 'fcount'], note: 'Your scanner type, the surface, how the labels are used…' },
    'nfc-tags': { self: true, next: ['url'], note: 'The surface it goes on, a deadline, anything we should check about the link…' },
    'qr-codes': { self: true, next: ['url', 'phone', 'ssid', 'wpass', 'vname', 'vtel', 'vmail'], note: 'Link to test, what you want people to do after scanning, where it goes…' },
    'club-stickers': { self: true, air: .2, note: 'Event date, club colours, how you want them numbered…' },
    'kit-numbers': { self: true, note: 'Kit make and fabric, delivery date, how you will send us the kit…' },
    'marshal-vests': { self: true, note: 'Size mix, event date, wording on the back…' },
    'delivery-box': { air: .2, fit: true, note: 'Courier app rules, how soon you need it, a colour match…' },
    'moped-graphics': { note: 'Colours, wording, what you want on each panel, a deadline…' },
    'driving-school': { fit: true, note: 'Car make and model, instructor name, school colours…' },
    'fleet-numbers': { air: .2, fit: true, note: 'Vehicle types, where the number goes, your fleet rules…' },
    'drive-stickers': { self: true, air: .2, note: 'Where it goes on the vehicle, your reporting line rules…' },
    'vehicle-check-qr': { self: true, note: 'Your check form link, where it goes in the cab, how you number vehicles…' },
    'cab-height': { self: true, air: .2, note: 'Vehicle type, height evidence, where the notice sits in the cab…' },
    'chevron-kits': { fit: true, note: 'Any roof or door fittings, the date you need it on the road…' },
    'canvas': { self: true, note: 'A crop you want, a colour to match, the wall it hangs on…' }
  };

  /* Drafts: kept working (open with ?p=key on the All designers page) but off the list.
     Chevron kits: on hold 2026-11-04, its page is hidden in admin and it is out of the menu. */
  VED.DRAFT = ['chevron-kits'];

  /* Price line on each tile. Same figures as price_from in snippets/ve-seo-copy.liquid: change both together.
     Hard hat stickers start at 10, so the line gives the price of 10, not of one. */
  VED.FROM = {
    'magnetic-signs': 'A pair from £63', 'vehicle-lettering': 'From £12', 'fridge-magnets': 'From £25.90',
    'site-boards': 'From £15',
    'price-lists': 'From £16',
    'show-boards': 'From £29.85',
    'service-labels': 'From £15',
    'weight-stack-labels': 'From £15',
    'parking-permits': 'From £15',
    'id-labels': 'From £15', 'window-posters': 'From £8', 'window-lettering': 'From £12', 'cut-vinyl': 'From £6.50', canvas: 'From £16', 'hard-hat-stickers': '10 from £17',
    sticker: 'From £5', 'qr-codes': 'From £8', 'nfc-tags': 'From £12', 'two-sided-stickers': 'From £10', 'review-plate': 'From £19.50', 'social-tag': 'From £5',
    'opening-hours': 'From £25', 'frosted-graphics': 'From £18', 'frosted-decals': 'From £14', 'one-way-vision': 'From £20', 'glass-door-bands': 'From £15',
    van: 'From £169', 'fleet-numbers': 'From £15', 'drive-stickers': 'From £15', 'vehicle-check-qr': 'From £15', 'cab-height': 'From £15', 'driving-school': 'From £15', 'delivery-box': 'From £15',
    'moped-graphics': 'Free mockup and price', '4x4': 'Free mockup and price',
    'small-signage': 'From £9', 'building-signs': 'From £15', 'acrylic-plaques': 'From £41.50', 'floor-graphics': 'From £15', 'venue-qr': 'From £15', 'glow-markers': 'From £15',
    banner: 'From £18', workwear: 'From £35', 'kit-numbers': 'From £15', 'marshal-vests': 'From £20', 'club-stickers': 'From £15',
    'magnetic-signs': 'A pair from £63', 'vehicle-lettering': 'From £12', 'fridge-magnets': 'From £25.90', 'site-boards': 'From £15', 'price-lists': 'From £16', 'show-boards': 'From £29.85', 'service-labels': 'From £15', 'weight-stack-labels': 'From £15', 'parking-permits': 'From £15', 'sticker-sheets': 'From £12', 'van-trades': 'From £169', 'car-canvas': 'From £16'
  };
  /* All designers page: the most used first, then every group. A string is a designer
     run by this engine; an object is an editor with its own page (q = what opens it while that page is
     still hidden in Shopify). Each tile shows
     assets/ve-hub-<key>.jpg, captured from the live editor (a photo mockup where it has one). */
  VED.HUB = [
    ['Popular', [
      { key: 'id-labels', name: 'ID and asset labels', url: '/pages/id-labels', s: 'Numbered, barcode or QR, from your own list' },
      'window-posters',
      'window-lettering',
      { key: 'cut-vinyl', name: 'Cut vinyl decals', url: '/pages/cut-vinyl-editor', s: 'Your logo in one vinyl colour, up to 58 cm' },
      'canvas',
      'hard-hat-stickers'], 'popular'],
    ['Stickers and labels', [
      { key: 'sticker', name: 'Printed stickers', url: '/pages/sticker-editor', s: 'Full colour, cut round your artwork, up to 58 cm' },
      { key: 'sticker-sheets', name: 'Sticker sheets', url: '/pages/sticker-sheets', q: 'view=sticker-sheets', s: 'Up to 12 of your pictures on a sheet, each cut to shape' },
      { key: 'cut-vinyl', name: 'Cut vinyl decals', url: '/pages/cut-vinyl-editor', s: 'Your logo in one vinyl colour, up to 58 cm' },
      { key: 'id-labels', name: 'ID and asset labels', url: '/pages/id-labels', s: 'Numbered, barcode or QR, from your own list' },
      'service-labels',
      'hard-hat-stickers',
      'qr-codes',
      'nfc-tags',
      'two-sided-stickers',
      'weight-stack-labels',
      { key: 'review-plate', name: 'Review plates', url: '/pages/review-plate-designer', s: 'Reviews, menu, booking or Wi-Fi: tap or scan' },
      { key: 'social-tag', name: 'Social media tags', url: '/pages/social-media-tag', s: 'Platform logos and a username for each' }], 'stickers'],
    ['Windows and glass', [
      'window-lettering',
      'window-posters',
      'opening-hours',
      'price-lists',
      'frosted-graphics',
      'frosted-decals',
      'one-way-vision',
      'glass-door-bands'], 'windows'],
    ['Vans and vehicles', [
      { key: 'van', name: 'Van graphics', url: '/pages/van-designer', s: 'Pick a design, add your details, see it on your van' },
      { key: 'van-trades', name: 'Van graphics by trade', url: '/pages/van-trades', q: 'view=van-trades', s: 'Eight ready vans: electrician, plumber, cleaner and more' },
      'vehicle-lettering',
      'magnetic-signs',
      'fleet-numbers',
      'drive-stickers',
      'vehicle-check-qr',
      'cab-height',
      'driving-school',
      'delivery-box',
      'moped-graphics',
      { key: '4x4', name: '4x4 graphics', url: '/pages/4x4-designer', s: 'Layouts for your 4x4, seen from every side' }], 'vehicles'],
    ['Signs and buildings', [
      'small-signage',
      'site-boards',
      'building-signs',
      'acrylic-plaques',
      'price-lists',
      'show-boards',
      'floor-graphics',
      'parking-permits',
      'venue-qr',
      'glow-markers'], 'signs'],
    ['Print, clubs and workwear', [
      { key: 'banner', name: 'Banners', url: '/pages/banner-editor', s: 'Made to size, up to 132 × 300 cm' },
      'canvas',
      { key: 'car-canvas', name: 'Your car or van on canvas', url: '/pages/car-canvas', q: 'p=canvas', s: 'Your best photo of it, stretched and ready to hang' },
      { key: 'workwear', name: 'Printed workwear', url: '/pages/workwear', s: 'Printed hoodies, tees, polos and hi-vis' },
      'kit-numbers',
      'marshal-vests',
      'club-stickers',
      'fridge-magnets'], 'print']
  ];
})(window.VED);
