/* Words and pictures for the social ads (51-ads-social.html). One message each, prices from 13-price-list, only for things we post.
   lay: grid | pic | price | ask      pos: where to hold the picture for [4:5, 1:1, 9:16] */
window.VE_ADS = [
  { name: 'all-services', lay: 'grid', h: 'One signwriter for<br>the van, the shop<br><b>and the shirt</b>',
    grid: [['scene-van', 'Van kits, posted', '£49', '62% 50%'], ['scene-shop', 'Shop windows', 'Free quote', '50% 45%'], ['scene-sign', 'Signs, posted', '£15', '50% 50%'], ['tees', '10 T-shirts', '£14.90 <small class="e">each</small>', '90% 40%', 1]] },
  { name: 'vans', lay: 'pic', pic: 'scene-van', h: 'Your name on the van<br><b>in an hour or two</b>', t: 'We fit it where you park', pos: ['60% 70%', '60% 74%', '71% 72%'] },
  { name: 'shop-windows', lay: 'ask', pic: 'scene-shop', tall: 'scene-shop-tall', h: 'Can people read<br>your shop from<br>over the road?', t: 'Window lettering, fitted', p: 'Free quote', pos: ['50% 42%', '50% 42%', '50% 40%'] },
  { name: 'office-glass', lay: 'pic', pic: 'scene-office', h: 'Frosted glass<br><b>without new glass</b>', t: 'Privacy film for meeting rooms', pos: ['50% 90%', '50% 78%', '50% 50%'] },
  { name: 'signs', lay: 'pic', pic: 'scene-sign', h: 'A sign on<br><b>your wall</b>', t: 'Made to your size, posted or fitted', pos: ['50% 50%', '50% 50%', '50% 50%'] },
  { name: 'stickers', lay: 'pic', captop: 1, pic: 'stickers', h: 'Draw your sticker,<br><b>we post it</b>', t: 'Cut vinyl decals from £6.50', pos: ['42% 50%', '42% 60%', '38% 50%'] },
  { name: 'workwear', lay: 'pic', pic: 'tees', h: 'Your logo on the<br><b>clothes you work in</b>', t: 'Tees, hoodies, jackets and hi-vis vests', pos: ['50% 30%', '50% 40%', '100% 40%'] }
];
window.VE_PIC = (n) => n.includes('/') ? n : (n.startsWith('scene') || n.startsWith('ad-') ? '../assets/stock/' : '../assets/web/ads/') + n + '.jpg';

(function () {
  const H = (h) => h.replace('<b>', '<span class="hi">').replace('</b>', '</span>');
  const logo = () => `<img class="logo" src="../assets/logo-full-on-dark.svg" alt="Vector Edge">`;
  const foot = (c) => `<div class="k-foot ${c}"><div class="k-say"><span class="k-phone">07348 580 359</span></div><div class="k-say">Free mockup & price<br>in 2 working days</div></div>`;
  const pic = (src, pos, cap) => `<img class="pic" src="${VE_PIC(src)}" alt="" style="object-position:${pos}"><div class="pw"><div class="k-cap">${cap || 'Example design'}</div></div>`;
  const price = (p) => p[0] === '£' ? `<small>From</small>${p}` : p;
  const build = {
    pic: (a, i) => logo() + `<h1 class="m k-h1">${H(a.h)}</h1><div class="m k-t">${a.t}</div>` + pic(a.pics ? a.pics[i] : a.pic, a.pos[i], a.cap) + foot('yellow'),
    price: (a, i) => logo() + `<div class="big">${price(a.p)}</div><h1 class="m k-h1">${i !== 1 ? a.h.replace('<br>', ' ') : a.h}</h1><div class="m k-t">${a.t}</div>` + pic(a.pics ? a.pics[i] : a.pic, a.pos[i], a.cap) + foot('yellow'),
    ask: (a, i) => '<div class="band"></div>' + logo() + `<h1 class="m k-h1">${a.h}</h1>` + pic(i === 2 && a.tall ? a.tall : a.pic, a.pos[i]) +
      `<div class="k-foot"><div class="k-say"><span class="k-phone">07348 580 359</span></div><div class="k-say"><div class="k-t">${a.t}</div><div class="k-price">${price(a.p)}</div></div></div>`,
    grid: (a, i) => i === 2 ? logo() + `<h1 class="m k-h1">${H(a.h)}</h1><div class="m rows">` + a.grid.map(([, t, p, , flat]) => `<div class="k-row"><div class="k-t">${t}</div><div class="k-price">${flat ? p : price(p)}</div></div>`).join('') + `</div>` + foot('yellow') +
        `<div class="four">` + [0, 2, 1, 3].map((n) => a.grid[n]).map(([g, , , pos]) => `<img src="${VE_PIC(g)}" alt="" style="object-position:${pos}">`).join('') + `</div><div class="pw" style="top:1248px;height:672px"><div class="k-cap">Example designs</div></div>` : logo() + `<h1 class="m k-h1">${H(a.h)}</h1><div class="pw exs"><div class="k-cap">Example designs</div></div><div class="grid">` + a.grid.map(([s, t, p, pos, flat]) => `<div><img src="${VE_PIC(s)}" alt="" style="object-position:${pos}"><div class="tx"><div class="k-t">${t}</div><div class="k-price">${flat ? p : price(p)}</div></div></div>`).join('') + `</div>` + foot('yellow')
  };
  window.VE_AD_PARTS = { logo, foot, H };
  window.VE_AD = (a, i) => build[a.lay](a, i);
})();
