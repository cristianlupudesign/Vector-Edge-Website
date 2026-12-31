# Vector Edge brand kit

Print-ready designs for running the business, built on the vectoredge.co.uk look.

| Folder | What's in it |
| --- | --- |
| `print/` | Print-ready PDFs. Pages include 3 mm bleed where the design runs to the edge. Send these to the printer. |
| `artwork/` | PNG artwork: transparent 300 dpi files for DTF workwear transfers and stickers, plus social media images at their posting sizes. |
| `assets/` | Logo SVGs (full logo and mark only, in colour, reverse and single-colour versions), QR codes (website, WhatsApp with a ready message for each piece, reviews, every fitting guide), brand fonts and `shared.css`. |
| `artwork/cut/` | Heat-transfer film cut files for the streetwear range, one per film colour (actual size, mirror before cutting). |
| `digital/` | Versions to send: trimmed PDFs, forms you can type in, ads for Google and Meta, and messages to copy. |
| `email/` | Paste-ready HTML email signature. |
| `reviews/` | Review kit: how to set up the review page, messages to send, how to reply. |
| `tools/` | Scripts: streetwear cut files, round box stickers, guide QR codes, WhatsApp QR codes, digital versions, ads, and the catalogue page. |
| `src/` | Editable HTML source for every design. |
| `previews/` | PNG previews of every page. |
| `manifest/` | Sizes and print notes for each design. |

## Use now

Start with these. They are first on the Brand Kit page too; everything else is ready and can wait.

| Piece | File |
| --- | --- |
| Daily guide, one page for the wall | `print/09b-daily-guide.pdf` |
| Our own van | `print/22-van-livery.pdf` |
| Business card | `print/01-business-card.pdf` |
| Van leaflet | `print/11-leaflet-dl.pdf` |
| Window leaflet | `print/11b-leaflet-windows.pdf` |
| Quote and invoice, with the job terms | `print/05-quote-invoice.pdf`, `digital/fill-in/` |
| Job paperwork | `print/40-job-paperwork.pdf`, `digital/fill-in/` |
| Aftercare leaflet | `print/35-aftercare-leaflet.pdf` |
| Review card | `print/15-review-card.pdf` |
| "Photos to send" card | `artwork/53-phone-cards-photos-to-send.png` |
| WhatsApp messages | `digital/messages.json` |
| Van ads | `digital/ads/meta/vans-*`, `digital/ads/google/` |

Later: everything else. The shop window (26), opening hours vinyl (28) and A-boards (24, 46) are for when there is a shop front or a stand. The shop window and office glass ads wait for a real photo.

## Brand basics

- **Oxford blue** `#00205C` is the dark: dark grounds, headlines and text. The website uses the same one.
- **Vector blue** `#0057FF` is the primary colour (logo, buttons on white).
- **Deep blue** `#0040BD` adds depth on large blue areas. It never replaces the logo blue.
- **Yellow** `#E5E521` is for one highlight, one button or the closing strip.
- **Charcoal** `#2B2B2B` is for one-ink printing only: forms, workshop labels, one-colour vinyl and garments. Don't use pure black, except on the label printer.
- **Paper** `#F7F7F5` is the off-white ground.
- **Type:** Barlow Condensed for headlines (extra heavy, slanted, capitals), small titles and short lines, Bebas Neue for prices, phone numbers, buttons and small labels, Barlow for reading text. Only these three, on everything. All are free Google Fonts (OFL) and are saved in `assets/fonts/`.
- **Buttons:** slightly rounded corners, a solid fill, words on one line. Never a pill, never only an outline.
- **The edge:** a blue slab with a half-height yellow shard, cut at the logo's angle. Bottom right corner, or as the caption on a picture.
- **Words:** short, and each thing said once. A card is a picture, a name, a price and at most one line.
- **One look:** fronts are Oxford blue, reading sides are paper, forms are white, and all of them use the same `k-` parts from `assets/shared.css`. See `print/09-brand-guidelines.pdf`.

The full rules, with the website's sizes and parts, are in `print/09-brand-guidelines.pdf`. A change to the look goes on both the kit and the website.

## Before you print

- Your name and address go in by themselves: see "Owner's name and address" in `CLAUDE.md`. The bank details on the invoice are still to fill in.
- Review QR codes go to vectoredge.co.uk/pages/review. That page is live and forwards to Google.
- Fitting and care wording follows vectoredge.co.uk/pages/guides, and prices follow vectoredge.co.uk/pages/prices (checked 27 December 2026). If the site changes, update these files too.
- The facts every piece uses (2 working days, the 6-month free fix, the deposit, where we fit, the £25 voucher) are on `print/09b-daily-guide.pdf`. Change one and it changes on every piece and on the website.
- QR codes on cards, leaflets and boards open WhatsApp with a message that names the piece.
- The logo SVGs are traced from the website PNG. If you have the original vector artwork, check them against it before cutting large vinyl.
- Round box stickers (55): the cut line is the spot colour CutContour, on its own layer. Instruction QR labels (56): print at 100%, then cut at the small crosses.
- Colours are RGB. Ask your printer for a hard proof if an exact colour match matters, especially the yellow.

## Editing and re-exporting

Edit a file in `src/`, then run:

```bash
cd brand-kit
node build.js              # rebuild everything
node build.js 01-business  # rebuild one design
```

This needs Node with Playwright and Chromium installed.
