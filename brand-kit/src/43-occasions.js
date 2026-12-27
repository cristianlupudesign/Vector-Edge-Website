/* The words for 43a (posters) and 43b (posts and stories). One entry = one occasion.
   key: the window design in 43-seasonal-art.js ('' = the all-year one)   h: headline, one <b> = the yellow highlight
   t: the one line under the picture   p: the price that goes with it */
window.VE_OCCASIONS = [
  { key: '', name: 'all-year', h: 'Lettering for<br>your <b>shop window</b>', t: 'Your name, what you sell, your phone number', p: ['Window lettering, fitted', '£180'] },
  { key: 'now-open', name: 'now-open', h: 'Just opened?<br><b>Tell the street.</b>', t: 'Cut to the size of your glass, in your colours', p: ['Window lettering, fitted', '£180'] },
  { key: 'opening-soon', name: 'opening-soon', h: 'Still building?<br><b>Cover the glass.</b>', t: 'Printed film hides the work and says who is coming', p: ['Printed graphics, a square metre', '£55'] },
  { key: 'opening-hours', name: 'opening-hours', h: 'New opening hours<br><b>on the door</b>', t: 'Cut vinyl for the door or the window', p: ['Opening hours decal', '£75'] },
  { key: 'sale', name: 'sale', h: 'A sale people read<br><b>from over the road</b>', t: 'Up while the sale is on, then it peels off', p: ['Window lettering, fitted', '£180'] },
  { key: 'hiring', name: 'hiring', h: 'Need staff?<br><b>Ask on the window.</b>', t: 'The people walking past already live near you', p: ['Window lettering, fitted', '£180'] },
  { key: 'new-year', name: 'new-year', h: 'January sale?<br><b>Put it on the glass.</b>', t: 'Up while the sale is on, then it peels off', p: ['Window lettering, fitted', '£180'] },
  { key: 'valentines', name: 'valentines', h: 'Valentine’s<br><b>on your window</b>', t: 'For florists, restaurants, gift shops and salons', p: ['Window lettering, fitted', '£180'] },
  { key: 'mothers-day', name: 'mothers-day', h: 'Mother’s Day<br><b>on your window</b>', t: 'Flowers, cakes, lunch: say what you have inside', p: ['Window lettering, fitted', '£180'] },
  { key: 'easter', name: 'easter', h: 'Open at Easter?<br><b>Say so on the glass.</b>', t: 'Your holiday hours, big enough to read from a car', p: ['Window lettering, fitted', '£180'] },
  { key: 'summer', name: 'summer', h: 'Open late<br><b>all summer?</b>', t: 'Put your summer hours where people walk past', p: ['Window lettering, fitted', '£180'] },
  { key: 'back-to-school', name: 'back-to-school', h: 'Back to school<br><b>on your window</b>', t: 'For shoes, uniform, haircuts and eye tests', p: ['Window lettering, fitted', '£180'] },
  { key: 'halloween', name: 'halloween', h: 'Halloween for<br>your <b>shop window</b>', t: 'Up in October, peels off in November', p: ['Window lettering, fitted', '£180'] },
  { key: 'black-friday', name: 'black-friday', h: 'Black Friday<br><b>on your window</b>', t: 'Your offer in letters as tall as the glass allows', p: ['Window lettering, fitted', '£180'] },
  { key: 'christmas', name: 'christmas', h: 'Christmas for<br>your <b>shop window</b>', t: 'Up in November, peels off in January', p: ['Window lettering, fitted', '£180'] }
];
window.VE_OCC_H = (h) => h.replace('<b>', '<span class="hi">').replace('</b>', '</span>');
