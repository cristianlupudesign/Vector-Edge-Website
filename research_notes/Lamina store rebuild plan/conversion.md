# Conversion-rate optimisation (CRO) for lamina: a small UK made-to-order device-skin Shopify store

Research date: 3 December 2026. Budget-limited pass of about 16 tool calls. Where a point rests on practitioner knowledge rather than a fetched source, it sits under **Inferences** and is marked as such. Statistics from before 2025 are flagged as dated.

---

## 1. Device selection UX: "find my device" and avoiding wrong-model orders

### Takeaway
The category leader, dbrand, puts device selection first: manufacturer, then an exact model distinguished by year and chip, then design. Wrong-model orders are the main operational risk for a made-to-order skin. The selector and a "how to find your model" helper are core conversion and returns infrastructure, not extras.

### Cited Findings
- dbrand's device-led flow asks users to "select your device's manufacturer" first. Its skins page has users pick a design and then their kit, and the Steam Deck page tells users to select their device in a customiser — [dbrand Teardown](https://dbrand.com/teardown); [dbrand Steam Deck skins](https://dbrand.com/shop/devices/steam-deck-skins); [dbrand all devices](https://dbrand.com/search)
- dbrand's device list tells models apart by year and chip, for example "Apple MacBook Pro 14" (2023, M2)". The exact model and year are needed to get the right cut — [dbrand all devices](https://dbrand.com/search) (via search summary)
- Standard model-identification methods: Settings > About for phones and tablets, Apple menu > About This Mac for MacBooks, and the device body or paired app for wearables. The model also appears on packaging and in manuals — [Sky Device Support](https://www.sky.com/help/devicesupport/category/accessories/358/manufacturer/google/55/)
- dbrand keeps a product-questions FAQ that covers fit and compatibility — [dbrand FAQ](https://dbrand.com/support/faq/product-questions)

### Inferences
- *(Practitioner inference, not sourced.)* With about 97 models, use a three-tier picker: Category (Phone, Tablet, E-reader, Laptop, Console, Camera, Watch) > Brand > Model. Add a type-ahead search that matches model numbers and marketing names, for example "A2894" → "iPhone 15 Pro". Remember the chosen device in a cookie or localStorage so collection pages re-filter to the visitor's device.
- *(Inference.)* Put a "Find your model" drawer on every product page, with per-brand instructions taken from the Sky-style methods above and a photo of where each model number lives. Laptops and watches need the most help because of near-identical generations (MacBook M2/M3, Apple Watch 41/45mm, Galaxy Watch sizes).
- *(Inference.)* Ways to stop wrong-model orders:
  - Show the exact model name, release year and a line-drawing silhouette with camera cut-out on the product page and in the cart line item.
  - Add a required tick-box confirmation ("I've checked my model: iPhone 15 Pro, not Pro Max") or a cart-line property.
  - Send a post-order email that restates the model and asks the customer to reply within X hours if it is wrong, before printing. Made-to-order gives a natural window for this.
  - Show a "Not listed? Request your device" form, which also captures leads.
- *(Inference.)* Since each product is one device model, a Series 01 "specimen" picker on each device product page will probably convert better than 97 × 6 separate design products. Shoppers arrive device-first, as in the dbrand flow above. Separate design landing pages can still exist for SEO and social traffic and deep-link into the device picker.

### Gaps
- No published A/B data on device-picker formats (dropdown vs tiles vs search) for skins or cases.
- No public figures on wrong-model return rates for skin brands.

---

## 2. Product page elements that lift conversion for customisable accessories

### Takeaway
Baymard's evidence supports four things: images that show scale and context, enough resolution and zoom (texture close-ups matter for Matte vs Gloss), and concrete delivery dates rather than shipping speeds. For a made-to-order product, an honest "arrives by [date]" that includes print time is probably the single most important reassurance line.

### Cited Findings
- 42% of users try to judge a product's overall scale from its images, and test participants responded much more positively to products with "In Scale" images. These images often double as lifestyle images. *(Dated: 2017 study.)* — [Baymard: In-scale product images](https://baymard.com/blog/in-scale-product-images)
- Share of sites lacking in-scale images: 28% (original article) and 37–45% in later benchmark pages. The figures differ across benchmark versions — [Baymard research article](https://baymard.com/research-articles/in-scale-product-images); [Baymard current state of product page UX](https://baymard.com/blog/current-state-ecommerce-product-page-ux)
- Baymard recommends sufficient image resolution and zoom (a guideline topic) — [Baymard: image resolution & zoom](https://baymard.com/blog/ensure-sufficient-image-resolution-and-zoom)
- "What users really care about is the date of delivery." Baymard advises "Arrives January 26–28"-style date ranges over "2–4 day delivery". 41% of sites don't follow this. The guideline (#543) was updated July 2026 — [Baymard: Delivery date vs shipping speed](https://baymard.com/blog/shipping-speed-vs-delivery-date); [Baymard guideline 543](https://baymard.com/guidelines/543-delivery-date-vs-delivery-speed)
- Baymard also has research on showing shipping costs on product pages — [Baymard: show shipping costs on product pages](https://baymard.com/blog/show-shipping-costs-on-product-pages)
- Slow delivery is cited by 20% of abandoners and an unsatisfactory returns policy by 13% — [Baymard cart abandonment](https://baymard.com/blog/cart-abandonment-rate)
- Shopify's blog collects product-photo tests, including a Speero test on how photo size affects engagement and value perception. The full results were not retrieved — [Shopify: 6 product photography tests](https://www.shopify.com/blog/6-product-photography-tests)

### Inferences
- *(Inference.)* Suggested gallery order for each device page:
  1. Selected specimen rendered on the exact device silhouette. Swap it live when the design, Coverage or Finish changes. A Shopify variant-image swap or a lightweight SVG/PNG layered preview is enough; a 3D configurator isn't needed.
  2. A photo of the real skin installed, held in a hand to show scale.
  3. Macro texture shots of Matte vs Gloss.
  4. An edge and sides close-up so "Back+sides" coverage is visibly different.
  5. A 10–20 s install clip.
  6. Flat-lay or packaging.
- *(Inference.)* Near the Add to Cart button, add a delivery line such as "Printed to order in West London · Order today, arrives [date range]". It should be computed from the real print SLA plus the Royal Mail service. Without a date, made-to-order raises the "slow delivery" objection (20%).
- *(Inference.)* Put these in short accordions below the buy box: an install guide (written plus video), material spec (vinyl brand, thickness, residue-free removal claim, only if true), care instructions, and a fit or misprint promise.
- *(Inference.)* Trust badges: on a new store, specific plain-language promises ("Free reprint if it doesn't fit your model") persuade better than generic padlock icons. Distrust of the site with card details is a 19% abandonment reason (see section 5), so show the payment logos and express buttons.

### Gaps
- Could not retrieve Nielsen Norman Group or CXL primary articles on product configurators within budget.
- No quantified lift data for live mockup previews in accessories.

---

## 3. Building trust with zero reviews

### Takeaway
UK law (DMCC Act 2024, in force 6 April 2025) bans fake reviews and reviews that hide incentives. "Seeding" therefore has to mean genuine early customers, friends and family who actually bought, or creator gifting with clear disclosure. Judge.me's free plan covers photo and video reviews and suits a zero-order store. Okendo is paid-only and aimed at higher volumes.

### Cited Findings
- Under DMCC Act Schedule 20 (CMA207 summary), it is banned in all circumstances to:
  - submit or commission fake reviews;
  - publish "a consumer review that conceals the fact it has been incentivised";
  - publish reviews or review information misleadingly;
  - fail to take reasonable steps to prevent or remove fake or misleading reviews.

  Detailed guidance is in CMA208 — [CMA207 Unfair commercial practices guidance, updated 18 Nov 2025](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)
- Fake reviews are among 32 practices banned in all circumstances. Tackling fake reviews is near the top of the CMA's enforcement list — [Deloitte on DMCCA](https://www.deloitte.com/uk/en/blogs/ecrs/the-digital-markets-competition-and-consumers-act-dmcca-consumer-protection-regime.html); [Grant Thornton](https://www.grantthornton.co.uk/insights/the-dmcc-how-will-it-change-behaviour/)
- Judge.me: third-party comparisons describe a free plan with unlimited reviews, photo and video reviews, and Google rich snippets, plus a paid "Awesome" plan at about $15/month that Judge.me positions as the maximum — [Judge.me vs Okendo (Judge.me's own comparison)](https://judge.me/compare/okendo-vs-judgeme); [joy.so comparison](https://joy.so/blog/judgeme-vs-okendo-vs-yotpo/)
- Okendo is paid-only. Prices are bracketed by order volume, and sources conflict ($19 entry, $119 Growth, $299 past 1,500 orders) — [mobiloud](https://www.mobiloud.com/blog/okendo-vs-judge-me); [letstalkshop](https://www.letstalkshop.com/blog/okendo-vs-judge-me). Vendor prices not verified directly.

### Inferences
- *(Inference, legally aligned.)* Compliant launch tactics:
  - Offer a launch discount to the waitlist, then request reviews automatically (Judge.me) about 7–10 days after delivery.
  - A photo-review incentive (e.g. a discount on the next order) is allowed only if the incentive is disclosed on the review and offered whatever the rating. The CMA treats hiding an incentive as banned; sentiment-conditional incentives would be misleading.
  - Gift creators product and show their content as clearly labelled "#gifted" UGC, not as customer reviews.
- *(Inference.)* Trust substitutes before reviews exist:
  - a founder or studio story with photos of the West London print room;
  - "Made in London, printed to order";
  - a named-human contact email;
  - a clear reprint and fit guarantee;
  - a custom domain (lamina.* rather than *.myshopify.com);
  - full policy pages: shipping, returns, privacy, terms.

  The store currently has only a Contact page, which is a significant trust deficit.
- *(Inference.)* Returns of personalised goods: under UK Consumer Contracts Regulations, goods made to the consumer's specifications can be excluded from the 14-day cancellation right. A skin chosen from a fixed catalogue is arguably *not* "made to specification" just because it is printed on demand. A generous voluntary returns or reprint promise is safer and lifts conversion. Legal check advised; this was not verified in this pass.

### Gaps
- CMA208 (fake reviews guidance) not fetched. Its specific rules on disclosed incentivised reviews and review gating should be confirmed before launch.
- No primary data found on conversion lift from first reviews or photo reviews specifically.

---

## 4. AOV and bundling, free-shipping thresholds, UK shipping

### Takeaway
Royal Mail large-letter postage is cheap: £1.55 2nd class stamp up to 100g, and a Tracked 48 large letter from about £2.85 online. That makes free shipping affordable on almost any order. A threshold set just above the typical single-item price (about £25–30) nudges a second item or bundle. Post-purchase upsells on Basic need an app and are not guaranteed.

### Cited Findings
- From 7 April 2026: 2nd class large letter (≤100g) £1.55 (unchanged); 101–250g £2.00; 251–500g £2.40; 1st class large letter (≤100g) £3.30; 1st class stamp £1.80; 2nd class stamp 91p — [MoneySavingExpert](https://blog.moneysavingexpert.com/news/2026/03/royal-mail-stamp-price-rise-april); [Norphil tariff copy](https://blog.norphil.co.uk/2026/03/1st-class-up-10p-2nd-class-up-4p-in.html); [Royal Mail Prices 2026](https://www.royalmail.com/prices2026) (page returned 403 to fetch; figures via secondary sources)
- Royal Mail Tracked 48 large letter: £2.85 online for up to 750g, £3.30 at the Post Office counter (consumer price) — [Royal Mail Tracked 48](https://www.royalmail.com/tracked-48) (via search summary)
- Business rates for Royal Mail 24/48 barcoded large letters and parcels changed again on 5 October 2026, and there is a £0.10 per-item peak surcharge on Royal Mail 48 large letters / Tracked 48 Letterboxable — [Royal Mail surcharges](https://www.royalmail.com/surcharges); [Royal Mail Business Price Guide May 2026](https://www.royalmailtechnical.com/rmt_docs/Rate_Cards_May_2026/Business_Price_Guide_May_2026_v1.pdf). Exact business rates not retrieved.
- Extra costs (shipping, taxes, fees) are the #1 abandonment reason at 40%. "Couldn't see total order cost up front" is 12% — [Baymard](https://baymard.com/blog/cart-abandonment-rate)
- Post-purchase product offers: on a live store, post-purchase checkout extensions require requesting access. They show only on Online Store orders ≥ $0.50 and exclude local delivery and multi-currency orders with duties — [Shopify.dev: post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Checkout UI extensions on the information, shipping and payment steps are Shopify Plus-only — [Shopify.dev product offers](https://shopify.dev/docs/apps/build/checkout/product-offers); a Basic-plan merchant reports being unable to add a checkout extension — [Shopify Community](https://community.shopify.com/t/checkout-extensibility-basic-plan/335205)

### Inferences
- *(Inference.)* A skin in a rigid mailer is a large letter, probably under 100g. Postage plus packaging is about £1.55–£3.50, against £10–49 prices. Suggested structure:
  - free Royal Mail 2nd class or Tracked 48 over a threshold of about £25–30, just above the median single skin;
  - a flat £2–3 below the threshold;
  - Tracked 24 / 1st class as a paid upgrade.

  Showing the threshold on product pages and as a cart progress bar answers the 40% "extra costs" objection. *(Practitioner pattern; no UK-specific threshold study found.)*
- *(Inference.)* Device "kits" match how dbrand sells. Build "Set" bundles of the same specimen across the customer's devices (phone + earbuds case + watch, or laptop + phone) with a multi-buy discount, e.g. 2 for 15% off or 3 for 25% off. Shopify's native Bundles app and automatic discounts (amount off products, or Buy X Get Y) work on Basic. Bundles that cross devices need a picker for each device.
- *(Inference.)* Use cart-drawer cross-sells ("Same specimen for your [other device]") rather than in-checkout upsells, which are Plus-only. Add a thank-you-page or post-purchase offer through an app if access is granted. Enable Shopify Gift Cards (native, all plans) for gifting; that also sidesteps the wrong-model risk for gift buyers.
- *(Inference.)* Tracking and conversion: tracked services cut "where is my order" contacts, and for made-to-order a tracking link restores confidence. Untracked 2nd class is fine for low-price items if the delivery-date promise is honest.

### Gaps
- Exact Royal Mail business (OBA / Click & Drop) rates for 2026 not retrieved; check the Business Price Guide or the Click & Drop tariff.
- No sourced UK benchmark for the "right" free-shipping threshold or bundle uptake rates.

---

## 5. Checkout and payments

### Takeaway
On Basic, use Shopify Checkout as-is and switch on every express wallet: Shop Pay, Apple Pay, Google Pay and PayPal. Shopify's own uplift claims are vendor-reported. Klarna and other BNPL have little value at £10–49, and the new UK regulations add friction and disclosure duties, so they are optional at best.

### Cited Findings
- Abandonment reasons (Baymard, US shoppers, survey date not stated):
  - extra costs 40%
  - slow delivery 20%
  - distrust with card details 19%
  - forced account creation 18%
  - long or complicated checkout 17%
  - site errors 17%
  - returns policy 13%
  - total cost not visible up front 12%
  - card declined 10%
  - not enough payment methods 9%

  Better checkout design can lift conversion by about 35.26% for large sites — [Baymard cart abandonment](https://baymard.com/blog/cart-abandonment-rate)
- Shop Pay: Shopify says checkout conversion runs at least 10% higher than other accelerated checkouts, and that buyers choose Shop Pay two-thirds of the time when offered. The Everlane case study cites "up to 70%" conversion. All of this is vendor-reported with no methodology — [Shopify Everlane case study](https://www.shopify.com/case-studies/everlane)
- BNPL: from 15 July 2026 the FCA regulates lenders offering Deferred Payment Credit (PS26/1). Merchants are outside the perimeter but must surface lender-mandated disclosures. Calling Klarna Pay in 3 or Pay in 30 "unregulated" is now incorrect. Stripe notes that customers must review regulatory disclosures and confirm on-session, and that off-session Klarna is pay-in-full only — [FCA PS26/1](https://www.fca.org.uk/publications/policy-statements/ps26-1-regulation-deferred-payment-credit); [FCA press release](https://www.fca.org.uk/news/press-releases/new-protections-confirmed-buy-now-pay-later-borrowers); [Stripe support](https://support.stripe.com/questions/uk-buy-now-pay-later-%28bnpl%29-regulation-update-july-15-2026-changes-to-klarna-future-payments); [Retail Gazette](https://www.retailgazette.co.uk/blog/2026/07/new-bnpl-rules-trigger-major-checkout-shake-up-for-retailers/)
- Checkout customisation on the information, shipping and payment steps is Plus-only — [Shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers)

### Inferences
- *(Inference.)* Show express-checkout buttons (dynamic checkout buttons) on the product page and in the cart drawer. Keep guest checkout; turn off required accounts (18% abandonment reason).
- *(Inference.)* At an AOV of about £20–35, BNPL adds little affordability benefit, and any "Pay in 3" marketing now has FCA financial-promotion implications. Skip on-site BNPL messaging. Enable Klarna only through Shopify Payments if it costs nothing to switch on, and don't promote it.
- *(Inference.)* Basic-plan limits that matter: no checkout UI customisation; checkout branding is limited to logo, colours and fonts; post-purchase offers need app access. A Basic plan can still run discounts, automatic discounts, the Shopify Bundles app, gift cards, Shopify Email and abandoned-checkout emails natively.

### Gaps
- No independent (non-Shopify) controlled study of Shop Pay or express-checkout lift found.
- Shopify Payments UK fee schedule for the Basic plan not retrieved.

---

## 6. Benchmarks: conversion rate, mobile share, cart abandonment and recovery

### Takeaway
Plan around a median Shopify store converting about 1.3–1.4% of sessions, with the top 20% above about 3.2%. The underlying Littledata benchmark couldn't be verified at source. Average cart abandonment is about 70%.

### Cited Findings
- Median Shopify store conversion is about 1.4% (Littledata, 2023 benchmark of about 2,800 stores). Top 20% are above 3.2% and top 10% above 4.7%. Newer secondary citations give 1.3% (Littledata, 450 stores, Aug–Nov 2026) but could not be verified at source — [Redstag Fulfillment](https://redstagfulfillment.com/average-conversion-rate-for-shopify-stores/); [GrowthSuite (updated Sep 2026)](https://www.growthsuite.net/resources/shopify-conversion-rate/complete-guide/benchmarks-by-industry); [Thunderbit](https://thunderbit.com/blog/shopify-conversion-rate-statistics). *(Secondary; treat as indicative.)*
- Shopify's blog cites Statista: 1.6% of global ecommerce visits converted in Q3 2025 — [Shopify blog: ecommerce conversion rate](https://www.shopify.com/blog/ecommerce-conversion-rate)
- Average cart abandonment is 70.22% (mean of 50 studies, 2006–2025; range 55–84%). 42% of US shoppers have abandoned because they were "just browsing". Baymard says mobile "generally sees higher abandonment risk" but gives no figure — [Baymard](https://baymard.com/blog/cart-abandonment-rate)

### Inferences
- *(Inference.)* For a new, unknown, review-less store with cold traffic, expect below-median conversion (about 0.5–1%) at first. Warm launch-list traffic converts much higher. Set targets by traffic source.
- *(Inference, unsourced practitioner knowledge.)* Mobile is typically about 70–80% of sessions for fashion and accessory DTC stores driven by social traffic, so design the device picker and gallery mobile-first. This should be confirmed with the store's own Shopify analytics once traffic exists.
- *(Inference.)* Abandoned-checkout recovery: Shopify's built-in abandoned-checkout automation (Shopify Email / Flow) is free on Basic. Run a 2–3 email sequence (about 1 h, 24 h, 72 h). The second email should restate the delivery date and the fit or reprint promise rather than lead with a discount. Klaviyo's free tier is an alternative once segmentation is needed.

### Gaps
- No UK-specific accessories or fashion conversion benchmark verified at a primary source.
- No sourced mobile share figure; no sourced abandoned-cart email recovery rates.

---

## 7. Email and SMS capture, drops and urgency, UK CMA / DMCC rules

### Takeaway
A "Series" drop model works and is compliant if limits are real. The DMCC Act bans false "limited time" claims, fake countdown timers, misleading scarcity pop-ups and drip pricing, with CMA direct-fining powers in force since April 2025. Price displays must include mandatory charges, and delivery costs must be disclosed up front.

### Cited Findings
- **Banned practice 7:** "Falsely stating that a product will only be available for a limited time" to elicit an immediate decision. Examples include countdown timers that reset, and "exclusive" items that return days later — [CMA207 (updated 18 Nov 2025)](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)
- Genuinely ending offers are fine unless misleading, for example if a near-identical offer reappears soon after. Literally true but deceptive scarcity messages ("Be quick!" when stock is plentiful) can be misleading actions — [CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)
- **Drip pricing:** showing a headline price and then adding mandatory charges during the purchase is prohibited. Invitations to purchase must state the total price including mandatory fees. Optional delivery charges must be disclosed, or flagged as possibly payable where they can't be calculated up front. Further detail is in CMA209; parts of the drip-pricing guidance were carved out for further consultation with a phased approach — [CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices); [RPC Legal](https://www.rpclegal.com/snapshots/consumer/spring-2025/cma-guidance-on-unfair-commercial-practices-under-the-dmcca/)
- The regime went live 6 April 2025. The DMCC Act lists 32 practices banned in all circumstances, including fake reviews, misuse of trust marks and pressure selling. Fake reviews and clearly unlawful drip pricing are CMA priorities — [Deloitte](https://www.deloitte.com/uk/en/blogs/ecrs/the-digital-markets-competition-and-consumers-act-dmcca-consumer-protection-regime.html); [Taylor Wessing](https://www.taylorwessing.com/de/interface/2025/the-dmcca/direct-consumer-protection-enforcement)
- Criminal penalties for offences reach up to 2 years' imprisonment and/or a fine on indictment. Most offences are strict liability — [CMA207](https://www.gov.uk/government/publications/unfair-commercial-practices-cma207/unfair-commercial-practices)
- Misusing trust marks is a banned practice, so don't show badges or certifications you don't hold — [Deloitte](https://www.deloitte.com/uk/en/blogs/ecrs/the-digital-markets-competition-and-consumers-act-dmcca-consumer-protection-regime.html)

### Inferences
- *(Widely reported, not fetched here.)* The CMA can now fine directly up to 10% of global turnover for consumer-law breaches. CMA207 itself did not state this in the portion read.
- *(Inference.)* Compliant urgency for "Series 01":
  - announce a real close date and stick to it, without reviving the same design soon after;
  - or a real edition cap with a live true count;
  - early access for the email list is legitimate.

  Avoid evergreen timers, "X people viewing", and "only 3 left" on print-on-demand items, where stock is effectively unlimited.
- *(Inference.)* Postage must appear before checkout: product page, cart and threshold bar. This answers both the drip-pricing rules and the 40% "extra costs" abandonment reason.
- *(Inference, practitioner.)* Pop-up:
  - delay it (about 10–15 s or 50% scroll, or on exit intent);
  - keep it out of the device-picker flow on mobile, since Google penalises intrusive mobile interstitials;
  - offer either "early access to Series 02 + 10% off first order" or a launch-list sign-up;
  - collect email first and SMS optionally (UK PECR requires consent for marketing SMS and email).

### Gaps
- CMA208 (fake reviews) and CMA209 (pricing) not read in full. Their current status after the Nov 2025 update and any 2026 enforcement cases still need checking.
- No sourced pop-up conversion benchmarks.

---

## 8. Paid and organic acquisition fit (brief)

### Takeaway
Skins are a visual, before-and-after, install-satisfaction product, so short-form video and community seeding fit naturally. Little sourced evidence was gathered in this pass.

### Cited Findings
- dbrand built a strong brand around device-specific skins and has trend and press coverage of its personalisation positioning — [TrendHunter](https://www.trendhunter.com/trends/dbrand); [9to5Google dbrand guide](https://9to5google.com/guides/dbrand/); [Android Authority phone skin buyer's guide](https://androidauthority.com/best-phones-skins-brands-buyers-guide-1151968)

### Inferences
- *(Inference, practitioner.)* Highest-fit channels:
  - TikTok / Instagram Reels / YouTube Shorts showing the install (peel, align, heat, reveal) and macro shots of the biology-themed prints;
  - device-specific communities such as r/SteamDeck, r/Kindle, r/AppleWatch, r/fujifilm and r/AnalogueInc-style niche consoles, which welcome genuine maker posts but punish spam;
  - gifting to micro-creators in design, stationery and camera niches with "#gifted / #ad" disclosure (ASA/CAP and CMA rules);
  - Pinterest for the design-led aesthetic.
- *(Inference.)* Niche devices (e-readers, cameras, handheld consoles) have less skin competition than iPhones and may convert better. Lead acquisition with those device landing pages.

### Gaps
- No sourced CAC or ROAS benchmarks for skins or cases on TikTok or Meta in the UK.
- No case studies of small UK skin brands found within budget.
