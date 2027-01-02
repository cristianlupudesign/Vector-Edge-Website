/* ============================================================
   VECTOR EDGE - REVIEW PLATE EDITOR
   The page is templates/page.review-plate-editor.liquid, the plates
   are ve-review-designs.js. The order goes with VEFiles, like every
   editor, so the logo file is on it and the plate opens again from
   the cart. The plate opens reviews, or a menu, a booking or payment
   page, any other page, or the Wi-Fi (OPENS). No order without a real
   https link, or the name and password of the Wi-Fi. The order brings
   the file we print from, made here from the same drawing (printFile).
   ============================================================ */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function money(n) { return '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function neat(n) { return money(n).replace(/\.00$/, ''); }   /* on the page £203, on the order £203.00 */

  /* PRICES ARE A FIRST PASS. One 12 cm plate is the £24.95 it always was: the NFC chip plus the
     plate by area. Bands are marginal, so every extra plate adds to the total. */
  var PRICE = { chip: 7, cm2: 17.95 / 144, tiers: [[1, 1], [5, 0.9], [10, 0.8], [25, 0.7], [50, 0.6]] };
  var SIZES = [10, 12, 15, 20, 30], MIN_CM = 10, MAX_CM = 30, MAX_QTY = 500, MAX_FILE = 20 * 1024 * 1024;

  /* hosts = the addresses we recognise, so a link pasted under the wrong name corrects itself */
  var PLATFORMS = [
    { key: 'google', name: 'Google', ph: 'https://g.page/r/your-code/review', hosts: /(^|\.)(g\.page|goo\.gl|g\.co|share\.google|google\.[a-z.]+)$/i,
      help: 'On your Google Business Profile, tap <b>Ask for reviews</b> and copy the link. A Maps link works too.' },
    { key: 'trustpilot', name: 'Trustpilot', ph: 'https://www.trustpilot.com/evaluate/yoursite.co.uk', hosts: /(^|\.)trustpilot\.com$/i,
      help: 'Your review page is your website address after <b>trustpilot.com/evaluate/</b>.' },
    { key: 'facebook', name: 'Facebook', ph: 'https://www.facebook.com/yourpage/reviews', hosts: /(^|\.)(facebook\.com|fb\.com|fb\.me)$/i,
      help: 'Open your page, go to <b>Reviews</b> and copy the address from the top of the browser.' },
    { key: 'tripadvisor', name: 'TripAdvisor', ph: 'https://www.tripadvisor.co.uk/your-listing', hosts: /(^|\.)tripadvisor\.[a-z.]+$/i,
      help: 'Open your listing, tap <b>Write a review</b> and copy the address from the top of the browser.' },
    { key: 'checkatrade', name: 'Checkatrade', ph: 'https://www.checkatrade.com/trades/your-business', hosts: /(^|\.)checkatrade\.com$/i,
      help: 'Copy the address of your Checkatrade profile page.' },
    { key: 'other', name: 'Another site', ph: 'https://yoursite.co.uk/reviews', hosts: null,
      help: 'Any review page works, as long as it opens on a phone.' }
  ];
  /* {p} = the platform's name */
  var HEADS = ['Loved it? Tell {p}', 'How did we do?', 'Happy? Tell {p}', 'Got a minute?', 'Thanks for coming!', 'Spread the love'];
  /* what the plate opens. Reviews are as they always were. Each of the others brings its own words, and a picture in place of the
     stars; words the customer typed stay. ask = what to call the link. A payment plate always says "phone": people try their bank card */
  var OPENS = [
    { key: 'review', name: 'Google or other reviews', icon: 'star', ask: 'Your review link', heads: HEADS },
    { key: 'menu', name: 'Menu or price list', icon: 'food', ask: 'The link to your menu or prices', ph: 'https://yourcafe.co.uk/menu', sub: 'On your phone, no app needed',
      heads: ['See our menu', 'What’s on the menu?', 'See our price list', 'Our prices'],
      help: 'A page or a PDF on your website. Keep the address the same and you can change the menu without a new plate.' },
    { key: 'booking', name: 'Booking page', icon: 'day', ask: 'The link to your booking page', ph: 'https://yoursalon.co.uk/book', sub: 'Pick a day and time on your phone',
      heads: ['Book your next visit', 'Same again soon?', 'Book a table', 'Pick your time'],
      help: 'The page where people pick a time: on your own website, or on Fresha, Booksy, Treatwell or OpenTable.' },
    { key: 'payment', name: 'Payment page', icon: 'pay', ask: 'Your payment link', ph: 'https://sumup.link/yourshop', sub: 'Opens our payment page',
      heads: ['Pay with your phone', 'Pay by phone', 'Phone out? Pay here'],
      help: 'Your SumUp, Stripe, PayPal.Me or bank payment link. People pay on their own phone: the plate doesn’t read bank cards.' },
    { key: 'page', name: 'Instagram or other page', icon: 'heart', ask: 'The link to your page', ph: 'https://www.instagram.com/yourname', sub: 'See what we’re up to',
      heads: ['Follow us', 'Come and say hello', 'See our latest work', 'Find us online'],
      help: 'Instagram, Facebook, TikTok, your website, or one page with all your links.' },
    { key: 'wifi', name: 'Wi-Fi', icon: 'wifi', ask: 'Your Wi-Fi', sub: 'Point your phone’s camera at the code',
      heads: ['Free Wi-Fi', 'Join our Wi-Fi', 'Get online'],
      help: 'Type both exactly as they are on the router. Use your guest network: anyone who scans the plate can join. The chip holds the same details, but it needs a phone that can read Wi-Fi from a chip and many can’t, so the plate says “Scan to join”.' }
  ];
  /* sites whose home page is never the customer's own page. SOCIAL also says it on the plate: We're on Instagram */
  var SOCIAL = { 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'tiktok.com': 'TikTok', 'youtube.com': 'YouTube', 'linkedin.com': 'LinkedIn', 'pinterest.co.uk': 'Pinterest', 'pinterest.com': 'Pinterest' },
    SITES = { 'fresha.com': 'Fresha', 'booksy.com': 'Booksy', 'treatwell.co.uk': 'Treatwell', 'opentable.co.uk': 'OpenTable', 'paypal.com': 'PayPal', 'paypal.me': 'PayPal.Me', 'sumup.com': 'SumUp', 'stripe.com': 'Stripe', 'linktr.ee': 'Linktree', 'google.com': 'Google', 'google.co.uk': 'Google' };
  var PALETTES = [
    { name: 'Vector navy', main: '#16233D', pop: '#E8F338' },
    { name: 'Cobalt', main: '#1F4FD8', pop: '#FFC53D' },
    { name: 'Tomato', main: '#E5432D', pop: '#FFD23F' },
    { name: 'Emerald', main: '#0E8F6E', pop: '#FFD23F' },
    { name: 'Plum', main: '#6B2FB3', pop: '#FFC53D' },
    { name: 'Sunshine', main: '#FFC53D', pop: '#16233D' },
    { name: 'Coral', main: '#FF6B81', pop: '#FFF3B0' },
    { name: 'Teal', main: '#0B7A8F', pop: '#FFD23F' }
  ];

  var state = {
    design: 'stars', opens: 'review', platform: 'google', otherName: '', ssid: '', sec: 'pass', wpass: '',
    business: '', head: HEADS[0], headCustom: false, headText: '', sub: '', subEdited: false, foot: '',
    main: PALETTES[0].main, pop: PALETTES[0].pop, colourName: PALETTES[0].name,
    logo: null, file: null, cm: 12, qty: 1,
    link: { ok: false, url: '', msg: '', note: '' }, qr: null
  };
  /* leaving the page and coming back, or "Change this design" in the cart, finds everything as it was */
  var KEEP = ['design', 'opens', 'platform', 'otherName', 'ssid', 'sec', 'wpass', 'business', 'head', 'headCustom', 'headText', 'sub', 'subEdited', 'foot', 'main', 'pop', 'colourName', 'cm', 'qty'], ready = false, bare = 0;   /* bare: 0 = a plate without a name was never tried, 1 = we asked, 2 = they want it like that */
  function settings() {
    var o = { address: $('ve-rpe-review').value, notes: $('ve-rpe-notes').value };
    KEEP.forEach(function (k) { o[k] = state[k]; });
    return o;
  }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function plat(k) { for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].key === (k || state.platform)) return PLATFORMS[i]; return PLATFORMS[0]; }
  function platName() { var p = plat(); return p.key === 'other' ? state.otherName.trim() : p.name; }
  function opens(k) { for (var i = 0; i < OPENS.length; i++) if (OPENS[i].key === (k || state.opens)) return OPENS[i]; return OPENS[0]; }
  function reviews() { return opens() === OPENS[0]; }
  function wifi() { return opens().key === 'wifi'; }
  function host() { try { return state.link.ok && !wifi() ? new URL(state.link.url).hostname.replace(/^(www|m)\./, '') : ''; } catch (e) { return ''; } }
  function fill(h) { var n = platName(); return h.replace('{p}', n || 'us'); }
  function headline() { return state.headCustom ? state.headText.trim() : fill(state.head); }
  function subline() {
    if (state.subEdited) return state.sub.trim();
    if (!reviews()) return opens().key === 'page' && SOCIAL[host()] ? 'We’re on ' + SOCIAL[host()] : opens().sub;
    var n = platName();
    return 'Leave us a quick ' + (n ? n + ' ' : '') + 'review';
  }
  /* the picture goes with the words and the link: knife and fork or a list, a heart or a globe. None for reviews: they have the stars */
  function icon() {
    var k = opens().key, h = headline();
    if (k === 'menu') return !/\b(prices?|treatments?|services?|cost)\b/i.test(h) && /\b(menu|food|eat|eating|drinks?|hungry|kitchen|breakfast|brunch|lunch|dinner|coffee|tea|cakes?)\b/i.test(h) ? 'food' : 'list';
    if (k === 'page') return !host() || SOCIAL[host()] ? 'heart' : 'web';
    return reviews() ? '' : opens().icon;
  }

  /* ---------- the link: required, and it must be a real https address ---------- */
  function checkLink(raw) {
    raw = (raw || '').trim();
    var out = { ok: false, url: '', msg: '', note: '', platform: null };
    if (!raw) return out;
    if (/\s/.test(raw)) { out.msg = 'Fix this first: a link can’t have spaces in it. Paste it again from your browser.'; return out; }
    /* a Google Place ID on its own */
    if (reviews() && /^ChI[0-9A-Za-z_\-]{20,}$/.test(raw)) { raw = 'https://search.google.com/local/writereview?placeid=' + raw; out.platform = 'google'; }
    if (/^http:\/\//i.test(raw)) { out.msg = 'Fix this first: that starts http://. Use the https:// version, because phones warn people off the other one.'; return out; }
    if (/^[a-z][a-z0-9+.\-]*:(?!\d)/i.test(raw) && !/^https:\/\//i.test(raw)) { out.msg = 'Fix this first: that isn’t a web link. It should start https://'; return out; }
    if (!/^https:\/\//i.test(raw)) raw = 'https://' + raw.replace(/^\/+/, '');
    var u;
    try { u = new URL(raw); } catch (e) { out.msg = 'Still to do: finish the link. That isn’t a whole web address yet.'; return out; }
    if (u.protocol !== 'https:' || u.username || u.password || !/^([a-z0-9]([a-z0-9\-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(u.hostname)) { out.msg = 'Still to do: finish the link. It should look like ' + (opens().ph || plat().ph); return out; }
    if (u.href.length > 600) { out.msg = 'Fix this first: that link is too long for a QR code. Try ' + (reviews() ? 'the short link from your review page.' : 'a shorter one.'); return out; }
    if (!reviews()) {
      var at = u.hostname.replace(/^(www|m)\./, ''), big = SOCIAL[at] || SITES[at];
      if (big && u.pathname.length < 2 && !u.search && !u.hash) { out.msg = 'Fix this first: that’s the ' + big + ' home page. We need the link to your own page.'; return out; }
      out.ok = true; out.url = u.href;
      return out;
    }
    for (var i = 0; i < PLATFORMS.length; i++) {
      var p = PLATFORMS[i];
      if (p.hosts && p.hosts.test(u.hostname)) {
        out.platform = p.key;
        if ((u.pathname === '/' || !u.pathname) && !u.search) { out.msg = 'Fix this first: that’s the ' + p.name + ' home page. We need the link to your own page.'; return out; }
      }
    }
    var cur = plat(out.platform);
    if (cur.key === 'google') {
      var pid = u.searchParams.get('placeid');
      if (pid) { u = new URL('https://search.google.com/local/writereview?placeid=' + encodeURIComponent(pid)); }
      else if (/(^|\.)g\.page$/i.test(u.hostname) && /^\/r\//.test(u.pathname) && !/\/review\/?$/i.test(u.pathname)) { u = new URL('https://' + u.hostname + u.pathname.replace(/\/$/, '') + '/review'); }
      else if (/^\/(search|url)\b/i.test(u.pathname)) { out.msg = 'Fix this first: that’s a Google search page, not your review link. On your Google Business Profile, tap “Ask for reviews” and copy that link.'; return out; }
      else if (/(^|\.)(goo\.gl|share\.google)$|^maps\./i.test(u.hostname) || /^\/maps/i.test(u.pathname)) out.note = 'That’s a Maps link: it opens your listing. We’ll swap it for the direct review link on your proof.';
    }
    if (!out.platform && state.platform !== 'other') out.note = 'That isn’t a ' + plat().name + ' address. We’ll check it before we print. If it isn’t for reviews, choose what it opens above.';
    out.ok = true; out.url = u.href;
    return out;
  }
  /* the Wi-Fi: what a phone's camera reads as "join this network". A space before or after comes from copying, so it goes */
  function utf8(t) { try { return unescape(encodeURIComponent(t)); } catch (e) { return t; } }
  function wesc(t) { return t.replace(/([\\;,:"])/g, '\\$1'); }
  /* a phone turns ' and " into curly ones by itself. A password can't hold those, a network's name can: Sam’s iPhone */
  function plainSigns(t) { return t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/—/g, '--').replace(/…/g, '...'); }
  function checkWifi() {
    var n = state.ssid.trim(), typed = state.wpass.trim(), w = plainSigns(typed), open = state.sec === 'open', odd = /[^\x20-\x7e]/.exec(w), out = { ok: false, url: '', msg: '', note: '', platform: null };
    if (!n && !w) return out;
    if (!n) { out.msg = 'Still to do: add the name of the network, as your phone shows it.'; return out; }
    if (utf8(n).length > 32) { out.msg = 'Fix this first: that name is too long. A Wi-Fi name has 32 letters at most, and an accent or a symbol counts for more than one.'; return out; }
    if (!open && !w) { out.msg = 'Still to do: add the password.'; return out; }
    if (!open && w.length < 8) { out.msg = 'Still to do: type the whole password. It has at least 8 letters or numbers, and that’s ' + w.length + '.'; return out; }
    if (!open && odd) out.note = 'There’s a “' + (/[\ud800-\udfff]/.test(odd[0]) ? 'picture' : odd[0]) + '” in the password. Most routers only take plain letters, numbers and signs, so check it.';
    else if (/[‘’“”]/.test(n)) out.note = 'Check the “' + /[‘’“”]/.exec(n)[0] + '” in the name: phones often type a curly one by themselves.';
    else if (!open && w !== typed) out.note = 'Your phone typed a curly sign in the password, so we used the plain one.';
    out.ok = true; out.url = 'WIFI:T:' + (open ? 'nopass' : 'WPA') + ';S:' + wesc(n) + ';' + (open ? '' : 'P:' + wesc(w) + ';') + ';';
    return out;
  }
  function check(raw) { return wifi() ? checkWifi() : checkLink(raw); }
  function buildQR() {
    state.qr = null;
    if (state.link.ok && typeof qrcode === 'function') {
      try { var q = qrcode(0, 'M'); q.addData(utf8(state.link.url)); q.make(); state.qr = q; } catch (e) { state.qr = null; }
    }
  }
  /* smallest module we trust a phone to read, on the smallest QR in the range of designs */
  function denseNote() {
    if (!state.qr) return '';
    return state.cm * 10 * 0.33 / (state.qr.getModuleCount() + 8) < 0.45 ? wifi() ? ' It’s a long name and password, so the code is dense: a bigger plate will scan more easily.' : ' It’s a long link, so the code is dense: a bigger plate or a shorter link will scan more easily.' : '';
  }
  function showLink(forced) {
    var L = state.link, box = $('rp-status'), field = $('rp-linkblock'), empty = !(wifi() ? state.ssid + state.wpass : $('ve-rpe-review').value).trim();
    field.classList.toggle('is-ok', L.ok);
    field.classList.toggle('is-bad', !L.ok && (forced || !empty));
    if (L.ok && wifi()) box.innerHTML = '<b>Your QR code is live.</b> Point your phone’s camera at the preview and join the network before you order: one wrong letter means a new plate.' + esc(L.note && ' ' + L.note) + esc(denseNote());
    else if (L.ok) box.innerHTML = '<b>Looks good.</b> Your QR code is live: point your phone at the preview, or <a href="' + esc(L.url) + '" target="_blank" rel="noopener noreferrer">open the link</a>.' + (reviews() ? '' : ' The code is printed, so a new link means a new plate.') + (L.note ? ' ' + esc(L.note) : '') + esc(denseNote());
    else VEFiles.tell(box, L.msg || (!forced ? '' : wifi() ? 'Still to do: add your Wi-Fi’s name and password here. The plate is made from them.' : 'Still to do: paste ' + (reviews() ? 'your review link' : 'the link') + ' here. It’s what the plate opens.'));
    $('rp-step1').textContent = L.ok ? 'done' : 'required';
    $('rp-step1').classList.toggle('is-done', L.ok);
    var name = '';
    try { name = !L.ok ? '' : wifi() ? state.ssid.trim() : new URL(L.url).hostname.replace(/^www\./, ''); } catch (e) {}
    $('rp-ph-host').textContent = name || (wifi() ? 'your Wi-Fi' : 'your link');
    $('rp-phone').classList.toggle('is-live', L.ok);
  }
  function setLink(raw, forced) {
    var was = state.link.ok, L = check(raw);
    state.link = L;
    if (opens().key === 'page') refreshHeads();   /* We're on Instagram */
    if (L.platform && L.platform !== state.platform) { state.platform = L.platform; L = state.link = checkLink(raw); refreshPlatform(); }
    buildQR();
    showLink(forced);
    draw();
    if (L.ok && !was && ready) burst();
  }

  /* ---------- pricing ---------- */
  function unit() { return PRICE.chip + PRICE.cm2 * state.cm * state.cm; }
  function raw(q) {
    var T = PRICE.tiers, u = unit(), sum = 0;
    for (var i = 0; i < T.length && q >= T[i][0]; i++) {
      var end = i + 1 < T.length ? T[i + 1][0] - 1 : Infinity;
      sum += (Math.min(q, end) - T[i][0] + 1) * u * T[i][1];
    }
    return sum;
  }
  function quoteNow() { return VEPiece.quote(raw, state.qty); }
  function refreshPrice() {
    var q = quoteNow(), size = state.cm + ' × ' + state.cm + ' cm', small = $('rp-small'), rows = document.querySelectorAll('#rp-tiers .se-tier');
    if (ready) VEFiles.keep('review-plate', settings());
    $('rp-total').textContent = neat(q.total);
    small.textContent = q.qty > 1 ? q.qty + ' × ' + neat(q.each) + ' each' : size;
    small.classList.toggle('is-many', q.qty > 1);
    $('se-post').textContent = VEFiles.post(q.total);
    $('rp-sizeval').textContent = size;
    PRICE.tiers.forEach(function (t, i) {
      var at = VEPiece.quote(raw, t[0]), next = PRICE.tiers[i + 1];
      rows[i].classList.toggle('is-active', q.qty >= t[0] && (!next || q.qty < next[0]));
      rows[i].innerHTML = at.variant === null ? '<b>' + t[0] + '</b><span>by quote</span>' : t[0] > 1 ? '<b>' + t[0] + ' at ' + neat(at.each) + ' each</b><span>' + neat(at.total) + ' in total</span>' : '<b>1 for ' + neat(at.total) + '</b>';
    });
    $('rp-caption').textContent = size + ', next to a phone. 3 mm acrylic with an NFC chip and a QR code, the print sealed behind the face.';
    $('ve-rpe-add').firstElementChild.textContent = q.variant === null ? 'Send us a quote request' : VEFiles.swapping() ? 'Save the Change' : 'Add to Cart';
    showGate();
  }
  function showGate(wrong) {
    var g = $('ve-rpe-gate'), ok = state.link.ok;
    $('ve-rpe-add').setAttribute('aria-disabled', !ok);   /* an outline until the link is there; pressing it says what is missing */
    if (wrong) { g.className = 've-rpe-gate bad'; VEFiles.tell(g, wrong); return; }
    g.className = 've-rpe-gate' + (ok && reviews() ? ' ok' : '');   /* ok = nothing to say */
    VEFiles.tell(g, !ok ? 'Still to do: add your ' + (wifi() ? 'Wi-Fi name and password' : reviews() ? 'review link' : 'link') + ' in step 1.'
      : reviews() ? '' : 'Before you order: scan the preview with a phone. Does it ' + (wifi() ? 'join your Wi-Fi?' : 'open the right page?'));
  }

  /* ---------- drawing ---------- */
  function data() {
    return { headline: headline(), sub: subline(), foot: state.foot.trim(), business: state.business, logo: state.logo, shape: state.shape, card: state.card, pale: state.pale, qr: state.qr, main: state.main, pop: state.pop, icon: icon(), scan: wifi() };
  }
  var timer = null, shown = null;
  function draw() { clearTimeout(timer); timer = setTimeout(drawNow, 40); }
  function drawNow() {
    var d = data();
    $('ve-rpe-svg').innerHTML = VERP.render(state.design, d);
    tiny();
    var tiles = document.querySelectorAll('#ve-rpe-styles .rp-thumb');
    for (var i = 0; i < tiles.length; i++) tiles[i].innerHTML = VERP.render(tiles[i].getAttribute('data-design'), d);
    if (shown !== d.icon) { shown = d.icon; $('rp-ph-top').innerHTML = shown ? VERP.icon(shown) : '★★★★★'; }
    refreshPrice();
  }
  function pop() {
    var b = $('rp-float');
    b.classList.remove('rp-pop');
    void b.offsetWidth;
    b.classList.add('rp-pop');
  }
  /* a little burst of stars, or dots, the moment the code comes alive */
  function burst() {
    if (calm) return;
    var box = $('rp-burst'), html = '';
    for (var i = 0; i < 12; i++) html += '<i style="--a:' + (i * 30) + 'deg;--d:' + (30 + (i % 3) * 14) + '%;--t:' + (i % 4) * 40 + 'ms">' + (reviews() ? '★' : '●') + '</i>';
    box.innerHTML = html;
    setTimeout(function () { box.innerHTML = ''; }, 1300);
  }

  /* ---------- building the steps ---------- */
  function refreshPlatform() {
    var p = plat(), o = opens(), all = document.querySelectorAll('#rp-plats .rp-chip'), looks = document.querySelectorAll('#ve-rpe-styles .rp-tname');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-active', all[i].getAttribute('data-p') === p.key);
    press('rp-opens', 'data-o', o.key); press('rp-sec', 'data-v', state.sec);
    for (i = 0; i < looks.length; i++) looks[i].textContent = VERP.label(VERP.DESIGNS[i].key, !reviews());
    if (reviews() !== lead) {   /* "Review plates" is no title for a Wi-Fi plate */
      lead = reviews(); top = top || [$('rp-title').innerHTML, $('rp-lead').innerHTML];
      $('rp-title').innerHTML = lead ? top[0] : 'Tap <em>plates</em>';
      $('rp-lead').innerHTML = lead ? top[1] : 'One plate that opens what you choose: your menu, booking page, payment page, Instagram or Wi-Fi. Pick a look and your colours, and the code in the picture is the real one.';
    }
    $('rp-linkword').textContent = o.ask; $('ve-rpe-review').setAttribute('aria-label', o.ask);
    $('rp-plats').hidden = !reviews(); $('rp-linkfield').hidden = wifi(); $('rp-wifi').hidden = !wifi(); $('rp-passfield').hidden = state.sec === 'open';
    $('ve-rpe-review').placeholder = o.ph || p.ph;
    $('rp-linkhelp').innerHTML = o.help || p.help;
    $('rp-otherwrap').hidden = !reviews() || p.key !== 'other';
    refreshHeads();
  }
  var lead = true, top = null;
  function press(id, name, v) {
    [].forEach.call($(id).children, function (b) { var on = b.getAttribute(name) === v; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
  }
  /* another answer to "What should it open?": its own words, unless they typed theirs */
  function setOpens(k) {
    state.opens = k;
    if (opens().heads.indexOf(state.head) < 0) state.head = opens().heads[0];
    refreshPlatform();
    recheck();
  }
  function recheck() { setLink($('ve-rpe-review').value); }
  function refreshHeads() {
    var h = '';
    opens().heads.forEach(function (t) { h += '<button type="button" class="rp-chip' + (!state.headCustom && state.head === t ? ' is-active' : '') + '" data-h="' + esc(t) + '">' + esc(fill(t)) + '</button>'; });
    h += '<button type="button" class="rp-chip' + (state.headCustom ? ' is-active' : '') + '" data-h="">Your own</button>';
    $('rp-heads').innerHTML = h;
    $('rp-headcustom').hidden = !state.headCustom;
    if (!state.subEdited) $('ve-rpe-sub').value = subline();
    $('ve-rpe-subc').textContent = $('ve-rpe-sub').value.length;
    full();
  }
  function buildSteps() {
    $('rp-opens').innerHTML = OPENS.map(function (o) { return '<button type="button" class="rp-chip" data-o="' + o.key + '">' + VERP.icon(o.icon) + esc(o.name) + '</button>'; }).join('');
    $('rp-plats').innerHTML = PLATFORMS.map(function (p) { return '<button type="button" class="rp-chip" data-p="' + p.key + '">' + esc(p.name) + '</button>'; }).join('');
    $('ve-rpe-styles').innerHTML = VERP.DESIGNS.map(function (d) {
      return '<button type="button" class="ve-rpe-styletile' + (d.key === state.design ? ' is-active' : '') + '" data-design="' + d.key + '" aria-pressed="' + (d.key === state.design) + '"><span class="rp-thumb" data-design="' + d.key + '"></span><span class="rp-tname">' + esc(d.label) + '</span></button>';
    }).join('');
    $('ve-rpe-swatches').innerHTML = PALETTES.map(function (c, i) {
      return '<button type="button" class="ve-rpe-swatch' + (i === 0 ? ' is-active' : '') + '" data-i="' + i + '" style="--a:' + c.main + ';--b:' + c.pop + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) + '"></button>';
    }).join('');
    $('rp-tiers').innerHTML = PRICE.tiers.map(function (t) { return '<button type="button" class="se-tier" data-q="' + t[0] + '"></button>'; }).join('');
    $('rp-sizes').innerHTML = SIZES.map(function (c) { return '<button type="button" class="rp-chip" data-cm="' + c + '">' + c + ' cm</button>'; }).join('');
  }
  /* capitals under 1.4 mm are hard to read on a plate: said where the size is picked */
  function tiny() {
    var tall = Math.min.apply(null, ($('ve-rpe-svg').innerHTML.match(/font-size="[\d.]+/g) || []).map(function (t) { return t.slice(11) * 0.7 * state.cm / 48; }));
    var say = tall < 1.4 ? 'Check this: your smallest letters come out ' + tall.toFixed(1) + ' mm tall on this size. Fewer words or a bigger plate makes them bigger.' : '';
    if ($('rp-tiny').textContent !== say) VEFiles.tell($('rp-tiny'), say);
  }
  function setSize(cm) {
    state.cm = Math.min(MAX_CM, Math.max(MIN_CM, Math.round(cm) || 12));
    $('rp-size').value = state.cm; $('rp-stage').style.setProperty('--cm', state.cm);
    var all = document.querySelectorAll('#rp-sizes .rp-chip');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-active', Number(all[i].getAttribute('data-cm')) === state.cm);
    showLink(false);
    refreshPrice();
    tiny();
  }
  function setQty(q) {
    state.qty = Math.min(MAX_QTY, Math.max(1, Math.floor(q) || 1));
    if (document.activeElement !== $('rp-qty') || Number($('rp-qty').value) !== state.qty) $('rp-qty').value = state.qty;
    refreshPrice();
  }
  function setColour(main, pop, name) {
    state.main = main; state.pop = pop; state.colourName = name;
    $('rp-colourname').textContent = name;
    $('rp-own').value = main;
    var all = document.querySelectorAll('#ve-rpe-swatches .ve-rpe-swatch');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-active', PALETTES[i].name === name);
    draw();
  }

  /* ---------- the logo ---------- */
  function clearLogo() {
    state.logo = null; state.art = null; state.file = null; state.card = ''; state.pale = false;
    $('ve-rpe-file').value = '';
    var fn = $('ve-rpe-filename');
    fn.className = 've-rpe-filename is-empty';
    fn.textContent = 'No file yet: we’ll set your business name in clean type.';
    draw();
  }
  /* the logo as the plate shows it: its plain background and empty edges off, so it fills its space, and small enough to draw eight
     times. card = that background, when it was a colour. pale = most of the logo is white or nearly. The order carries the file as it came.
     side = the same picture again with this as its longest side, for the print file */
  function readLogo(im, vector, side) {
    var w = im.naturalWidth || 600, h = im.naturalHeight || 600, k = (side || 900) / Math.max(w, h), c = document.createElement('canvas'), x = c.getContext('2d'), d, i, a, n = 0, pale = 0, clear = 0, l, t, r = -1, b = -1, cut;
    if (!vector) k = Math.min(1, k);
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); x.drawImage(im, 0, 0, c.width, c.height);
    d = x.getImageData(0, 0, c.width, c.height).data;
    for (i = 3; i < d.length; i += 4) if (d[i] < 250) clear++;
    if (!clear && (cut = VEFiles.cutout(c))) { c = cut.art; d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; }
    l = c.width; t = c.height;
    for (i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 60) continue;
      a = i / 4; n++; l = Math.min(l, a % c.width); r = Math.max(r, a % c.width); t = Math.min(t, Math.floor(a / c.width)); b = Math.max(b, Math.floor(a / c.width));
      if (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 > 215) pale++;
    }
    if (!n) return null;
    var art = document.createElement('canvas');
    art.width = r - l + 1; art.height = b - t + 1; art.getContext('2d').drawImage(c, -l, -t);
    if (side) return art;
    state.art = art; state.finer = function (px) { return readLogo(im, vector, px); };
    state.shape = art.width / art.height;
    state.card = cut && !cut.white ? cut.bg : '';
    state.pale = (clear > 0 || !!cut) && pale / n > 0.3;
    state.logo = clear || cut ? art.toDataURL('image/png') : art.toDataURL('image/jpeg', 0.9);
    state.logoPic = VEPics.shrink(art, art.width, art.height);
    return art;
  }
  function takeFile(f) {
    var fn = $('ve-rpe-filename'), wrong = function (say) { clearLogo(); fn.className = 've-rpe-filename is-bad'; VEFiles.tell(fn, 'Not added: ' + say); };
    if (!f) { clearLogo(); return; }
    if (f.size > MAX_FILE) { wrong('that file is over 20 MB. Save a smaller copy and upload that.'); return; }
    var pdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf', named = function (more) {
      state.file = f;
      fn.className = 've-rpe-filename';
      fn.innerHTML = '<span class="tag">Logo added</span>' + esc(f.name) + '<button type="button" id="ve-rpe-clearlogo">Remove</button>' + (more || '');
      $('ve-rpe-clearlogo').addEventListener('click', clearLogo);
      draw();
    };
    if (pdf) { clearLogo(); named('<small>A PDF can’t show here, but it comes with your order and we’ll put it on the plate.</small>'); return; }
    var im = new Image(), url = URL.createObjectURL(f);
    im.onload = function () {
      var art = null;
      try { art = readLogo(im, /svg/i.test(f.type) || /\.svg$/i.test(f.name)); } catch (e) {}
      URL.revokeObjectURL(url);
      if (art) named(); else wrong('that picture looks empty. Try another file.');
    };
    im.onerror = function () { URL.revokeObjectURL(url); wrong('we can’t open that file as a picture. Use a PNG, JPG, SVG or PDF.'); };
    im.src = url;
  }
  function onFile(e) { takeFile(e.target.files && e.target.files[0]); }

  /* ---------- the order ---------- */
  function cartPic() {
    var d = data();
    if (d.logo) d.logo = state.logoPic || null;
    return VERP.render(state.design, d);
  }
  function orderFields(q) {
    var name = platName() || plat().name, r = reviews(), w = wifi();
    return {   /* an empty one stays out of the cart */
      'Product': r ? 'Review plate' : 'Tap plate',
      'Design': VERP.label(state.design, !r),
      'Review platform': r ? name : '',
      'Review link': r ? state.link.url : '',
      'Opens': r ? '' : opens().name,
      'Link': r || w ? '' : state.link.url,
      'Wi-Fi name': w ? state.ssid.trim() : '',
      'Wi-Fi password': !w ? '' : state.sec === 'open' ? 'None, the network is open' : plainSigns(state.wpass.trim()),
      'QR content (exact)': w ? state.link.url : '',
      'Check before printing': !state.link.note ? '' : r ? 'The link is not a direct review link' : 'Unusual sign in the Wi-Fi name or password',
      'Headline': headline(),
      'Sub line': subline(),
      'Colours': state.colourName + ' · ' + state.main + ' + ' + state.pop,
      'Size': state.cm + ' × ' + state.cm + ' cm',
      'Material': '3 mm acrylic, NFC chip + QR code',
      'Font': 'Poppins, the main line ExtraBold',
      'Unit price': money(q.each),
      'Price': money(q.total),
      'Business name': state.business.trim() + (state.logo && state.business.trim() ? ' (not printed: the logo is in its place)' : ''),
      'Website': state.foot.trim(),
      'Notes': $('ve-rpe-notes').value.trim()
    };
  }
  function files() { return state.file ? [{ label: 'Logo', file: state.file, name: state.file.name }] : []; }
  /* the file we print from, of the plate as it is now: { files, lines } for the order. It never fails and never keeps an order waiting for long: without a
     file the order says why. A PDF logo isn't in our drawing, and without Poppins the letters would be others */
  function printFile() {
    var d = data(), look = state.design, cm = state.cm, art = state.art, finer = state.finer, words = 'Aa' + d.headline + d.sub + d.foot + d.business, name = state.opens + '-plate-' + cm + 'x' + cm + 'cm-plus-' + VERP.OVER + 'mm-all-round';
    var none = function (why) { return { files: [], lines: { 'Print file': 'None: ' + why } }; };
    /* a logo that comes out wider than the small one we have, px dots, is read once more */
    var logo = function (px) { try { return px > art.width * 1.1 && finer(Math.min(2000, Math.ceil(900 * px / art.width))) || art; } catch (e) { return art; } };
    if (state.file && !d.logo) return Promise.resolve(none('the logo is a PDF, so we set this plate by hand, with the logo where the business name would be'));
    return Promise.resolve().then(function () { return Promise.race([
      Promise.all([500, 600, 700, 800].map(function (w) { return document.fonts.load(w + ' 40px Poppins', words).then(function (f) { if (!f.length) throw 0; }); })),
      new Promise(function (ok, no) { setTimeout(no, 4000); })
    ]); }).then(function () { return new Promise(function (ok) { setTimeout(ok, 30); }); })   /* first the button shows that it heard them */
      .then(function () {
        var f = VERP.file(look, d, cm, logo, name), size = cm * 10 + VERP.OVER * 2;
        if (f.size >= MAX_FILE) throw 0;
        return { files: [{ label: 'Print file', file: f }], lines: { 'Print size (mm)': size + ' x ' + size + ', which is ' + cm + ' x ' + cm + ' cm + ' + VERP.OVER + ' mm all round. The print file is the right way round: mirror it for printing behind the face' } };
      }).catch(function () { return none('we set this plate by hand from these lines'); });
  }
  function firstVariant() { var k = Object.keys(VEPiece.MAP || {})[0]; return k ? VEPiece.MAP[k] : null; }
  function toQuote(q) {
    VEFiles.toQuote({ variant: firstVariant(), lines: [orderFields(q).Product, 'Quantity: ' + q.qty].concat(VEFiles.lines(orderFields(q))), files: files() });
  }
  function toCart(q) {
    var F = orderFields(q), b = $('ve-rpe-add'), up = files(), print = printFile();
    F['_Editor version'] = 'v3';
    F._design = VEFiles.hold('review-plate', settings(), state.file, cartPic);
    b.classList.add('is-busy'); b.disabled = true;
    print.then(function (P) { return fetch('/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: VEFiles.form(q.variant, Object.assign(F, P.lines), up.concat(P.files), q.qty) }); })
      .then(function (r) { if (r.ok) return r.json(); return r.json().catch(function () { return {}; }).then(function (e) { throw new Error(e.description || 'please try again'); }); })
      .then(function () {
        VEFiles.added({ what: q.qty + ' ' + F.Product.toLowerCase() + (q.qty > 1 ? 's, ' : ', ') + F.Size + ', ' + F.Price, more: 'Add Another Plate', again: function () { $('rp-linkblock').scrollIntoView({ block: 'center' }); } });
      })
      .catch(function (e) { showGate('Not in your cart yet: ' + VEFiles.sorry(e)); $('ve-rpe-gate').scrollIntoView({ block: 'center' }); VEFiles.until(function () { showGate(); }); })
      .then(function () { b.classList.remove('is-busy'); b.disabled = false; });
  }
  function onSubmit(e) {
    e.preventDefault();
    state.link = check($('ve-rpe-review').value);
    if (!state.link.ok) {
      showLink(true);
      showGate();
      var block = $('rp-linkblock');
      block.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      block.classList.remove('rp-nudge'); void block.offsetWidth; block.classList.add('rp-nudge');
      $(!wifi() ? 've-rpe-review' : state.ssid.trim() ? 'rp-wpass' : 'rp-ssid').focus({ preventScroll: true });
      return;
    }
    var q = quoteNow();
    if (!state.business.trim() && !state.file && !bare) {   /* the faint "Your business" in the picture is not printed: say so once, the next press goes on */
      bare = 1;
      full();
      $('ve-rpe-biz').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      $('ve-rpe-biz').focus({ preventScroll: true });
      return;
    }
    if (bare === 1) { bare = 2; full(); }
    if (q.variant === null) toQuote(q); else toCart(q);
  }

  /* a box that is full may have cut a longer text that was pasted in. The browser does that without a word, so we say it (the shared designers: VED.filled) */
  function full() {
    [].forEach.call($('ve-rpe-form').querySelectorAll('[maxlength]'), function (el) {
      var at = el.closest('.rp-field') || el, p = at.nextElementSibling;
      if (!p || !p.classList.contains('rp-full')) { p = document.createElement('p'); p.className = 'rp-full'; p.setAttribute('role', 'status'); at.parentNode.insertBefore(p, at.nextSibling); }
      var say = el.id === 've-rpe-biz' && bare === 1 && !el.value.trim() && !state.file ? 'Check this: your plate has no business name or logo yet. Want it without? Press the button again.'
        : at.hidden || el.value.length < el.maxLength ? '' : 'Check this: we stopped at ' + el.maxLength + (/[a-z]{3}/i.test(el.value) ? ' letters' : ' characters') + ', the most this box takes. Is anything missing?';
      if (p.textContent !== say) VEFiles.tell(p, say);
    });
  }

  /* ---------- wire up ---------- */
  function on(id, ev, fn) { $(id).addEventListener(ev, fn); }
  function init() {
    var last = VEFiles.start('review-plate');
    KEEP.forEach(function (k) { if (last[k] != null) state[k] = last[k]; });
    /* a link can open the page on another answer: ?open=wifi. Only once: it leaves the address, so a refresh keeps what they changed since */
    var ask = new URLSearchParams(location.search), want = ask.get('open');
    if (want) {
      if (opens(want).key === want) state.opens = want;
      ask.delete('open');
      try { history.replaceState(history.state, '', location.pathname + (String(ask) ? '?' + ask : '') + location.hash); } catch (e) {}
    }
    if (opens().heads.indexOf(state.head) < 0) state.head = opens().heads[0];
    buildSteps();
    $('rp-othername').value = state.otherName; $('rp-ssid').value = state.ssid; $('rp-wpass').value = state.wpass; $('ve-rpe-biz').value = state.business; $('ve-rpe-headcustom').value = state.headText;
    $('ve-rpe-foot').value = state.foot; $('ve-rpe-notes').value = last.notes || ''; $('rp-qty').value = state.qty;
    if (state.subEdited) $('ve-rpe-sub').value = state.sub;
    $('ve-rpe-bizc').textContent = state.business.length; $('ve-rpe-footc').textContent = state.foot.length;
    refreshPlatform();
    setColour(state.main, state.pop, state.colourName);
    setSize(state.cm);

    on('rp-opens', 'click', function (e) { var b = e.target.closest('[data-o]'); if (b) setOpens(b.getAttribute('data-o')); });
    on('rp-sec', 'click', function (e) { var b = e.target.closest('[data-v]'); if (b) { state.sec = b.getAttribute('data-v'); refreshPlatform(); recheck(); } });
    ['ssid', 'wpass'].forEach(function (k) {
      var wait = null;
      on('rp-' + k, 'input', function (e) { state[k] = e.target.value; clearTimeout(wait); wait = setTimeout(recheck, 120); });
    });
    on('rp-plats', 'click', function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return;
      state.platform = b.getAttribute('data-p');
      refreshPlatform();
      setLink($('ve-rpe-review').value);
    });
    on('rp-othername', 'input', function (e) { state.otherName = e.target.value; refreshHeads(); draw(); });
    var linkTimer = null;
    on('ve-rpe-review', 'input', function (e) { clearTimeout(linkTimer); var v = e.target.value; linkTimer = setTimeout(function () { setLink(v); }, 120); });

    on('ve-rpe-styles', 'click', function (e) {
      var b = e.target.closest('.ve-rpe-styletile'); if (!b) return;
      state.design = b.getAttribute('data-design');
      var all = document.querySelectorAll('#ve-rpe-styles .ve-rpe-styletile');
      for (var i = 0; i < all.length; i++) { all[i].classList.toggle('is-active', all[i] === b); all[i].setAttribute('aria-pressed', all[i] === b); }
      draw(); pop();
    });
    on('ve-rpe-swatches', 'click', function (e) {
      var b = e.target.closest('.ve-rpe-swatch'); if (!b) return;
      var c = PALETTES[+b.getAttribute('data-i')];
      setColour(c.main, c.pop, c.name);
    });
    on('rp-own', 'input', function (e) {
      setColour(e.target.value.toUpperCase(), '#FFC53D', 'Your own colour');
    });

    on('ve-rpe-biz', 'input', function (e) { state.business = e.target.value; $('ve-rpe-bizc').textContent = e.target.value.length; draw(); });
    on('rp-heads', 'click', function (e) {
      var b = e.target.closest('[data-h]'); if (!b) return;
      var h = b.getAttribute('data-h');
      state.headCustom = !h;
      if (h) state.head = h;
      refreshHeads(); draw();
      if (!h) $('ve-rpe-headcustom').focus();
    });
    on('ve-rpe-headcustom', 'input', function (e) { state.headText = e.target.value; draw(); });
    on('ve-rpe-sub', 'input', function (e) { state.sub = e.target.value; state.subEdited = true; $('ve-rpe-subc').textContent = e.target.value.length; draw(); });
    on('ve-rpe-foot', 'input', function (e) { state.foot = e.target.value; $('ve-rpe-footc').textContent = e.target.value.length; draw(); });

    on('ve-rpe-file', 'change', onFile);
    on('rp-size', 'input', function (e) { setSize(+e.target.value); });
    on('rp-sizes', 'click', function (e) { var b = e.target.closest('[data-cm]'); if (b) setSize(+b.getAttribute('data-cm')); });
    on('rp-qty', 'input', function (e) { var v = parseInt(e.target.value, 10); if (v >= 1) setQty(v); });   /* empty = still typing */
    on('rp-qty', 'blur', function () { $('rp-qty').value = state.qty; });
    on('rp-tiers', 'click', function (e) { var b = e.target.closest('.se-tier'); if (b) setQty(+b.getAttribute('data-q')); });
    on('ve-rpe-notes', 'input', refreshPrice);
    on('rp-minus', 'click', function () { setQty(state.qty - 1); });
    on('rp-plus', 'click', function () { setQty(state.qty + 1); });
    on('ve-rpe-form', 'submit', onSubmit);
    on('ve-rpe-form', 'input', full);

    /* the plate leans a touch towards the mouse. Phones get the slow float only */
    if (!calm) {
      var tilt = $('rp-tilt'), st = $('rp-stage');
      st.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var b = st.getBoundingClientRect();
        tilt.style.setProperty('--ry', ((e.clientX - b.left) / b.width - 0.5) * 8 + 'deg');
        tilt.style.setProperty('--rx', (0.5 - (e.clientY - b.top) / b.height) * 6 + 'deg');
      });
      st.addEventListener('pointerleave', function () { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
    }

    $('ve-rpe-add').disabled = false;
    clearLogo();
    $('ve-rpe-review').value = last.address || '';
    setLink(last.address || '');
    ready = true;
    /* after Back the browser still holds the logo: put it back on the plate */
    window.addEventListener('pageshow', function () { if (!state.file && $('ve-rpe-file').files[0]) takeFile($('ve-rpe-file').files[0]); });
    VEFiles.reopen(function (f) { if (!state.file) takeFile(f); });
    /* the plates are measured with Poppins: draw again once it has arrived */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawNow);
    drawNow();
  }

  /* for support and for the test page */
  window.__RP = { state: state, checkLink: checkLink, setLink: setLink, quoteNow: quoteNow, raw: raw, drawNow: drawNow };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
