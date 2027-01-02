# Vector Edge brand kit: notes for Claude Code

Print, sticker, workwear, vehicle and signage designs for Vector Edge (mobile cut-vinyl signwriting,
Ruislip, West London). Everything is HTML/SVG source rendered to print files with Playwright.

## How it works
- `src/NN-*.html` — one design per file. Each links `../assets/shared.css` and declares its output:
  - `<meta name="ve:kind" content="print">` + `<meta name="ve:page" content="91mm 61mm">` → `print/NN-*.pdf` (page size includes 3 mm bleed where the design runs to the edge)
  - `<meta name="ve:kind" content="image">` (+ `ve:scale`, `ve:transparent`) → `artwork/*.png` (3.125 = 300 dpi)
  - every `.page` element is one page; previews go to `previews/`. `<meta name="ve:previews" content="none">` when the pictures are their own previews, `content="800 name name"` for only the pages with those `data-name`s.
  - a piece that measures its words first sets `window.VE_READY` (a promise); `build.js` waits for it.
- Build: `node build.js` (all) or `node build.js 23-` (files whose name contains the term). Needs Node + `npm i playwright` + `npx playwright install chromium`.
- Catalogue page: `python3 tools/catalogue/make_catalogue.py` → `catalogue-build/vector-edge-brand-kit.html` (reads `manifest/*.json`; needs Pillow). "Use now" comes first: `"now": 1, 2, 3 …` in the manifest puts a piece there, in that order. Everything else is below "Later", on ten shelves: `group` in the manifest, their order in `ORDER`. Nothing is deleted to get there. A piece is a white card: title and size, up to four pictures, then its files; more than three files and the notes are folded. Yellow Save buttons, straight. A file's shown name: `"print/x.pdf|Name"`. Many pictures in groups: `sets` (a fold per group, Save under every picture and one for all of them as a ZIP, `save_as` = how the saved names begin). The page on claude.ai can hold 512 files (`catalogue-build/files.json` has the count), so a group is one JSON file that the page opens with its fold: use `sets` for any new pile of pictures.
- Print-and-cut sheets: page 1 artwork (1.5 mm bleed per sticker), next page magenta (#FF00FF) kiss-cut lines in the same positions. The round box stickers have the line in the same file instead, as the spot colour CutContour.

## Brand rules
- Colours: blue `#0057FF`, deep blue `#0040BD` (depth on large blue areas, never the logo), yellow `#E5E521`, Oxford blue `#00205C` (`--ve-oxford`: every dark ground, headline and text; owner's choice, 27 Dec 2026, same as the website), paper `#F7F7F5`. Charcoal `#2B2B2B` is for one-ink printing only (`<body class="one-ink">`), one-colour vinyl and garments. Never pure black, except on the label printer (39a page 2, 56): it prints dots, so a grey comes out speckled. There solid `#000` and `assets/logo-full-thermal.svg`. Tints and shadows come from Oxford.
- No blue words on dark grounds, no yellow words on white or paper.
- The owner's rule: any change to the look goes on both this kit and the website (theme "VE UPGRADE 2026-12-23"). `src/09-brand-guidelines.html` holds the website's measured sizes and parts, the print parts, the wording rules and the owner's 17 design rules.
- One look (27 Dec 2026): build every piece from the `k-` parts at the end of `assets/shared.css`. Fronts: Oxford, logo top left, `.k-h1` with one `.hi`, picture, yellow `.k-foot`. Reading sides: paper, `.k-row`, `.k-card`/`.k-step`, one `.k-foot`. Forms: white, `.k-top`, `.k-f` boxes, `.k-edge`. Deep blue is for panels and strips on Oxford; vector blue is never a large ground (the old `deep` class is kept only for older artwork).
- Buttons (owner's rule, 27 and 31 Dec 2026, website and kit): slightly rounded corners (8 px on the website, `.35em` in `.k-btn`), never pills; always a solid fill, never only an outline and words. On phones the main button and the bar at the bottom are 60 px high, about 1 cm. Rounded means you can press it: buttons, choice tiles, plus and minus, upload boxes. Cards, pictures, labels and boxes to type in stay straight. First button yellow (vector blue on paper), second `.k-btn.second` deep blue on Oxford, Oxford on deep blue, `#D1DBEE` with Oxford words on paper.
- Look and words (owner, 27 Dec 2026: "I like the copyright as there is less text but I prefer the look from before"; they mean the wording), website and kit. The look: boxes and thin lines, yellow prices on Oxford, the blue and yellow label on a picture, yellow small pictures on an Oxford square. The words: short, each thing said once. A card is a picture, a name, a price and at most one line; the whole card is the link, so no "View" or "Design yours" under it; what is true of every card is said once, above them; "included" is a tick; what isn't needed at once is folded. A plainer look without the boxes was tried the same day and taken back.
- Getting found (31 Dec 2026), website and kit: the rules for page titles, descriptions, headings, picture text and picture names are on the "Getting found" page of `src/09-brand-guidelines.html`. One name for one thing: the product names are the ones on the website's "All designers" page (`ved_name` in the theme's `snippets/ve-seo-copy.liquid`), also in print. `digital/listings.json` holds where to sign up for free and the texts to paste there (shown on the Brand Kit page under "Free listings"); when a fact changes (what we do, areas, hours, phone), change it there too. In listings: Ruislip or HA4, never the full postcode or street; no fitting price; no town, slogan or offer in the business name. A review request is the same for every customer and doesn't tell them what to write.
- Not used any more: tracked labels above headings, offset shadows, coloured bars down the left of a box, the edge in any corner but bottom right, "01 02 03" on things without an order. Prices are Oxford on paper, yellow on Oxford. Smallest text 7.5 pt for customers, 7 pt on labels and sheets.
- Type: Barlow Condensed (headlines in 900 italic capitals: use `var(--ve-head)`; small titles 700, short lines), Bebas Neue (prices, phone numbers, buttons, small labels: `var(--ve-display)`), Barlow (reading text). Only these three, on everything. Yellow highlight behind a word: class `hi`. Fonts are local in `assets/fonts/`.
- Motif: the edge (`.k-edge`), blue slab with a half-height yellow shard, bottom right, or as a picture caption (`.k-cap`). Logos: `assets/logo-*.svg` (traced from the website PNG).
- Voice: short, direct, UK English. No slogans or stock sales phrases: say the plain thing about this van or window. "Your van, your window, your door. Make them sell." only as a front headline. Lines to use and not to use are on the "How we sound" page of `src/09-brand-guidelines.html`; what customers need to know before they order is on the page before it. Real facts only: 07348 580 359 · support@vectoredge.co.uk · vectoredge.co.uk · @vectoredge.co.uk · Ruislip, West London · HA4 · Mon–Fri 9–5:30, Sat 9–1. Not VAT registered, so nothing says "+ VAT". Fitting is paid work: never "free fitting". No wraps (cut vinyl only). Don't invent prices, offers, awards, staff names or years.
- QR codes on what we hand out open WhatsApp with a message that names the piece ("Hi, I have your van leaflet. I'd like a price for my van."), so you know what brought them. List and check: `python3 tools/whatsapp_codes.py` (writes `assets/qr/whatsapp-*.svg` and reads every code back; needs segno and zxing-cpp). Say next to the code what it does.
- Review QR codes point at `vectoredge.co.uk/pages/review` (live, forwards to Google). Never filter unhappy customers away from the public review links.
- Keep facts in step with the website's newest version, the unpublished theme "VE UPGRADE 2026-12-23" (the live site still shows older prices and care figures until it is published): prices from `/pages/prices`, fitting and care wording from `/pages/guides` (cards 35, 38, 39c, 39d, 40, 41a). The owner’s rules of 28 Dec 2026: everything made of vinyl waits a week for its first wash, then a jet wash from about 50 cm, never at an edge (printed clothing waits 24 hours); prices only on things that are posted, so anything we fit says “Free mockup and price within 2 working days” and never a fitting, travel or fitted price; on a quote, one total with no figure for the fitting; no chevron kits, chevrons only with a fitting job by quote. Agreed on 27 Dec 2026: about 5 years outdoors in black or white, 4 in most colours; cut vinyl decals from £6.50; the workwear print method isn't named on customer pieces.
- Agreed on 28 Dec 2026, word for word on every piece (short form of all of it: `src/09b-daily-guide.html`; a change goes there, in the guidelines and on the website the same day):
  - Promise: "Free mockup and price within 2 working days". Never hours.
  - Free fix: "If a letter lifts in the first 6 months, we come back and fix it free". The rules are on 05 (back), 35 and 40. Never "lifetime" or "guarantee".
  - Deposit: "Deposit to book (30% or £150, whichever is higher)", once the mockup is approved. £150 or less is paid in full. Back if they cancel before we cut. The balance is due on the day of fitting.
  - West London is HA, UB, TW, WD, W3 to W14, SL0 to SL3. Anywhere else: "Ask us for a quote".
  - Fitted work: "Designed, made and fitted by us". Posted things and workwear: "Designed and made by us". Kits: "you fit it yourself". Say nothing about insurance.
  - Every order gets a proof before anything is made. The balance: by card (a Shopify invoice link) or bank transfer.
  - Say "outdoor vinyl", never "cast vinyl". Machine widths for every size we offer: print 130 cm, laminate 74 cm, cut 58 cm (one side has to fit).
  - Recommending us: a £25 voucher when someone they send us books and pays for a fitted job, valid 12 months. Never offer anything for a review, and never put a "call us first" line next to a review link.
  - Prices of posted things (owner, 31 Dec 2026: "Don't use the pack prices just singles with discounted prices when bought in more pieces"): the price for one piece, then what each costs when more are bought ("£35, 10 at £14.90 each"), as on the website. Never "pack of 10" and never only the total for ten. No magnets for driving schools: their page sells roof sign panels.
  - A picture that isn't our own finished job has "Example" on it. The window and office glass ads wait for a real photo.
- From the owner's notes on the product audit (1 Jan 2027), same words as the website's newest version:
  - Anything for a vehicle: "Before we make anything, we contact you with the final mockup: your design on your vehicle, to its real size. We start once you say yes." Every other order: "We email you a proof before we make anything."
  - Van kits: "Lettering kit, any vehicle" £49 (name, phone and website), then "Your design" by the size of the vehicle. In a short list: "Van kits, posted, from £49".
  - Signs that stand: pavement signs and A-boards from £149, signs on posts from £115, roll-up banner with stand and case £69. Design work has a price and is sent by email, so there is no delivery: logo redraw from £35, logo design £195, print and stationery from £55, website from £595. Change a price on both sides.
  - Delivery (owner, 2 Jan 2027: "free delivery after 120, always 5.99 before that on any product"): "UK delivery £5.99, free from £120". So a £49, £99 or £119 van kit on its own pays £5.99.
  - Hoardings: letters cut from vinyl, measured and fitted by us on boards that are up, painted and perfectly smooth. By quote, no printed panels, no boards, nothing posted.
  - Reflective film: at the back only red may reflect, at the front never red.
  - Customers' own garments: photos first, then our yes with the address. The address is never on the website or in a piece; the message has [address].
  - Not offered any more: boiler and service stickers, schedule and rota signs.

## Owner's name and address
- This repo is public. The name and address live only in `assets/private/owner.js` (git-ignored). Pieces that need them load `assets/owner.js` and mark the spot: `data-owner="name|address|town|line"`, `data-fit="50"` = one line, no wider than 50 mm.
- `build.js` then builds the piece twice: with [placeholders] into the kit, and filled in into `private/` (git-ignored). Never commit, serve or preview the filled-in version. The owner gets it as a file.
- Same rule for photos of customers' vans: `assets/own/`, `digital/private/`.

## Digital versions
- `src/53-phone-cards.html` (pictures for WhatsApp, email, Instagram), `src/54-email-banners.html`, `src/51-*` and `src/52-*` (ads for Meta and Google), `src/43*` (a set for every occasion).
- Ads: `node tools/ads.js scenes` (only when the example scenes change), then `node build.js 43 51- 52-`, then `node tools/ads.js private export words`. Edit the ad words in `src/ads/words.js`.
- `python3 tools/make_digital.py` after a build: trimmed PDFs in `digital/send/`, PDFs to type in in `digital/fill-in/`. `digital/messages.json` holds messages to copy, `digital/listings.json` the texts for free listings, `digital/ads/ad-words.json` the words for the ads.
- A new customer piece gets a digital version too (owner's wish, 27 Dec 2026).

## Round box stickers (55) and instruction QR labels (56)
- 55, 55a, 55b: 105 round stickers, 127 mm, one for every delivery box. The list and the drawing are in `src/55-box-stickers.js` (six looks; handling words round the edge; `print: 1` = no picture to send). Words and looks come from the set the owner made in December 2026; designs they took out then stay out. `node build.js 55`, then `python3 tools/box_stickers.py` (one PDF per sheet, CutContour line on its own layer, bookmarks).
- 56, 56b: labels for the label printer (A6 and 100 × 150 mm, six on a sheet) and pictures to send. Each code opens its part of `/pages/guides`: the names after the `#` must match the ids in the theme's `sections/ve-guides.liquid`. List in `src/56-guide-labels.js`; after a change to a link `python3 tools/guide_codes.py`, then `node build.js 56`. Owner's rule: no cut lines to see, only small marks where the cuts cross.
- One customer's own guide is only for people with its exact link (owner's rule). Its labels: `python3 tools/guide_codes.py own <link> "Name=part" ...`, which writes only to `private/`. Never put the link or the customer's name in the kit, on the Brand Kit page or in this repo.
- A module of a printed code is 0.75 mm (six dots at 203 dpi), so the label is printed at 100%.

## Van proofs (57a, 57b)
- 57a is the A4 dash proof, 57b the fitting proof, one 2206 × 325 mm strip at 1:10, printed on vinyl (the owner asked for this shape, not a flat sheet). Page 1 example, page 2 blank. The van is photo-real: four pictures of one large van, made from the Magnific PSDs in `assets/STOCK.md` with `tools/proof_vans.py` (git-ignored). Our lettering and the numbered pieces are in `src/57-proof.js`, which measures sizes and places from the drawing: change the drawing, not the numbers. Lettering stays off creases, handles, rails and door gaps.
- They are prints of an approved design. The customer's approval stays on page 2 of 40.
- The two PDFs hold the stock van pictures at full size, so they are git-ignored. To get them back: build again with the pictures, or save `f/57a-dash-proof.pdf` and `f/57b-fitting-proof.pdf` from the Brand Kit page into `print/` before making the catalogue.
- A filled-in proof for a customer shows their business, so keep it out of this public repo.

## Streetwear
- Heat-transfer vinyl film only (owner's choice, 27 Dec 2026): flat colours, no more than three films, one cut file per film in `artwork/cut/`. All made by `tools/gen_streetwear.py`.

## Door magnets
- `src/23-magnetic-door-sign.html` is the one that stays. The other ideas were removed on 27 Dec 2026 and are in the git history.

## Stock pictures (Magnific)
- `assets/stock/` holds the stock files and is git-ignored: the licence allows them in our own finished pieces, not passing the files on. This repo is public. `assets/STOCK.md` lists every file with its link, so it can be downloaded again.
- Small pictures: `<script src="../assets/stock/icons.js">`, then `VE_ICON('squeegee')`. One set, one flat colour: yellow on Oxford, Oxford on yellow or white. Used in 30, 35, 38, 39b and on the website's fitting guides. Hazard signs on bottles stay the standard ones in `assets/ghs/`.
- Shop window photo: `VE_SEASON.shopfront(el, { xmas })` in `src/43-seasonal-art.js`, used in 43a, 43b (occasions in `src/43-occasions.js`) and 46. Always captioned "Example design".
- Without the stock files `build.js` leaves those pieces as they are and says so.
- Nothing we sell may have a stock picture as its main part.

## Still to do (owner)
- Bank details on the invoice, a photo for the badge, job photos (flyer, leaflet, social, posters).
- Measure the real doors and toolbox before cutting.
