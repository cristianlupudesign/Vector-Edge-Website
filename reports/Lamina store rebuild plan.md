# Rebuild lamina around devices, facts and proof

lamina should rebuild its store rather than patch it. The rebuild should go onto a maintained Shopify theme, with one page per device model, the design offered as a real variant, plain shopping language and a reset offer, and the work should migrate the good data the current build already holds rather than start again. The audit shows a split picture. The data foundation is worth keeping: 97 model-exact product handles, SEO fields, model-number and release-year metafields, line drawings and six original designs. The structure around it is what blocks growth:

- **A one-off theme with gaps.** It is a custom "review" build with no blog, article or customer templates and a single basic schema block.
- **Designs hidden in cart properties.** They are line-item properties, so search engines, Google Shopping and AI agents never see them.
- **Branding that confuses.** Vocabulary such as "Host" and "Hatchery" replaces the words shoppers and agents expect.
- **Visible defects.** The shop name is still "My Store", the policies are unedited templates, the product category field is blank on all 97 products, and the store is published on one channel only ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)).

The blank category alone keeps lamina out of Shopify Catalog, the feed behind ChatGPT, Copilot and Google AI Mode ([Shopify Help](https://help.shopify.com/en/manual/shopify-catalog/requirements)).

The name "lamina" is worth keeping only if it passes a one-week trademark, domain and social-handle check. If it is kept, it should always appear with a fixed "skins" descriptor. If it fails, rename now, while the name still has no orders, mentions or feed history behind it. The target store sells **original-art skins, printed to order in West London for your exact model, with a free reprint if it doesn't fit**. Prices are £14–18 for phones and a new £14–18 e-reader tier. Laptops and consoles are capped at about £34–39 below full sets, and free tracked delivery starts at £30. The rebuild runs in five phases:

1. Fix the admin foundations and lock decisions (December).
2. Build the new theme and migrate data behind the password (January).
3. Launch on every free channel (late January to early February).
4. Spend 90 days earning reviews, guides and off-site mentions.
5. Later, add drops, premium tiers and launch-day pages.

SEO and AI discoverability are treated as one programme because both rely on the same precise device facts. One constraint shapes expectations. As of late November 2026, native in-chat checkout serves only US buyers on ChatGPT and Copilot, and Google's serves the US, Canada and Australia ([Shopify](https://www.shopify.com/ca/blog/how-agentic-commerce-works)). For UK shoppers, the realistic goal is to be found and recommended, then to convert on lamina's own fast checkout.

## The audit shows good data held back by the wrong structure

The audit shows that lamina has already done much of the work new stores usually skip, while the cheap identity basics are still missing:

- Every product has a custom SEO title and meta description.
- Every image has alt text.
- Handles are model-exact and short (e.g. `iphone-18-pro-skin`).
- Tags organise the catalogue by device class and brand.
- Metafields hold release years, model numbers (85 of 97), and line drawings ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)).

The custom theme also proves a good idea. Its product page is a configurator: pick the device, then the design, coverage and finish, with a "Fit check" note and a sticky add-to-cart bar. It also contains a fit-guide template with eight "how to find your model number" blocks that were written but never published ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)).

The defects fall into three groups. Identity and legal defects make the store look unfinished. Data gaps make it invisible to Google Shopping and AI agents. And there is no proof for a cautious first buyer.

| Defect found | Evidence | What it costs |
|---|---|---|
| `shop.name` = "My Store"; `shop.description` null | The theme appends "\| {{ shop.name }}" to every `<title>` and uses it as `og:site_name` and the schema brand ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)) | The wrong brand appears in search results, feeds and AI answers |
| Product category null on all 97 | Only free-text `productType` is set ([products](https://vtr6n0-jy.myshopify.com/admin/products)) | "Uncategorized products" are excluded from Shopify Catalog ([Shopify Help](https://help.shopify.com/en/manual/shopify-catalog/requirements)) |
| Policies are unedited templates | "My Store" appears 28 times in the Terms, which still contain "[agent name]". The refund policy mentions "tags" and "original packaging". The shipping policy says orders are "processed within 1 business day" and includes EU customs text ([policies](https://vtr6n0-jy.myshopify.com/admin/settings/legal)) | Erodes trust. Agentic storefronts require completed ToS, Privacy and Refund policies ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)) |
| Three different turnaround promises | Hero: "on the day you order it". FAQ: "[X] working days". Policy: 1 business day ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)) | No credible delivery date. Slow delivery is cited by 20% of abandoners ([Baymard](https://baymard.com/blog/cart-abandonment-rate)) |
| Placeholders and personal details | Footer "[Company name & number]". A personal Yahoo email printed in policies. A residential address as the shop location ([settings](https://vtr6n0-jy.myshopify.com/admin/settings)) | Looks unfinished, and is a privacy risk |
| No custom domain; one channel | Primary domain is `vtr6n0-jy.myshopify.com`. Products are on the Online Store only, with no Google & YouTube channel ([settings](https://vtr6n0-jy.myshopify.com/admin/settings/apps)) | No free Google listings and no Merchant Center route into AI Mode or Gemini. Markets require a custom domain ([Shopify Help](https://help.shopify.com/en/manual/international/managing-international-domains)) |
| Designs as line-item properties | Specimens are a metaobject chosen on the product page and passed as `properties[Specimen]`. Variants cover only Coverage × Finish ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)) | No indexable design images, feed items or per-design analytics |
| Thin, templated content | Descriptions are 46–82 words built from rotating sentences. Each product has one blueprint drawing, usually showing a different design from the page default ([products](https://vtr6n0-jy.myshopify.com/admin/products)) | Near-duplicate pages give Google and assistants nothing device-specific |
| No proof | No reviews, real photos, delivery estimate or returns promise anywhere ([product page](https://vtr6n0-jy.myshopify.com/products/iphone-18-pro-skin)) | Nothing answers a new buyer's main doubts |
| Broken navigation and false claims | 3 of 4 footer menus don't exist and Contact is unlinked. The homepage lists ThinkPad, XPS and GoPro, which the store doesn't sell ([menus](https://vtr6n0-jy.myshopify.com/admin/menus)) | Dead ends and misleading copy |

The theme has further problems: no blog, article, customer-account or robots templates; an empty settings preset; three Google Font families loaded through a render-blocking link; and inline SVG drawings that the audit estimates at roughly 600 KB on a 24-card collection page ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). The theme is literally named "lamina 1.0 (review)". Two Shopify themes are installed but unpublished: Horizon and Savor. None of the theme problems is fatal alone. Together, though, they make the current theme an expensive base to keep fixing, which is why the target model below starts from a maintained theme.

## Sell original art and a guaranteed fit, not £9 vinyl

UK buyers choose between three price tiers. The research puts lamina in the middle one.

At the bottom are cheap UK prints. Wrappz sells a back-only phone skin at £8.95 plus £2.95 Royal Mail ([Wrappz](https://www.wrappz.com/skins/phone-skins/iphone-skins/iphone-17-skin)). Qskinz lists UK-made 3M skins at £14.95–17.95 but is almost always on sale at £7.95–9.95 ([Qskinz](https://qskinz.com/)). eBay listings sit at £8.99–12.99 ([eBay UK](https://www.ebay.co.uk/shop/iphone-wrap)).

At the top are North American premium brands. dbrand prices phone skins at $25.45–30.55 and charges $8.95 shipping under $65. It prices in USD, and import fees may be charged on delivery "outside dbrand's control" ([dbrand](https://dbrand.com/shop/skins/dbrand-cube-skins); [dbrand UK shipping](https://dbrand.com/shipping/united-kingdom/aramex-ground-uk)). At an assumed exchange rate, a UK buyer ordering a single dbrand phone skin pays roughly £26–31 landed. That figure is an estimate, but the gap it shows is real.

lamina's £14–18 phone price holds up only if the site proves what justifies it: original art, a laminate finish, a model-exact cut, UK print-to-door with no customs charges, and a reprint if it doesn't fit. lamina cannot win at £8–10. It should also avoid a permanent fake "sale". That pattern trains buyers to wait for discounts and risks breaching the DMCC Act's pricing rules ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)).

The most common complaint in the category tells lamina what to promise. dbrand reviewers report edges peeling, bubbling and misalignment, and dbrand replies that the installer didn't use enough heat ([Trustpilot](https://www.trustpilot.com/review/dbrand.com?page=10)). Slickwraps reviewers report weak adhesive and peeling under cases ([Trustpilot UK](https://uk.trustpilot.com/review/slickwraps.com?page=2)). A made-to-order printer can reprint cheaply, so lamina's core promise should be **a free reprint for a misprint, for a wrong-model order caught before printing, or for a failed first install**. Every pack should include a heat-install card and a real install video for that device family.

Competitors earn extra revenue in four ways:

- Named coverage kits (dbrand's "Essential" and "Deluxe").
- Premium materials at roughly a 20% step up (dbrand Glow Circuit is $30.55 against $25.45 standard).
- Case and skin bundles.
- Limited drops that build resale demand. dbrand's Robot Camo resells for about £30 ([dbrand](https://dbrand.com/shop/skins/dbrand-cube-skins); [PicClick UK](https://picclick.co.uk/Dbrand-Limited-Edition-Robot-Camo-Skin-184619041424.html)).

The research also shows where lamina should not compete. Photo-upload skins are a crowded low end, with Wrappz at £8.95. Licensed IP such as the Pokémon and Zelda modifiers in Switch 2 autocomplete carries trademark risk ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=switch+2+skin)). The gaps a small UK maker can own are fast UK dispatch with no customs fees, design-led original art, and niche devices. E-readers, cameras and drones are covered mainly by Etsy sellers at £7–16 ([Etsy UK](https://www.etsy.com/uk/market/paperwhite_skin)), and the sourced premium brands barely touch them.

## Keep "lamina" only if it clears, and always pair it with "skins"

The name has no equity yet: no orders, no custom domain, no reviews and no press. Changing it costs less now than it ever will again. After launch, every review, Reddit thread, Merchant Center record and Shopify Catalog entry builds on the name. AI visibility tracks off-site brand mentions ([Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/)), and Google ties AI visibility to ordinary signals such as Merchant Center and consistent profiles ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)). So the name must be fixed before the domain is bought and before Phase 2. None of the research behind this report checked trademark registers, domains or social handles. Every statement below about conflicts or availability is an open question to be checked, not a finding.

### How "lamina" scores

| Criterion | Assessment of "lamina" |
|---|---|
| Says what it sells | **Partly.** "Lamina" means a thin layer. That fits a laminated skin and the four-layer story the current copy tells ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). It does not say "device skin" to a stranger. That matters less than it seems: shoppers search "[model] skin", not brand names ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=iphone+17+pro+skin)), so descriptors and product titles carry the keywords |
| Distinct from competitors | **Strong.** Category names cluster around "skin": Skinit, MightySkins, Qskinz/EasySkinz ([Qskinz FAQ](https://qskinz.com/pages/faq); [Skinit](https://www.skinit.com/products/custom-nintendo-switch-2-2025-skin); [MightySkins](https://mightyskins.com/products/nintendo-switch-2-custom)). "lamina" stands apart from that pattern |
| Searchable, clear entity for search and AI | **Weak on its own.** It is a dictionary word with anatomical and botanical meanings, so a bare "lamina" search, or an assistant resolving the name, has other meanings to choose from. Who ranks for "lamina" was not observed. The fix is a fixed descriptor ("lamina skins") used the same way on the site, in schema `name`/`sameAs`, in Merchant Center and on every profile |
| UK trademark and conflict risk | **Unknown. Must be checked.** Common words are often registered in unrelated classes. A word meaning "thin layer" could also be challenged as descriptive for laminated films. Search the UK IPO (and WIPO, if exporting) in the classes covering device covers, skins and adhesive stickers, and have a trade-mark attorney run a knockout search before buying anything |
| Domain | **Not checked.** Short dictionary-word .com and .co.uk names are often already registered. Descriptor forms (name + "skins" or "studio") are the fallback. Check before committing |
| Switching cost now | **Low.** The name appears in 97 SEO titles, the vendor field, the mark SVG and the knowledge-base facts ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)). All of these can be bulk-edited before launch |

**Recommendation.** Run a one-week clearance covering the UK IPO search, an attorney knockout, domains, and Instagram, TikTok and YouTube handles. Keep "lamina" only if three things hold: no conflicting mark in the device-accessory or sticker classes, a clean domain with the descriptor available, and matching handles. If kept, lock it to the descriptor everywhere: "lamina skins" in the logo lockup, the title suffix, schema and profiles. If any check fails, rename in Phase 0, before the domain, Merchant Center or any outreach. Do not move into the crowded "-skin(z)" naming pattern.

### Three naming directions (all unchecked for trademark, domain and handles)

1. **Keep "lamina" plus a fixed descriptor** ("lamina skins" or "lamina device skins"). This direction is apt, short, already built into the data, and pre-launch costs are sunk. Its weaknesses are an ambiguous search entity and possible descriptiveness for trademark purposes. It is the default if clearance passes.
2. **A natural-history word for shells and shed skins**, matching the art. Example seeds, for checking only: "Moult" (British spelling), "Exuvia" (an insect's shed skin), "Carapace". Such names are memorable, give design press a story, and suit the six designs. Their weaknesses are the same as lamina's: they are dictionary words with other meanings and probably existing registrations, so they would still need a descriptor.
3. **A coined word built from a biology or layering root.** Example seeds such as "Exuvio" or "Moultwork" only show how such names are built and are not proposals. A coined word is the most registrable option, and every mention of it refers to the brand, which suits entity-building for AI. The cost is that it means nothing at first and needs more marketing to build recognition. It must be easy to spell when heard.

Any candidate should be short and spellable when spoken aloud. It should work in lowercase and carry no "skin(z)" suffix. It should borrow no device-maker vocabulary (no "Pro" or "Max", nothing that suggests Apple or Samsung). It also needs a clean domain and matching social handles.

### Brand brief for the design guide

The detailed design guide will be built from this brief. Values, specifications and examples belong there.

**Positioning.** The positioning line: *"Original-art device skins, printed to order in West London for your exact model. Fits, or we reprint it."* It does three jobs:

- The original art separates lamina from Wrappz's photo uploads and Qskinz's material colours ([Wrappz](https://www.wrappz.com/skins/phone-skins/iphone-skins/iphone-17-skin); [Qskinz](https://qskinz.com/)).
- UK made-to-order production beats dbrand's USD pricing and import-fee risk ([dbrand UK shipping](https://dbrand.com/shipping/united-kingdom/aramex-ground-uk)).
- The fit guarantee answers the category's main complaint, peeling and misfit.

The audience is design-literate owners of a specific device. Shopify's own unpublished suggestion describes them as "tech enthusiasts and premium device owners who value… unique aesthetics" ([metaobjects](https://vtr6n0-jy.myshopify.com/admin/content/metaobjects)). Owners of e-readers, cameras, drones and handhelds are the first group to win. ChatGPT weighs whether the merchant is the maker ([OpenAI Help](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)), so "we design and print our own" is a core proof point. The others are model-exact cut templates with millimetre drawings, a matte or gloss laminate, real photographs and a named human contact. The brand avoids three territories: cheap custom-photo skins, licensed fandom designs and discount-led urgency.

**Tone of voice.**

- **Facts first.** Short sentences, British spelling, and specific numbers: model numbers, millimetres, working days, pounds.
- **Dry wit, in small doses and in body copy only.** The current copy shows the right register: "Our mistake, our reprint." and "Skeleton: your {device}. Not included. Measured for, though." ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)). Wit never goes into labels, navigation or buttons.
- **Biology as metaphor in design stories,** never as interface vocabulary.
- **Honest about limits.** A skin guards against scratches, not drops.
- **No pressure tactics.** Never fake scarcity, which the DMCC Act bans ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)).
- **Plain, quotable product sentences.** Assistants rewrite and simplify product descriptions ([OpenAI Help](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)).

**Visual direction.**

| Element | Direction | Reason |
|---|---|---|
| Palette | A neutral base (bone/off-white and graphite) so the six designs carry the colour. One functional accent for actions and links. The blueprint blue drops back to a technical colour used only in fit diagrams. Light and dark versions with checked contrast | Designs must read true on screen. Interface colour should not compete with the product |
| Type | Two families at most: one characterful display face (a natural-history serif, in the spirit of the current Fraunces) and one highly legible sans with tabular figures for model numbers, prices and dimensions. Preload with `font-display: swap` | The current three render-blocking families cost speed ([theme](https://vtr6n0-jy.myshopify.com/admin/themes/207674245461)). Figures need to line up |
| Photography and imagery | Three registers: (1) clean on-device renders on plain backgrounds as main images, with no overlay text, to meet Shopping image rules; (2) real photographs: in hand for scale, macro texture of matte and gloss, edge coverage, with consistent angles per device class; (3) documentary shots of the West London print room for About and press pages. Design artwork appears as "specimen plates" on design pages | Baymard's scale and zoom findings ([Baymard](https://baymard.com/blog/in-scale-product-images)); trust before reviews exist |
| Illustration | Keep the technical line drawings with millimetre dimensions as the signature fit diagram on product pages, the fit guide and the pack insert. Do not use them as product-card or feed images | The most distinctive existing asset, used where it explains fit |
| Logo | A lowercase wordmark plus a simple mark drawn from the layered-stack idea, locked up with the descriptor ("[name] skins"). It must work at 16px favicon size, in one colour, embossed or foiled on packaging, and printed small on the skin liner. Avoid biology clip art and anything resembling a device maker's logo. The current `lamina-mark.svg` is the starting point if the name is kept | Recognisable across tiny and physical uses. Reinforces the brand entity |
| Packaging and insert | A heat-install card with a QR code to the video for that device family, and a design card carrying the design's story (an idea adapted from Etsy's Kindle "insert" listings, [Etsy UK](https://www.etsy.com/uk/market/kindles_skins)) | Addresses install complaints and gives the art a story |

## The target store: one page per device, the design as a choice

Because the owner has allowed a full redesign, the plan replaces the current structure rather than patching it. Each part of the target model below is argued from the research. The positioning comes from the brand brief above.

### Naming inside the store

**Keep the biology-inspired art. Retire the biology vocabulary.** The six designs (Chitin, Lichen, Cell, Milled, Coral, Biolume) and the "Series 01" drop framing are brand assets. But "Host", "Hatchery", "Epidermis", "Grow one" and "Colony" replace the words first-time visitors and parsing agents look for. Shoppers search "[model] skin" ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=iphone+17+pro+skin)), and AI surfaces "favor structured data" with clean attributes ([Shopify News](https://shopify.com/news/agentic-commerce-momentum)). In the rebuilt store the interface says Device, Design, Coverage, Finish and Cart. The biology language moves into design stories and packaging. "Specimen" can survive as a light editorial label (for example "Design SP-03 · Cell"), but it should not be the option name.

### Product and data model

**One product per device model.** Keep the 97 existing product records and handles. Do not recreate them. A device-per-page structure matches the dominant query, "[exact model] skin", and keeps about 97 strong URLs instead of about 580 near-duplicates ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=iphone+17+pro+skin)). Shoppers arrive device-first, which is how dbrand's flow works ([dbrand](https://dbrand.com/search)).

**The design becomes a real variant option.** Each device product gets these options:

| Option | Values |
|---|---|
| Design | 6 |
| Coverage | 2–3 named tiers |
| Finish | Matte or Gloss |

That is up to 36 variants per product. The current Shopify per-product variant limit should be checked, but six designs and a few finishes stay well within typical limits. This single change gives each design:

- its own on-device image;
- its own Merchant Center item, with the design name in the variant title;
- `color` and `pattern` values in schema, so a `ProductGroup` can vary by pattern ([Google: merchant listings](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing));
- its own sales analytics.

The `specimen` metaobject stays as the single source of design data: name, story, swatch and print-file reference. It drives design pages and swatches.

**Facts live in metafields and render as visible copy.** Each product should carry:

- model numbers, filled in for the 12 products that lack them;
- a "fits / doesn't fit" list;
- a coverage map, using the existing but empty `coverage_notes` field;
- cut-out details (camera ring, MagSafe, buttons, vents);
- case and wireless-charging compatibility;
- the release year.

The same metafields feed schema and Shopify's Channel mapping for agentic feeds ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/products)). Every product also needs:

- a Shopify product category, using the most specific taxonomy leaf: Mobile Phone Skins & Wraps, Laptop Skins & Wraps, E-Book Reader Skins, Game Controller Skins, or Headphone Skins & Wraps ([Shopify taxonomy](https://raw.githubusercontent.com/Shopify/product-taxonomy/main/dist/en/categories.txt));
- real SKUs;
- real weights.

Two smaller checks belong here too. First, the store's cut-file templates point to third-party vecras.com listings, and `template_owned` is false on all 97 products ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)). The owner should confirm the licence covers commercial production before launch. Second, the "Your design" upload should be removed from launch products. It is crowded at the low end, it dilutes the original-art story, and it creates genuinely personalised goods. Those goods are excluded from Google's agentic checkout ([Google Merchant Center Help](https://support.google.com/merchants/answer/16837055?hl=en-my)), and only goods made to the customer's own specification are clearly exempt from the 14-day cancellation right. If custom uploads return later, they should be a separate product with an upcharge, as MightySkins does ($34.99 custom against $29.99 designed) ([MightySkins](https://mightyskins.com/products/nintendo-switch-2-custom)).

### Site architecture and page types

| Page type | URL pattern | Job | Count |
|---|---|---|---|
| Home | `/` | Positioning, device finder, design showcase, proof, guarantee | 1 |
| Device class collection | `/collections/phone-skins`, `laptop-skins`, `console-skins`, `tablet-ereader-skins`, `camera-drone-skins`, `audio-wearable-skins` | Ranks for "[class] skins". Has filters and brand sort | 6 |
| Brand/family collection | `/collections/iphone-skins`, `samsung-galaxy-skins`, `pixel-skins`, `macbook-skins`, `ipad-skins`, `kindle-skins`, `steam-deck-skins`, `nintendo-switch-skins`, `playstation-skins`, `dji-drone-skins` | Ranks for plural "[family] skins". Only where 4+ models exist, each with a unique intro | ~10 |
| Device product page | `/products/{brand-model}-skin` (keep existing handles) | Ranks for "[model] skin". The device fact sheet plus the configurator | 97 |
| Design page | one per design, plus a "Series 01" hub | Design story and every device in that design. Serves social traffic, press and links | 6 + 1 |
| Sets | bundle products or a Sets collection | Same design across 2–3 devices at a multi-buy discount | 1+ |
| Fit guide | `/pages/find-your-model` | "Which model do I have?" for each device class (reuses the existing fit-guide blocks) | 1 |
| Guides hub | `/blogs/guides/…` | Install, removal, skin vs case, UK comparisons, materials | grows |
| Trust pages | About/studio, Delivery & returns, FAQ, Contact, Request a device | Founder and print-room story, real promises, a named contact | 5 |
| Gift card | product | Gifting without the risk of choosing the wrong model | 1 |

Shopify's URL prefixes are fixed on every plan, and its default robots.txt already blocks filtered and sorted collection URLs ([Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/seo/editing-robots-txt)). Filters can therefore be added freely without index bloat. Internal links should point at canonical `/products/` URLs. Collections with fewer than three or four products and no unique intro should be merged rather than published.

### Offer and pricing structure

| Device class | Now | Benchmark | Target |
|---|---|---|---|
| Phone | £14–18 | Wrappz £8.95 + £2.95; Qskinz £14.95–17.95 list; dbrand ≈£26–31 landed | £14 Back, £16–18 Back + sides |
| E-reader | inside the £22–36 tablet tier | Etsy £7–16 ([Etsy UK](https://www.etsy.com/uk/market/paperwhite_skin)) | New tier at about £14–18 |
| Laptop | £24–44 | dbrand standard ≈£19–22, real leather $48.95 ([dbrand](https://dbrand.com/shop/skins/apple-macbook-air-13-skins-2025-m4)) | Cap standard at about £34–39. Use £44 only for a full set |
| Console/handheld | £29–49 | dbrand Steam Deck/Machine ≈£25–29; Switch 2 at Skinit/MightySkins $29.99–39.99 ([MightySkins](https://mightyskins.com/products/nisw2-world-in-your-hand)) | Cap standard at about £34–39. Use £49 for console + controller sets |
| Watch / tablet | £10–14 / £22–36 | No benchmark found | Hold, and review after the first sales |

Around these prices, the offer has six parts:

- **Coverage tiers with clear names.** dbrand's Essential/Deluxe tiers are the model.
- **Matte and gloss at the same price at launch.** A premium textured finish comes later, at about 20% more.
- **Sets** at a multi-buy discount, for example 2 items for 15% off or 3 for 25% off. Shopify Bundles and automatic discounts are available on Basic ([Shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers)).
- **Gift cards.**
- **The reprint guarantee.**
- **New delivery charges:** a flat £2.95 under £30, free tracked delivery at £30 and over, and Tracked 24 as a paid upgrade. A rigid-mailer skin travels as a large letter. That costs £1.55 second class up to 100g, or £2.85 by Tracked 48 bought online ([MoneySavingExpert](https://blog.moneysavingexpert.com/news/2026/03/royal-mail-stamp-price-rise-april); [Royal Mail](https://www.royalmail.com/tracked-48)). The current £4.99 rate with a £50 free-delivery threshold is therefore expensive for what it covers. The £30 threshold sits just above one phone skin, which nudges a second item or a Set.

**Scarcity comes only from real Series drops.** A drop needs a real close date or a true edition cap, and early access for the email list is legitimate. Evergreen timers and "only 3 left" on print-on-demand stock are banned practices under the DMCC Act ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)).

### Keep, scrap and rebuild decisions

| Element | Decision | Why |
|---|---|---|
| Brand name "lamina" and mark | **Keep conditionally** | Keep only if trademark, domain and handle checks pass, with a fixed "skins" descriptor. Otherwise rename in Phase 0 (see the brand section) |
| 97 product records and handles | **Keep and migrate** | Model-exact handles match "[model] skin" queries. Recreating them wastes IDs and URLs |
| Metafields (model numbers, release year, line drawings) | **Keep and complete** | The raw material for unique fact sheets, schema and the device finder |
| Six designs, print files, the design metaobject | **Keep, remodel as variants** | The differentiating art. Variants make it visible to feeds and agents |
| Configurator flow and sticky add-to-cart | **Keep the concept, re-implement it** | Device → design → coverage → finish matches dbrand's proven device-first order |
| Line drawings | **Keep as a product-page diagram, scrap on cards** | A useful fit diagram. Inline SVG is too heavy on collection grids |
| Fit-guide copy and homepage FAQ answers | **Keep and rewrite** | Already written, never published |
| "Series 01" drop framing | **Keep** | Supports lawful scarcity and press stories |
| Custom theme "lamina 1.0 (review)" | **Scrap as the base. Rebuild on Horizon** (already installed) with custom sections for the configurator and device finder | Missing templates, a single schema block, render-blocking fonts and heavy cards. A maintained base supplies standard templates and needs less custom code. Horizon-era themes are reported to output Product JSON-LD by default, but this is unverified, so test it with the Rich Results Test before relying on it |
| Designs as line-item properties | **Scrap** | Invisible to Shopping, Catalog and analytics |
| Biology UI vocabulary | **Scrap from the interface**, keep it in stories | Clarity for first-time buyers and for agents |
| Blueprint drawing as the main image | **Scrap** | On-device renders and real photos lead. Shopping main images should carry no overlay text |
| Templated descriptions and SEO titles | **Scrap and rewrite** | Near-duplicates. 26 of 97 titles exceed 60 characters ([store audit](https://vtr6n0-jy.myshopify.com/admin/products)) |
| Collection handles (`phones` etc.) and the `frontpage` collection | **Scrap, rename with 301s** | Match the plural "[class] skins" pattern while nothing is indexed |
| Policies, shipping rates, top prices, "Your design" upload | **Scrap and replace** | Contradict the business or the benchmarks (see above) |

Where an incremental fix and the rebuild conflict, choose the rebuild for anything theme-level, and do anything admin-level now. Shop name, domain, policies, categories, metafields, SKUs, shipping rates and payments all carry over to any theme, so they belong in Phase 0 whatever happens. Copy edits, the bag-bar overlap, the device-switcher logic and the placeholder fixes in the old theme are wasted effort, because that theme is being replaced. The one exception: if the store is already public (the audit did not check), spend an hour in the theme editor removing the visible placeholders and false device claims. They should not sit live for weeks. Otherwise, keep the password page up and use it to collect launch-list emails.

## Fit confidence and a delivery date decide the sale

### A device-first flow that prevents wrong-model orders

A wrong-model order is the main risk in made-to-order skins, so device selection is core infrastructure. The new **device finder** should offer Category, then Brand, then Model, with type-ahead that matches both marketing names and model numbers (for example "A3063" → iPhone). It should remember the visitor's device so collections can filter to it. Today, native search does not index the `model_numbers` metafield. Collections have no filters or sorting. "Most relevant" ordering puts OnePlus 13 and Nothing Phone (2a) above iPhones, and the device switcher on the iPhone 18 Pro page offers unrelated Android phones ([store audit](https://vtr6n0-jy.myshopify.com/collections/phones)). In the rebuild:

- model numbers appear in visible copy, where they help search, SEO and AI matching at once;
- collections sort by brand and recency, with filters from Shopify's Search & Discovery app;
- the device switcher shows same-brand siblings.

Made-to-order gives lamina a safety window before printing, and three steps use it:

1. Per-class "find your model" instructions. These replace the current hard-coded "Settings › About", which is wrong for consoles, cameras and AirPods.
2. A required "I've checked my model" confirmation that names the exact device.
3. A post-order email that restates the model and invites a correction before printing. Standard identification routes are Settings › About for phones, "About This Mac" for MacBooks, and the device body or packaging for wearables ([Sky](https://www.sky.com/help/devicesupport/category/accessories/358/manufacturer/google/55/)).

### A product page that proves the product

Baymard's evidence sets three priorities:

- **Show the product in scale.** 42% of users try to judge scale from images ([Baymard](https://baymard.com/blog/in-scale-product-images)).
- **Allow enough resolution and zoom to judge texture.** For skins, texture is how a buyer tells matte from gloss.
- **Show a delivery date, not a shipping speed.** "What users really care about is the date of delivery", and 41% of sites don't show one ([Baymard](https://baymard.com/blog/shipping-speed-vs-delivery-date)).

The new gallery leads with the selected design rendered on that device's silhouette. The render swaps when design, coverage or finish changes. These renders can be generated programmatically from the existing line art and print files. After the render come:

- a real installed photo held in a hand;
- macro shots of matte and gloss;
- an edge close-up showing what back + sides covers;
- a short install clip.

Beside the add-to-cart button, one line such as "Printed to order in West London · order today, arrives [date range]" should be computed from one honest production time plus the Royal Mail service. The UK made-to-order benchmark is Wrappz's 2–4 working days of production plus 1–2 days of post ([Wrappz](https://www.wrappz.com/skins/phone-skins/iphone-skins/iphone-17-skin)). lamina should choose a number it can always meet and use it everywhere.

Below the buy box, accordions should cover install, material spec, care, case compatibility and the reprint promise. Payment logos and express buttons should be visible, because distrust with card details drives 19% of abandonments ([Baymard](https://baymard.com/blog/cart-abandonment-rate)).

### Trust that is legal before reviews exist

Since 6 April 2025, the DMCC Act has banned, in all circumstances, fake reviews, reviews that hide an incentive, and fake urgency. Most offences are strict liability ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)). On 24 July 2026 Google added a guideline against fake and undisclosed incentivised reviews ([Google Search Central](https://developers.google.com/search/updates)).

lamina's first reviews must therefore come from genuine buyers: the launch list, and friends and family who actually pay. Collect them through **Judge.me's free plan**, which supports photo and video reviews and rich snippets ([Judge.me](https://judge.me/compare/okendo-vs-judgeme)), with automated requests 7–10 days after delivery. Any photo-review incentive must be disclosed and offered whatever the rating. Gifted creator content should be labelled "#gifted" and kept separate from customer reviews.

Until reviews accumulate, trust comes from specifics:

- a founder and print-room story with real photos;
- a named contact at an address on the custom domain;
- the reprint guarantee;
- policies written for made-to-order.

### Cost shown early and a fast checkout

Extra costs are the top cause of abandonment at **40%**, and "couldn't see total order cost up front" adds another 12% ([Baymard](https://baymard.com/blog/cart-abandonment-rate)). The DMCC Act's drip-pricing rules also require delivery charges to be disclosed up front ([CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)). The £30 free-delivery threshold should therefore appear on product pages and as a progress bar in the cart.

On Basic, checkout can't be customised beyond branding, and in-checkout upsells need Plus ([Shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers)). Cross-sells belong in the cart, for example "the same design for your other device". The checkout itself should be set up as follows:

- **Wallets:** turn on Shop Pay, Apple Pay, Google Pay and PayPal. Shopify's claimed uplifts are vendor-reported ([Shopify](https://www.shopify.com/case-studies/everlane)), but switching the wallets on costs nothing.
- **Accounts:** keep guest checkout and never force account creation. Forced accounts cause 18% of abandonments.
- **BNPL:** don't promote it. Since 15 July 2026 the FCA regulates deferred-payment lenders and requires merchants to show the lender's disclosures ([FCA PS26/1](https://www.fca.org.uk/publications/policy-statements/ps26-1-regulation-deferred-payment-credit)), and at £10–49 a split payment helps little.
- **Recovery emails:** Shopify Email's free abandoned-checkout flow, with the second email restating the delivery date and the fit promise rather than offering a discount.

Targets should be realistic. The median Shopify store converts about **1.4%** of sessions, and the top 20% convert above 3.2% (Littledata, via secondary sources) ([Redstag](https://redstagfulfillment.com/average-conversion-rate-for-shopify-stores/)). Average cart abandonment is **70%** ([Baymard](https://baymard.com/blog/cart-abandonment-rate)). A new store with no reviews should expect to start below the median on cold traffic, so lamina should measure conversion by traffic source.

The rebuild also needs a performance budget, because Core Web Vitals affect both SEO and conversion:

- cached images on collection cards, with no inline SVG;
- two preloaded fonts at most;
- `srcset` images, with no lazy-loading on the main product image;
- few apps.

Check these with Lighthouse until real-user data exists.

## Search engines and AI agents read the same facts

SEO and AI discoverability need the same work. Google says "SEO is still relevant" to its AI features. A page qualifies if it is indexed and eligible for a snippet, and "there's no special schema.org markup you need to add" and no need for llms.txt ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)). Shopify says AI surfaces "favor structured data" ([Shopify News](https://shopify.com/news/agentic-commerce-momentum)). OpenAI ranks merchants on "availability, price, quality" and summarises "reviews from public websites" ([OpenAI Help](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)). The same accurate, model-exact product facts feed Google rankings, Merchant Center, Shopify Catalog and every assistant. Off-site mentions then decide who gets recommended.

### Set the identity first, then build reputation on the final URL

Set the shop name to the final brand name and write a real shop description. Then buy a custom domain **before** Merchant Center, Search Console or any press or community mention. Markets subfolders and automatic hreflang need a custom domain ([Shopify Help](https://help.shopify.com/en/manual/international/managing-international-domains)), and Merchant Center wants final primary-domain URLs ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/marketplaces/google/requirements)). A `.co.uk` signals the UK. A `.com` scales better if US or EU subfolders follow. Once the domain is live:

- verify it in Google Search Console and Bing Webmaster Tools;
- submit `/sitemap.xml`;
- use one name, logo, description and URL on every profile, linked by `sameAs`.

### Target how UK shoppers actually search

UK autocomplete shows that shoppers type "[exact model] skin" first, then "[model] skin wrap". They use plural "skins" for families ("steam deck skins", "macbook skins") and add "uk" for several devices. They search "dbrand alternative uk" by name ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=dbrand+alternative)), and they use both "galaxy" and "samsung" prefixes ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=galaxy+s26+ultra+skin)).

No search volumes were available. Device priority therefore rests on launch recency, competitor effort and installed base. Search Console data will replace it after launch. Two content rules follow from the query data:

- **Titles** follow `{Brand} {Model} Skin – {Finish} Vinyl Wrap | lamina` and stay within about 60 characters. This covers both "skin" and the secondary "wrap".
- **"Decal" and "sticker"** belong in Kindle body copy and alt text.

### Every product page as a device fact sheet

The fix for 97 near-duplicate descriptions is facts, not more adjectives. Each page should carry content that follows a template but is unique in substance:

- model numbers;
- fits and doesn't-fit (Steam Deck OLED vs LCD, 17 Pro vs Pro Max);
- the coverage map and cut-outs;
- case, screen-protector and charging compatibility;
- material, finish, residue-free removal and lead time;
- two to four device questions in plain HTML.

FAQ rich results stopped appearing on 7 May 2026, so this content is for users and relevance, not for SERP features ([Google Search Central](https://developers.google.com/search/updates)). Google calls mass-producing pages aimed at AI "fan-out" queries scaled content abuse ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)). The right unit is one honest fact sheet per real device. Claude can draft them from the metafields, but the owner must verify each fact.

### Structured data and feeds built into the new theme

The rebuilt theme should output three kinds of markup:

- **Organization** markup sitewide, with logo, `sameAs` and `contactPoint`. It should also carry organisation-level `hasMerchantReturnPolicy` and a shipping service whose delivery time includes production days. Google now prefers both at organisation level ([Google: merchant listings](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)).
- **Product/ProductGroup** markup, with brand "lamina", real SKUs, `material` "vinyl", `color`/`pattern` per design, `category` and `itemCondition`.
- **BreadcrumbList** markup.

All markup must be in the initial HTML. Once reviews exist, there must be exactly **one** AggregateRating source, because duplicate review JSON-LD from apps is a common Shopify failure ([Judge.me help](https://judge.me/help/en/articles/8409296)). `og:image` should match the main product image, since Google uses both when choosing thumbnails ([Google Search Central](https://developers.google.com/search/updates)). Merchant Center settings override on-page markup ([Google](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)), so shipping, handling time and returns must match exactly across policy, page, schema and Merchant Center.

In Merchant Center, set these attributes:

| Attribute | Value |
|---|---|
| `identifier_exists` | `no`. Google's own examples include custom-made goods ([Merchant Center Help](https://support.google.com/merchants/answer/6324478?hl=en-GB)) |
| `brand` | lamina |
| `condition` | new |
| `product_type` | "Skins > Phones > Apple > iPhone 17 Pro" |
| Custom labels | Device class, family, launch cohort, design, bestseller |
| Titles | Device model first |
| Main image | The on-device render, not the blueprint |

### Getting into the AI channels, and what they can do today

**Shopify Catalog and Agentic Storefronts are on by default** for stores on the Starter plan or higher, so Basic qualifies. They push products into ChatGPT, Copilot, Google AI Mode and Gemini, and Meta. The merchant stays merchant of record and pays no extra fees ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts); [Shopify News](https://shopify.com/news/agentic-commerce-momentum)). Eligibility requires:

- no password on the store;
- completed ToS, Privacy and Refund policies;
- a category, an image and a price on every product;
- "genuine sales to real customers" with prompt fulfilment.

Eligibility "is reviewed over time and can be lost" ([Shopify Help](https://help.shopify.com/en/manual/shopify-catalog/requirements)). Because Catalog wants a sales history, the launch-list orders count for AI reach as well as for revenue. Google AI Mode and Gemini receive products through the **Google & YouTube channel** ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/products)), so that channel is required, not optional.

What happens after a shopper finds lamina in an assistant differs by platform:

- **ChatGPT** dropped native Instant Checkout on 24 March 2026. Purchases now finish on the merchant's own checkout ([Digital Commerce 360](https://www.digitalcommerce360.com/2026/03/24/openai-agentic-commerce-updates-chatgpt-walmart/)).
- **Copilot** direct checkout serves US buyers only.
- **Google** agentic checkout is rolling out to the US, Canada and Australia ([Shopify](https://www.shopify.com/ca/blog/how-agentic-commerce-works)). Google's checkout terms added the UK in November 2026, but no UK launch date exists, and the programme excludes personalised goods ([PPC Land](https://ppc.land/google-adds-the-uk-canada-and-australia-to-its-ai-checkout-terms/)). This is another reason to describe catalogue items as fixed designs made to order, not "custom".

On crawlers and agent files:

- Keep Shopify's default robots.txt.
- Allow OAI-SearchBot, which places pages in ChatGPT search ([OpenAI](https://developers.openai.com/api/docs/bots)), and allow PerplexityBot, Bingbot and Googlebot.
- Leave GPTBot and Google-Extended allowed. Blocking them affects only model training or Gemini grounding, not search inclusion ([Google](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers)), and a new brand wants maximum awareness.
- Shopify auto-serves `/agents.md` and `/llms.txt` ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/products)). Edit them only to state accurate policies and turnaround, because studies find no link between llms.txt and citations ([Optimizely](https://www.optimizely.com/field-notes/articles/does-llms-txt-work)).
- Edit and publish the six unpublished "business DNA" knowledge-base facts, keeping sustainability claims only where they can be verified ([metaobjects](https://vtr6n0-jy.myshopify.com/admin/content/metaobjects)). AI channels use that knowledge base for returns and shipping facts ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)).

### Earned mentions predict who gets recommended

An Ahrefs study (November 2026) of 10,000 brands and 260 million prompts found that off-site mentions correlate with AI visibility:

| Mention source | Correlation with AI visibility |
|---|---|
| Reddit | **0.75** |
| Web | 0.70 |
| News | 0.67 |
| YouTube | 0.64 |

These correlations fall to 0.34–0.54 once brand size is controlled for, and Ahrefs "can't say mentions cause AI visibility" ([Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/)). YouTube leads citations in Google's AI answers, and Reddit leads in ChatGPT ([Semrush via Relevant Audience](https://www.relevantaudience.com/geo/semrush-ai-citations-social-media-ugc-google-chatgpt/)). lamina's off-site programme follows from this:

- install videos for each device family, with the model in the title;
- open participation as the maker in r/SteamDeck, r/kindle, r/macbook and drone communities;
- samples to UK writers of niche "best skins" roundups, and to design press;
- reviews on an independent platform as well as on-site.

UK precedents show the footprint is achievable. EasySkinz earned TechRadar coverage, and Wrappz has 10,893 Reviews.io reviews ([TechRadar](https://techradar.com/news/easyskinz-make-sure-your-iphone-7-is-both-beautiful-and-protected); [Reviews.co.uk](https://www.reviews.co.uk/company-reviews/store/wrappz1/Wx4)). dbrand owns "best iPhone skin", but "best Kobo skin UK" is open.

A `guides` blog turns visible informational demand into links and citations. Autocomplete shows "iphone skin vs case", "how to remove phone skin", "best skin for steam deck oled" and "laptop skin is good or bad" ([Google autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&gl=uk&hl=en-GB&q=how+to+remove+phone+skin)). Publish in this order:

1. Install guides for each device family, with video.
2. A residue-free removal guide.
3. An honest skin-vs-case explainer.
4. A fair UK dbrand-alternatives comparison.
5. "Which model do I have?" guides.

### Measuring AI traffic

Standard analytics undercounts AI traffic, so measure it in layers:

- Shopify's AI-channel order attribution ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)).
- Search Console's generative AI performance report, which shows impression share for each query group ([Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)).
- A GA4 "AI assistants" channel group built from a referrer regex (chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai), placed above Referral ([Terminus](https://www.terminusapp.com/blog/ai-traffic-channel-in-ga4/)).
- A post-purchase "how did you hear about us?" question that includes "ChatGPT / AI assistant".
- A monthly panel of about 20 fixed prompts run across ChatGPT, Gemini/AI Mode, Perplexity, Copilot and Claude.

## Five phases take lamina from rebuild to recommendation

The phases are ordered so that nothing is built on something that will change later. Identity, domain, categories and policies come before any feed, index or mention. The new theme and the data migration happen behind the password. Proof is in place before paid or press traffic arrives. In the tables:

- **Owner** = Shopify admin work, no code.
- **Developer** = Liquid and theme work on Horizon, via Shopify CLI or the theme editor.
- **Bulk data** = changes across all 97 products using the bulk editor or the Admin GraphQL API (for example through the Shopify connector used for the audit).

### Phase 0: fix foundations and lock decisions (3–19 December 2026)

This phase is theme-independent admin work that carries into the rebuild, plus the decisions the build depends on.

| Action | Who / tool | Why |
|---|---|---|
| Name clearance: UK IPO search, trade-mark attorney knockout, domain and social-handle checks for "lamina" plus descriptor and for one or two backup names. Decide by about 10 December | Owner + trade-mark attorney | Every later step depends on the final name. Renaming is cheapest before launch |
| Set `shop.name` to the final name and write `shop.description` | Owner: Settings › General | Removes "My Store" from titles, `og:site_name`, schema and policies |
| Buy and connect a custom domain, set it as primary, and create a business email on it. Claim matching social handles | Owner: Settings › Domains | Markets, Merchant Center and brand-entity signals need the final URL. Replaces the personal email |
| Hand the brand brief (positioning, voice, palette, type, imagery, logo) to the design-guide stage. Commission the logo and lockup | Owner + designer | The Phase 1 build needs tokens and assets |
| Rewrite all four policies and add contact information: made-to-order, UK-only, one production time, cancellation before printing, the reprint and fit guarantee, a business address. Have them checked by a UK consumer-law adviser | Owner + legal check | Required for agentic storefronts. A weak returns policy causes 13% of abandonments |
| Fix the production time in writing, and confirm the cut-template licence | Owner | Every delivery promise and the production legality depend on these |
| Set a Shopify category on all 97 products. Fill the missing model numbers and release year. Add SKUs and real weights | Bulk data | Catalog inclusion, feed matching and schema |
| Change shipping to £2.95 under £30, free tracked delivery at £30 and over, and Tracked 24 as a paid upgrade, with transit descriptions | Owner: Settings › Shipping; Royal Mail Click & Drop | Answers the 40% "extra costs" objection at a postage cost of about £1.55–2.85 |
| Turn on Shop Pay, Apple Pay, Google Pay and PayPal. Allow guest checkout | Owner: Settings › Payments / Checkout | The cheapest checkout gains available on Basic |
| Sign off the target model: Horizon base, design-as-variant options, coverage tier names, the new price ladder, interface vocabulary, page list | Owner (+ developer estimate) | The build should not start until these are fixed |
| Plan the photo shoot (about 15 hero devices) and the render pipeline | Owner + Developer | The longest-lead items for the launch |
| Only if the store is already public: remove the placeholders and false device claims in the current theme editor. Otherwise keep the password page collecting emails | Owner | Avoids patching a theme that is being replaced |

### Phase 1: build the new store behind the password (late December 2026 – January 2027)

| Action | Who / tool | Why |
|---|---|---|
| Apply the design guide to Horizon: palette and type tokens, the logo lockup, and image specifications | Developer + designer | One consistent identity on the site, the feeds and the profiles |
| Duplicate Horizon. Build custom sections for the configurator and the device finder (category › brand › model, type-ahead on model numbers, remembered device). Add filters through Search & Discovery | Developer | Device-first flow on a maintained base |
| Migrate designs from line-item properties to a Design option (Design × Coverage × Finish). Keep the design metaobject as the data source | Bulk data + Developer | Puts designs into feeds, schema and analytics |
| Generate an on-device render for every device and design. Shoot real installed photos, matte/gloss macros and edge close-ups. Upload swatch images | Developer (programmatic) + Owner/photographer | In-scale, texture-true images. Correct `og:image` and feed images |
| Write all 97 device fact sheets from metafields. Rename collection handles with 301 redirects. Write SEO titles of 60 characters or fewer | Claude drafts, Owner verifies; Bulk data | Unique, accurate content for Google, feeds and assistants |
| Build all page types: class and family collections, design pages and a Series 01 hub, Sets, fit guide, About/studio, Delivery & returns, FAQ, Contact, Request a device, gift card, guides blog and article templates | Developer + Owner copy | The target architecture |
| Product page: gallery, delivery-date line, reprint guarantee, express buttons, model confirmation, accordions, same-brand device switcher, breadcrumbs. Cart: progress bar and cross-sell. Use standard interface words | Developer | Proof at the point of decision |
| Structured data: Organization (returns and shipping service), Product/ProductGroup, BreadcrumbList, consistent `og:image` and `twitter:image`. Validate with the Rich Results Test | Developer | Merchant-listing eligibility and clean machine-readable facts |
| Performance budget: no inline SVG on cards, two fonts at most, responsive images. Check with Lighthouse | Developer | Better LCP and INP before traffic arrives |
| Install Judge.me (free) as the only review schema source. Set up Shopify Email flows: abandoned checkout, "confirm your model before we print", and a delayed sign-up form that complies with PECR | Owner | Lawful reviews and free recovery on Basic |
| Pre-launch QA: test orders for each device class, link checks, mobile pass, schema and robots checks | Owner + Developer | Catches defects before customers do |

### Phase 2: launch on every free channel (late January – early February 2027)

| Action | Who / tool | Why |
|---|---|---|
| Publish the new theme and remove the password. Publish all products to the Shop channel. Confirm Agentic storefronts (ChatGPT, Copilot, Google, Meta) are active and accept their terms | Owner: Themes, Sales channels | Catalog and Google both require a public store |
| Install Google & YouTube and connect Merchant Center: `identifier_exists` = no, brand lamina, custom labels, shipping, handling and returns matching the policy. Turn on Google Customer Reviews | Owner | Free listings and the route into AI Mode and Gemini |
| Verify Search Console and Bing, submit the sitemap. Set up GA4 with an AI-assistants channel group. Add the post-purchase survey | Owner | Measurement from the first day |
| Edit and publish the knowledge-base facts. Lightly edit `agents.md`. Confirm the live `/robots.txt` allows search bots | Owner + Developer | Accurate facts for AI channels |
| Warm launch to the email list, plus friends and family making genuine paid orders | Owner | First reviews and the "genuine sales" history Catalog requires |

### Phase 3: first 90 days, earning discovery (February – April 2027)

| Action | Who / tool | Why |
|---|---|---|
| Publish the guides hub in priority order: install guides with video, removal, skin vs case, UK dbrand alternatives, "which model do I have?", a materials glossary, and the design stories | Owner + Claude drafts | Captures visible demand and gives others something to cite |
| Post install shorts for each family on YouTube, TikTok and Reels, with the model in the title, and embed them on product pages | Owner | YouTube leads citations in Google's AI answers |
| Take part openly as the maker on Reddit and in device communities. Seed creators with "#gifted" disclosure | Owner | Reddit mentions correlate most strongly with AI visibility |
| Pitch niche roundups (Kindle, Kobo, Steam Deck, Fujifilm, DJI) and design press, with samples | Owner | Web and news mentions in the places where competition is thinnest |
| Collect reviews on an independent platform alongside on-site reviews | Owner | ChatGPT summarises public reviews |
| Launch Sets through Shopify Bundles or automatic discounts | Owner | Raises order value natively on Basic |
| Monthly review: conversion by traffic source, the Search Console generative AI report, the 20-prompt AI panel, survey answers, AI-channel attribution. Re-check prices once sales data exists | Owner + Claude analysis | Shows which devices and channels are working |

### Phase 4: later, scaling what works (May 2027 onward)

| Action | Who / tool | Why |
|---|---|---|
| Series 02 drop with a real close date or edition cap, and early access for the email list | Owner | Scarcity that complies with the DMCC Act |
| Premium textured or soft-touch finish at about 20% above standard | Owner | Follows the competitor premium-tier pattern |
| Product pages live on launch day for new devices (Galaxy S, Pixel, iPhone cycles), marked pre-order in Merchant Center, with press pitches | Owner + Developer | Pages get crawled and linked before competitors |
| Custom upload as a separate product with an upcharge | Owner + Developer | Custom demand without diluting the core range |
| Test a US market once UK operations are stable. Apply for Google's UK agentic checkout when it opens | Owner: Markets | Native AI checkout currently serves US buyers first |
| Shopping / Performance Max campaigns using the custom labels | Owner / agency | Paid traffic comes after proof (reviews, conversion data) exists |

## Conclusion

The rebuild turns on a distinction between data and structure. lamina's data (device records, handles, model numbers, drawings, designs) is right and should be migrated. Its structure is wrong and should be replaced: a one-off theme, designs hidden in cart properties, and a vocabulary built for mood rather than for finding things. In 2026 the same structured device facts serve three jobs. They stop a wrong-model order, they win "[model] skin" in Google, and they let an assistant answer "which skin fits my A3063?". So the rebuild delivers conversion, SEO and AI discoverability together rather than trading one against another.

The current limits favour a patient, niche-first approach. UK buyers cannot check out inside AI assistants yet, Catalog eligibility depends on real sales, and AI visibility follows mentions that have to be earned. lamina should become the obvious answer for e-readers, cameras, drones and handhelds before it competes with dbrand on iPhone. It should use the made-to-order window to guarantee fit rather than apologise for lead time. And it should launch the rebuild without waiting for UK agentic checkout: when that arrives, the stores that benefit will be the ones already in Catalog with clean data, reviews and mentions.
