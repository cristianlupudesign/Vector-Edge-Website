/* The rules in words. guide.html prints them with pictures, build-guide.js writes them to RULES.md. Numbers come from style.js. */
window.RULES = (S => {
  const t = S.time, sec = n => `${n} s`, f = S.frame;
  return [
    { id: 'idea', title: 'One idea', rules: [
      ['One material', 'The ground, the van, the road and the words are all flat pieces of vinyl. If it can’t be cut, weeded, pressed on or peeled off, it isn’t in the reel.'],
      ['One tool', 'The yellow slice of the logo is the blade. It does the cutting in every reel, then goes back into the logo.'],
      ['One point', 'One thing to see or learn. Two ideas are two reels.'],
      ['One look', 'White pieces on Oxford blue, seen straight on. The camera leans in only for cutting and weeding.']] },
    { id: 'frame', title: 'The frame', rules: [
      ['Size', `${f.w} × ${f.h} px, ${f.fps} frames a second.`],
      ['Words', `Between ${f.top} and ${f.bottom} px from the top, and ${f.side} px in from each side. Instagram puts its own buttons and text over the rest.`],
      ['Bottom third', 'Only road, waste pieces, tape or the edge.'],
      ['Left line', `Every headline, number and logo starts on the same line, ${f.side} px in.`],
      ['Pictures', 'They can run off any side, as long as the part that matters stays in the word area.']] },
    { id: 'colour', title: 'Colour', rules: [
      ['Ground', 'Always Oxford blue. No pattern, and no photo behind words.'],
      ['Yellow', 'Only for the blade, the one thing it points at, the phone number strip and the shard on the edge.'],
      ['Never', 'Yellow words on white, blue words on Oxford, black, or grey shadows. Shadows are dark Oxford.'],
      ['Real vinyl colours', 'When a reel is about a colour, the van or the swatch shows it. The ground and the words stay ours.']] },
    { id: 'words', title: 'Words', rules: [
      ['Headline', `Barlow Condensed black italic, capitals, ${S.type.headline[0]} to ${S.type.headline[1]} px. ${S.type.lines} lines at most, one headline at a time.`],
      ['Prices and numbers', `Bebas Neue, up to ${S.type.number} px. £ and number on one line.`],
      ['Small title', `Barlow Condensed bold, capitals, ${S.type.small} px.`],
      ['Smallest', `${S.type.label} px. If it doesn’t fit, use fewer words.`],
      ['Time to read', `${t.wordPlus} second, plus ${t.word} for each word. Never less than ${t.holdMin}.`],
      ['Wording', 'Plain facts, UK English. No exclamation marks. Quote marks hang outside the left line. Postcodes use the zero with a slash.']] },
    { id: 'marks', title: 'Highlight, ring and label', rules: [
      ['Highlight', 'One on screen, behind one phrase. It goes on last and sticks out past the letters on every side.'],
      ['Ring', `${S.ring} px thick, for pointing at a mistake or a detail. On white it gets an Oxford ring under it. Use a ring or a highlight, never both.`],
      ['Example label', 'On every drawn job, for as long as the job is on screen. Right side, inside the word area.'],
      ['Price', '“From” small and white, the price in yellow. Only for things we post. Fitted work says “Free mockup and price within 2 working days”.']] },
    { id: 'blade', title: 'The blade', rules: [
      ['Shape', 'The yellow slice from the logo file. Never redrawn, stretched or recoloured.'],
      ['Direction', 'The sharp end cuts and the body follows behind it, always from the right.'],
      ['Size', `${S.blade.small} px next to words, ${S.blade.medium} px on objects, ${S.blade.large} px in close-ups.`],
      ['Behaviour', 'It moves along a cut at one speed and slows for corners. It never spins, bounces or waits about. No job, no blade.'],
      ['Home', 'It drops into the gap in the logo as the end card settles.']] },
    { id: 'logo', title: 'The logo', rules: [
      ['Where', 'On the end card only. The reel itself is recognised by the look.'],
      ['Which one', 'The supplied file for dark grounds. Never typed out or redrawn.'],
      ['Size and place', `${S.logo.w} px wide, ${S.logo.x} px in, ${S.logo.y} px from the top.`],
      ['Clear space', 'The height of the “E” on every side.'],
      ['Always flat', 'It is the one thing that isn’t vinyl. No shadow, no curl, no tilt, no glow.'],
      ['The only movement', 'The blade slides into its gap. The rest of the logo stays still.']] },
    { id: 'vinyl', title: 'Vinyl', rules: [
      ['Pressed on', `A small tight shadow, ${S.shadow.pressed.y} px down.`],
      ['Lifted', `A bigger, softer shadow, ${S.shadow.lifted.y} px down. The shadow is how you see that something is loose.`],
      ['Surface', 'Flat colour. No outlines, no shine, no texture. Light only shows on a curl.'],
      ['Curl', `It rolls back over itself. ${S.curl.piece} px round for small pieces, ${S.curl.tape} px for tape. The back is pale blue.`],
      ['Waste', 'The bits that come out drop into the bottom third and stay there until the scene changes.']] },
    { id: 'tools', title: 'Tools, road and icons', rules: [
      ['Cut line', `Oxford blue on white, ${S.cutLine} px. It only shows behind the blade and goes when the waste is lifted.`],
      ['Tape', 'Pale and slightly see-through, so the letters show under it. It only ever comes off.'],
      ['Squeegee', 'Blue with a pale edge. It leans the way it moves and leaves when the stroke is done.'],
      ['Road', `One road blue strip under the wheels, with white dashes ${S.road.lane} px from the top. No kerb, trees or buildings.`],
      ['Icons', 'A tap or a paw print is cut from vinyl like everything else. Stock shapes are fine if they are solid and one colour, never line icons.']] },
    { id: 'moves', title: 'The five moves', rules: [
      ['Cut', `The blade draws round the shape. ${sec(t.cut)} for a headline.`],
      ['Weed', `The waste lifts off and leaves the shape. ${sec(t.weed)} a piece.`],
      ['Press', `The squeegee crosses once, left to right, and the shape sits flat. ${sec(t.press)} a line.`],
      ['Peel', `Tape comes off, back on itself. Slow to start, then quicker. ${sec(t.peel)}.`],
      ['Slide', `Vans and finished pieces slide in and stop. No bounce. ${sec(t.slide)}, or true speed when speed is the point.`],
      ['Never', 'Fade, pop, zoom in from nothing, spin, shake or flash.']] },
    { id: 'time', title: 'Time', rules: [
      ['Length', `${t.min} to ${t.max} seconds, end card included.`],
      ['First second', 'Something is already being cut, or the question is already there. No logo first.'],
      ['One thing moves', 'Never two things to watch at once.'],
      ['The point', 'The yellow goes on when the answer comes, then everything holds still so it can be read.'],
      ['The loop', 'The last picture leads back into the first.']] },
    { id: 'van', title: 'The van', rules: [
      ['Drawing', 'Our own plain van in flat white and blues. No maker’s badge, a blank number plate.'],
      ['Lettering', 'Name, trade, number. It stays clear of the door line, the handle and the wheels.'],
      ['Number', 'The widest thing on the van.'],
      ['Paint', 'White. A dark or coloured van only when the reel is about it, on a pale blue panel so it stands out.'],
      ['Moving', 'It stands on the road and drives left to right. The wheels turn, the body doesn’t bounce.'],
      ['Both sides', 'Words always read the right way. Never flip the picture.']] },
    { id: 'people', title: 'Kervo and people', rules: [
      ['Kervo', 'Our made-up business and the person who runs it. Blue cap, white top, a new trade each time.'],
      ['People', 'Flat shapes, pale blue skin, no face. They could be anyone.'],
      ['Props', 'One thing in the hand says the trade: a wrench, a loaf, a lead.'],
      ['Size', `True to scale. A person is ${S.person} cm, the van is ${S.van.height} cm high and ${S.van.length} cm long.`],
      ['Phone number', '07123 456 789 on Kervo’s jobs. Our own number only on the end card.'],
      ['No hands', 'Tools move by themselves. Nobody holds the blade or the squeegee.']] },
    { id: 'things', title: 'Things we letter', rules: [
      ['Same drawing', 'Flat, straight on, five colours at most, no outlines.'],
      ['Same sign', 'Kervo’s name goes on everything, so the lettering is what changes.'],
      ['Detail', 'Only what tells you what it is: eyelets on a banner, a sill under a window.'],
      ['Size', 'True to each other in one scene. Real product sizes only.'],
      ['Real photos', 'A photo of a real job fills the frame straight on, with no filter and no example label. Only with the customer’s yes.']] },
    { id: 'camera', title: 'Camera and scene change', rules: [
      ['Straight on', 'For everything with words in it.'],
      ['Leaning in', `Only for cutting and weeding. ${S.camera.tilt}° back, ${S.camera.turn}° round, ${S.camera.zoom} times closer. It takes ${sec(t.lean)}.`],
      ['Scene change', `The blue edge crosses from right to left with the yellow shard in front, at the logo’s angle. ${sec(t.change)}.`],
      ['How many', 'Three scenes at most, then the end card.']] },
    { id: 'sound', title: 'Sound', rules: [
      ['On every reel', 'Sounds of the workshop, each one tied to something you can see.'],
      ['Voice and music', 'No voice. Music can be added in Instagram, quieter than the sounds.'],
      ['On mute', 'Every reel has to make sense with no sound.'],
      ['Never', 'Whooshes, dings, sirens or a robot voice.']],
      table: { head: ['Sound', 'When', 'What it’s like'], rows: [['Blade', 'Cutting', 'A thin buzz, higher on the corners'], ['Weed', 'A piece comes out', 'One short dry tear'], ['Squeegee', 'Pressing on', 'A soft rub, as long as the stroke'], ['Tape', 'Peeling off', 'A long pull that speeds up'], ['Van', 'Driving past', 'A low hum, left ear to right ear'], ['Click', 'The blade goes home', 'One small click, the last sound']] } },
    { id: 'ends', title: 'Start and end', rules: [
      ['Start', 'The first picture works as a still: a job half done, or a question.'],
      ['Cover', 'A frame from the reel with its headline on. No separate design.'],
      ['End card', 'Logo, free mockup line, phone number, website. Same place, same words, every time.'],
      ['How it arrives', `The tape peels off to show it, then the blade clicks into the logo. ${sec(t.end)} in all. It never changes, so it needs less time than new words.`],
      ['Nothing extra', 'No “follow for more”, no prices, no discounts.']] },
    { id: 'series', title: 'The ten series', table: { head: ['Series', 'First picture', 'Main move', 'What goes yellow', 'Length'], rows: [
      ['Spot the mistake', 'A finished job and “What’s wrong here?”', 'Press', 'The ring', '10 to 12 s'],
      ['Kervo changes trade', 'Kervo beside a plain van', 'Peel, press', 'One line about the layout', '12 to 15 s'],
      ['Read it from there', 'Something small and far off', 'Slide', 'The question', '8 to 10 s'],
      ['One line', 'The blade, already drawing', 'Cut', 'The blade alone', '10 to 12 s'],
      ['Weeding', 'A close-up, half weeded', 'Weed', 'The blade alone', '6 to 8 s'],
      ['Ask a signwriter', 'The question in quote marks', 'Cut, press', 'The answer', '8 to 12 s'],
      ['Fit it yourself', 'The step going wrong', 'Press, peel', 'The one thing to do', '10 to 15 s'],
      ['What it costs', 'The thing, small', 'Slide', 'The price', '6 to 10 s'],
      ['Solved with a sticker', 'The problem, no words', 'Press', 'The sticker', '10 to 15 s'],
      ['Through 2027', 'The date', 'Cut, press', 'The date', '8 to 12 s']] }, rules: [] },
    { id: 'post', title: 'Posting', rules: [
      ['Caption', 'One plain line about the reel. Then “Send a photo, get a free mockup and price within 2 working days.” Then WhatsApp 07348 580 359.'],
      ['Hashtags', 'Three at most: the job, the trade, the place.'],
      ['Description', 'Say what happens in the picture, for people who can’t see it.'],
      ['Facts', 'Prices, days and care advice match the website on the day it goes out.']],
      checks: ['Does it make sense on mute?', 'Is there one point, and is it the yellow one?', 'Can you read every word on a phone at arm’s length?', 'Is every drawn job marked “Example design”?', 'Is every price for something we post?', 'Does the end lead back to the start?'] }
  ];
})(window.STYLE);
