# lamina rebuild

**Status (2026-12-03):** research, plan, blueprint and design system done. Horizon theme `207667691861` built and committed (unpublished), commit 5c8d2c0.

## Store facts
- Shopify store `vtr6n0-jy.myshopify.com`, UK, GBP. 97 products, one per device; options Coverage (Back, Back + sides) and Finish (Matte, Gloss). Design is NOT yet a variant option.
- Product images: blueprint line drawings with dimensions, one design per product, alt text "… SP-0X Name specimen".
- Live theme: "lamina 1.0 (review)" `gid://shopify/OnlineStoreTheme/207674245461`. Horizon `207667691861` (rebuild base). Savor `207671984469`.
- Done: Shopify product categories set on all 97 products.
- Store is public (no password page) with placeholder content.

## Decisions waiting on the owner
- Design direction (1 Lab specimen, 2 Print room, 3 Bold drops); the design system follows the brand brief.
- Keep the name "lamina skins" or rename.
- Yes/no: Design as a variant on all 97 products; new price ladder; new delivery rates (£2.95 under £30, free from £30, Tracked 24 upgrade); password page until launch.
- Facts needed: production time, business address, company name and number, support email, cut-template licence. Owner-only setup: domain, Merchant Center, payments, Judge.me, legal check.

## Price ladder (proposed)
Phone £14 Back / £16–18 Back + sides · E-reader ~£14–18 · Laptop £34–39 (£44 full set) · Console/handheld £34–39 (£49 with controllers) · Tablet, watch: hold · Sets 2 for 15% off, 3 for 25% off · Gift cards.

## Files
- Plan: `reports/Lamina store rebuild plan.md`; research notes: `research_notes/Lamina store rebuild plan/`
- Blueprint: `reports/lamina-rebuild-blueprint.html` → https://claude.ai/artifact/BcLvxzsoxyoVeSk9LmxuPk
- Design system: `reports/lamina-design-system/` → https://claude.ai/artifact/8pEmT7XRLZQys6hmuvBMDj

## Theme build (Horizon 207667691861, unpublished)
- Global: palette surface/ink/moss, Fraunces + IBM Plex Sans + IBM Plex Mono, 8px buttons, 14px cards. DESIGN.md in theme root.
- New files: assets/lamina.css + 6 design SVGs + favicon; sections lamina-hero (device finder), lamina-facts, lamina-specimens, lamina-steps, lamina-faq (FAQPage JSON-LD), lamina-band (cut line, footer group); block lamina-trust (model check from lamina.model_numbers/device_class metafields); snippets lamina-logo, lamina-icon, lamina-schema (Organization, WebSite SearchAction, BreadcrumbList).
- Header: announcement bar on ink, menu = lamina-classes, live-text lockup while no logo image. Footer: menus footer-hosts + footer-help (created), sign-up copy, no "Powered by Shopify".
- Product page: trust panel under buy buttons, accordion (About, Fitting, Material and care, Delivery and returns).
- Placeholders still in [brackets]: dispatch days, delivery price/threshold, delivery service, vinyl spec.
- To do: logo image upload (owner), collection sort order (OnePlus first today), design collections, pages (About, Delivery, FAQ, Request a device), model numbers searchable (Search & Discovery), on-device renders.

## Custom photo skins (theme commit efc2ff2, 2026-12-03)
- Block `lamina-custom` on product pages (before buy buttons): upload JPG/PNG/WebP, drag/zoom/rotate on the device back outline and mask from `lamina.drawing` (back view), dpi check (warn <150, good >=250), rights tick box.
- Adds line item properties: "Your photo" (file), "Preview" (masked PNG), "Photo rights", "_Layout" (zoom/x/y/rotate/dpi JSON). Tested end to end: files land on cdn.shopify.com uploads and show in the cart.
- Shows when variant option "Design" = "Your photo"; products without that option show a "Use my own photo" switch (same price until the Design option and a custom price get the owner's yes).
- Homepage section `lamina-custom-promo` (#custom), FAQ "Can I use my own photo?" and "Which photos print best?". Copy no longer says "art".
- Owner to decide: custom price; refund wording for personalised goods; content moderation rule.

## Logo round 2 (Dec 2026)
- Owner disliked the hex-mark logo (snippets/lamina-logo.liquid). Seven new directions: Leaf (elegant italic, leaf i-dot), Offset (modern, skin sliding off a device), Peel (quirky sticker, lifted corner), Proof (technical, crop marks + registration target), Strata (stacked offset sheets), Kiss-cut (heavy condensed word inside a dashed cut line), Contour (phone back with contour lines).
- Concept sheet: artifact AjJnt2JSbum515USpjJET4. Sources in `reports/lamina-logo-concepts/` (build.py outlines text with fontTools; fonts are Google Fonts OFL).
- Waiting for the owner to pick. Theme logo unchanged until then.
- Round 2 felt "too basic, AI-like" to the owner. Round 3 (idea inside the letters): Slice (Chango, word cut by a blade), Peel-back (Shrikhand die-cut sticker, end peeling), Sticker Set (Titan One, each letter its own coloured sticker), Lens (custom letters, a's are camera lenses, i-dot is the flash), Gecko (mascot, Bagel Fat One), Two Finishes (Gloock split matte ink / holo foil). Sheet: artifact for logo-round-3.html; sources in `reports/lamina-logo-concepts/round-3/`.
- Owner liked **Peel-back** (round 3). Round 4 worked it up: Shrikhand die-cut sticker word, cobalt #2B4DE0 letters, last corner of the "a" peeling (shaded curl, crease, soft shadow), black "SKINS" pill-tag sticker; stacked version; icons: round "la" sticker and peeling "l"; colourways cobalt/tomato/moss/ink/holo foil; animated peel. Page: peel-logo.html artifact; sources in `reports/lamina-logo-concepts/peel-back/`. Waiting for the owner's go-ahead and colour before final files and theme header.
- Naming (Dec 2026): owner finds "lamina" too girly and abstract; likes the punchy look of XtremeSkins / Qskinz names and the "peeld" idea. Shortlist drawn in the peel logo: PEELD Skins (peeldskins.com available at check; peeld.com taken), STUKD (stukd.com taken; .shop/.store available), KUTZ Skins (kutzskins.com available). Earlier list: Stuck Skins (stuckskins.com available), Thick Skin, Stickup Skins, Plotter Skins, Westway Skins. Trademark and .co.uk not checked yet. No name decided.
- Name round 2 (20 ideas). .com available at check: hydeskins.com, cladskins.com, wraptskins.com (plus peeldskins.com). Taken .com: deckd, slapd, stikd, gripd, layrd. Owner still choosing.
- Final three compared in the peel style (reports/lamina-logo-concepts/armr-clad-peeld.png): ARMR (ink, armrskins.com available), CLAD (tomato, cladskins.com available), PEELD (cobalt, peeldskins.com available). Peel kept small on short words so the last letter stays readable.
- CLAD combos (.com at check): available cladskins, cladwraps, wearclad, cladsupply, cladlondon, cladgarage, cladcustom; taken clad, getclad, cladco, cladworks, cladlab, cladclub.

## CLAD Skins brand (Dec 2026)
- Name chosen: **CLAD Skins** (replaces "lamina"). Domain to register: cladskins.com. Trademark and .co.uk not yet checked.
- v1 logo set (Shrikhand, peel on the d, SKINS pill tag): `brand/clad-skins/logo/*.svg`, PNGs in `brand/clad-skins/png/`. Build script `brand/clad-skins/clad.py`.
- Palette: CLAD Red #E5432A (logo/display only), Deep Red #B8321A (buttons, sale text), Ink #151513, Paper #F3F0E8, White, Backing Grey #DCD9D0. Extras: Cobalt #2B4DE0, holo for special finishes.
- Type: display font TBC (round 2), IBM Plex Sans body, IBM Plex Mono labels.
- Brand guide artifact: FSMCnYtdRo74TZ8QWCnkn1 (`brand/clad-skins/brand-guide.html`).
- Logo round 2 (22 fonts, ideas A–H): artifact in `reports/lamina-logo-concepts/clad-round-2/`. Waiting for the owner's pick before applying the brand to theme 207667691861.
- **Owner picked "Slap stack" (idea E, Knewave brush) as is.** Final set in `brand/clad-skins/logo/` (build: `brand/clad-skins/slap.py`, `slap_web.py` for the 8.6 KB web logo). v1 peel set archived in `brand/clad-skins/archive/peel-v1/`. Brand guide updated to v2.
- Theme 207667691861 (unpublished) rebranded and committed: header logo snippet `clad-logo`, `assets/clad-favicon.svg`, buttons ink pill (hover deep red), selected variants ink, headings `ibm_plex_sans_n7`, sale badge deep red, CLAD override layer at end of `assets/lamina.css`, DESIGN.md rewritten, steps heading "From pick to peel", footer "New drops, first", schema org fallback "CLAD Skins". NOT published.
- Still to do: owner renames shop "My Store" → "CLAD Skins" (affects live site/emails); trademark search (UK IPO classes 9, 16); register cladskins.com; claim @cladskins.
