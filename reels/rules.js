/* The rules in words. guide.html prints them with pictures, build-guide.js writes them to RULES.md. Numbers come from style.js. */
window.RULES = (S => {
  const t = S.time, f = S.frame, s = n => `${n} s`;
  return [
    { id: 'idea', title: 'The idea', rules: [
      ['A Brand Kit ad that moves', 'Logo, headline, label, strip, fonts and colours are the kit’s own files, copied and not redrawn.'],
      ['The vinyl does the moving', 'It is cut, weeded, laid on or peeled off. The logo and the headline stand still.'],
      ['One of each', 'One headline, one highlight, one picture, one thing to learn.'],
      ['New here, not in the kit', 'The movement, the sound, the offcut and the yellow blade.']] },
    { id: 'frame', title: 'The frame', rules: [
      ['Size', `${f.w} × ${f.h} px, ${f.fps} frames a second.`],
      ['Logo', `Top left on every frame. ${f.side} px in, ${S.logo.y} px down, ${S.logo.w} px wide.`],
      ['Headline', `Starts ${S.head.y} px down, on the same left line as the logo.`],
      ['Small title', `${S.small.y} px down, one line. Leave it out if the headline is enough.`],
      ['Picture', `From ${S.pic} px to the bottom, edge to edge.`],
      ['Words', `Between ${f.top} and ${f.bottom} px, ${f.side} px in from the sides. Instagram covers the rest.`]] },
    { id: 'words', title: 'Words', rules: [
      ['Headline', `Barlow Condensed black italic, capitals, ${S.head.max} px, two lines. A long one can go down to ${S.head.min}.`],
      ['Small title', `Barlow Condensed bold, capitals, ${S.small.size} px.`],
      ['Prices, numbers, label', 'Bebas Neue.'],
      ['Smallest words', `${S.least} px, in Barlow. The blue label keeps the kit’s own size.`],
      ['Time to read', `${t.wordPlus} second, plus ${t.word} for each word. Never less than ${t.holdMin}.`],
      ['Wording', 'The plain fact. UK English, no exclamation marks, no slogans.']] },
    { id: 'colour', title: 'Colour and highlight', rules: [
      ['Ground', 'Oxford for most reels, edge yellow for a question, paper for prices.'],
      ['Highlight', 'One yellow phrase in the headline, sticking out past the letters.'],
      ['It can move', 'When the answer is in the picture, the yellow leaves the headline and goes there.'],
      ['Prices', 'Yellow on Oxford, Oxford on paper, a small “From” in front. Only for things we post.'],
      ['Never', 'A large vector blue ground, yellow words on white, black, or a grey shadow.']] },
    { id: 'pictures', title: 'Pictures', rules: [
      ['Real places', 'The kit’s photos: the white van, the shop window, the brick wall, the meeting room, the T-shirts, the toolbox. No drawn vans, streets or people.'],
      ['Kervo', 'Every example is for Kervo, in its own logo and colours: dark navy, teal and amber. Never in ours.'],
      ['Label', '“Example design” in the kit’s blue tab, top right of the picture, for as long as the picture is there.'],
      ['Our own jobs', 'Real photos come first when there is one. Whole van or window, daylight, and the customer’s yes. No example label, and nothing drawn on top.'],
      ['Light', 'Lettering lies under the photo’s own light, so the panel and its shadows still show.'],
      ['Small pictures', 'The kit’s solid one-colour set, yellow on Oxford or Oxford on yellow.']] },
    { id: 'script', title: 'The script', rules: [
      ['Written first', 'Words on screen, what happens, and how the offcut gets into trouble. No drawing until that reads well on its own.'],
      ['It wants to be on the job', 'The offcut is the bit left over. It says nothing, so it never gets to stay.'],
      ['It causes the trouble', 'It stands in for a missing digit, asks for one more line, or pulls the tape too soon.'],
      ['We put it right', 'The way the real job is done. That is the thing people learn, and it takes the offcut off again.'],
      ['It tries again', 'On the last frame it is back, next to the job and not on it.'],
      ['The test', 'Take the offcut out. If the reel still works, it needs a new script, or no offcut.']] },
    { id: 'cast', title: 'The offcut', rules: [
      ['Who it is', 'The bit of yellow left over from a job. It hops, sticks, stretches and falls off. The lettering never does.'],
      ['Only in videos', 'And on the cover, because that is a frame of the video. Never on the website, in the Brand Kit, in ads that stand still, or on anything printed, posted or worn.'],
      ['Cut from the Brand Kit', 'The kit’s own yellow and navy, with straight cuts at the logo’s 37° and the 7° lean of the headline. Its eyes are two leaning bars. Its top stays flat and wide, however far it is pulled.'],
      ['It acts, it doesn’t talk', 'Eyes, a bend, a curl. No voice, no speech bubbles.'],
      ['Out of the way', 'Never over the headline, a phone number or a price, and never touching our logo. It can stand where something is missing.'],
      ['Not a customer’s logo', 'Kervo’s jobs keep Kervo’s own lettering.']] },
    { id: 'moves', title: 'How vinyl moves', rules: [
      ['Cut', `The blade goes round the shape and the cut line stays. ${s(t.cut)} a letter.`],
      ['Weed', `The waste rolls back over itself and the letters stay. ${s(t.weed)}, or slower in a weeding reel.`],
      ['Lay on', `The letters come in on their tape and sit flat. ${s(t.lay)}. The shadow shrinks as they land.`],
      ['Peel', `The tape comes off back on itself, slowly at first. ${s(t.peel)}.`],
      ['Never', 'Bounce, spin, shake, flash, zoom from nothing, or two things at once.']] },
    { id: 'parts', title: 'Logo, blade and strip', rules: [
      ['Logo', 'The supplied file, still and flat. No tilt, shadow or animation. Clear space is the height of the “E”.'],
      ['Blade', 'A yellow shard, only while something is being cut. The point cuts and the body follows.'],
      ['Tools', 'Any other tool comes from a photo or the kit’s small pictures. We don’t draw one.'],
      ['Strip', 'Yellow with our phone number, on the last frame only.'],
      ['Phone numbers', '07123 456 789 on Kervo’s jobs. 07348 580 359 on the strip.']] },
    { id: 'time', title: 'Time', rules: [
      ['Length', `${t.min} to ${t.max} seconds with the last frame.`],
      ['First second', 'The question is there, or the vinyl is already moving.'],
      ['New picture', 'A straight cut, or the old one peels off. The logo stays where it is.'],
      ['The answer', 'It comes on, then everything holds still until it is read.'],
      ['Last frame', `The kit’s own van ad: “Send a photo of your van”, the website and the strip. ${s(t.end)}. For a shop or a wall, change the picture and that word.`],
      ['Loop', 'The last picture leads back to the first.']] },
    { id: 'sound', title: 'Sound', rules: [
      ['What you hear', 'The workshop: blade, tear, tape, van. Each sound belongs to something on screen.'],
      ['Voice and music', 'No voice. Add music in Instagram, quieter than the sounds.'],
      ['On mute', 'It makes sense with no sound.']] },
    { id: 'series', title: 'The ten series', table: { head: ['Frame', 'Series', 'What moves', 'Length'], rows: [
      ['mistake', 'Spot the mistake', 'The yellow goes to the mistake', '10 to 14 s'],
      ['trade', 'Kervo changes trade', 'Old letters peel, new ones go on', '12 to 15 s'],
      ['read', 'Read it from there', 'The van gets further away', '8 to 15 s'],
      ['line', 'One line', 'The blade never lifts', '10 to 12 s'],
      ['weed', 'Weeding', 'The waste comes off', '6 to 8 s'],
      ['ask', 'Ask a signwriter', 'The answer strip slides in', '8 to 12 s'],
      ['fit', 'Fit it yourself', 'One step, done right', '10 to 15 s'],
      ['price', 'What it costs', 'The rows come in one by one', '6 to 10 s'],
      ['solved', 'Solved with a sticker', 'The sticker goes on', '10 to 15 s'],
      ['year', 'Through 2027', 'The date goes on the glass', '8 to 12 s']] }, rules: [] },
    { id: 'post', title: 'Posting', rules: [
      ['Cover', 'A frame of the video, the first one unless the offcut comes in later. No separate design.'],
      ['Caption', 'One plain line about the reel. Then “Send a photo, get a free mockup and price within 2 working days.” Then WhatsApp 07348 580 359.'],
      ['Hashtags', 'Three at most: the job, the trade, the place.'],
      ['Description', 'What happens in the picture, for people who can’t see it.'],
      ['Facts', 'Prices, days and care advice match the website that day.']],
      checks: ['Does it make sense on mute?', 'Is there one highlight, and is it on the point?', 'Can you read it at arm’s length?', 'Does every Kervo picture say “Example design”?', 'Is every price for something we post?', 'Is the offcut only in the video?', 'Would the reel fall apart without the offcut?', 'Would it sit next to the kit’s ads and look like one of them?'] }
  ];
})(window.STYLE);
