# Fix lamina's foundations, then earn recommendations

lamina does not need a redesign first. It needs to stop launching under someone else's name. The store already has the hard parts: 97 device products with clean handles and filled SEO fields, a working configurator with a sticky add-to-cart, model-number metafields on 85 products, and a fit guide that is built but not published. Its defects, though, make it invisible to the systems that now send shoppers, and they make it look unfinished to a first-time buyer. The shop is still named **"My Store"**, and that name leaks into page titles, the Product schema brand and the policies. **All 97 products have no Shopify product category.** On its own that excludes them from Shopify Catalog, the feed behind ChatGPT, Copilot and Google AI Mode ([Shopify Help](https://help.shopify.com/en/manual/shopify-catalog/requirements)). Products are published only to the Online Store, there is no Google channel, and the policies are unedited templates that contradict the made-to-order model ([store audit](https://vtr6n0-jy.myshopify.com/admin/settings/legal)). The plan below runs in four phases:

1. **Fix first (about two weeks):** identity, policies, categories, domain and shipping.
2. **Launch (January):** add what sells a made-to-order skin (real photos, a device finder, an honest delivery date and a free-reprint fit guarantee), together with unique device fact sheets, full structured data and Merchant Center.
3. **First 90 days:** guides, reviews and off-site mentions, which track AI visibility more closely than backlinks do.
4. **Later:** limited Series drops, premium tiers and pages ready on device launch day.

On the offer, lamina should sell original art and a guaranteed fit at £14–18 for phones rather than chase the £8–10 UK street price. It should also cut its top laptop and console prices, add an e-reader tier and lower the free-shipping threshold from £50 to about £30. One fact shapes all the AI work. As of late November 2026, every native in-chat checkout serves only US buyers (Google also covers Canada and Australia) ([Shopify](https://www.shopify.com/ca/blog/how-agentic-commerce-works)). For UK shoppers, the realistic goal is to be found by AI assistants and to send those shoppers to lamina's own fast checkout.

## A strong product setup is hidden behind "My Store"

The audit points to an unusual starting position. Much of the work that new stores usually skip has been done, while the cheap identity basics have not. Every product has a custom SEO title and meta description. Every image has alt text. Handles are model-exact and short (e.g. `iphone-18-pro-skin`). Tags organise the catalogue by class and brand. Metafields hold release years, model numbers and inline line drawings ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)). The custom theme "lamina 1.0 (review)" includes a product-page configurator: a device ("Host") picker, a specimen (design) picker, coverage and finish options, a "Fit check" note and a sticky bag bar. It also has a ready-made fit-guide template with eight "how to find your model number" blocks ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). The rebuild should keep this foundation and fix the gaps around it.

The gaps fall into three groups. **Identity and legal defects** make the store look unfinished. **Data gaps** make it invisible to Google Shopping and AI agents. **Missing proof** gives a cautious shopper no reason to trust a store with no orders. The table lists the launch-blockers in priority order.

| Defect found | Evidence | What it costs |
|---|---|---|
| `shop.name` = "My Store", `shop.description` null | Theme appends "\| {{ shop.name }}" to every `<title>` and uses it as `og:site_name` and the Product schema brand ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)) | Titles likely render as "…\| lamina \| My Store". Search results and AI feeds show the wrong brand |
| Product category null on all 97 | `category` null; only free-text `productType` set ([products](https://vtr6n0-jy.myshopify.com/admin/products)) | "Uncategorized products" are excluded from Shopify Catalog and agentic storefronts ([Shopify Help](https://help.shopify.com/en/manual/shopify-catalog/requirements)) |
| Policies are unedited templates | "My Store" appears 28 times in the Terms. The Terms still contain "[agent name]". The refund policy talks about "tags" and "original packaging". Shipping says "processed within 1 business day" and adds EU customs text for a UK-only store ([policies](https://vtr6n0-jy.myshopify.com/admin/settings/legal)) | Erodes trust. Agentic storefronts require completed ToS, Privacy and Refund policies ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)) |
| Contradictory turnaround promises | Hero says printed "on the day you order it". FAQ says "Made within [X] working days". Policy says 1 business day ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)) | No credible delivery date, which matters because slow delivery is cited by 20% of cart abandoners ([Baymard](https://baymard.com/blog/cart-abandonment-rate)) |
| Visible placeholders | Footer "[Company name & number]". FAQ "[X]" ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)) | Looks unfinished. Limited companies must display these details |
| Personal contact details | A personal Yahoo email printed in policies; a residential Ruislip address as the shop location ([settings](https://vtr6n0-jy.myshopify.com/admin/settings)) | Weak trust signal and a privacy risk |
| No custom domain | Primary domain is `vtr6n0-jy.myshopify.com` ([settings](https://vtr6n0-jy.myshopify.com/admin/settings)) | Markets subfolders need a custom domain ([Shopify Help](https://help.shopify.com/en/manual/international/managing-international-domains)). Brand-entity signals build up on a throwaway URL |
| One channel only | All 97 products on the Online Store only. Shop channel empty. No Google & YouTube channel ([settings](https://vtr6n0-jy.myshopify.com/admin/settings/apps)) | No free Google listings, no Shop app, no Merchant Center route into AI Mode and Gemini |
| Broken navigation | 3 of 4 footer menus don't exist. Contact isn't linked from the header or footer. The fit-guide page was never created ([menus](https://vtr6n0-jy.myshopify.com/admin/menus)) | Shoppers can't find policies, contact or fit help |
| Homepage claims devices not sold | Lists ThinkPad, XPS and GoPro; the catalogue has none ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)) | Misleading copy and dead-end visits |

The content layer is thin even where fields are filled. Product descriptions run **46–82 words**, assembled from a few rotating sentence templates. None covers camera cut-outs, MagSafe, button layout, case compatibility, application or removal. Every product has exactly **one image**: a blueprint line drawing showing a specimen that usually differs from the specimen the product page selects by default. No product page or homepage shows a photo of a skinned device, a review, a delivery estimate or a returns promise ([store audit](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin)). No SKU, GTIN or weight is set on any variant. The theme outputs only a basic Product/Offer JSON-LD block, with no Organization, breadcrumb, shipping or return-policy markup ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). The store has no reviews, SEO, email-marketing or analytics app beyond Shopify Messaging ([apps](https://vtr6n0-jy.myshopify.com/admin/apps)).

Two design choices need decisions rather than fixes. First, **specimens are stored as line-item properties, not variants**. That keeps the catalogue at 446 variants, but specimen-and-device combinations then have no indexable images, no feed items and no per-design analytics. Google Shopping and AI agents see only "{Device} Skin" with one drawing. Second, the biology-themed labels ("Host", "Hatchery", "Epidermis", "Grow one") give the brand character, but they replace the words first-time visitors and parsing agents expect (Device, Cart, Finish) ([store audit](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). The roadmap resolves both: specimens become a real product option, and standard terms lead, with the biology language kept as flavour.

## Sell original art and a guaranteed fit, not £9 vinyl

The UK market has three price tiers, and lamina belongs in the middle one. At the bottom, **Wrappz** sells a back-only phone skin for £8.95 plus £2.95 Royal Mail ([Wrappz](https://www.wrappz.com/skins/phone-skins/iphone-skins/iphone-17-skin)). **Qskinz** lists UK-made 3M skins at £14.95–17.95 but is almost always on sale at £7.95–9.95 ([Qskinz](https://qskinz.com/)), and eBay listings sit at £8.99–12.99 ([eBay UK](https://www.ebay.co.uk/shop/iphone-wrap)). At the top, **dbrand** prices phone skins at $25.45–30.55 and charges $8.95 shipping under $65. Its prices are in USD, and import fees may be charged on delivery, "outside dbrand's control" ([dbrand](https://dbrand.com/shop/skins/dbrand-cube-skins); [dbrand UK shipping](https://dbrand.com/shipping/united-kingdom/aramex-ground-uk)). At an assumed exchange rate, a UK buyer ordering a single dbrand phone skin pays roughly £26–31 delivered. That is an estimate, but the direction is clear. lamina's £14–18 phone price is defensible if the page proves what justifies it: original art, a matte or gloss laminate, a model-exact cut, UK print-to-door with no customs charges, and a reprint if it doesn't fit. lamina cannot win at the £8–10 street price and should not try. It should also avoid the permanent fake "sale" that trains UK buyers to wait for discounts. That practice also risks breaching the DMCC Act's pricing rules ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)).

The prices that need changing are at the edges. lamina's top laptop (£44) and console (£49) prices sit at or above dbrand's real-leather MacBook Air kit at $48.95 ([dbrand](https://dbrand.com/shop/skins/apple-macbook-air-13-skins-2025-m4)) and near Slickwraps' textured M5 skins at $61.95 ([Slickwraps](https://www.slickwraps.com/products/macbook-pro-14-m5-limited-edition-skins)), but lamina's product is printed vinyl. E-readers appear to sit in the £22–36 tablet tier, two to three times the £7–16 Etsy range for Kindle and Kobo skins ([Etsy UK](https://www.etsy.com/uk/market/paperwhite_skin)). E-readers, cameras and drones are also where the sourced premium brands appear thinnest ([Qskinz](https://qskinz.com/)), so this is lamina's best niche to lead with. Pricing it out of that niche would be a mistake.

| Device class | lamina now | Benchmark | Recommendation |
|---|---|---|---|
| Phone | £14–18 | Wrappz £8.95 + £2.95; Qskinz £14.95–17.95 list; dbrand ≈£26–31 landed | Keep. £14 back, £16–18 back + sides |
| E-reader | inside £22–36 tablet tier | Etsy £7–16 | New e-reader tier at about £14–18 |
| Laptop | £24–44 | dbrand standard ≈£19–22, leather ≈£37–39 | Cap standard at about £34–39. Keep £44 for full sets |
| Console/handheld | £29–49 | dbrand Steam Deck/Machine ≈£25–29; Skinit/MightySkins Switch 2 $29.99–39.99 | Cap standard at about £34–39. Use £49 for console + controller sets |
| Watch / tablet | £10–14 / £22–36 | No benchmark found | Hold, and review once sales data exists |

On the offer itself, competitors earn extra revenue from named coverage kits (dbrand's "Essential" and "Deluxe"), premium materials priced about 20% above standard (dbrand Glow Circuit $30.55 vs $25.45), case-and-skin bundles, and limited drops that build resale demand (dbrand's Robot Camo resells for about £30) ([dbrand](https://dbrand.com/shop/skins/dbrand-cube-skins); [PicClick UK](https://picclick.co.uk/Dbrand-Limited-Edition-Robot-Camo-Skin-184619041424.html)). lamina's versions of these should fit its identity:

- **Specimen Sets.** The same design across a phone, a laptop and earbuds or a watch, with a multi-device discount. This needs a device picker for each item in the set.
- **Named coverage tiers.** Replace "Back / Back + sides" with named, comparable tiers.
- **A premium textured or soft-touch finish,** added once the base range sells.
- **Numbered Series drops** that follow on from "Series 01".
- **Gift cards, enabled immediately.** They are native on Basic and remove the wrong-model risk for gift buyers ([Shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers)). It is 3 December, so a gift card is the only lamina product that can still be a Christmas present without a delivery promise.

Two current offers should be dropped or moved at launch. The **"Your design" upload** is priced the same as a specimen. That puts lamina in the most crowded part of the market, where Wrappz sells photo skins at £8.95, and it undercuts the original-art story. It also changes the legal and channel position: genuinely personalised goods are excluded from Google's agentic checkout ([Google Merchant Center Help](https://support.google.com/merchants/answer/16837055?hl=en-my)), and only goods made to the customer's specification get the clear exemption from the 14-day cancellation right. Hide the upload at launch and bring it back later as a separate product with an upcharge, as MightySkins does ($34.99 custom vs $29.99 designed) ([MightySkins](https://mightyskins.com/products/nintendo-switch-2-custom)). Licensed-IP designs, such as the Pokémon and Zelda modifiers visible in Switch 2 autocomplete, carry trademark risk and should be avoided ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=switch+2+skin)).

The most common complaint in the category answers what lamina should promise. dbrand reviewers report edges peeling within days, bubbling and misalignment, and dbrand replies that the skin wasn't heated enough ([Trustpilot](https://www.trustpilot.com/review/dbrand.com?page=10)). Slickwraps reviewers report weak adhesive and peeling under cases ([Trustpilot UK](https://uk.trustpilot.com/review/slickwraps.com?page=2)). A made-to-order printer can reprint cheaply, so lamina should offer a **plain-language guarantee**: a free reprint for a misprint, a wrong-model order caught before printing, or a failed first install. It should also include a heat-install card in every pack, provide a real device-family install video behind the QR code it already promises, and state on every product page whether the skin works under a case.

## Fit confidence and a delivery date decide the sale

### Start from the device, and stop wrong-model orders before printing

The category leader structures its whole journey around the device: choose a manufacturer, then an exact model distinguished by year and chip, then a design ([dbrand](https://dbrand.com/search)). lamina's catalogue is already one product per device, so the main change is a **device finder** to replace the plain product search box. It should go Category, then Brand, then Model, with type-ahead that matches marketing names and model numbers (e.g. "A3063" → iPhone). It should remember the chosen device so collections can filter to it. Today, native search does not index the `model_numbers` metafield, and collections have no filters or sorting. "Most relevant" ordering puts OnePlus 13 and Nothing Phone (2a) above the iPhones on the Phones page ([store audit](https://vtr6n0-jy.myshopify.com/collections/phones)). The cheapest fixes come first:

- write model numbers into visible product copy, which helps search, SEO and AI matching at once;
- sort collections by brand and recency;
- add brand and family filters through Shopify's Search & Discovery app, keeping filtered URLs out of the index, which Shopify's default robots.txt already does ([Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)).

The "Host" switcher on each product page should list same-brand siblings, not the first four products in the collection. The iPhone 18 Pro page currently offers a OnePlus and a Nothing phone ([store audit](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin)).

Made-to-order gives lamina a natural safety window for wrong-model orders, and the plan uses it three ways:

1. Publish the fit-guide page and link it from the product-page `fit_page` setting.
2. Replace the hard-coded "Match yours under Settings › About" with instructions for each device class. That line is wrong for consoles, cameras and AirPods.
3. Add a required "I've checked my model" confirmation that names the exact model, and send a post-order email that restates the model and invites a correction before printing.

### Make the product page prove the product

Baymard's evidence sets three priorities for the product page. First, **show the product in scale and in context**: 42% of users try to judge scale from images ([Baymard](https://baymard.com/blog/in-scale-product-images)). Second, **give enough resolution and zoom** to judge texture, which is how a buyer tells Matte from Gloss. Third, **state a delivery date, not a shipping speed**: "What users really care about is the date of delivery", and 41% of sites still don't show one ([Baymard](https://baymard.com/blog/shipping-speed-vs-delivery-date)). The gallery for each device should therefore lead with the selected specimen rendered on that device's silhouette. The render should change when design, coverage or finish changes. After that come a photo of a real installed skin in a hand, macro shots of matte vs gloss, an edge close-up that shows the difference between back and back + sides, and a short install clip. Near the add-to-cart button, a single line such as "Printed to order in West London · order today, arrives [date range]" should be computed from one honest production time plus the Royal Mail service. The UK made-to-order benchmark is Wrappz's 2–4 working days production plus 1–2 days post ([Wrappz](https://www.wrappz.com/skins/phone-skins/iphone-skins/iphone-17-skin)). lamina should choose a number it can always hit and use it everywhere: hero, FAQ, policy, Merchant Center and schema.

Below the buy box, short accordions should cover installation, material specification (vinyl type, laminate, residue-free removal, if true), care, case compatibility and the reprint promise. Payment logos and express buttons should be visible because distrust with card details causes 19% of abandonments ([Baymard](https://baymard.com/blog/cart-abandonment-rate)). The sticky bag bar, which currently overlaps the device section on desktop, needs a layout fix ([store audit](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin)).

### Build trust lawfully before reviews exist

Since 6 April 2025, the DMCC Act has banned outright fake reviews, reviews that hide an incentive, and fake urgency. That rules out evergreen countdowns, timers that reset, and "only 3 left" on print-on-demand stock. Most offences are strict liability ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)). Google added its own guideline on fake and undisclosed incentivised reviews on 24 July 2026 ([Google Search Central](https://developers.google.com/search/updates)). lamina's first reviews must therefore come from genuine early buyers: the launch list, plus friends and family who actually pay. Use **Judge.me's free plan**, which covers photo and video reviews and rich-snippet output ([Judge.me](https://judge.me/compare/okendo-vs-judgeme)). Send automated requests 7–10 days after delivery, and offer any photo-review incentive openly and regardless of rating. Creator content should be labelled "#gifted" and kept separate from customer reviews. Until reviews build up, trust comes from specifics:

- a founder and print-room story with real photos of the West London setup;
- a named contact on a business email address;
- the reprint guarantee;
- a custom domain;
- complete, made-to-order-specific policies.

Clear dates for a Series drop or a true edition cap remain legal, and early access for the email list is legitimate ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)).

### Show the full cost early and make checkout fast

Extra costs are the top abandonment reason, at **40%**, and "couldn't see total order cost up front" adds 12% ([Baymard](https://baymard.com/blog/cart-abandonment-rate)). The DMCC Act's drip-pricing rules also require delivery charges to be disclosed up front ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)). lamina's current rates, £4.99 standard and free only over £50 ([shipping settings](https://vtr6n0-jy.myshopify.com/admin/settings/shipping)), are high against its likely postage cost. A rigid-mailer skin should travel as a large letter. That costs £1.55 second class up to 100g, or £2.85 by Tracked 48 bought online ([MoneySavingExpert](https://blog.moneysavingexpert.com/news/2026/03/royal-mail-stamp-price-rise-april); [Royal Mail](https://www.royalmail.com/tracked-48)). The suggested rate structure:

| Basket | Delivery |
|---|---|
| Under £30 | Flat £2.95, matching Wrappz |
| £30 and over | Free tracked delivery. A single phone skin (£14–18) falls just short, which nudges a second item or a Set |
| Any order | Tracked 24 as a paid upgrade |

Show the threshold on product pages and as a progress bar in the cart. That answers the cost objection and the disclosure rule together.

On Basic, checkout can't be customised beyond branding, and in-checkout upsells need Plus ([Shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers)). Cross-sells therefore belong in the cart, for example "the same specimen for your other device". Shop Pay, Apple Pay, Google Pay and PayPal should all be on, guest checkout kept, and accounts never forced (forced accounts cause 18% of abandonments). Shopify's claims that Shop Pay lifts conversion are vendor-reported ([Shopify](https://www.shopify.com/case-studies/everlane)), but turning the wallets on costs nothing. BNPL adds little at £10–49. Since 15 July 2026, the FCA has regulated deferred-payment lenders, and merchants must show the lenders' required disclosures ([FCA PS26/1](https://www.fca.org.uk/publications/policy-statements/ps26-1-regulation-deferred-payment-credit)), so lamina should not promote it. Shopify Email's free abandoned-checkout automation should send two or three emails. The second should restate the delivery date and the fit promise rather than lead with a discount.

Targets should be realistic. The median Shopify store converts about **1.4%** of sessions and the top 20% exceed 3.2% (Littledata via secondary sources) ([Redstag](https://redstagfulfillment.com/average-conversion-rate-for-shopify-stores/)). Average cart abandonment is **70%** ([Baymard](https://baymard.com/blog/cart-abandonment-rate)). A new store with no reviews and cold traffic should expect to start below the median. Conversion should be measured separately for each traffic source, because warm launch-list traffic and cold social traffic behave very differently.

Two technical items affect both conversion and SEO. Each product card renders its device drawing as inline SVG: the drawings total about 2.56 MB across the catalogue, which the audit estimates at roughly 600 KB on a 24-card collection page. Three Google Font families load through a render-blocking link ([store audit](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). Serving cached image renders on cards and cutting to two preloaded fonts should come before launch traffic, and Lighthouse should be used to check the result until real-user field data exists.

## Search engines and AI agents read the same facts

The most useful finding for SEO and AI discoverability is that they no longer need separate strategies. Google says "SEO is still relevant" to its AI features. A page qualifies if it is indexed and eligible for a snippet, and "there's no special schema.org markup you need to add" and no need for llms.txt ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)). Shopify says AI surfaces "favor structured data" ([Shopify News](https://shopify.com/news/agentic-commerce-momentum)). OpenAI says ChatGPT ranks merchants on "availability, price, quality", including whether the merchant is the maker, and summarises "reviews from public websites" ([OpenAI Help](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)). The same clean, model-exact product facts feed Google rankings, Merchant Center, Shopify Catalog and every assistant. Off-site mentions then decide who gets recommended.

### Fix identity before building any reputation

Renaming the shop "lamina" and writing a real shop description is the cheapest SEO fix available. It removes "| My Store" from every title and corrects `og:site_name` and the Product schema brand ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). A custom domain comes next, and it should be done **before** Merchant Center, Search Console and any press or community mention. Markets subfolders and automatic hreflang need it ([Shopify Help](https://help.shopify.com/en/manual/international/managing-international-domains)), Merchant Center wants final primary-domain URLs ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/marketplaces/google/requirements)), and every early mention should build up on the permanent URL. A `.co.uk` signals the UK. A `.com` scales better if US or EU subfolders follow. Either works. Once the domain is live:

- verify it in Google Search Console and Bing Webmaster Tools and submit `/sitemap.xml`;
- set a matching business email for policies, Organization schema and Merchant Center;
- use the same name, logo, description and URL on every profile, and link them with `sameAs`.

Brand-entity consistency is the off-site counterpart of structured data ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)).

### Organise pages around how UK shoppers type

UK autocomplete shows that shoppers search "[exact model] skin" first, then "[model] skin wrap". They use plural "skins" for families ("steam deck skins", "macbook skins"), add a "uk" modifier across several devices, and use "dbrand alternative uk" as an explicit comparison query ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=dbrand+alternative)). Shoppers also use both "galaxy s26 ultra" and "samsung s26 ultra" ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=galaxy+s26+ultra+skin)). No search volumes were available, so the priority order of devices below rests on launch recency, competitor effort and the size of the user base, not measured demand.

That points to a three-level structure. At the top are the six class collections, renamed to "phone-skins", "laptop-skins" and so on, with grammatical titles in place of "Phones skins". In the middle are brand and family collections, created only where four or more models or a family-level query exist: iPhone, Samsung Galaxy, Pixel, MacBook, iPad, Kindle, Steam Deck, Nintendo Switch, PlayStation and DJI. Each needs a unique introduction. At the bottom are the device product pages, which are the ranking pages for "[model] skin". Specimen collections and a "Series 01" hub serve design discovery and press rather than generic search ([SEO research](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)). Collection handles should change now, while the store has no rankings to lose, with 301 redirects added. Shopify already canonicalises collection-scoped product URLs and blocks filtered and sorted URLs ([Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)). The real duplicate-content risk is lamina's own templated product copy, so internal links should point to canonical `/products/` URLs.

Titles should follow the pattern `{Brand} {Model} Skin – {Finish} Vinyl Wrap | lamina` and stay within about 60 characters. Today, 26 of 97 exceed that ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)). "Wrap" covers the secondary term. "Decal" and "sticker" belong in Kindle body copy and alt text.

### Turn every product page into a device fact sheet

The fix for 97 near-duplicate descriptions is facts, not more adjectives. Each page should carry content that is templated in layout but unique in substance, held in metafields so it can also feed schema and Shopify's Channel mapping:

- model numbers in visible copy (the 12 products missing them need them filled);
- a "fits / does not fit" list, e.g. Steam Deck OLED vs LCD, or 17 Pro vs Pro Max;
- a coverage map with cut-out specifics: camera ring, MagSafe, buttons, vents, S Pen;
- notes on case, screen-protector and wireless-charging compatibility;
- material, finish, residue-free removal, and lead time;
- two to four device-specific questions answered in plain HTML.

FAQ rich results stopped appearing on 7 May 2026, so this content serves users and relevance, not SERP features ([Google Search Central](https://developers.google.com/search/updates)). Google warns that mass-producing pages to target AI "fan-out" queries is scaled content abuse ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)). lamina should therefore write one honest fact sheet per real device, not hundreds of thin pages. The `coverage_notes` metafield, empty on all 97 products, is the obvious place to store the coverage map ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)).

Making **specimens a real product option** completes the fact sheet. Each design then gets its own on-device image, its `color`/`pattern` value in schema, its own feed item with the design in the title, and its own analytics. The product page default should match the featured image, so that `og:image`, the schema image and the page agree. Google uses both schema images and `og:image` when choosing thumbnails ([Google Search Central](https://developers.google.com/search/updates)). The renders can be produced programmatically from the existing line art and the specimen print files.

### Complete the structured data and the feeds

The theme's one Product block should be extended into a full stack:

- **Organization markup site-wide:** logo, `sameAs`, `contactPoint`, and organisation-level `hasMerchantReturnPolicy` and shipping service, as Google now prefers ([Google: merchant listings](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)). Delivery time should include production days.
- **Product markup:** brand "lamina", real SKUs, `material` "vinyl", `color`/`pattern` for each design, `category`, `itemCondition`, and a `ProductGroup` that varies by pattern.
- **Breadcrumbs.**

The markup must sit in the initial HTML. It needs exactly **one** AggregateRating source once reviews exist, because duplicate review JSON-LD from apps is a common Shopify failure ([Judge.me help](https://judge.me/help/en/articles/8409296)). Merchant Center settings override on-page markup ([Google](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)), so shipping, handling time and returns must match exactly across policy, page, schema and Merchant Center.

For feeds, every product needs a Shopify category using the specific taxonomy leaves: Mobile Phone Skins & Wraps, Laptop Skins & Wraps, E-Book Reader Skins, Game Controller Skins, and Headphone Skins & Wraps ([Shopify taxonomy](https://raw.githubusercontent.com/Shopify/product-taxonomy/main/dist/en/categories.txt)). That one change both enables Catalog inclusion and improves Google category mapping. In Merchant Center, set the fields as follows:

| Field | Value |
|---|---|
| `identifier_exists` | `no`, because Google's examples of custom-made goods fit made-to-order skins ([Merchant Center Help](https://support.google.com/merchants/answer/6324478?hl=en-GB)) |
| `brand` | lamina |
| `condition` | new |
| `product_type` | "Skins > Phones > Apple > iPhone 17 Pro" style |
| `custom_label_0`–`4` | device class, family, launch cohort, specimen, bestseller |

Front-load the device model in feed titles. Use the on-device render as the main feed image, because the blueprint drawing carries dimension text and Shopping images should not have overlay text.

### Get into the AI channels, knowing what they can and cannot do yet

**Shopify Catalog and Agentic Storefronts are on by default** for stores on Starter or higher, so Basic qualifies. They push products into ChatGPT, Copilot, Google AI Mode and Gemini, and Meta, with merchant-of-record status kept and no extra fees ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts); [Shopify News](https://shopify.com/news/agentic-commerce-momentum)). Eligibility has requirements, and lamina currently fails or has not yet met several:

- no password protection;
- completed ToS, Privacy and Refund policies;
- a category on every product;
- an image and a price on every product;
- "genuine sales to real customers" with prompt fulfilment. Shopify says "eligibility is reviewed over time and can be lost" ([Shopify Help](https://help.shopify.com/en/manual/shopify-catalog/requirements)).

The last requirement means the launch-list orders matter for AI reach as well as revenue. Google AI Mode and Gemini get products through the **Google & YouTube channel** and Merchant Center ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/products)), so that channel is required, not optional.

Expectations need setting. ChatGPT dropped native Instant Checkout on 24 March 2026, and purchases now finish on the merchant's own checkout ([Digital Commerce 360](https://www.digitalcommerce360.com/2026/03/24/openai-agentic-commerce-updates-chatgpt-walmart/)). Copilot direct checkout serves US buyers. Google's agentic checkout is rolling out to the US, Canada and Australia ([Shopify](https://www.shopify.com/ca/blog/how-agentic-commerce-works)). Google's UCP terms added the UK in November 2026, but no UK launch date exists. UCP also requires an interest-form integration and excludes personalised goods ([PPC Land](https://ppc.land/google-adds-the-uk-canada-and-australia-to-its-ai-checkout-terms/)). This is a further reason to keep catalogue designs described as fixed, made-to-order designs rather than "custom". For UK buyers today, an AI recommendation means a click to lamina's own checkout, which is why the express wallets and the fast mobile product page matter.

On crawlers and agent files, the evidence-based setting is simple:

| Item | Setting | Why |
|---|---|---|
| robots.txt | Keep Shopify's default | It already allows the crawlers that matter |
| OAI-SearchBot | Allow | It is what puts pages into ChatGPT search ([OpenAI](https://developers.openai.com/api/docs/bots)) |
| PerplexityBot, Bingbot, Googlebot | Allow | These are search crawlers |
| GPTBot, Google-Extended | Allow by default | Blocking them only affects training or Gemini grounding, not search inclusion ([Google](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers)), and a new brand wants maximum awareness |
| `/agents.md`, `/llms.txt` | Shopify defaults, edited only to state accurate policies and turnaround | Shopify auto-serves them ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/products)), but studies find no link between llms.txt and citations ([Optimizely](https://www.optimizely.com/field-notes/articles/does-llms-txt-work)) |

Shopify's knowledge base feeds AI channels with non-product facts such as return processes and shipping timelines ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)). lamina's store already holds six unpublished "business DNA" suggestions ([metaobjects](https://vtr6n0-jy.myshopify.com/admin/content/metaobjects)). They should be edited for accuracy and published. In particular, a sustainability claim should stay only if it is verifiable.

### Earn mentions, because mentions predict AI visibility

The best available data puts off-site mentions ahead of everything else. Ahrefs' November 2026 study of 10,000 brands and 260 million prompts found these correlations with AI visibility:

| Mention source | Correlation |
|---|---|
| Reddit mentions | **0.75** |
| Web mentions | 0.70 |
| News mentions | 0.67 |
| YouTube mentions | 0.64 |

The correlations fall to 0.34–0.54 once brand size is controlled for, and Ahrefs says it "can't say mentions cause AI visibility" ([Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/)). YouTube leads citations in Google's AI answers and Reddit leads in ChatGPT ([Semrush via Relevant Audience](https://www.relevantaudience.com/geo/semrush-ai-citations-social-media-ugc-google-chatgpt/)). lamina's off-site programme should therefore cover:

- **Install videos** for each device family, with the model in the title, embedded on product pages.
- **Open maker participation** in r/SteamDeck, r/kindle, r/macbook and drone communities, following each subreddit's self-promotion rules. Autocomplete already shows "steam deck skins reddit" and "macbook skins reddit".
- **Samples to UK writers** of "best Kindle skins", "best Steam Deck accessories" and "dbrand alternatives UK" round-ups, plus design press for the specimen stories.
- **Reviews on an independent platform** as well as on-site, because ChatGPT summarises public reviews.

UK skin brands have earned this kind of footprint before: EasySkinz got TechRadar coverage, and Wrappz has 10,893 Reviews.io reviews ([TechRadar](https://techradar.com/news/easyskinz-make-sure-your-iphone-7-is-both-beautiful-and-protected); [Reviews.co.uk](https://www.reviews.co.uk/company-reviews/store/wrappz1/Wx4)). The niche devices are where a newcomer can be the best answer quickly. dbrand already dominates "best iPhone skin". "Best Kobo skin UK" is open.

A small "guides" blog (`/blogs/guides/`) turns visible informational demand into links, citations and fit confidence. Autocomplete shows queries such as "iphone skin vs case", "how to remove phone skin", "best skin for steam deck oled" and "laptop skin is good or bad" ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=how+to+remove+phone+skin)). In order, it should publish:

1. one install guide per device family, with video;
2. a residue-free removal guide;
3. an honest skin-vs-case explainer;
4. a fair "dbrand alternatives in the UK" comparison covering shipping, import fees and lead time;
5. "which model do I have?" identifier guides, which can reuse the eight fit-guide blocks already in the theme.

### Measure AI traffic, which standard analytics undercounts

AI-driven visits leak into the Direct and Organic channels. Measurement therefore needs several layers:

- Shopify's AI-channel order attribution ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)).
- Search Console's generative AI performance report, which shows impression share for each query group ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)).
- A GA4 custom "AI assistants" channel group using a referrer regex (chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai), placed above Referral ([Terminus](https://www.terminusapp.com/blog/ai-traffic-channel-in-ga4/)).
- A post-purchase "how did you hear about us?" question that includes "ChatGPT / AI assistant".
- A monthly panel of about 20 fixed prompts run across ChatGPT, Gemini/AI Mode, Perplexity, Copilot and Claude, logged in a sheet.

For a store this size, that panel is a reasonable substitute for paid trackers.

## Four phases take lamina from invisible to recommended

The phases are ordered so that nothing is built on a foundation that will change later. Identity, domain, categories and policies come before any feed, index or mention. Conversion proof arrives before paid or press traffic. Off-site work starts once there is a credible store to send people to. In the tables, "Owner" means a task done in the Shopify admin without code. "Developer" means theme work in Liquid, through the Shopify CLI or the theme editor. "Bulk data" means changes across the 97 products, made with Shopify's bulk editor or the Admin GraphQL API (for example through the Shopify connector used for the audit).

### Phase 0: fix first, before launch (3–17 December 2026)

This phase is almost entirely admin and copy work. It removes every launch-blocker the audit found, and it meets the conditions Shopify Catalog checks first.

| Action | Who / tool | Why |
|---|---|---|
| Rename `shop.name` to "lamina" and write `shop.description` | Owner: Settings › General | Removes "\| My Store" from titles, `og:site_name` and the schema brand |
| Buy and connect a custom domain, set it as primary, and create a business email on it | Owner: Settings › Domains | Markets, Merchant Center and entity signals all need the final URL. Replaces the personal Yahoo email |
| Rewrite all four policies and add contact information covering: made-to-order, UK-only, one real production time, cancellation before printing, the reprint and fit guarantee, a business address. Check them with a UK consumer-law adviser | Owner + legal check | Templates contradict the business. Agentic storefronts require completed policies. A poor returns policy causes 13% of abandonments |
| Choose one honest production time and apply it to the hero, FAQ "[X]", policies and shipping-rate descriptions | Owner + Developer (theme editor) | Ends three contradictory promises. Makes a delivery-date line possible |
| Fill the footer "[Company name & number]" (or the sole-trader trading name), remove "[agent name]", and correct the homepage device claims (ThinkPad, XPS, GoPro) | Developer (theme editor) | Removes visible placeholders and misleading copy |
| Set a Shopify product category on all 97 products using the specific taxonomy leaves | Bulk data | Catalog excludes uncategorised products. Improves Google mapping |
| Fill `model_numbers` on the 12 products missing them and `release_year` on Kindle Scribe. Add SKUs and real weights | Bulk data | Feeds fit matching, schema `sku` and future carrier rates |
| Create the fit-guide page from the existing template, set the product-page `fit_page` setting, and replace the hard-coded "Settings › About" with per-class instructions | Owner + Developer | Fit help that is already written but can't be reached today. Prevents wrong-model orders |
| Build the three missing footer menus, linking Contact, policies, the fit guide, About and social. Add Contact to the header | Owner: Navigation | Restores basic navigation and trust |
| Rename collection handles (`phone-skins`, etc.) with 301 redirects. Fix the "Phones skins" titles. Trim the 26 SEO titles over 60 characters | Bulk data + Owner | Matches plural "[class] skins" queries while the store has nothing indexed to lose |
| Change shipping to £2.95 below £30, free tracked delivery at £30 and over, and a paid Tracked 24 upgrade. Add transit descriptions | Owner: Settings › Shipping; Royal Mail Click & Drop | Addresses the 40% "extra costs" objection. Postage costs about £1.55–2.85 |
| Confirm Shop Pay, Apple Pay, Google Pay and PayPal are on, guest checkout is allowed, and accounts are not required | Owner: Settings › Payments / Checkout | Lowest-cost checkout gains on Basic |
| Hide the "Your design" upload (`allow_design` = false) | Developer | Protects the original-art positioning and keeps catalogue items clearly "not personalised" |
| Enable and promote gift cards for Christmas | Owner | The only product that can still be a gift this year, and it carries no wrong-model risk |
| Review, correct and publish the six "business DNA" knowledge-base facts | Owner: Content › Metaobjects | Gives AI channels accurate brand, shipping and returns facts |

### Phase 1: launch with proof (January 2027, weeks 3–8)

This phase opens the store to search, feeds and agents. It also adds the evidence a cautious buyer needs. The structural specimen decision belongs here so that feeds launch with the final product model.

| Action | Who / tool | Why |
|---|---|---|
| Remove the store password. Publish all products to the Shop channel. Confirm Agentic storefronts (ChatGPT, Copilot, Google, Meta) are active and accept the supplemental terms | Owner: Sales channels | Catalog and the Google channel both require a public store |
| Install Google & YouTube and connect Merchant Center: `identifier_exists` = no, brand lamina, custom labels, shipping and handling time and returns matching policy exactly. Enable Google Customer Reviews | Owner: Google & YouTube app, Merchant Center | Free listings, plus the documented route into AI Mode and Gemini |
| Verify Search Console and Bing Webmaster Tools, submit the sitemap, and connect GA4 with an AI-assistants channel group | Owner | Baseline measurement from the first day |
| Make specimen a real product option (Design × Coverage × Finish). Generate an on-device render for each device and specimen. Align the default design with the featured image | Developer + programmatic render from line art and print files | Design-level images, feed items, schema patterns and analytics |
| Photograph about 15 hero devices with real installed skins in hand, macro matte vs gloss, and edge close-ups. Upload specimen swatch photos (`swatch_image` is null on all 6) | Owner / photographer | In-scale and texture images answer the main doubts about a skin |
| Product page: delivery-date line, reprint guarantee, payment and express buttons, model-confirmation checkbox, accordions (install, material, care, case compatibility), same-brand device switcher, breadcrumbs, bag-bar overlap fix | Developer | Turns the configurator into a page that proves the product |
| Device finder (Category › Brand › Model, with type-ahead on model numbers and a remembered device). Collection filters and brand sort with Search & Discovery | Developer + Search & Discovery app | Device-first flow. Stops iPhones being scattered across pages |
| Rewrite all 97 descriptions as device fact sheets drawn from metafields, and fill `coverage_notes` | Claude drafts, owner verifies every fact | Unique, accurate content for Google, feeds and assistants |
| Structured data: Organization (with return policy and shipping service), extended Product/ProductGroup, BreadcrumbList, consistent `og:image` and `twitter:image`. Validate in the Rich Results Test | Developer | Merchant-listing eligibility and clean machine-readable facts |
| Install Judge.me (free) as the only review schema source, with requests sent 7–10 days after delivery and incentives disclosed only | Owner: Judge.me | Lawful early reviews with no duplicate markup |
| Use standard words in the UI ("Cart", "Device", "Finish"), keeping "Hatchery" and the biology terms as secondary flavour. Add a free-shipping progress bar and a "same specimen for another device" cross-sell in the cart | Developer | Clarity for first-time visitors and parsing agents. Raises order value on Basic |
| Replace inline SVG on cards with cached images and cut to two preloaded fonts. Run Lighthouse | Developer | Lighter collection pages before traffic arrives |
| Re-price e-readers to about £14–18, cap standard laptop and console skins at about £34–39, and keep £44–49 for full sets | Owner | Brings prices in line with the competitive benchmarks |
| Shopify Email: a three-step abandoned-checkout sequence, a "confirm your model before we print" email, and a delayed, PECR-compliant sign-up form | Owner: Shopify Email / Flow | Free recovery on Basic. Prevents wrong-model orders |
| Warm launch to the email list, friends and family (genuine paid orders only) | Owner | First reviews, plus the "genuine sales" history Catalog requires |

### Phase 2: first 90 days, earning discovery (February–April 2027)

With a credible, measurable store live, effort moves to content and the off-site signals that best predict AI recommendations.

| Action | Who / tool | Why |
|---|---|---|
| Launch brand and family collections (iPhone, Galaxy, Pixel, MacBook, iPad, Kindle, Steam Deck, Switch, PlayStation, DJI), each with a unique introduction | Owner + Claude drafts | Targets plural "[family] skins" queries without thin pages |
| Launch the `guides` blog: family install guides with video, a removal guide, skin vs case, a fair UK dbrand-alternatives comparison, "which model do I have?" guides, and a materials glossary. Add specimen design stories | Owner + Claude drafts; Developer adds blog and article templates (currently missing) | Captures visible informational demand. Gives press and communities something to link to |
| Publish a short install video for each family on YouTube, TikTok and Reels, with the model in the title, embedded on product pages | Owner | YouTube is the top cited UGC source in Google AI answers |
| Take part in Reddit and device communities openly as the maker. Seed micro-creators with "#gifted" disclosure | Owner | Reddit mentions show the strongest correlation with AI visibility |
| Pitch niche-device round-ups (Kindle, Kobo, Steam Deck, Fujifilm, DJI) and design press with samples | Owner | News and web mentions build citations where competition is thinnest |
| Build reviews on an independent platform alongside on-site reviews | Owner | ChatGPT summarises public reviews |
| Launch Specimen Sets with Shopify Bundles or automatic discounts (e.g. 2 for 15% off, 3 for 25% off) | Owner: Bundles app / Discounts | The multi-device order-value mechanism, native on Basic |
| Monthly review: conversion by traffic source, the Search Console generative AI report, the 20-prompt AI panel, post-purchase survey answers, and Shopify AI-channel attribution | Owner + Claude analysis | Shows which device niches and channels are working |
| Check the live `/robots.txt`, `/agents.md` and `/llms.txt` after every theme or app change. Lightly edit `agents.md` with accurate policies | Developer | Keeps search crawlers allowed and agent facts correct |

### Phase 3: later, scaling what works (May 2027 onward)

| Action | Who / tool | Why |
|---|---|---|
| Series 02 drop with a real close date or a true edition cap, and early access for the list | Owner | Compliant scarcity that builds on the Series framing and the resale dynamic seen with dbrand's limited editions |
| Premium textured or soft-touch finish priced about 20% above standard | Owner | Follows the competitor premium-tier pattern |
| Launch-day product pages for new devices (Galaxy S, Pixel, iPhone cycles) with pre-order status in Merchant Center and press pitches | Owner + Developer | Gets the URL crawled and linked before competitors |
| Re-introduce custom upload as a separate product with an upcharge | Owner + Developer | Captures custom demand without diluting the core range |
| Test a US market (USD pricing, US shipping) once UK operations are stable | Owner: Markets | ChatGPT and Copilot native checkout currently serve US buyers |
| Watch Google's UK UCP rollout. Apply via the interest form when it opens | Owner | UK agentic checkout has been announced but has no date |
| Shopping / Performance Max campaigns using the custom labels, once reviews and conversion data exist | Owner / agency | Paid spend should follow proof, not come before it |

## Conclusion

The rebuild's central finding is that lamina's biggest growth lever right now is admin data, not design. A shop name, a domain, a product category, four honest policies and one consistent production time are, together, what stand between 97 finished product pages and Google Shopping, the Shop app, ChatGPT, Copilot and Gemini. The same work makes the store trustworthy enough to convert. In 2026, "SEO", "AI discoverability" and "conversion" draw on one asset: precise, consistent, verifiable facts about each device, each design and each promise. A device fact sheet that stops a wrong-model order is the same content that wins "[model] skin" in Google and lets an assistant answer "which skin fits my A3063?".

The constraints mostly favour a patient, niche-first approach. In-chat checkout is not available to UK buyers. Catalog eligibility depends on real sales history. AI visibility follows off-site mentions that a new brand has to earn. So lamina should win the e-reader, camera, drone and handheld queries where dbrand is not the default answer before contesting iPhone. It should use the made-to-order window to guarantee fit rather than apologise for lead time. It should also not delay launch until UK agentic checkout arrives: the brands that gain from that rollout will be the ones already in Catalog with clean data, reviews and mentions when it does.
