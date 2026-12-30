/* One frame of a reel, built from the Brand Kit's parts. h: <b> = the yellow phrase, | = new line, a first “ hangs outside the line. */
window.REEL = ({ kind = '', h, t = '', pic, shot, at = 'center', cap = 'Example design', rows, say }) => {
  const e = document.createElement('section'), paper = kind === 'price'; e.className = `reel ${kind}${say ? ' said' : ''} ${paper ? 'bg-paper' : kind === 'ask' ? 'bg-yellow' : 'bg-oxford'}`;
  const price = p => p.startsWith('from ') ? `<small>From</small>${p.slice(5)}` : p, html = h.replace(/^“/, '<span class="q">“</span>').replace(/\|/g, '<br>').replace('<b>', '<span class="hi">').replace('</b>', '</span>');
  e.innerHTML = (kind === 'ask' ? '<div class="band"></div>' : '') + `<img class="logo" src="brand/logo-full${paper ? '' : '-on-dark'}.svg" alt="Vector Edge"><h1 class="k-h1">${html}</h1>` + (t ? `<div class="k-t">${t}</div>` : '') +
    (rows ? `<div class="rows">${rows.map(([a, p]) => `<div class="k-row"><div class="k-t">${a}</div><div class="k-price">${price(p)}</div></div>`).join('')}</div>` : '') + (shot ? `<div class="shot" style="background-image:url(${shot});background-position:${at}"></div>` : '');
  if (pic) e.append(pic);
  e.insertAdjacentHTML('beforeend', `<div class="k-cap">${cap}</div>` + (kind === 'last' ? '<div class="k-foot yellow"><div class="k-say"><span class="k-phone">07348 580 359</span></div><div class="k-say">Free mockup & price<br>in 2 working days</div></div>' : ''));
  if (say) e.insertAdjacentHTML('beforeend', `<div class="k-foot"><div class="k-t">${say[0]}</div><div class="k-price">${say[1]}</div></div>`);
  return e;
};
const TOO_MANY = ['Boilers', 'Bathrooms', 'Radiators', 'Leaks and repairs', 'Landlord checks', 'Power flushing', 'Wet rooms', 'Taps and showers', 'www.kervo.co.uk', '07123 456 789'];
/* The first frame of each series, then an answer and the last frame. */
window.FRAMES = () => ({
  mistake: REEL({ h: 'What’s wrong|<b>with this van?</b>', pic: PICS.van({ phone: '07123 456 78' }) }),
  trade: REEL({ h: 'Kervo walks dogs now.|<b>Same white van</b>', pic: PICS.van({ trade: 'Dog walking' }) }),
  read: REEL({ h: 'How many lines|<b>can you read?</b>', pic: PICS.van({ lines: TOO_MANY }) }),
  line: REEL({ h: 'It starts|<b>as one line</b>', pic: PICS.cut({ done: .62 }) }),
  weed: REEL({ h: 'Leave the letters,|<b>pull off the rest</b>', pic: PICS.weed({ off: .5 }) }),
  ask: REEL({ kind: 'ask', h: '“How long|will you have|my van?”', pic: PICS.van() }),
  fit: REEL({ h: 'Peel the tape|<b>back on itself</b>', pic: PICS.shop({ tape: .5 }) }),
  price: REEL({ kind: 'price', h: 'Your design,|posted to you', rows: [['Lettering kit', 'from £49'], ['Small van or car', '£169'], ['Medium or pickup', '£189'], ['Large van', '£219'], ['Luton or box', '£259']], pic: PICS.van() }),
  solved: REEL({ h: 'Which toolbox|<b>is yours?</b>', shot: 'brand/toolbox.jpg', at: '50% 60%' }),
  year: REEL({ h: 'Mother’s Day|<b>is 7 March</b>', pic: PICS.shop({ say: ['FLOWERS', 'Mother’s Day', 'Order by 5 March'] }) }),
  answer: REEL({ h: 'The number is|one digit short', t: 'We draw it, you check it', pic: PICS.van({ phone: '07123 456 78', slot: 1 }) }),
  said: REEL({ kind: 'ask', h: '“How long|will you have|my van?”', say: ['Lettering on a van', 'An hour or two'], pic: PICS.van({ y0: 330 }) }),
  last: REEL({ kind: 'last', h: 'Send a photo|<b>of your van</b>', t: 'vectoredge.co.uk', pic: PICS.van({ y0: 330 }) })
});
/* Three stills of each move: start, middle, end. */
window.MOVES = () => ({ cut: [.05, .5, 1].map(done => PICS.cut({ done })), weed: [.82, .5, .12].map(off => PICS.weed({ off: 1 - off })), lay: [PICS.van({ show: 0 }), PICS.van({ sheet: 300 }), PICS.van({ sheet: 0 })], peel: [.86, .5, 0].map(tape => PICS.shop({ tape })) });
