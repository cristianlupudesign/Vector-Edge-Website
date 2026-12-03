# lamina Shopify store: baseline audit (vtr6n0-jy.myshopify.com), 3 Dec 2026

Method: read-only. Shopify Admin GraphQL (API 2026-10) via `graphql_query`, theme file reads via `theme_bash` (ls/cat/grep/sed only, `pending: []` on every call, so nothing was changed), and `theme_screenshot` of the live theme "lamina 1.0 (review)" (gid://shopify/OnlineStoreTheme/207674245461). No mutation, `theme_commit` or `theme_publish` was run. Source labels below are written as links to the store admin or storefront. Each label names the exact query or theme file that was checked.

Source key used below:
- [GQL products] = `products(first:100)` with seo, description, media alt, options, variants, metafields, collections, category, resourcePublicationsCount (all 97 returned, `hasNextPage:false`) — https://vtr6n0-jy.myshopify.com/admin/products
- [GQL shop] = `shop{name, primaryDomain, shopPolicies, shipsToCountries, …}`, `themes`, `publications`, `pages`, `blogs`, `urlRedirects`, `menus` — https://vtr6n0-jy.myshopify.com/admin/settings
- [GQL collections] = `collections(first:20)` + metafield/metaobject definitions — https://vtr6n0-jy.myshopify.com/admin/collections
- [GQL setup] = `metaobjects(specimen / shopify--knowledge-base-fact)`, `deliveryProfiles`, `markets`, `locations`, `appInstallations` — https://vtr6n0-jy.myshopify.com/admin/settings/shipping
- [Theme:<path>] = file in live theme 207674245461 — https://vtr6n0-jy.myshopify.com/admin/themes/207674245461
- [Screenshot:<path>] = theme_screenshot of the live theme — https://vtr6n0-jy.myshopify.com

---

## 1. SEO fields: titles, meta descriptions, alt text, handles, description uniqueness, collection descriptions

### Takeaway
Basic SEO fields are filled in on all 97 products and the 6 real collections. Every product has a custom SEO title and meta description, and the single image on each has alt text. Two problems undercut this. First, the theme adds " | My Store" to page titles and uses "My Store" as the brand. Second, the content is thin: one line-drawing image per product, product descriptions of about 46–82 words built from a few rotating sentence templates, and collection descriptions of 1–2 sentences with no collection images.

### Cited Findings
**Products (97, all ACTIVE, vendor lamina)**
- All 97 products have `seo.title` and `seo.description` set, stored as `global.title_tag` / `global.description_tag` metafields — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- All 97 SEO titles use one pattern: `{Device} Skin — Made-to-order vinyl skins | lamina`. Lengths run 49–71 characters, and 26 of 97 are over 60 characters, so search results will likely truncate them (e.g. "Xbox Series X Digital Edition Skin — Made-to-order vinyl skins | lamina") — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- SEO meta descriptions are 115–181 characters. 16 are over 160 and 5 are under 120. They are mostly unique (88 distinct strings once the device name is removed), but they come from a few templates, and they all end with "Printed, laminated and contour-cut to order in West London." Most common template (6 uses): "For the {D} and nothing else, measured from the template for this exact body. …" — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- Product body descriptions: 46–82 words (average 57.8), always 3–4 short `<p>` paragraphs. All 97 are technically unique, but they are assembled from rotating sentence blocks:
  - opener: "For the {D} and nothing else…", "Made for the {D}, model A3063. Check yours under…", or "{D}, model A3333. Cut from the template…"
  - material sentence: "Four layers: a matte or gloss epidermis on top, a printed cast-vinyl dermis, an adhesive that lifts off clean, then your {D} underneath." or "Printed on conformable cast vinyl and sealed under a clear laminate…"
  - closer: "Nothing is printed until you ask for it. Then it is printed, laminated, cut and posted UK tracked."
  - sometimes "Skeleton: your {D}. Not included. Measured for, though."
  — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- None of the descriptions covers device-specific features (camera cut-outs, MagSafe, button layout), dimensions, application, durability or removal. They are near-duplicates with the device name swapped — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- Images: each of the 97 products has exactly 1 media item (`mediaCount=1`, all IMAGE). Alt text covers 97/97, in a templated format, e.g. "AirPods Max (USB-C) skin, blueprint line drawing with dimensions, SP-02 Lichen specimen". Each image shows one assigned specimen, spread evenly across the six: SP-01 Chitin 17, SP-02 Lichen 16, SP-03 Cell 16, SP-04 Milled 16, SP-05 Coral 16, SP-06 Biolume 16. There are no lifestyle, on-device or close-up texture photos — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- Handles are clean and consistent. All 97 end in `-skin` (e.g. `airpods-max-usb-c-skin`, `iphone-18-pro-skin`) and none is longer than 45 characters — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- Product taxonomy `category` is null on all 97. `productType` is set (Phone skin 48, E-reader skin 8, Tablet skin 8, Console skin 8, Watch skin 5, Laptop skin 5, Camera skin 4, Handheld skin 4, Audio skin 3, Drone skin 2, Controller skin 2) — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- Tags are structured: `series-01` (97), `class:*` (phone 48, ereader 8, tablet 8, console 8, watch 5, laptop 5, camera 4, handheld 4, audio 3, drone 2, controller 2), and `brand:*` (apple 29, samsung 22, google 10, sony 6, dji 4, oneplus 4, asus 3, boox 3, amazon 3, nothing 3, microsoft 3, fujifilm 2, kobo 2, nintendo 2, valve 1) — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- No variant has a SKU, barcode/GTIN or compareAtPrice (all null, from the first 4 variants of each product). Every variant weight is 0 lb — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)

**Collections (7)**
- The 6 class collections (phones, tablets-e-readers, laptops, consoles-controllers, cameras-drones, audio-wearables) each have a custom SEO title in the form "{Title} skins — made to order | lamina". This produces awkward grammar such as "Phones skins" and "Consoles & controllers skins". The SEO description is identical to the collection description — [GQL collections](https://vtr6n0-jy.myshopify.com/admin/collections)
- Collection descriptions are 8–18 words each, e.g. Audio & wearables: "AirPods cases, AirPods Max and Apple Watch."; Tablets: "iPad, Galaxy Tab, Kindle and Kobo. Big flat backs, one clean wrap." No collection has an image, and all are sorted MOST_RELEVANT — [GQL collections](https://vtr6n0-jy.myshopify.com/admin/collections)
- `frontpage` ("Home page") has no SEO fields and no description. It holds 1 product (iPhone 18 Pro Skin) and is published to 3 channels, while the class collections are published to 1 — [GQL collections](https://vtr6n0-jy.myshopify.com/admin/collections)
- The collection product counts include Phones = 47 products by first-collection membership. iPhone 18 Pro is in both `frontpage` and `phones`, which gives 48 in total — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)

**Pages / blog**
- Only 1 page exists: "Contact" (`/pages/contact`, template suffix `contact`, empty body). There are no About, FAQ, Fit guide, Shipping/Turnaround, Care or Application pages — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/pages)
- 1 blog ("News", handle `news`) with 0 articles — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/articles)
- 0 URL redirects — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings)

### Inferences
- Because the theme appends " | My Store" to `<title>`, product titles likely render as e.g. "iPhone 18 Pro Skin — Made-to-order vinyl skins | lamina | My Store". That runs well over 60 characters and shows the wrong brand. Fixing `shop.name` is the cheapest SEO fix available.
- The near-duplicate descriptions and single blueprint image per product give search engines and LLMs little device-specific content. The fit data that does exist (model numbers, release year, the drawing JSON) sits in metafields and is not written into indexable copy beyond the "Fit check" line.
- Missing `category`, GTIN/MPN, SKU and weight will limit Google Merchant Center / Shopping and Shopify Catalog/agentic feeds.

### Gaps
- I could not see the rendered `<head>` HTML (no HTTP fetch tool was used), so the " | My Store" suffix is inferred from the Liquid logic, not observed.
- Variant-level data was sampled on the first 4 variants per product (388 of 446 total variants). The 29 six-variant products were not fully checked.

---

## 2. Structured data (JSON-LD) in the live theme

### Takeaway
The theme outputs only one JSON-LD block: a basic `Product` with an array of `Offer`s on product pages. It has no Organization/OnlineStore, WebSite/SearchAction, BreadcrumbList, FAQPage, CollectionPage/ItemList, shipping or return-policy markup. The Product brand is `shop.name`, which is currently "My Store".

### Cited Findings
- `grep` for `ld+json|schema.org|itemtype|structured_data` across the theme matched only `sections/main-product.liquid` line 234 — [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The Product block contains `name`, `description` (`strip_html | truncate: 500`), `url`, `"brand": {"@type":"Brand","name": {{ shop.name }}}`, `image` (featured image, 1200w) and `offers[]`. Each Offer has `sku` (falls back to the variant ID because no SKUs exist), `name`, `price`, `priceCurrency`, `availability` (InStock/OutOfStock) and `url` — [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The Product block does not include `aggregateRating`/`review`, `gtin`/`mpn`, `itemCondition`, `shippingDetails`, `hasMerchantReturnPolicy`, `priceValidUntil`, `color`/`material`, or `isRelatedTo`/compatibility (e.g. device model numbers) — [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- There is no FAQPage markup, even though the homepage `host-list` section has 4 FAQ blocks (case compatibility, application, misprints, turnaround) — [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Open Graph/Twitter tags come from `snippets/meta-tags.liquid`: `og:site_name = shop.name` ("My Store"), `og:type`, `og:title`, `og:description` (falls back to `shop.description`, which is null, and then to `shop.name`), `og:image` (only if `page_image`), and `og:price:amount/currency` on products. `twitter:card` is summary_large_image, and there is no `twitter:image` — [Theme:snippets/meta-tags.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- `layout/theme.liquid` sets `<html lang="{{ request.locale.iso_code | default:'en-GB' }}">`, a canonical (`canonical_url`), `<title>` built as page_title + tags + page number + `| {{ shop.name }}` unless already present, and a meta description from `page_description`. It has no hreflang and does not use Shopify's `{{ content_for_header }}`-independent SEO helpers. Product images are not rendered as `<img>` on PDP or cards (see §3) — [Theme:layout/theme.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- There is no `templates/robots.txt.liquid` (Shopify default robots.txt/sitemap) and no `templates/blog.json`/`article.json` (the "News" blog would fall back) — [Theme file listing](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

### Inferences
- Rich results eligibility is limited to a basic price/availability snippet. There are no review stars, shipping/returns badges or breadcrumbs in SERPs, and the brand "My Store" may be shown.
- `isRelatedTo`/compatibility markup could use the existing `lamina.model_numbers` metafield (85/97 populated). That would help AI agents answer "skin for model A3714" questions.

### Gaps
- Shopify can inject extra structured data through apps or Shop channel features at runtime. This could not be verified without fetching the rendered page.
- The missing template files mean the blog and article templates are absent. I did not test what Shopify renders for /blogs/news.

---

## 3. Theme structure, PDP/collection layout, how specimens are modelled, device finder

### Takeaway
"lamina 1.0 (review)" is a small custom theme (about 1,600 Liquid lines, 22 sections, 11 snippets, 13 templates) built around a "product configurator" PDP. Specimens (designs) are not products or variants. They are 6 `specimen` metaobjects, chosen on the PDP and passed to the cart as a line-item property (`properties[Specimen]`). Variants cover only Coverage × Finish. Search is a native product search page. There is no instant device finder, no filters or sorting, and no reviews, trust or delivery-time content anywhere on the PDP.

### Cited Findings
**Files**
- Sections: bento-highlights, colony-signup, contact-form, coverage-compare, fit-guide, footer, footer-group.json, header, header-group.json, hero-layers, host-list, main-404, main-cart, main-collection, main-list-collections, main-page, main-product, main-search, specimen-carousel — [Theme file listing](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Snippets: chevron, class-info, coverage-line, device-line, device-line-generic, layer-stack, logo, meta-tags, product-card, spec-bg — [Theme file listing](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Templates: 404, cart, collection, gift_card.liquid, index, list-collections, page, page.contact, page.fit-guide, product, search (all JSON except gift_card). There is no blog, article, password-template JSON, customers/* or robots.txt.liquid — [Theme file listing](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Assets: lamina.css, lamina-sections.css, lamina-shop.css, lamina-lineart.css (69 KB), lamina-mobile.css, lamina-blueprint.css, lamina.js (15.6 KB), lamina-design.js (8.7 KB), lamina-mark.svg. Fonts are loaded from Google Fonts (Fraunces, Tektur, Geologica) via a render-blocking `<link>`. `config/settings_data.json` is an empty "Default" preset (428 bytes), and there are no global theme settings in use — [Theme:layout/theme.liquid, config/settings_data.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- There is no AGENTS.md or DESIGN.md in the theme root — [Theme file listing](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

**Specimen and variant model**
- Metaobject definition `specimen` (6 entries: SP-01 Chitin "Beetle-shell segments" Gloss, SP-02 Lichen "Slow-grown blotches on bone" Matte, SP-03 Cell "Living tissue, magnified" Matte, SP-04 Milled "Machined alloy, hex fixings" Matte, SP-05 Coral "Growth rings in warm red" Matte, SP-06 Biolume "Glow-teal veins on graphite" Gloss). Its fields are code, name, line, swatch_css (CSS gradients), swatch_image (null on all 6), print_file_ref (e.g. `artwork/specimens/SP-01-chitin-master.pdf`), default_finish and active (all true) — [GQL setup](https://vtr6n0-jy.myshopify.com/admin/content/metaobjects)
- On the PDP the specimen is picked from a radiogroup rendered from `shop.metaobjects.specimen.values`. The choice is written to the hidden input `properties[Specimen]` (e.g. "SP-01 Chitin"). A "Your design" upload option (`allow_design` default true) adds `properties[Artwork]` (file upload, multipart form), `properties[Text]` (max 40 characters) and `properties[_Layout]`, with font, colour, scale and rotate controls — [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Custom-design orders are charged the same as specimen orders. There is no upcharge variant — [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Variant options differ by class, not just "Back / Back + sides": 48 products use Coverage {Back, Back + sides}; 20 use {Body, Full wrap}; 16 use {Back, Back + sides, Full wrap}; 8 use {Console, Console + controller, Full set}; 5 use {Lid, Lid + palm rest, Full set}. All use Finish {Matte, Gloss}. 68 products have 4 variants and 29 have 6, for 446 variants in total — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- The PDP default specimen is always the first active metaobject (Chitin). The product image and alt text name a different specimen for most products (e.g. AirPods Max shows "SP-02 Lichen"), so og:image and Product JSON-LD image do not match the default on-page state — [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- `lamina.js` writes `?specimen=SP-0x` into the URL via `history.replaceState`, and it reads `?specimen=` on load. The homepage specimen carousel links to `{collection}?specimen=SP-0x`, but `main-collection.liquid` ignores that parameter, so those links just open the unfiltered collection — [Theme:assets/lamina.js, sections/specimen-carousel.liquid, sections/main-collection.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

**Product metafields (namespace `lamina`)**
- Definitions: model_numbers (list, storefront PUBLIC_READ), device_class, release_year, vecras_url (storefront NONE), vecras_template_name (NONE), template_owned (boolean, NONE), coverage_notes (multi-line), skin_mask (file_reference), line_art, drawing (JSON) — [GQL collections](https://vtr6n0-jy.myshopify.com/admin/collections)
- Population: device_class, line_art, drawing, vecras_url, vecras_template_name, template_owned 97/97; release_year 96/97 (missing: Kindle Scribe 3rd gen); model_numbers 85/97. Missing on: AirPods Max (USB-C), BOOX Note Air5 C, DJI Air 3S, DualSense Controller, Fujifilm X-M5, Fujifilm X-S20, Nintendo Switch 2, Pixel 11 Pro XL, PS5 Pro, PS5 Pro with Disc Drive, Xbox Series S, Xbox Series X. coverage_notes and skin_mask are 0/97 — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- `template_owned = false` on all 97. The `vecras_url` values point to vecras.com cut-file template listings (e.g. "Apple AirPods Max 2024 | Vinyl Skin Cut File Template"). These fields are not storefront-readable — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- The `drawing` JSON metafield (version 2, inline SVG paths, source quality high 31 / medium 51 / low 15) totals about 2.56 MB across the 97 products. It is rendered inline as SVG in every product card and PDP through `snippets/device-line.liquid` — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products); [Theme:snippets/product-card.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

**PDP layout** (screenshots of /products/iphone-18-pro-skin, desktop 1440 and mobile 390)
- Top of page: "SERIES 01" eyebrow; H1 "iPhone 18 Pro skin. *Chitin.*"; the description paragraphs; then a blueprint-style stage (blue grid, line drawing with mm dimensions, title block "HOST / SPECIMEN / UNITS mm / SCALE NTS") with an Assembled/Exploded toggle and a layer legend (Epidermis / Dermis / Hypodermis / Skeleton) — [Screenshot:/products/iphone-18-pro-skin](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin); [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Options column order: Host ("Which device is it for?"), Specimen, Your design, Coverage, Epidermis (finish), "In the pod" (skin on liner, microfibre cloth, printed application guide, QR link to a video). A sticky dark "bagbar" shows the specimen swatch, "Chitin for iPhone 18 Pro · Back · Gloss · made to order", £14.00 and an "Add to Hatchery" button — [Screenshot:/products/iphone-18-pro-skin](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin)
- The Host selector shows the current device plus the first 4 other products in its class collection, in collection order. On the iPhone 18 Pro page these are OnePlus 13, Nothing Phone (2a), Pixel 11 Pro XL and Pixel 10 Pro Fold, which are not related devices. A last card reads "Another device / Search all hosts" — [Screenshot:/products/iphone-18-pro-skin](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin); [Theme:sections/main-product.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The PDP has no reviews, no star rating, no delivery or turnaround estimate, no returns or guarantee messaging, no payment icons or Shop Pay installment banner, no breadcrumbs, no FAQ, no related products and no real photos. On desktop the sticky bagbar sits over the top of the Host section in the screenshot — [Screenshot:/products/iphone-18-pro-skin](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin)
- The "Fit check" note hard-codes "Match yours under **Settings › About**" for every class, including consoles, cameras and AirPods. The "How to find it" link only appears if the `fit_page` setting is set, and it is unset because no fit-guide page exists — [Theme:sections/main-product.liquid, templates/product.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The product's uploaded image (`product.featured_image`) is not displayed on the PDP or the cards. It is used only in og:image and JSON-LD. The visible device is the inline SVG drawing — [Theme:sections/main-product.liquid, snippets/product-card.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

**Collection layout** (screenshots of /collections/phones, desktop and mobile)
- Header: "HOSTS · SERIES 01", H1 "Phones. *Pick yours.*" and the collection description. The grid is 4 columns on desktop and 2 on mobile, 24 per page, paginated (2 pages for Phones). Cards show a blue blueprint line drawing, a release-year chip, the device name, up to 3 model numbers and "from £14" — [Screenshot:/collections/phones](https://vtr6n0-jy.myshopify.com/collections/phones); [Theme:sections/main-collection.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The collection has no filters (brand, model, year), no sort, no brand grouping and no in-collection search. "Most relevant" ordering puts OnePlus 13, Nothing Phone (2a) and Pixel 11 Pro XL first, and iPhones are scattered (iPhone 16e and 16 Pro Max appear near the bottom of page 1). Cards show no specimen or colour preview, only plain blueprint drawings — [Screenshot:/collections/phones](https://vtr6n0-jy.myshopify.com/collections/phones)

**Homepage** (desktop screenshot of /)
- Sections in order: hero-layers ("NEW · SERIES 01", "Skin FOR MACHINES.", sub "Four layers, printed and cut in West London for one exact model, on the day you order it.", CTAs "Grow your skin" to /collections/phones and "See the layers"; 3D layer-stack visual); bento-highlights ("Get the highlights.": "Measured on the real device", "No shelf.", "Cast vinyl dermis", "Matte or gloss epidermis", "Our mistake, our reprint."); specimen-carousel ("Six specimens. Any host.", from £14); coverage-compare ("Back, or back and sides?"); host-list ("Choose your host." class list with a search field, plus "Before you order." 4-question FAQ accordion) — [Screenshot:/](https://vtr6n0-jy.myshopify.com/); [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The homepage has no social proof (reviews, UGC, press, order counts), no photos of real skinned devices, no delivery or turnaround promise, and no About or brand story beyond the copy above — [Screenshot:/](https://vtr6n0-jy.myshopify.com/)

**Search / device finder**
- Header search icon goes to `/search`. `main-search.liquid` is a native product-only search (`type=product`) with placeholder "iPhone 17 Pro, Switch 2, Kindle Scribe". With no results it shows "No host by that name yet… tell us yours" with a link to contact. There is no predictive or instant search, and no model-number lookup (Shopify native search does not index metafields unless configured) — [Theme:sections/main-search.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- `page.fit-guide.json` already contains 8 "how to find your model number" blocks (iPhone, Android, iPad, e-readers, MacBook, Windows laptops, consoles/handhelds, cameras/drones/audio). No page uses this template, so the content is unreachable — [Theme:templates/page.fit-guide.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL shop](https://vtr6n0-jy.myshopify.com/admin/pages)

**Cart**
- The cart is branded "Hatchery". It shows line properties (specimen, upload link), +/- quantity, subtotal and a note: "Delivery is worked out at checkout. Each skin is printed and cut after you order, then posted UK tracked." It has no free-shipping progress bar (free shipping starts at £50), no upsell and no trust signals — [Theme:sections/main-cart.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

### Inferences
- Modelling specimens as line-item properties keeps the catalog at 97 products and 446 variants, but specimen × device combinations have no indexable URLs, images, feed items or per-specimen inventory or analytics. Google Shopping and AI agents will see only "{Device} Skin" with one image each.
- Biology-themed labels such as "Host", "Hatchery", "Grow one", "Epidermis" and "Colony" are distinctive. They also replace standard e-commerce terms (Cart, Device, Finish), which may cost clarity and conversions for first-time visitors and for agents parsing the page.
- Inline SVG drawings on every card (about 26 KB average per product drawing JSON) will make collection pages heavy. 24 cards come to roughly 600 KB of inline SVG before CSS/JS.

### Gaps
- I did not screenshot the homepage on mobile, or the search, cart and contact pages.
- I did not measure performance (Lighthouse/CWV). The weight estimate above comes from metafield size, not a measured page.

---

## 4. Store setup gaps: policies, shipping, markets, payments, channels, metafields, apps, blog, redirects, robots, analytics

### Takeaway
The store setup is minimal and partly default. All four core policies exist, but they are unedited Shopify templates that say "My Store", and they conflict with the made-to-order model (e.g. "orders are processed within 1 business day"). Shipping is UK-only with three flat rates. Products are published only to the Online Store channel: the Shop channel exists but has no products, and there is no Google & YouTube channel. No reviews, SEO, email-marketing or analytics apps are installed.

### Cited Findings
**Store identity**
- `shop.name` = "My Store", `shop.description` = null, primary domain = vtr6n0-jy.myshopify.com (no custom domain, SSL on), currency GBP, timezone Europe/London, plan Basic, `taxesIncluded: true`, `shipsToCountries: ["GB"]`, presentment currencies [GBP] — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings)
- The store and contact email is a personal yahoo.com address, and it is printed in the refund and shipping policies. The shop address and the only location are named after a residential street address in Ruislip (HA4), GB, and `company` is null — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings); [GQL setup](https://vtr6n0-jy.myshopify.com/admin/settings/locations)

**Policies** (`shop.shopPolicies`)
- Policies present: PRIVACY_POLICY (15.2k characters, updated 2026-12-03), REFUND_POLICY (3.9k, 2026-11-08), SHIPPING_POLICY (4.2k, 2026-11-08), TERMS_OF_SERVICE (26.5k, 2026-11-08). No CONTACT_INFORMATION or LEGAL_NOTICE policy was returned, but the refund and shipping policies both say "use the contact details in our contact information policy" — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings/legal)
- "My Store" appears 28 times in the Terms of Service, twice in Privacy and once in Shipping ("Thank you for shopping with My Store"). The Terms still contain the template placeholder "[agent name]" — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings/legal)
- The refund policy is the generic Shopify template ("unworn or unused, with tags, and in their original packaging"; EU and UK 14-day cancellation sections). It says nothing about the made-to-order or personalised exemption, misprint or miscut reprints, or application failure, even though the homepage FAQ promises "A misprint or miscut on our side is reprinted" — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings/legal); [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The shipping policy states "orders are processed within 1 business day" and includes EU customs paragraphs, but the store ships only to GB. The homepage FAQ says "Made within [X] working days", an unfilled placeholder — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings/legal); [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

**Shipping / markets / locations**
- The delivery profile is "General profile" (default), zone United Kingdom (GB) only. Rates: "Standard" £4.99; "Standard" £0.00 when order total is £50 or more; "Express" £6.99. No rate has a description or transit time — [GQL setup](https://vtr6n0-jy.myshopify.com/admin/settings/shipping)
- 1 market: United Kingdom (handle gb, ACTIVE, REGION). 1 location (fulfills online orders) — [GQL setup](https://vtr6n0-jy.myshopify.com/admin/settings/markets)
- All variants are `tracked:false`, `inventoryPolicy: CONTINUE`, `requiresShipping:true` and weight 0 — [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)

**Sales channels / publications**
- Publications: Online Store, Shop and Point of Sale. Every one of the 97 products has `resourcePublicationsCount = 1`, and the sampled product is published only to "Online Store". The class collections are also published to 1 channel. Only `frontpage` is on all 3 — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings/apps); [GQL setup](https://vtr6n0-jy.myshopify.com/admin/products)
- There is no Google & YouTube, Meta, TikTok, Pinterest or other marketplace channel publication — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings/apps)

**Apps / tracking**
- `appInstallations`: Messaging (shopify-messaging), Shopify CLI Connector App, Shopify Claude Connector App. There is no reviews app, no SEO or structured-data app, no email-marketing app beyond Shopify Messaging, and no Google/Meta channel apps — [GQL setup](https://vtr6n0-jy.myshopify.com/admin/apps)
- `webPixel` and `scriptTags` could not be read (access denied: read_pixels / scriptTags scopes) — [GQL setup](https://vtr6n0-jy.myshopify.com/admin/settings/customer_events)
- The theme has no GA4, gtag, Meta Pixel or other analytics snippet. It relies on `{{ content_for_header }}` only — [Theme:layout/theme.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

**Metaobjects / knowledge base**
- Metaobject definitions: `specimen` (6, see §3) and `shopify--knowledge-base-fact` (13). The knowledge-base facts publish references to the four policies, Shop Pay availability, delivery countries and the shop address. Six Shopify-suggested "business DNA" facts are unpublished (`published:false`, suggestion_state null):
  - business overview: "Lamina is a specialized West London-based retailer offering made-to-order vinyl skins…"
  - target audience: "Tech enthusiasts and premium device owners who value sustainability and unique aesthetics"
  - brand aesthetic: [biological, industrial, technical, organic, precise, layered, scientific, premium]
  - brand values: sustainability through made-to-order, precision, local manufacturing, eliminating waste, unique protection
  - key brands: ["lamina"]
  - second-hand: false
  — [GQL setup](https://vtr6n0-jy.myshopify.com/admin/content/metaobjects)
- There are no collection or shop metafield definitions and no shop metafields — [GQL collections](https://vtr6n0-jy.myshopify.com/admin/collections)

**Blog / redirects / robots / sitemap**
- The blog "News" has 0 articles. There are 0 URL redirects. There is no custom robots.txt.liquid (Shopify default applies) — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/articles); [Theme file listing](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)

**Other themes**
- Unpublished themes: Horizon (gid …207667691861, updated 2026-11-08) and Savor (gid …207671984469, updated 2026-11-14). The live theme "lamina 1.0 (review)" was last updated 2026-11-09 — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/themes)

### Inferences
- The "business DNA" knowledge-base facts appear to feed Shopify's AI and agentic surfaces (Shopify Catalog / Shop app / storefront agents). Because they are unpublished and the shop is named "My Store", those surfaces will describe the store poorly until the facts are reviewed and published and the name is fixed. This is an inference from the metaobject type name and fields, not confirmed in Shopify documentation during this audit.
- Since no products are published to the Shop channel and Google is not connected, the catalog cannot reach Shop app search, Google free listings or Shopping.
- Zero-weight variants do not matter for the current flat rates. They would break any weight-based or carrier-calculated rate added later.

### Gaps
- I could not read payment providers or gateways, Shop Pay or Shop Pay Installments status, checkout settings, customer-account settings, or pixels/customer events (no suitable read scope or field was queried successfully).
- I did not check whether the Online Store is password-protected.
- Domain status: only the myshopify.com primary domain was returned. I did not check for pending domain purchases.

---

## 5. Broken, placeholder or inconsistent items

### Takeaway
There are about a dozen visible launch-blockers: the "My Store" name leaking into titles, brand markup and policies; unfilled placeholders ("[Company name & number]", "[X] working days", "[agent name]"); three footer menu columns pointing at menus that don't exist; homepage claims of devices that aren't sold; and a fit-guide page that was designed but never created.

### Cited Findings
- The footer shows "© 2026 lamina · [Company name & number] · Printed and cut in West London". The value is set in `footer-group.json` and is also the schema default in `footer.liquid` — [Theme:sections/footer-group.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [Screenshot:/](https://vtr6n0-jy.myshopify.com/)
- The homepage FAQ "How long does it take?" answers "Made within [X] working days, then sent UK tracked." — [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The footer-group defines 4 menu columns: Hosts (`footer-hosts`), Specimens (`footer-specimens`), Care (`footer-care`) and Sightings (`footer-sightings`). Only `footer-hosts` exists. The other three menus are missing and are skipped silently, so the footer shows only the "Hosts" column. It has no links to Contact, policies, the fit guide, About or social — [Theme:sections/footer-group.json, sections/footer.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL shop menus](https://vtr6n0-jy.myshopify.com/admin/menus)
- Existing menus are main-menu (Home, Catalog, Contact; not used by the header), footer (Search only; unused), customer-account-main-menu, lamina-classes (header: Phones, Tablets, Laptops, Gaming, Cameras, Audio) and footer-hosts. Contact is not linked from the header or footer, and is reachable only from the no-results search state — [GQL shop menus](https://vtr6n0-jy.myshopify.com/admin/menus); [Theme:sections/header.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The homepage host list says Laptops = "MacBook Air and Pro, ThinkPad, XPS, ROG" and Cameras = "Fujifilm, GoPro, DJI". The catalog has no ThinkPad, XPS (Dell) or GoPro products (the laptops are 4 MacBooks and the ROG Zephyrus G14). Tablets lists "BOOX", which does exist — [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- The coverage-compare note says "Phones take the back and sides only." Coverage is consistent within phones (48 with Back / Back + sides). The 16 tablet/e-reader products with "Full wrap" and the 20 with "Body / Full wrap" are explained only as "their own coverage on each product". `coverage_notes` is empty on all products — [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- The "Series 01" sub-nav anchors (Overview, Specimens, Coverage, Fit) all point to homepage sections. "Fit" goes to `#hosts` (the class list), not a fit guide. The CTA reads "Grow one" and links to /collections/phones — [Theme:sections/header-group.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The `page.fit-guide` template is built but no page uses it, and the PDP `fit_page` setting is empty — [Theme:templates/page.fit-guide.json, templates/product.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL shop](https://vtr6n0-jy.myshopify.com/admin/pages)
- The frontpage collection ("Home page") holds 1 product (iPhone 18 Pro Skin), and the homepage template does not render it — [GQL collections](https://vtr6n0-jy.myshopify.com/admin/collections); [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- The PDP "In the pod" promises a "Printed application guide" and a "QR link to a video for your exact model". No application or video content exists on the site (0 pages, 0 articles, no video media) — [Theme:templates/product.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL products](https://vtr6n0-jy.myshopify.com/admin/products)
- The homepage FAQ says to "Upload a photo from your order page" for misprints. The theme has no customer-account templates, and nothing in it supports photo upload on the order page — [Theme:templates/index.json](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [Theme file listing](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)
- Hero copy says "printed and cut… on the day you order it". This contradicts the "[X] working days" FAQ, and the shipping policy's "processed within 1 business day" — [Theme:sections/hero-layers.liquid](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461); [GQL shop](https://vtr6n0-jy.myshopify.com/admin/settings/legal)
- The theme name "lamina 1.0 (review)" suggests the live theme is a review build — [GQL shop](https://vtr6n0-jy.myshopify.com/admin/themes)
- All 6 specimen metaobjects have `swatch_image = null`. Swatches are CSS gradients only, so no real print sample image exists — [GQL setup](https://vtr6n0-jy.myshopify.com/admin/content/metaobjects)
- The Collection SEO titles read "Phones skins", "Laptops skins" and "Consoles & controllers skins", which is grammatically off — [GQL collections](https://vtr6n0-jy.myshopify.com/admin/collections)

### Inferences
- The highest-impact quick fixes, which are admin data changes rather than theme work:
  - rename `shop.name` to "lamina" and set `shop.description`
  - replace the footer company placeholder (UK law requires company name and number on business websites if a limited company)
  - fill the turnaround time
  - create the fit-guide page and set it in the PDP setting
  - create the three missing footer menus, with policy and contact links
  - rewrite the four policies for made-to-order, UK-only, with a proper business contact email
  - publish products to the Shop channel and connect Google & YouTube
  - publish the knowledge-base facts
- The theme is a reasonable base for conversion work. It already has a configurator, sticky add-to-cart and a model-number "Fit check". What it lacks is trust, proof and delivery-promise content and discoverability (filters, finder, structured data).

### Gaps
- Whether the business is a limited company, a sole trader or neither is unknown. The footer placeholder implies a company number is expected.
- Live link checks (404s) were not run. Dead links are inferred from menus missing in the Admin data and from template references.
