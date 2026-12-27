/* The words for 43a (posters) and 43b (posts and stories). One entry = one occasion.
   key: the window design in 43-seasonal-art.js ('' = the all-year one)   h: headline, one <b> = the yellow highlight
   t: the one line under the picture   p: the price that goes with it */
window.VE_OCCASIONS = [
  { key: '', name: 'all-year', h: 'Your trade, written<br><b>across the glass</b>', t: 'Send a photo of the front and see it drawn on first', p: ['Window lettering, fitted', '£180'] },
  { key: 'now-open', name: 'now-open', h: 'The paper is down.<br><b>Say you’re open.</b>', t: 'Cut to the size of your glass, in your colours', p: ['Window lettering, fitted', '£180'] },
  { key: 'opening-soon', name: 'opening-soon', h: 'Your name is up<br><b>before the shelves</b>', t: 'Printed film hides the work and says who is coming', p: ['Printed graphics, a square metre', '£55'] },
  { key: 'opening-hours', name: 'opening-hours', h: 'The taped-up sheet<br><b>can come down</b>', t: 'Your hours in cut vinyl, for the door or the window', p: ['Opening hours decal', '£75'] },
  { key: 'sale', name: 'sale', h: 'A sale people read<br><b>from over the road</b>', t: 'Up while the sale is on, then it peels off', p: ['Window lettering, fitted', '£180'] },
  { key: 'hiring', name: 'hiring', h: 'Your next hire<br><b>may live upstairs</b>', t: 'The people walking past already live near you', p: ['Window lettering, fitted', '£180'] },
  { key: 'new-year', name: 'new-year', h: 'Get December<br><b>off the shelves</b>', t: 'January sale lettering that peels off after', p: ['Window lettering, fitted', '£180'] },
  { key: 'valentines', name: 'valentines', h: 'For the ones who<br><b>forgot until today</b>', t: 'For florists, restaurants, gift shops and salons', p: ['Window lettering, fitted', '£180'] },
  { key: 'mothers-day', name: 'mothers-day', h: 'Everyone needs<br><b>flowers by Sunday</b>', t: 'Flowers, cakes, lunch: say what you have inside', p: ['Window lettering, fitted', '£180'] },
  { key: 'easter', name: 'easter', h: 'Four days guessing<br><b>which shop is open</b>', t: 'Your holiday hours, big enough to read from a car', p: ['Window lettering, fitted', '£180'] },
  { key: 'summer', name: 'summer', h: 'Nobody knows you<br><b>stay open till eight</b>', t: 'Put your summer hours where people walk past', p: ['Window lettering, fitted', '£180'] },
  { key: 'back-to-school', name: 'back-to-school', h: 'Every child needs<br><b>shoes this week</b>', t: 'For shoes, uniform, haircuts and eye tests', p: ['Window lettering, fitted', '£180'] },
  { key: 'halloween', name: 'halloween', h: 'Pumpkins that<br><b>don’t go soft</b>', t: 'Up in October, peels off in November', p: ['Window lettering, fitted', '£180'] },
  { key: 'black-friday', name: 'black-friday', h: 'The 20% belongs<br><b>on the glass</b>', t: 'Your offer in letters as tall as the glass allows', p: ['Window lettering, fitted', '£180'] },
  { key: 'christmas', name: 'christmas', h: 'No spray snow<br><b>to scrape off</b>', t: 'Up in November, peels off in January', p: ['Window lettering, fitted', '£180'] }
];
window.VE_OCC_H = (h) => h.replace('<b>', '<span class="hi">').replace('</b>', '</span>');
