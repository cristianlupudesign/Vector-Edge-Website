# SEO playbook for lamina (UK Shopify device-skin store, late 2026)

Research method note: about 17 tool calls. Primary sources: Google Search Central (merchant listing docs and the documentation-updates changelog), Google Merchant Center Help, the Google product taxonomy file (en-GB), Shopify's open product-taxonomy repo, and Shopify Help Center. Keyword evidence comes from live Google autocomplete pulled on 2026-12-03 (`suggestqueries.google.com`, `gl=uk&hl=en-GB`). Autocomplete shows what people type, not how often, so **no search volumes are available**. Google Trends, Ahrefs and Semrush were not reachable (the Ahrefs and Similarweb connectors need authorisation).

## 1. Keyword landscape: how UK shoppers search for skins

### Takeaway
Search behaviour is "[device model] skin" first, then "[device] skin wrap". "Skins" (plural) is the usual autocomplete form for device-class terms. "Wrap" is the main secondary term. "Decal" and "sticker" show up mostly for Kindle and older iPhone queries. "Uk" modifiers appear for several devices (Steam Deck, Kindle, MacBook, Switch 2, laptop, phone skins). dbrand is the reference brand in UK queries ("dbrand alternative uk").

### Cited Findings
Google autocomplete, UK locale, pulled 2026-12-03 ([Google Suggest endpoint, gl=uk](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=iphone+17+pro+skin)):
- "iphone 17 pro skin" → iphone 17 pro skin **wrap**, skin **burgundy**, skin wrap burgundy, skin **case**, skin **black**, skin **transparent**, skin **camera**. "iphone 17 pro max skin" → wrap, wrap burgundy, transparent, case, **template**, wrap **near me**, black. Colour-led long tail (burgundy, black, transparent) is prominent. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=iphone+17+pro+max+skin)
- "galaxy s26 ultra skin" → skin wrap, "samsung s26 ultra skin case", "samsung s26 ultra skin cover", "galaxy s26 ultra clear skin", "galaxy s26 ultra phone skin", "**dbrand** galaxy s26 ultra skin". Both "galaxy" and "samsung" prefixes are used. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=galaxy+s26+ultra+skin)
- "pixel 10 pro skin" → skin wrap, skin case, pixel 10 pro xl skin, pixel 10 pro fold skin, "dbrand pixel 10 pro skin", "pixel 10 pro clear skin". — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=pixel+10+pro+skin)
- "steam deck skin" → steam deck skins **oled**, skins **uk**, skins **lcd**, skins reddit, skin template. "skin for steam deck oled" → **best** skin for steam deck oled, "best dbrand skin for steam deck oled", "white skin steam deck oled". — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=steam+deck+skin)
- "kindle skin" → kindle skins, kindle skin **decal**, kindle skin wrap, kindle skin **sticker**, kindle skins uk, kindle skins **etsy**, kindle skin wrap uk, plus template/Canva (DIY intent). "kindle paperwhite skin" → decal, template, wrap, sticker, "kindle paperwhite skins uk", svg, dimensions. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=kindle+skin)
- "ps5 skin" → ps5 skins, ps5 skin covers, ps5 skins controller, ps5 skin **gta 6**, ps5 skins for console, ps5 skin wrap, ps5 skins custom. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=ps5+skin)
- "switch 2 skin" → switch 2 skins, skins **zelda**, skins **pokemon**, skins uk, skin case, skin wrap. "nintendo switch 2 wrap" → wraps, vinyl wrap, skin wrap pokemon/zelda, skin wrap custom. Licensed-IP modifiers are strong for consoles. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=switch+2+skin)
- "macbook skin" → macbook skins, skin 13 inch, skin cover, skin wrap, skins reddit, "macbook skins **dbrand**", "macbook skins uk". "vinyl skin" → vinyl skin for laptop, macbook, macbook air, phone, ipad, macbook pro, and "vinyl skin for **macbook neo**". The last one suggests a new MacBook model name worth checking against the catalogue. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=vinyl+skin)
- "laptop skin uk" → custom laptop skin uk, dell/lenovo/hp laptop skins uk, 14 inch laptop skin uk, "laptop skin is good or bad". "laptop skin" → full body, 15.6 inch, 14 inch, laptop skins for hp. Size-based generic laptop skins are a separate demand pool. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=laptop+skin+uk)
- "dji mini 5 pro skin" → skin wrap, skin template, drone skins, **reflective** skin, "dji mavic mini 5 pro skin". Drone owners search the exact model. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=dji+mini+5+pro+skin)
- "airpods skin" → skin wrap, airpods skin **dbrand**, skin case, skin template. "controller skin" → controller skins ps5, xbox, xbox series x, fortnite. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=airpods+skin)
- Generic: "phone skin" → phone skins, phone skin wrap, phone skin shop **near me**, phone skins uk, phone skin cutting machine. "phone wrap" → phone wrap skins, phone wrapping near me, phone wrap protection. "iphone decal" → iphone decals, iphone decal skin, iphone decal stickers. Typing "phone skins uk" switches to *case* suggestions (phone cases uk...), which suggests "phone cases" dwarfs "phone skins" as a head term. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=phone+skins+uk)
- Comparison and informational: "iphone skin vs" → "iphone skin vs case", "iphone skin vs case reddit". "how to remove phone skin" and "how to remove mobile skin" both exist as queries. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=iphone+skin+vs)
- Competitor and brand intent: "dbrand alternative" → dbrand alternative **uk**, europe, reddit, eu, switch 2. — [Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=dbrand+alternative)
- UK competitors in the made-to-order skin space: EasySkinz Ltd (brand QSKINZ), which says it does UK production of precision-cut wraps for phones, tablets, laptops and consoles — [Amazon Pay UK blog](https://pay.amazon.co.uk/blog/An-award-winning-brand’s-innovative-way-to-protect-your-devices); [Qskinz FAQ](https://qskinz.com/pages/faq). Wrappz (Bromley), rated 4.4 from 10,893 reviews on Reviews.io — [Reviews.co.uk](https://www.reviews.co.uk/company-reviews/store/wrappz1/Wx4).

### Inferences
- **Intent types.** (a) *Transactional, model-specific*: "[exact model] skin" / "skin wrap". This is the core money keyword and maps 1:1 to product pages. (b) *Transactional, attribute-led*: "[model] skin black / transparent / burgundy / clear / reflective / white". Map these to design and colourway attributes, not new pages. (c) *Commercial investigation*: "best skin for steam deck oled", "dbrand alternative uk", "laptop skin is good or bad", "skin vs case". These suit guides and comparison pages. (d) *Informational/DIY*: "template", "svg", "dimensions", "how to remove". There is some DIY competition, and the queries are a chance for install/removal guides. (e) *Local noise*: "near me" and "shop near me". These are hard to win online-only, so ignore them.
- **Terminology.** Use "skin" as the primary word in H1s and titles and "wrap" as the secondary synonym (e.g. "iPhone 17 Pro Skin – Vinyl Wrap"). Put "decal" and "sticker" in body copy and alt text, mainly on Kindle and e-reader pages. Avoid "case" in titles because it would mislead, but the "skin case" and "skin vs case" queries justify a skin-vs-case guide.
- **Brand+device patterns.** Shoppers use both "galaxy s26 ultra" and "samsung s26 ultra". Product titles should carry "Samsung Galaxy S26 Ultra Skin" so both forms match. The same logic applies to "Nintendo Switch 2", "Valve Steam Deck OLED", "Amazon Kindle Paperwhite" and "Apple MacBook Air 13" (M-chip)".
- **"Uk" modifier.** Put "UK" naturally in collection H1s/meta and the homepage title ("Device skins, printed in the UK"). Don't stuff it into every product title.
- Licensed-IP modifiers (Pokémon, Zelda, GTA 6) show real demand but carry IP and trademark risk. Do not target them. lamina's original "specimen" designs can't capture this demand.
- Autocomplete with `gl=uk` still returned "india", "australia" and "pakistan" variants, so suggestions are not purely UK-sourced.

### Gaps
- No absolute or relative UK search volumes (Google Keyword Planner, Ahrefs, Semrush or Trends would be needed; none were accessible). Prioritise models by launch recency and installed base until Search Console data arrives.
- Bing autocomplete was not checked.
- Competitor SERP ownership (whether dbrand, Amazon or Etsy dominate "iphone 17 pro skin" in google.co.uk) was not observed directly.

## 2. Information architecture: collections, brand/family pages, design landing pages, duplicate handling

### Takeaway
Shopify already canonicalises `/collections/x/products/y` to `/products/y` and blocks filtered and sorted collection URLs in its default robots.txt. The main duplicate risk is lamina's own templated copy across ~97 products, not Shopify URLs. Build a layered hierarchy (device class → brand/family → model product). Add design ("specimen") collections as a second, cross-cutting axis. Index only collections that have unique intros and enough products.

### Cited Findings
- Shopify's default robots.txt allows products, collections, pages, blogs and policies. It blocks admin, cart, checkout, account and order pages, **and blocks filtered and sorted collection URLs that duplicate the main collection page**. — [Shopify Help: Editing robots.txt](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)
- Theme Store themes output canonical URLs for products, collections, pages and blogs. Collection-aware product URLs (`/collections/.../products/...`) canonicalise to the root `/products/` URL by default. Changing this needs custom theme code and risks competing canonicals for products in multiple collections. — [Shopify Community thread](https://community.shopify.com/t/collections-duplicate-content-products-urls/186571); [Shopify blog: set canonical URL](https://www.shopify.com/blog/set-canonical-url-shopify)
- Remaining duplicate sources reported by practitioners: tag-filter URLs (a subset of the same products) and pagination parameters. — [Digismoothie](https://www.digismoothie.com/blog/shopify-duplicate-content); [Meetanshi](https://meetanshi.com/blog/how-to-fix-shopify-duplicate-content/) (vendor blogs, moderate reliability)
- Shopify's URL structure is fixed: the `/products/` and `/collections/` prefixes can't be removed. — [Search Engine Land Shopify technical SEO guide](https://searchengineland.com/technical-seo-for-shopify-a-guide-to-optimizing-your-store-for-search-engines-335251); [Optimising.com.au](https://www.optimising.com.au/blog/fixing-shopify-seo-problems)
- Variant URLs (`?variant=`) canonicalise to the main product URL by default — [Optimising.com.au](https://www.optimising.com.au/blog/fixing-shopify-seo-problems). Google says each variant should have a distinct URL if variants are marked up, using `ProductGroup` with `isVariantOf` and `inProductGroupWithID` — [Google: Merchant listing structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing).

### Inferences
- **Recommended hierarchy (tiers):**
  1. Device-class collections (keep the existing six): `/collections/phone-skins`, `/collections/laptop-skins`, `/collections/console-skins`, `/collections/tablet-ereader-skins`, `/collections/camera-drone-skins`, `/collections/audio-wearable-skins`. Put "skins" in the handle and H1 so it matches the plural autocomplete patterns ("phone skins", "macbook skins", "steam deck skins").
  2. Brand/family collections, but only where there are 4+ models or a family-level query exists: `iphone-skins` (iPhone 17/17 Pro/17 Pro Max/Air, 16 series...), `samsung-galaxy-skins`, `pixel-skins`, `macbook-skins`, `ipad-skins`, `kindle-skins`, `steam-deck-skins` (LCD + OLED), `nintendo-switch-skins`, `playstation-skins` (PS5 + DualSense), `dji-drone-skins`. These pages target the plural "[family] skins" queries. Skip brand pages for one-off brands (e.g. a single Garmin or Sony audio model). Let them sit in the class collection to avoid thin pages.
  3. Product pages per device model are the main ranking pages for "[model] skin". The six specimens should be **variants (design option)** of each device product, not 6 × 97 separate products. This keeps ~97 strong URLs instead of ~580 near-duplicates.
  4. Design ("specimen") collections: one per specimen (e.g. `/collections/specimen-04-...`), plus a "Series 01" hub. These target brand/design discovery and PR links, not generic search. Give each a real editorial intro (the design's story, material and finish), because these pages earn links and press.
- **Variant URLs and design-specific search.** With design-as-variant, `?variant=` URLs canonicalise to the product, which is fine. lamina's designs are not searched by name yet, so splitting them into separate indexable pages has no demand to capture.
- **Faceted filters (Search & Discovery app).** Leave filter and sort URLs blocked as Shopify's default does. Don't build "colour" landing pages through filters. If "[model] skin black" demand proves material, make a curated static collection instead.
- **Tag pages** (`/collections/x/tag`): avoid using tags for customer-facing navigation, or check that the theme adds noindex/canonical. Don't link tag URLs from menus.
- **Breadcrumbs.** Many themes link products through `/collections/x/products/y`. Better practice is internal links pointing straight to canonical `/products/y` URLs (a theme setting or a Liquid `within` filter removal), so crawl budget and link equity aren't wasted on canonicalised duplicates.
- **Thin-collection rule.** Don't create a collection with fewer than ~3–4 products and no unique intro. Merge instead.
- **Handles.** Use model-exact, lowercase handles, e.g. `/products/iphone-17-pro-skin`, `/products/samsung-galaxy-s26-ultra-skin`, `/products/steam-deck-oled-skin`, `/products/kindle-colorsoft-skin`, `/products/dji-mini-5-pro-skin`. Never reuse a handle across generations. Each new model gets a new product, so year-old pages keep their rankings.

### Gaps
- I couldn't confirm Shopify's current default handling of `/collections/*/tag` URLs in robots.txt against official docs (one vendor claims they're disallowed). Check the live `/robots.txt` after the rebuild.
- Whether lamina's chosen theme links products through collection-aware URLs is theme-specific. Check the theme.

## 3. Product page SEO (titles, metas, unique content, images, FAQs, reviews)

### Takeaway
With ~97 templated products, the content that differentiates each page is device-specific facts: model numbers, cutouts, coverage map, compatibility notes and "fits / doesn't fit" warnings. Structure these as metafields so they render as unique copy and feed structured data. FAQ rich results no longer exist (removed May 2026), so FAQs on product pages only help users and on-page relevance.

### Cited Findings
- **FAQ rich results are gone.** Google added a deprecation notice on 8 May 2026 saying the feature would stop appearing from 7 May 2026, and removed the FAQ documentation on 15 June 2026. — [Google Search Central documentation updates](https://developers.google.com/search/updates)
- Review markup rules tightened. On 15 Jan 2025 Google recommended accepting only reviews that include a comment and author name. On 12 Nov 2025 it said not to use multiple ways of indicating what's reviewed. On 24 Jul 2026 it added a guideline on fake and undisclosed incentivised reviews. — [Google Search Central documentation updates](https://developers.google.com/search/updates)
- `aggregateRating` and `review` must follow review-snippet guidelines, and reviewer names must be a valid Person or Team. — [Google: Merchant listing structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)
- Duplicate AggregateRating markup is a common Shopify failure. Shopify's Product Reviews app injected its own JSON-LD alongside the theme's Product markup, and that stopped ratings showing. Judge.me outputs JSON-LD by default and warns that a theme or another app can overwrite or block product schema. — [Shopify Community](https://community.shopify.com/t/shopify-product-reviews-app-outputting-incorrect-json-ld/25063); [Judge.me help](https://judge.me/help/en/articles/8409296); [Zipify help](https://help.zipify.com/en/articles/14754084-how-do-review-apps-affect-structured-data-and-how-do-i-fix-aggregaterating-schema-issues)
- Shopify says Shop product reviews generate review schema automatically and only allow verified purchasers. — [Shopify blog: review schema](https://www.shopify.com/blog/review-schema)
- Google uses both schema.org image markup and the `og:image` meta tag when choosing thumbnails for Search and Discover (update dated 2 March 2026). On 12 May 2025 Google advised referencing image URLs consistently. — [Google Search Central documentation updates](https://developers.google.com/search/updates)
- Breadcrumbs in Google results now show only on desktop (22 Jan 2025). — [Google Search Central documentation updates](https://developers.google.com/search/updates)

### Inferences
- **Title tag pattern** (about 50–60 chars): `{Brand} {Model} Skin – {Finish} Vinyl Wrap | lamina`, e.g. "Samsung Galaxy S26 Ultra Skin – Matte Vinyl Wrap | lamina", or "Steam Deck OLED Skin – Printed Vinyl Wrap UK | lamina". The H1 is the plain product name ("Galaxy S26 Ultra Skin").
- **Meta description pattern:** device + coverage + design count + UK print/dispatch + returns hook, e.g. "Precision-cut skin for the Galaxy S26 Ultra (SM-S948). Back, camera ring and side coverage in six Series 01 designs. Printed to order in the UK." Write it per product. Shopify uses the description excerpt if the meta field is blank.
- **Unique-content block per device**, stored in product metafields so it's templated but factually unique:
  - Model/variant identifiers (e.g. Apple Axxxx model numbers, Samsung SM-S9xx codes, Kindle generation/year). These catch "which skin fits my..." queries and prevent wrong orders.
  - "Fits / does not fit" list (e.g. Steam Deck **OLED vs LCD** are separate; iPhone 17 Pro vs 17 Pro Max; Kindle Paperwhite gen 12 vs earlier).
  - Coverage map (back, sides, camera ring, logo cutout yes/no) and cutout specifics (MagSafe compatibility, camera bump, buttons, S Pen slot, vents on consoles and laptops).
  - Case compatibility (works under thin cases?), screen-protector compatibility, wireless charging and MagSafe notes.
  - Install difficulty plus a link to the device-specific install guide (see section 5).
  - Finish/material (cast vs calendered vinyl, adhesive type, residue-free removal) and the made-to-order lead time.
- **On-page FAQ** (2–4 device-specific questions: "Does it work with MagSafe?", "Will it fit with a case?"). Keep it as HTML for users. Don't count on FAQPage markup for SERP features, since it no longer produces rich results.
- **Images.** Filename pattern `galaxy-s26-ultra-skin-specimen-03-matte.jpg`. Alt text describes the device and design ("Galaxy S26 Ultra with lamina Specimen 03 skin, back view showing camera cutout"). Make sure `og:image` matches the primary product image. Use one consistent CDN URL per image (Shopify CDN does this; avoid apps that rehost).
- **Reviews.** Use exactly one review source that outputs AggregateRating inside (or merged with) the theme's Product JSON-LD. Test with Rich Results Test after installing. Don't incentivise reviews without disclosure. For a new store, consider grouping reviews at the design/family level (displayed text) but keep markup limited to the product page's actual reviews. Rating markup should reflect the item on the page.

### Gaps
- No source quantified the ranking effect of unique vs templated descriptions on Shopify. The recommendation rests on general duplicate-content principles.
- Exact model numbers for each of lamina's 97 devices need to be gathered from manufacturer spec pages, which this research didn't do.

## 4. Technical Shopify SEO (domain, sitemap/robots, CWV, structured data, markets)

### Takeaway
Moving off `.myshopify.com` is the biggest technical priority. International subfolders/hreflang (Markets) require a custom domain, and Merchant Center feed URLs and domain claims are cleaner with one. For structured data, the 2025–2026 change that matters is Google's preference for **organisation-level** shipping and return policies (merchant-level shipping docs launched Nov 2025). Merchant Center settings outrank on-page markup.

### Cited Findings
- **Custom domain.** Every Shopify store gets a default `your-store.myshopify.com` address — [Basic Shopify plan / Shopify Help](https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/plans-features/basic-shopify-plan?term=SEO). You choose a primary domain and redirect all other domains to it — [Shopify Help: primary domain](https://help.shopify.com/en/manual/domains/managing-domains/primary-domain). If myshopify URLs show in Google, community answers say the primary domain isn't set correctly. Shopify's own check is in Settings > Domains — [Shopify Community](https://community.shopify.com/t/remove-myshopify-url-from-google-search-visible-to-the-public/312608) (community-sourced).
- **Markets/international domains** are available on Basic and higher. **Custom domains are required. myshopify.com domains can't be used.** Shopify generates hreflang tags automatically for each international domain or subfolder, and sitemaps include all published languages. Subfolders (e.g. `/en-ie`) inherit the primary domain's authority best. Secondary markets need language+country codes. Deleting a market subfolder creates 404s unless redirected. Submit a sitemap per domain/subdomain in Search Console. The Shopify Geolocation app shut down on 24 March 2025. Multiple currencies require Shopify Payments. — [Shopify Help: Managing international domains](https://help.shopify.com/en/manual/international/managing-international-domains)
- **robots.txt.liquid** can allow/disallow URLs, add crawl-delay, add sitemap URLs and block crawlers. Shopify calls it an unsupported customisation ("Incorrect use of the feature can result in loss of all traffic"). Deleting the template restores defaults. Uploading a theme through admin doesn't import robots.txt.liquid (CLI/Theme Kit does). Blocking AI crawlers doesn't stop Shopify Catalog sending product data to activated agentic storefronts. "Indexed, though blocked" in GSC is usually expected. — [Shopify Help: Editing robots.txt](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)
- **Basic plan limits.** Shopify lists no SEO-specific restrictions on Basic. Notable unavailable features are staff accounts and third-party carrier-calculated shipping. robots.txt.liquid is customisable on every plan. — [Shopify Help: Basic plan](https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/plans-features/basic-shopify-plan?term=SEO); [search summary of Shopify docs and Optimising.com.au](https://www.optimising.com.au/blog/fixing-shopify-seo-problems)
- **Merchant listing structured data (Google).** Required: Product `name`, `image`, `offers`. Merchant listings need `Offer` (not `AggregateOffer`) with price > 0 and currency. Recommended Product properties include `aggregateRating`, `brand.name`, `category`, `color`, `description`, GTIN/`mpn`, `material`, `pattern`, `review`, `sku`. Recommended Offer properties include `availability`, `hasMerchantReturnPolicy`, `itemCondition`, `shippingDetails`, `url`, `priceValidUntil`. Markup should be in the initial HTML, because JS-injected markup can slow or reduce Shopping crawls. Multiple currencies need a distinct URL per currency. — [Google: Merchant listing structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)
- **shippingDetails.** `deliveryTime`, `shippingDestination` and `shippingRate` (value or maxValue plus currency matching the offer) are required. Google recommends a **global shipping policy under Organization markup**, with offer-level used only to override. An offer can reference the global policy via `hasShippingService` with an `@id`. — [Google: Merchant listing structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing). Merchant-level shipping policy docs launched 12 Nov 2025 — [Google Search Central updates](https://developers.google.com/search/updates)
- **hasMerchantReturnPolicy.** Requires `applicableCountry` and `returnPolicyCategory`, plus `merchantReturnDays` for finite windows. `returnPolicyCountry` was added to examples as required (14 Mar 2025). Return policy guidance moved to its own page (10 Jun 2025). Offer-level return policies support only a subset of org-level properties (11 Jul 2025). If both levels exist, Google uses the product-level policy. — [Google: Merchant listing](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing); [Google Search Central updates](https://developers.google.com/search/updates)
- **Precedence.** Product-level Merchant Center feed settings beat the Content API, which beats Merchant Center/Search Console settings, which beat product-level markup, which beats organisation-level markup. — [Google: Merchant listing structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)
- Other 2025–26 ecommerce markup changes: `priceType`/strikethrough and member-price examples (13 Feb 2025); loyalty-program markup (Jun 2025); `hasAdultConsideration` (20 May 2026); `Product.category` accepts Text or CategoryCode plus a new "Sale duration" section (7 Jul 2026). Sitelinks search box removal was announced 29 Nov 2024. Google added a note on smaller core updates (9 Dec 2025) and a ranking-updates section (24 Nov 2026). — [Google Search Central documentation updates](https://developers.google.com/search/updates)

### Inferences
- **Domain.** Buy a short `.com` or `.co.uk` (e.g. `lamina.co.uk` or `getlamina.com`; check availability) **before** launch or Merchant Center setup. Set it as primary and confirm the myshopify address 301s to it. Verify the domain property in Search Console and Bing Webmaster Tools (Bing can import from GSC). Submit `/sitemap.xml`. A `.co.uk` gives a mild UK relevance signal. A `.com` with `/en-ie`, `/en-us` subfolders scales better if EU and US sales are planned. Either works with Markets subfolders.
- **Structured data stack:**
  - `Organization` (sitewide, homepage): name, logo, url, sameAs (Instagram/TikTok/Pinterest), contactPoint, plus **`hasMerchantReturnPolicy`** (UK, finite window or a "made to order – faulty only" policy; be accurate) and **`hasShippingService`/shipping policy** (Royal Mail tiers, GB destination, handling + transit `deliveryTime` that reflects made-to-order production days).
  - `Product` per page: brand "lamina", sku, `color`/`pattern` per design variant, `material` "vinyl", `category`, `Offer` in GBP with availability, `itemCondition` NewCondition, offer-level `hasShippingService` @id reference.
  - With design variants: `ProductGroup` (`productGroupID`, `variesBy: pattern`, `hasVariant`). Check whether the theme (Dawn/Horizon-era themes output JSON-LD via Liquid's `structured_data` filter) already does this. Otherwise add custom Liquid JSON-LD. Avoid stacking schema apps on top of theme markup.
  - `BreadcrumbList` (desktop-only display now, still useful for understanding).
  - Skip `FAQPage` for SERP purposes (deprecated).
  - Mirror shipping and returns in **Merchant Center settings** too, because they outrank markup.
- **Core Web Vitals on Shopify.** Use an Online Store 2.0 theme with few apps. Limit to one or two web fonts (preload, `font-display: swap`, or system stack). Serve images through Shopify's `image_url` with `srcset`/`sizes`, use lazy-loading below the fold but **not** on the LCP hero/product image, and set explicit dimensions to avoid CLS. Audit app script injection (review widgets, chat, popups are the usual INP and LCP offenders). Watch INP on variant pickers and mockup viewers. Check CrUX in Search Console once traffic exists. A low-traffic new store will have no field data for months, so use Lighthouse/PageSpeed lab data.
- **Hreflang.** Only needed if lamina sells to Ireland, the US or the EU with separate subfolders. Shopify automates hreflang once Markets subfolders exist on a custom domain. For UK-only, set one market and skip it.
- **Sitemap.** Shopify auto-generates `/sitemap.xml` with child sitemaps for products, collections, pages and blogs. Unpublished/hidden products drop out. Don't publish placeholder products for unreleased devices without real content (see section 5 for the pre-order approach).

### Gaps
- I couldn't fetch an official Shopify page confirming exact myshopify → primary-domain 301 behaviour (the primary-domain help page fetched didn't state it). Community sources agree it redirects once primary is set.
- No source fetched on current Shopify CWV benchmarks or specific theme performance. The CWV recommendations above are general best practice, not cited.
- Whether lamina's theme already emits `ProductGroup`/variant markup is unverified.

## 5. Content strategy (guides, launches, comparisons)

### Takeaway
Autocomplete confirms informational demand for "skin vs case", "how to remove phone skin", "best skin for [device]", "dbrand alternative uk" and DIY "template/dimensions" queries. A small "Guides" hub (a Shopify blog named "guides") with device-family install guides, a skin-vs-case explainer, a removal guide and a UK-focused "dbrand alternatives" comparison would cover this. Device-launch pages are the highest-leverage tactic for a made-to-order printer.

### Cited Findings
- Query evidence: "iphone skin vs case" (+ "reddit"), "how to remove phone skin", "how to remove mobile skin", "best skin for steam deck oled", "laptop skin is good or bad", "dbrand alternative uk/europe/eu", "[device] skin template/svg/dimensions" — [Google autocomplete, UK](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=how+to+remove+phone+skin)
- New-model queries appear in autocomplete early, e.g. "pixel 10 pro fold skin", "iphone 17 pro max skin wrap", "vinyl skin for macbook neo" — [Google autocomplete, UK](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=vinyl+skin)
- Shopify's native blog is limited (no categories or advanced SEO fields per practitioners), and robots.txt.liquid can add sitemap URLs — [Optimising.com.au](https://www.optimising.com.au/blog/fixing-shopify-seo-problems); [Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)
- Google noted (Dec 2025) that content improvements can lift rankings between smaller core updates without waiting for a major one — [Google Search Central updates](https://developers.google.com/search/updates)

### Inferences
- **Hub structure.** Create a Shopify blog with handle `guides` (`/blogs/guides/...`) and use blog tags for families. Link the hub from the footer and main nav. Link every product page to its matching install guide, and every guide back to the products.
- **Priority content (in order):**
  1. **Install guides by family** (one per form factor, not per model): phone (camera-ring alignment, heat-gun/hairdryer edges), laptop/MacBook (lid + palm rest), Steam Deck/handheld (grips and vents), Kindle/e-reader, DJI drone (arms, sensors, weight note). Embed a short video (VideoObject markup) to target video results.
  2. **"How to remove a skin without residue"**, with heat, angle and adhesive remover steps.
  3. **"Skin vs case: which protects your phone?"**, honest about scratch vs drop protection.
  4. **"Best Steam Deck OLED skins in the UK"** / **"dbrand alternatives in the UK"**. Write these as fair comparisons covering shipping time to UK, import duty/VAT on non-UK brands and made-to-order lead time. Don't misrepresent competitors.
  5. **"Which [device] do I have?" identifier guides** (iPhone model numbers, Kindle generations, Steam Deck LCD vs OLED, Galaxy model codes). These capture fit anxiety and cut returns.
  6. **Glossary/materials page** (cast vs calendered vinyl, matte/gloss/textured, air-release adhesive). It works as a link target and supports E-E-A-T.
- **Device-launch playbook.** When a device is announced (iPhone in September, Galaxy S in January/February, Pixel in August), publish the product page on announcement day with confirmed dimensions, a "pre-order – ships from [date]" status and an honest availability note, so the URL gets crawled and accrues links before competitors. Use Shopify's pre-order handling (`availability: PreOrder` in markup and Merchant Center `availability = preorder` with `availability_date`). Keep handles stable and never repurpose old-model URLs.
- **Avoid thin programmatic content.** Don't generate 97 install guides. Use family-level guides plus per-product metafield notes.
- **Specimen/design stories.** These make editorial pages for the six designs (inspiration, process, print method) and support PR.

### Gaps
- No search-volume data to rank these topics. No direct observation of who currently ranks for "skin vs case" in google.co.uk.

## 6. Google Merchant Center / free listings / feed optimisation

### Takeaway
Free product listings through Shopify's Google & YouTube app are probably lamina's fastest route to Google visibility. Product titles must lead with the exact device model. Custom made-to-order skins qualify for `identifier_exists = no` (GTIN/MPN blank, brand = lamina). Set `google_product_category` and Shopify product category per device class. Use custom labels for device class, launch recency and design.

### Cited Findings
- `identifier_exists`: for new products without GTIN/MPN/brand-compliant identifiers, set it to `no`/`false`. Google's examples are custom or one-of-a-kind goods (custom T-shirts, art, handmade items), with worked examples of a custom dress and hand-knitted scarf where GTIN and MPN are left blank. Use it only when certain no identifier exists. Misuse where identifiers exist triggers a warning. Merchant API accepts only `true`/`false`. — [Google Merchant Center Help: identifier_exists](https://support.google.com/merchants/answer/6324478?hl=en-GB)
- For custom products, practitioners use the store name as brand. Google has said it would demote products that misuse `identifier_exists`. — [search summary of Google MC help 6324478](https://support.google.com/merchants/answer/6324478); [Google Ads blog 2014](https://adwords.googleblog.com/2014/03/enforcement-of-google-shopping-unique.html?m=1)
- Shopify merchants report the setting sometimes doesn't stick through the channel. A suggested workaround is a Merchant Center feed rule setting `identifier_exists` to "no" with GTIN/MPN blank. — [Shopify Community](https://community.shopify.com/t/problem-with-you-need-to-add-a-gtin-or-mpn/59873/26); [Shopify Community](https://community.shopify.com/t/how-to-update-identifier-exists-through-shopify/12481/15) (anecdotal)
- Google's custom labels 0–4 group products for reporting and bidding, and feed rules can assign them automatically. `product_type` is a free-text attribute. `condition` values must be English (new/refurbished/used). — [Google: Custom label](https://support.google.com/merchants/answer/6324473?hl=en); [Google: Product data specification](https://support.google.com/merchants/answer/7052112?hl=en)
- The Shopify Google & YouTube channel requires an online store that isn't in private or password-protected mode, plus a valid payment provider. Domain claims can be transferred to the MC account connected to Shopify. — [Shopify Help: Google & YouTube requirements](https://help.shopify.com/en/manual/online-sales-channels/marketplaces/google/requirements)
- Feed URLs should be the final primary-domain URLs. A community post reports redirects get rejected by MC (unverified). — [Shopify Community](https://community.shopify.com/t/how-can-i-change-google-feeds-to-match-my-redirected-url/145482)
- **Relevant Google product taxonomy (en-GB) categories:** 7530 *Electronics > Electronics Accessories > Computer Accessories > Computer Covers & Skins*; 5523 *Electronics > Electronics Accessories > Electronics Films & Shields > Electronics Stickers & Transfers*; 264 *Electronics > Communications > Telephony > Mobile Phone Accessories* (no dedicated "phone skin" leaf in Google's list); 8111 *... Mobile-Phone Camera Accessories*. — [Google product taxonomy en-GB](https://www.google.com/basepages/producttype/taxonomy-with-ids.en-GB.txt)
- **Shopify Standard Product Taxonomy** has more specific leaves, which Shopify maps for channels: `el-4-8-4-13` *Mobile & Smart Phone Accessories > Mobile Phone Skins & Wraps*; `el-7-8-2-3` *Computer Covers & Skins > Laptop Skins & Wraps*; `el-7-8-4-1-5` *E-Book Reader Accessories > E-Book Reader Skins*; `el-7-9-11-2-2` *Game Controller Accessories > Game Controller Skins*; `el-2-1-2-8` *Headphone & Headset Accessories > Headphone Skins & Wraps*. — [Shopify product-taxonomy (GitHub)](https://raw.githubusercontent.com/Shopify/product-taxonomy/main/dist/en/categories.txt)

### Inferences
- **Feed title formula** (front-load the model; Shopping matches on title): `{Brand of device} {Model} Skin – {Design name} {Finish} Vinyl Wrap`, e.g. "Samsung Galaxy S26 Ultra Skin – Specimen 03 Matte Vinyl Wrap". In Shopping, each variant is its own item, so variant-level titles can include the design.
- Set the **Shopify product category** per product to the specific leaf above (phones → Mobile Phone Skins & Wraps; MacBooks/laptops → Laptop Skins & Wraps; Kindle → E-Book Reader Skins; controllers → Game Controller Skins; AirPods/headphones → Headphone Skins & Wraps). For Steam Deck, Switch, PS5 consoles, iPads and drones, no exact leaf turned up in this grep, so use Google 5523 *Electronics Stickers & Transfers* or the closest parent. Check that the feed's `google_product_category` maps sensibly.
- `product_type` (free text, lamina's own hierarchy): "Skins > Phones > Apple > iPhone 17 Pro". `brand` = lamina. `identifier_exists` = no. `condition` = new. `mpn` blank (or an internal SKU only if lamina treats it as an MPN, which isn't recommended). `color`/`pattern` = design name. `material` = vinyl.
- **Custom labels:** 0 = device class, 1 = device family/brand, 2 = launch cohort ("2026-new", "2025", "legacy"), 3 = design/specimen, 4 = margin or bestseller flag. These matter mostly for later Performance Max/Shopping campaigns but cost nothing to set now.
- **Shipping and returns in MC:** configure UK shipping with handling time that includes made-to-order production days, so delivery estimates are honest and no mismatch is flagged. Configure a return policy (if made-to-order items are non-returnable except faulty, state that accurately in MC, on the policy page and in markup). Mismatches between feed, page and checkout are a common disapproval cause.
- Use **image quality**: plain-background product images as the main feed image, lifestyle as additional images. No overlay text or watermarks on the main image (standard Shopping image policy).
- Launch MC only after the custom domain is live and the store password is removed, so the claimed site URL matches.

### Gaps
- No official 2026 Shopify note confirmed whether the Google & YouTube app still exposes age group, gender, condition and custom label fields in the product editor. Community reports are inconsistent — [Shopify Community](https://community.shopify.com/t/how-to-add-google-attributes-sepcially-age-group-and-gender-at-product-creation/246166). Check in the admin.
- No official Google page describing a "GTIN exemption request" process was found. The documented route is `identifier_exists`.

## 7. Link building / digital PR for a small design-led UK brand

### Takeaway
No high-quality 2025–26 source specific to device-skin link building was retrieved. Recommendations are inferred from lamina's strengths: original designs, UK production, and launch-day speed. The Wrappz and EasySkinz/Qskinz precedents show UK skin brands earn press and review footprint (TechRadar coverage of EasySkinz, ~10.9k Reviews.io reviews for Wrappz).

### Cited Findings
- EasySkinz got TechRadar editorial coverage for an iPhone 7 skin launch, so tech-press coverage of skin launches has precedent — [TechRadar](https://techradar.com/news/easyskinz-make-sure-your-iphone-7-is-both-beautiful-and-protected)
- Wrappz has 10,893 reviews (4.4) on Reviews.io, a review-platform footprint at scale — [Reviews.co.uk](https://www.reviews.co.uk/company-reviews/store/wrappz1/Wx4)
- Google updated its site reputation abuse policy (Jan 2025 FAQ additions; Aug 2026 EEA enforcement adjustment), which matters if buying placements on large publishers' third-party sections — [Google Search Central updates](https://developers.google.com/search/updates)

### Inferences
- **Launch-day PR.** Pitch "first UK skins for [new device]" with press imagery to UK tech desks (Pocket-lint, TechRadar, Stuff, T3, Trusted Reviews, Android Central/9to5 roundup editors) for "best accessories for [device]" roundups. These are updated at launch and link out.
- **Design-led PR.** Each Series 01 specimen is a story (designer, print process, limited series). Pitch design blogs (It's Nice That, Creative Boom, Design Week), UK maker/indie directories and "Made in Britain"-style listings if eligible.
- **Community.** r/SteamDeck, r/kindle, r/macbook and drone forums drive "reddit" queries (seen in autocomplete: "steam deck skins reddit", "macbook skins reddit"). Do genuine participation and giveaways, not link drops. These links are nofollow but they build brand search.
- **Creator seeding.** Send Steam Deck, Kindle (BookTok) and drone creators skins. YouTube/TikTok install videos produce brand searches and occasional links.
- **Linkable assets.** Device identifier guides ("Which Kindle do I have?") and a printable template or measurement reference get cited by forums and DIYers. Weigh this against cannibalising sales.
- **Reviews platform.** Use Google Customer Reviews (free via MC) or a Shopify review app feeding seller ratings. Trustpilot/Reviews.io pages also rank for brand+"reviews" queries.
- Avoid paid guest posts and link schemes, especially placements on big publishers' coupon/third-party sections (site reputation abuse risk).

### Gaps
- No up-to-date Ahrefs/Moz/Search Engine Land source on small-ecommerce digital PR in 2026 was fetched. Treat this section as expert inference.
- Competitor backlink profiles (dbrand UK, Wrappz, Qskinz) weren't analysed (the Ahrefs connector wasn't authorised).

## 8. Shopify Basic plan limits that affect SEO

### Takeaway
Basic has no material SEO feature restrictions. Custom domains, Markets subfolders with auto-hreflang, robots.txt.liquid, sitemaps, metafields and the Google & YouTube channel all work on Basic. Platform-wide constraints (fixed `/products/` and `/collections/` paths, limited blog) apply to every plan.

### Cited Findings
- Basic plan's notable unavailable features are staff accounts and third-party carrier-calculated shipping. No SEO features are listed as restricted. — [Shopify Help: Basic plan](https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/plans-features/basic-shopify-plan?term=SEO)
- International domains/subfolders (Markets) are available on Basic or higher, need a custom domain, and multi-currency needs Shopify Payments — [Shopify Help: Managing international domains](https://help.shopify.com/en/manual/international/managing-international-domains)
- robots.txt.liquid is customisable on all plans — [Shopify Help: Editing robots.txt](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)
- URL prefixes are fixed platform-wide, and the native blog lacks categories and advanced SEO fields — [Optimising.com.au](https://www.optimising.com.au/blog/fixing-shopify-seo-problems)
- One third-party guide says Basic lacks advanced reporting (claim may be dated) — [search summary, third-party guide](https://www.optimising.com.au/blog/fixing-shopify-seo-problems)

### Inferences
- Basic has no staff accounts, so an SEO contractor would need collaborator access (Shopify Partner collaborator requests don't use staff seats). Verify this in the current plan terms.
- Limited native analytics on Basic makes Google Search Console + GA4 (via the Google & YouTube app) essential for SEO measurement.
- Shopify's variant limits per product (worth checking the current cap) matter if designs × finishes × devices are modelled as variants. Six designs × a few finishes stays well within typical limits.

### Gaps
- Current Shopify Basic pricing and the exact 2026 variant-per-product limit weren't verified.
