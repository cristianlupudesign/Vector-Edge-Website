# lamina skins — brand and design guide

lamina makes original-art vinyl skins for specific devices, printed to order in West London. This guide covers how the brand looks and sounds, and the strategy behind the new store: what it sells, how pages are built to sell, and how it gets found in Google and AI assistants.

**Positioning line:** Original-art device skins, printed to order in West London for your exact model. Fits, or we reprint it.

> **Working name.** "lamina skins" is the working name until the UK trademark, domain and social-handle checks are done. If the name changes, the colours, type, signatures and strategy stay; only the wordmark and the name in copy change.

## Who it's for

Design-literate owners of one specific device who want it to look like nobody else's, and who don't want a bulky case. The first audiences to win are owners of devices the big brands under-serve: e-readers (Kindle, Kobo, BOOX), cameras and drones (Fujifilm, DJI) and handhelds (Steam Deck, ROG Ally). Phones are the volume.

We stay out of three places: cheap photo-upload skins, licensed fandom designs, and discount-led urgency.

## The idea: a natural-history collection, made in a print room

lamina's designs are **specimens**, catalogued SP-01 to SP-06 and released in numbered **Series**. Every skin is **measured, printed and cut** for one exact device. The brand looks like where those two worlds meet: a museum collection drawer and a print room. Nature gives it warmth and story. The print room gives it precision and proof. Everything distinctive about lamina comes from those two sources, and nothing is borrowed from generic tech or generic "eco".

## Principles

1. **The device comes first.** Every page answers "will this fit my exact model?" before it asks for money. Model numbers are shown, not hidden.
2. **The art carries the colour.** The interface is bone, graphite and one moss action colour, so the six designs read true.
3. **Facts are the brand.** Millimetres, model numbers, working days and pounds, set in mono. Specific beats clever.
4. **Plain words in the shop, natural history in the stories.** Buttons and menus say Device, Design, Coverage, Finish, Cart. The specimen language lives in tags, design stories and packaging.
5. **Proof before persuasion.** Real photos, a real delivery date, a reprint promise. No countdown timers, no fake stock levels.

## The six signatures

These are what make a lamina page recognisable with the logo covered. Use them consistently and nowhere else.

1. **Specimen tags.** Every design has a catalogue number (SP-03 · CELL), set in uppercase IBM Plex Mono behind a small hexagon "punch hole". Tags sit above product titles, on cards, plates, cart lines, packing slips and the design card in the box.
2. **Crop marks.** Product images, specimen plates and gallery frames sit inside print-room corner marks, so a grid of products reads like a proof sheet.
3. **Dimension rules.** The device's real width is ruled under the main product image in blueprint ("71.9 mm"), and fit diagrams carry every measurement. The precision is visible.
4. **The cut line.** The dashed contour-cut path in the cut colour traces the hero render on product pages, closes every page above the footer (with scissors) and runs around the packaging. It is a graphic: never an error, a selection or a focus state.
5. **Hexagon cells.** The mark's hexagon is the unit of the system: design swatches, the rating, list bullets, the Series badge, the free-delivery marker and the dot on the i of the wordmark. One shape, everywhere, small.
6. **Mono facts.** Anything that can be measured or looked up (model numbers, mm, SKUs, specimen numbers, delivery totals) is set in IBM Plex Mono. Everything people read for meaning is in IBM Plex Sans; names and big statements are in Fraunces.

## Visual foundations

**Colour.** `surface` (pale bone) is the page, `surface-raised` (white) holds cards and the buy box, `bone` tints panels and sits behind product renders. Text is `ink` and `ink-muted`. `moss`, taken from the mark, is the only action colour: primary buttons, links and selected options, used once per view for the main action. `line` draws card edges and dividers; `line-strong` draws anything you can type in or tap (3:1 contrast). `spark` is the mark's teal: tiny highlights only, with `on-spark` text on it. `blueprint` and `cut` belong to fit diagrams, dimension rules, the cut line and packaging. `warn` and `error` are for states. Each token's note says which backgrounds it is legible on, and every text pairing meets 4.5:1 in both themes.

**Type.** Three families, each with one job. **Fraunces** in its soft cut (SOFT 50, WONK 1) for page titles, product titles, design names and the guarantee: a natural-history serif with a slight organic wobble. **IBM Plex Sans** for everything people read or tap. **IBM Plex Mono** for facts and specimen labels. Never use Fraunces for buttons, prices or labels. All three load from Google Fonts with `font-display: swap`. The Mobile type group gives display sizes for screens under 600px.

**Layout.** A 12-column grid, 1200px max content width, `space-6` side gutter on desktop and `space-4` on mobile. Sections are separated by `space-7` (desktop) or `space-6` (mobile). Cards use `radius-lg` and a 1px `line` border. Borders, not shadows: `shadow-float` is only for things that float (cart drawer, sticky bar, device-finder results).

**Imagery.** See Photography and imagery. Main product images are clean renders on `bone` with no text on them, framed by crop marks in the theme (never baked into the image).

**Iconography.** Thin line icons (1.5px stroke at 24px, round caps) drawn on a 24px grid, in Assets › Icons. Inlined with `stroke="currentColor"`. No filled icons, no emoji, no illustrations of people.

**The mark and wordmark.** The mark is a hexagon (a cell, a specimen plate) in bone with a graphite outline, an organic moss form inside and a teal spark. The wordmark is lowercase "lamina" in soft Fraunces 600 whose i is dotted with a small hexagon (moss on light, spark on dark: the `wordmark-dot` token), followed by "skins" in IBM Plex Mono, ink-muted. Always pair the name with "skins" so people, search engines and AI assistants know what the brand is. Files in Assets › Logos: the full-colour mark, the lockup (light and reversed), the wordmark, a one-colour mark for foil, emboss and the skin liner, and the favicon. In the theme, inline the lockup so its text takes `ink` and the dot takes `wordmark-dot`.

**Motion.** Quick and functional: 150–200ms ease-out on hover and option changes, a 250ms slide for the cart drawer and sticky bar. Nothing animates on page load. Respect reduced motion.

**Accessibility.** Text meets 4.5:1 and control borders 3:1 on their backgrounds in both themes. Selected states use a ring and a check, not colour alone. Every option is a real button or radio with a text label (swatches are labelled "SP-03 Cell"). Focus is a 2px `focus` ring with a 2px offset. Fit diagrams carry their dimensions in words.

## Using this system

Colours are semantic tokens with a light and a dark theme. Text on a moss fill is `on-moss`; on a spark fill, `on-spark`. The components are reference layouts in plain HTML and CSS (`components/bundle.css`, class prefix `lm-`) for building the Shopify theme on Horizon; there is no JavaScript bundle. The Pages group holds a full product page assembled from the parts.

## In this guide

- **Voice and copy:** how lamina writes, with do and don't examples.
- **Photography and imagery:** the three image types and their specifications.
- **Pages and layout:** the site map and the anatomy of each page type.
- **Offer and pricing:** what lamina sells and for how much.
- **Conversion:** how pages turn visitors into buyers.
- **SEO:** how the store ranks in Google.
- **AI discoverability:** how the store gets recommended by ChatGPT, Gemini, Copilot and Perplexity.
- **Content and community:** guides, video, Reddit, press and reviews.
- **Packaging and unboxing.**
- **Roadmap and open decisions.**
- **Product copy template:** the fill-in pattern for all 97 device pages.
- **Email flows:** the six automatic emails, written out.
- **Targets:** what good looks like at each phase.
