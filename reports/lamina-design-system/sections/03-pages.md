# Pages and layout

The store is built on Shopify's Horizon theme with two custom sections: the device finder and the product configurator. Every page answers how people search: the plural ("iphone skins") on collections, the exact model ("iphone 17 pro skin") on product pages.

## Site map

| Page type | Address | Job | Count |
|---|---|---|---|
| Home | `/` | Device finder, designs, proof, guarantee | 1 |
| Device type collection | `/collections/phone-skins` and laptop, console, tablet-ereader, camera-drone, audio-wearable | Ranks for "[type] skins" | 6 |
| Brand family collection | `/collections/iphone-skins`, `samsung-galaxy-skins`, `kindle-skins`, `steam-deck-skins` … | Ranks for "[family] skins"; only where 4+ models exist | ~10 |
| Device page | `/products/iphone-17-pro-skin` (existing addresses kept) | The fact sheet and configurator | 97 |
| Design page | one per design, plus a Series 01 hub | Story and every device in that design | 7 |
| Sets | collection or bundles | Same design across 2–3 devices | 1+ |
| Find your model | `/pages/find-your-model` | "Which model do I have?" per device type | 1 |
| Guides | `/blogs/guides/…` | Install, removal, skin vs case, comparisons | grows |
| Trust | About, Delivery & returns, FAQ, Contact, Request a device | Real people, real promises | 5 |

Old collection addresses (`/collections/phones` …) redirect to the new ones.

## Home, top to bottom

1. Fact strip (mono capitals: Printed in West London · Free tracked delivery over £30 · Fits, or we reprint it), then the header: lockup, Phones · Laptops · Consoles · Tablets & e-readers · Cameras & drones · Audio · Series 01, search, cart.
2. Hero: one line in `display-xl` ("Skins for your exact model, printed in London."), the device finder, and a render of the six designs on a phone.
3. Proof strip: Printed in West London · Fits, or we reprint it · Free tracked delivery over £30.
4. Shop by device type: six tiles with real renders.
5. Series 01: the six designs as specimen plates, each linking to its design page.
6. How it works: choose device, choose design, we print, it arrives with an install card. (A real sequence, so numbered.)
7. Reviews (once there are some) and the print-room photo story.
8. FAQ: four questions in plain sentences.
9. The cut line, then the footer: company name and number, address, contact email, policies, the Field notes sign-up.

## Device page

Two columns on desktop, one on mobile.

- **Left:** gallery (render of the selected design, then real photos), fit diagram, device facts.
- **Right (buy box):** breadcrumb, `heading-1` title, price, the model check, Design swatches, Coverage, Finish, delivery line ("Printed in West London · arrives Tue 9 – Thu 11 Dec"), Add to cart, express payment buttons, the guarantee.
- **Below:** accordions for Install, Materials, Care, Case and charger compatibility, Fits / doesn't fit, Delivery & returns; reviews; same-brand device switcher; "Same design for your other devices".
- **Mobile:** a sticky bar with price and Add to cart appears once the buy box scrolls away.

## Collection page

- Title and a two-sentence intro unique to that collection.
- Filters (brand, device type, release year) and sort (newest device first) from Search & Discovery.
- Cards: render on `bone` inside crop marks, the specimen tag, device name, "from £14", the six designs as hexagon dots. No drawings or badges on the image.

## Layout rules

- 1200px max content width, 12 columns, `space-6` gutter (desktop), `space-4` (mobile).
- Sections separated by `space-7` desktop, `space-6` mobile.
- Two fonts, two weights each. No more than one moss button per view.
- Performance budget: Largest Contentful Paint under 2.5s on mobile, no render-blocking font CSS, few apps.
