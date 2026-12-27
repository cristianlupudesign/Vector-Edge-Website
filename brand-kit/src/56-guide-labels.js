/* Instruction QR labels and pictures: the list, and one sheet of labels.
   Used by 56-instruction-qr-labels-a6.html, 56-instruction-qr-labels-100x150.html and 56b-guide-pictures.html.
   The codes are in assets/guide-codes.js. After a change to a link here: python3 tools/guide_codes.py
   A customer's own guide (?own) comes from assets/private/, which never goes into the repository. */
window.VE_GUIDES = window.VE_GUIDES || [
  // id, name in lines, picture, words on the label, link, words on the picture
  ['cut-vinyl', 'Cut|vinyl', 'I:offcuts', 'Scan for the fitting steps', 'https://vectoredge.co.uk/pages/guides#cut-vinyl', 'How to fit it'],
  ['printed', 'Stickers|& labels', 'I:sticker', 'Scan for the fitting steps', 'https://vectoredge.co.uk/pages/guides#printed', 'How to fit them'],
  ['glass', 'Window|film &|posters', 'D:poster', 'Scan for the fitting steps', 'https://vectoredge.co.uk/pages/guides#glass', 'How to fit them'],
  ['floor', 'Floor|graphics', 'D:footprints', 'Scan for the fitting steps', 'https://vectoredge.co.uk/pages/guides#floor', 'How to fit them'],
  ['magnets', 'Vehicle|magnets', 'I:magnet', 'Scan for the fitting steps', 'https://vectoredge.co.uk/pages/guides#magnets', 'How to use them'],
  ['banners', 'Banners|& canvas', 'D:canvas', 'Scan before you hang it', 'https://vectoredge.co.uk/pages/guides#banners', 'How to hang them'],
  ['signs', 'Signs &|plaques', 'I:sign', 'Scan for the fitting steps', 'https://vectoredge.co.uk/pages/guides#signs', 'How to fit them'],
  ['tags', 'NFC &|QR tags', 'I:nfc', 'Scan for the fitting steps', 'https://vectoredge.co.uk/pages/guides#tags', 'How to fit them'],
  ['workwear', 'Workwear|& kit', 'I:shirt', 'Scan before the first wash', 'https://vectoredge.co.uk/pages/guides#workwear', 'How to wash it'],
  ['fitted', 'Fitted|by us', 'I:van', 'Scan for the aftercare', 'https://vectoredge.co.uk/pages/guides#fitted', 'How to look after it'],
  ['all', 'Every|guide', 'I:squeegee', 'Scan and find your product', 'https://vectoredge.co.uk/pages/guides', 'Find your product'],
  ['help', 'Stuck?|Ask us', 'I:call', 'Scan to send us a photo', 'https://wa.me/447348580359', 'Send us a photo'],
];
window.VE_PIC = (name) => {          // I: the kit's icons, D: our own drawings
  const [s, k] = name.split(':'); if (s === 'I') return window.VE_ICON(k);
  const [w, h, d] = window.VE_DRAWN[k]; return `<svg viewBox="0 0 ${w} ${h}" fill="currentColor"><path fill-rule="evenodd" d="${d}"/></svg>`;
};
window.VE_CODE = (id) => { const [n, d] = window.VE_CODES[id]; return `<svg class="code" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="currentColor" d="${d}"/></svg>`; };
/* six labels on a page, two across. No cut lines over the labels: a small cross where cuts meet and a tick at the edges. */
window.VE_LABELS = (W, H) => {
  const own = location.search.includes('own'), w = W / 2, h = H / 3, a = 2.5, all = window.VE_GUIDES;
  const label = ([id, name, pic, line], i) => `<div class="lab" style="left:${(i % 2) * w}mm;top:${(i >> 1) * h}mm;width:${w}mm;height:${h}mm">
    <img class="logo" src="../assets/logo-full-thermal.svg" alt="Vector Edge"><i class="pic${own ? ' no' : ''}">${own ? pic : VE_PIC(pic)}</i>${VE_CODE(id)}
    <div class="say"><h2>${name.split('|').join('<br>')}</h2><p>${line}</p></div><p class="foot"><span>vectoredge.co.uk</span><span>07348 580 359</span></p></div>`;
  const marks = `<svg class="marks" viewBox="0 0 ${W} ${H}"><path d="M${w} 0v${a + .5}M${w} ${H}v${-a - .5}${[h, 2 * h].map((y) => `M0 ${y}h${a + .5}M${W} ${y}h${-a - .5}M${w - a} ${y}h${2 * a}M${w} ${y - a}v${2 * a}`).join('')}"/></svg>`;
  const sheets = []; for (let i = 0; i < all.length; i += 6) sheets.push(['mix-' + (i / 6 + 1), all.slice(i, i + 6)]);
  if (!own) all.slice(0, 10).forEach((g) => sheets.push([g[0], Array(6).fill(g)]));   // then a page of each
  document.body.insertAdjacentHTML('beforeend', sheets.map(([n, s]) => `<section class="page" data-name="${n}">${s.map(label).join('')}${marks}</section>`).join(''));
  // a long name gets a smaller size, so it stays 3 mm from the cut. build.js waits for VE_READY.
  window.VE_READY = document.fonts.load('16px "VE Headline"').then(() => document.querySelectorAll('.lab h2').forEach((e) => {
    let s = 15.5; while (e.scrollWidth > e.clientWidth && s > 8) e.style.fontSize = (s -= .25) + 'pt';
  }));
};
