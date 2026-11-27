#!/bin/sh
# Vector Edge theme changes, 2026-11-27. Run from the theme's root folder (layout/, sections/, ...).
# Applied to the theme "VE NEW MENU + PAGES 2026-11-27 (ready to publish)", a copy of the live theme.
# Needs these files from this branch copied in first:
#   sections/ve-offer-page.liquid, sections/ve-price-guide.liquid, snippets/ve-header-cta.liquid,
#   templates/page.shop-window-graphics.json, templates/page.office-glass.json, templates/page.prices.json
# Safe to run twice.
set -e

# 1. New menus (made in Shopify admin as "main-menu-2026" and "footer-2026").
sed -i 's/"menu": "main-menu"/"menu": "main-menu-2026"/' sections/header-group.json
sed -i 's/"menu": "footer"/"menu": "footer-2026"/' sections/footer-group.json

# 2. "Get a Free Mockup" button: header (desktop) and menu drawer (mobile).
if ! grep -q "ve-header-cta" sections/header.liquid; then
  awk '{ print } !done && /<div class="header__icons/ { print "      {%- render '\''ve-header-cta'\'' -%}"; done=1 }' sections/header.liquid > sections/header.liquid.new && mv sections/header.liquid.new sections/header.liquid
fi
if ! grep -q "ve-header-cta" snippets/header-drawer.liquid; then
  awk '{ print } !done && /<div class="menu-drawer__utility-links">/ { print "            {%- render '\''ve-header-cta'\'', mode: '\''drawer'\'' -%}"; done=1 }' snippets/header-drawer.liquid > snippets/header-drawer.liquid.new && mv snippets/header-drawer.liquid.new snippets/header-drawer.liquid
fi

# 3. Wording.
#    Glass door safety bands: say where they're fitted, not "compliant".
sed -i "s/ · bands at the heights people see · / · fitted at the Approved Document K heights (850–1000 mm and 1400–1600 mm) · /" assets/ve-designer-products-7.js
#    Street & parking signs: private land only.
sed -i "s/street nameplates, parking signs, everyday notices', tile:/street nameplates, parking signs, everyday notices · for private land only, not public roads', tile:/" assets/ve-designer-products-2.js
sed -i "s/'Long and low, road and estate names'/'Long and low, for private roads and estates'/" assets/ve-designer-products-2.js
#    Hard hat stickers: check the hard hat maker's guidance.
sed -i "s/die-cut to your logo · minimum 10', tile:/die-cut to your logo · minimum 10 · check your hard hat maker’s guidance on stickers first', tile:/" assets/ve-designer-products-3.js
#    Glow-in-the-dark markers: already says it is not a replacement for certified fire safety signs. No change.

# 4. Mockup turnaround: 48 hours everywhere (Van That Sells section defaults said "within a day").
sed -i "s/Free mockup back within a day\./Free mockup back within 48 hours./" sections/van-that-sells.liquid
sed -i "s/We'll be back to you within a day with your free design\./We'll be back to you within 48 hours with your free design./" sections/van-that-sells.liquid
