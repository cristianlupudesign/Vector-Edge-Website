# lamina skins — brand and design guide

lamina makes original-art vinyl skins for specific devices, printed to order in West London. This guide covers how the brand looks and sounds, and the strategy behind the new store: what it sells, how pages are built to sell, and how it gets found in Google and AI assistants.

**Positioning line:** Original-art device skins, printed to order in West London for your exact model. Fits, or we reprint it.

> **Working name.** "lamina skins" is the working name until the UK trademark, domain and social-handle checks are done. If the name changes, the colours, type, layout and strategy here stay; only the wordmark and name in copy change.

## Who it's for

Design-literate owners of one specific device who want it to look like nobody else's, and who don't want a bulky case. The first audiences to win are owners of devices the big brands under-serve: e-readers (Kindle, Kobo, BOOX), cameras and drones (Fujifilm, DJI) and handhelds (Steam Deck, ROG Ally). Phones are the volume.

We stay out of three places: cheap photo-upload skins, licensed fandom designs, and discount-led urgency.

## Principles

1. **The device comes first.** Every page answers "will this fit my exact model?" before it asks for money. Model numbers are shown, not hidden.
2. **The art carries the colour.** The interface is bone, graphite and one moss action colour, so the six designs read true.
3. **Facts are the brand.** Millimetres, model numbers, working days and pounds. Specific beats clever.
4. **Plain words in the shop, biology in the stories.** Buttons and menus say Device, Design, Coverage, Finish, Cart. The natural-history language lives in design stories and packaging.
5. **Proof before persuasion.** Real photos, a real delivery date, a reprint promise. No countdown timers, no fake stock levels.

## Visual foundations

**Colour.** `surface` (pale bone) is the page, `surface-raised` (white) holds cards and the buy box, `bone` tints panels and sits behind product renders. Text is `ink` and `ink-muted`. `moss`, taken from the mark, is the only action colour: primary buttons, links, selected options. Use it once per view for the main action. `spark` (the mark's teal dot) is a highlight for tiny things, never text on light backgrounds. `blueprint` and `cut` belong to fit diagrams and packaging only: blueprint draws the device and its dimensions, `cut` draws the dashed contour-cut line. `warn` and `error` are for states.

**Type.** Two families. Fraunces (display) for page titles, product titles and design names. IBM Plex Sans for everything else, with tabular figures for prices, model numbers and millimetres. Never use Fraunces for buttons, prices or labels. Load both from Google Fonts with `font-display: swap`, two weights each at most.

**Layout.** A 12-column grid, 1200px max content width, `space-6` side gutter on desktop and `space-4` on mobile. Sections are separated by `space-7` (desktop) or `space-6` (mobile). Cards use `radius-lg` and a 1px `line` border. Borders, not shadows; `shadow-float` is only for things that float (sticky cart bar, drawers, search results).

**Imagery.** See the Photography and imagery section. Main product images are clean renders on `bone` with no text on them.

**Iconography.** Thin line icons (1.5px stroke at 24px) in `ink`, drawn on a 24px grid with round caps: truck, printer, ruler, refresh (reprint), shield, chat. No filled icons, no emoji, no illustrations of people.

**The mark.** A hexagon (a cell, a plate) in bone with a graphite outline, an organic moss form inside and a teal spark. It's in Assets › Logos. It is full-colour; on dark backgrounds it keeps its bone fill. The wordmark is lowercase "lamina" set in Fraunces 600 with "skins" beside it in IBM Plex Sans 500, `ink-muted`. Always pair the name with "skins" so search engines and AI assistants know what the brand is.

**Motion.** Quick and functional: 150–200ms ease-out on hover and option changes, a 250ms slide for the cart drawer. Nothing animates on page load. Respect reduced motion.

**Accessibility.** Text meets 4.5:1 on its background in both themes. Selected states use a border and a check, not colour alone. Every option button is a real button or radio. Focus is a 2px `focus` ring with a 2px offset.

## Using this system

Colours are semantic tokens with a light and a dark theme. Each colour's note says which backgrounds it is legible on. Text on a moss fill is `on-moss`. The components below are reference layouts in plain HTML and CSS (`components/bundle.css`, class prefix `lm-`) for building the Shopify theme on Horizon; there is no JavaScript bundle.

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
