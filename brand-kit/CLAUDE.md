# Vector Edge brand kit: notes for Claude Code

Print, sticker, workwear, vehicle and signage designs for Vector Edge (mobile cut-vinyl signwriting,
Ruislip, West London). Everything is HTML/SVG source rendered to print files with Playwright.

## How it works
- `src/NN-*.html` — one design per file. Each links `../assets/shared.css` and declares its output:
  - `<meta name="ve:kind" content="print">` + `<meta name="ve:page" content="91mm 61mm">` → `print/NN-*.pdf` (page size includes 3 mm bleed where the design runs to the edge)
  - `<meta name="ve:kind" content="image">` (+ `ve:scale`, `ve:transparent`) → `artwork/*.png` (3.125 = 300 dpi)
  - every `.page` element is one page; previews go to `previews/`.
- Build: `node build.js` (all) or `node build.js 23-` (files whose name contains the term). Needs Node + `npm i playwright` + `npx playwright install chromium`.
- Catalogue page: `python3 tools/catalogue/make_catalogue.py` → `catalogue-build/vector-edge-brand-kit.html` (reads `manifest/*.json`; needs Pillow).
- Print-and-cut sheets: page 1 artwork (1.5 mm bleed per sticker), next page magenta (#FF00FF) kiss-cut lines in the same positions.

## Brand rules
- Colours: blue `#0057FF`, deep blue `#0040BD` (depth on large blue areas, never the logo), yellow `#E5E521`, Oxford blue `#00205C` (`--ve-oxford`: every dark ground, headline and text; owner's choice, 27 Dec 2026, same as the website), paper `#F7F7F5`. Charcoal `#2B2B2B` is for one-ink printing only (`<body class="one-ink">`), one-colour vinyl and garments. Never pure black. Tints and shadows come from Oxford.
- No blue words on dark grounds, no yellow words on white or paper.
- The owner's rule: any change to the look goes on both this kit and the website (theme "VE UPGRADE 2026-12-23"). `src/09-brand-guidelines.html` holds the website's measured sizes and parts, and the owner's 17 design rules.
- Deep blue goes on faces mostly covered in blue: add class `deep` with `--dh`/`--dx` (see `assets/shared.css`). Small blue strips and slabs stay logo blue.
- Type: Barlow Condensed (headlines in 900 italic capitals: use `var(--ve-head)`; small titles 700, short lines), Bebas Neue (prices, phone numbers, buttons, small labels: `var(--ve-display)`), Barlow (reading text). Only these three, on everything. Yellow highlight behind a word: class `hi`. Fonts are local in `assets/fonts/`.
- Motif: yellow shard / blue slab cut at the logo's angle. Logos: `assets/logo-*.svg` (traced from the website PNG).
- Voice: short, direct, UK English. Real facts only: 07348 580 359 · support@vectoredge.co.uk · vectoredge.co.uk · @vectoredge.co.uk · Ruislip, West London · HA4 · Mon–Fri 9–5:30, Sat 9–1. Not VAT registered. No wraps (cut vinyl only). Don't invent prices, offers, awards, staff names or years.
- Review QR codes point at `vectoredge.co.uk/pages/review` (live, forwards to Google). `../sections/leave-a-review.liquid` is an unused fuller version; `/pages/leave-a-review` does not exist. Never filter unhappy customers away from the public review links.
- Keep facts in step with the website's newest version, the unpublished theme "VE UPGRADE 2026-12-23" (the live site still shows older care figures until it is published): prices from `/pages/prices`, fitting and care wording from `/pages/guides` (cards 08, 35, 38, 39c, 39d, 40, 41a). Agreed with the owner on 27 Dec 2026: no washing for 3 days; jet wash from 75 cm, never at an edge; about 5 years outdoors in black or white, 4 in most colours; "Fitted right, or we put it right" instead of the 90-day guarantee; cut vinyl decals from £6.50; the workwear print method isn't named on customer pieces.

## Door magnets (current thread)
- `src/50-magnet-flat.html` — latest direction: flat colours, sharp corners, no tail, 600 × 300 mm, hand-cut. Pages: offside, nearside, cut lines.
- `src/23-magnetic-door-sign.html` — rounded-corner arrowhead version for die-cutting.
- `tools/gen_magnet_spikes.py` → swept-tail ideas A/B/C (`src/47-*`, `src/48-*`, `src/49-*` show them flat, on a van and on two cars).
- Photo mockups: `tools/export_magnet_png.js` exports the artwork, `tools/composite_magnet.py PHOTO OUT PX_PER_MM CX CY [WIDTH_MM]` places it on a side-on car photo. Source photos (AI-generated) are in `artwork/mockups/source-photos/`.

## Still to do (owner)
- Fill placeholders: YOUR NAME (cards, badge, email signature), bank details (invoice), `[Return address]` (shipping label, packing slip), job photos (flyer, leaflet, social, posters).
- Pick the door magnet direction; measure the real doors and toolbox before cutting.
