# SEO

People search by device: "iphone 17 pro skin", "kindle paperwhite skin", "steam deck skin". The store is built so each search has exactly one page that answers it best.

## Page per search

| Search shape | Page | Example |
|---|---|---|
| `[model] skin` | Device page | iPhone 17 Pro Skin |
| `[family] skins` | Brand family collection | iPhone skins, Kindle skins |
| `[type] skins` | Device type collection | Phone skins, Laptop skins |
| `[design] [device] skin`, `botanical laptop skin` | Design page | Lichen |
| `how to apply a phone skin`, `skin vs case` | Guide | /blogs/guides/how-to-apply-a-skin |
| `which kindle do i have` | Find your model | /pages/find-your-model |

## On every device page

- **Title tag:** `iPhone 17 Pro Skin – Original Art, Printed in London | lamina skins` (under 60 characters where possible; device first, brand last).
- **Meta description:** model numbers, coverage, price from, delivery. Written per device, not templated nonsense.
- **H1:** the product title. One per page.
- **Body copy (150–300 words):** what it fits (model numbers), what it doesn't, coverage and finish, materials, install, care. Unique per device.
- **Image alt text** naming device, design and view.
- **Breadcrumbs:** Home › Phone skins › iPhone skins › iPhone 17 Pro Skin.
- **Internal links:** same-brand switcher, the family collection, the design pages.

## Structured data

- `Organization` on the home page: name, logo, URL, `sameAs` social links, contact point, address.
- `ProductGroup` + `Product` per device page with `variesBy` (design, coverage, finish), each variant with GTIN-less `mpn`/`sku`, price, `availability`, `shippingDetails` and `hasMerchantReturnPolicy`.
- `BreadcrumbList` on products and collections.
- Reviews only from Judge.me, the single review-schema source, so nothing is marked up twice.
- `FAQPage` markup is not worth adding (Google no longer shows it for shops), but the FAQ text itself stays.

## Technical

- Keep existing `/products/` addresses. Redirect any changed collection addresses (301).
- Product categories set on all 97 products (done).
- One canonical per product; variant URLs canonicalise to the product.
- Sitemap submitted to Google Search Console and Bing Webmaster Tools.
- Mobile Largest Contentful Paint under 2.5s; no render-blocking fonts; minimal apps.

## Google Merchant Center

- Free listings first, through the Google & YouTube app.
- Each variant: title with device + design ("iPhone 17 Pro Skin – Lichen, Matte"), `product_type`, `google_product_category`, `brand`, `mpn`, `color`, `material`, shipping and return settings.
- No promotional text on main images.

## Off-site

- Niche roundups (Kindle, Kobo, Steam Deck, Fujifilm, DJI) and design press, with samples.
- Getting listed where competition is thin beats chasing "iphone skin" against the big brands at the start.

## Measure

Search Console: impressions and clicks per page group (device pages, families, designs, guides). Target the long tail first; expect three to six months before family pages rank.
