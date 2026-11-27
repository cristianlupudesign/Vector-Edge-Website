#!/bin/sh
# Vector Edge, 2026-11-27 (part 3): fixes from the whole-site audit. Run from the theme root,
# after apply-2026-11-27.sh and apply-2026-11-27-whole-site.sh. Needs jq.
set -e

# 1. One content width everywhere: custom sections were 1600 px / 1400 px wide, the header 1100 px.
W='calc(var(--page-width, 120rem) - 10rem)'
for s in ve-services ve-gallery ve-tiers ve-steps ve-sticker-shop ve-coverage ve-stats ve-trust ve-reviews ve-shop-categories; do sed -i "4s/max-width:1600px/max-width:$W/" sections/$s.liquid; done
sed -i "4s/max-width:1400px/max-width:$W/" sections/ve-contact.liquid
sed -i "24s/max-width: 1600px/max-width: $W/" sections/ve-hero.liquid
sed -i -E 's/max-width: ?1[46]00px/max-width:calc(var(--page-width, 120rem) - 10rem)/' sections/ve-quote.liquid

# 2. Closing banners blue, not yellow on top of the yellow newsletter strip.
for t in templates/index.json templates/page.our-work.json templates/page.services.json; do
  sed '1,/\*\//d' $t > j.tmp; [ -s j.tmp ] || cp $t j.tmp
  jq --tab '(.sections|to_entries[]|select(.value.type=="ve-cta")|.key) as $k | .sections[$k].settings.color_scheme = "scheme-2"' j.tmp > j.out && cp j.out $t
done; rm -f j.tmp j.out

# 3. Editor-only and single-customer products out of shop grids, search and featured rows.
HIDE=',ve-made-to-order,custom-sticker,custom-cut-vinyl-decal,custom-banner-quote,custom-rigid-sign-quote,custom-workwear-quote,custom-van-design,elaris-orlando-vinyl-kit,'
f=sections/main-collection-product-grid.liquid
grep -q "ve_hide" $f || awk -v H="$HIDE" '{ print } /\{%- for product in collection.products -%\}/ && !d { print "                  {%- comment -%} VEHIDE: editor-only and single-customer products stay out of the shop grid {%- endcomment -%}\n                  {%- assign ve_hide = \"" H "\" -%}{%- assign ve_key = \",\" | append: product.handle | append: \",\" -%}\n                  {%- if ve_hide contains ve_key -%}{%- continue -%}{%- endif -%}"; d=1 }' $f > $f.new && mv $f.new $f
f=sections/main-search.liquid
grep -q "ve_hide" $f || awk -v H="$HIDE" '{ print } /\{%- for item in search.results -%\}/ && !d { print "                  {%- assign ve_hide = \"" H "\" -%}{%- assign ve_key = \",\" | append: item.handle | append: \",\" -%}\n                  {%- if item.object_type == \"product\" and ve_hide contains ve_key -%}{%- continue -%}{%- endif -%}"; d=1 }' $f > $f.new && mv $f.new $f
f=sections/featured-collection.liquid
grep -q "ve_hide" $f || awk -v H="$HIDE" '{ print } /\{%- for product in section.settings.collection.products limit: section.settings.products_to_show -%\}/ && !d { print "            {%- assign ve_hide = \"" H "\" -%}{%- assign ve_key = \",\" | append: product.handle | append: \",\" -%}\n            {%- if ve_hide contains ve_key -%}{%- continue -%}{%- endif -%}"; d=1 }' $f > $f.new && mv $f.new $f

# 4. Empty categories out of "Shop by category".
sed -i 's/{%- if col != blank -%}/{%- if col != blank and col.all_products_count > 0 -%}/' sections/ve-shop-categories.liquid

# 5. Page headings: no second heading when the page text has its own; no " | Vector Edge" tail.
f=sections/main-page.liquid
grep -q "VE_OWN_H1" $f || { awk 'NR==FNR{ if ($0 ~ /<h1 class="main-page-title/) s=FNR; next } FNR==s{ print "  {%- comment -%} VE_OWN_H1: area pages etc. carry their own heading in the page text {%- endcomment -%}\n  {%- unless page.content contains \"<h1\" -%}" } { print } FNR==s+2{ print "  {%- endunless -%}" }' $f $f > $f.new && mv $f.new $f; }
sed -i 's#    {{ page.title | escape }}#    {{ page.title | split: " | " | first | escape }}#' $f

# 6. Designer pages always have a heading.
f=sections/ve-designer.liquid
grep -q "if h1 == blank" $f || sed -i "s/  {%- if h1 != blank -%}<h1 class=\"ved-name ved-ssr\"/  {%- if h1 == blank -%}{%- assign h1 = page.title -%}{%- endif -%}\n  {%- if h1 != blank -%}<h1 class=\"ved-name ved-ssr\"/" $f

# 7. Our Work and Services: their title is the page's main heading.
for p in "ve-gallery:ve-g" "ve-services:ve-svc"; do s=${p%%:*}; c=${p##*:}; f=sections/$s.liquid
  grep -q "title_h1" $f || {
    sed -i "s#<h2 class=\"${c}__title\">{{ section.settings.title }}</h2>#{%- if section.settings.title_h1 -%}<h1 class=\"${c}__title\">{{ section.settings.title }}</h1>{%- else -%}<h2 class=\"${c}__title\">{{ section.settings.title }}</h2>{%- endif -%}#" $f
    awk '{ print } /"id":"title","label":"Title"/ && !d { print "    { \"type\":\"checkbox\",\"id\":\"title_h1\",\"label\":\"Main heading of the page (use on its own page, not the home page)\",\"default\":false },"; d=1 }' $f > $f.new && mv $f.new $f; }
done
t=templates/page.our-work.json; jq --tab '.sections.gallery.settings.title_h1 = true' $t > j.out && cp j.out $t

# 8. Services page: the same six services as the home page, linking to the new pages.
t=templates/page.services.json
jq --tab '.sections.services.settings += {title_h1: true, eyebrow: "Our services", title: "What we do", intro: "Cut-vinyl signwriting for vans, shop windows and office glass, plus signs, stickers and workwear. Designed and cut in Ruislip, fitted across West London."}
 | .sections.services.blocks = {
    s1: { type: "service", settings: { image: "shopify://shop_images/ve-voltorb-side.jpg", title: "Vans & Vehicles", text: "Lettering from £149, the full van package from £995 fitted. Fleet numbers, chevrons and cab height notices too.", link: "/pages/van-that-sells", link_label: "See van graphics" } },
    s2: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-commercial-storefront-glass-door-fe__48124.png", title: "Shop Windows", text: "Window lettering from £180 fitted, opening hours from £75, one-way vision and seasonal displays.", link: "/pages/shop-window-graphics", link_label: "See shop windows" } },
    s3: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-commercial-product-image-for-a-fros__48123.png", title: "Office Glass", text: "Safety bands fitted at the Approved Document K heights from £60 a door, branded frost and privacy film.", link: "/pages/office-glass", link_label: "See office glass" } },
    s4: { type: "service", settings: { image: "shopify://shop_images/ve-listing-custom-printed-stickers.png", title: "Stickers & Labels", text: "Design online, see it to scale and see the price before you pay. Decals, labels, QR codes and review plates, posted UK-wide.", link: "/pages/design-online", link_label: "Design online" } },
    s5: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-professional-product-image-of-a-pav__48134.png", title: "Signs", text: "Panel signs from £120, building numbers, acrylic plaques, site boards and wall lettering.", link: "/collections/signs-displays", link_label: "See signs" } },
    s6: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-professional-ecommerce-product-imag__48128_3577ef71-0ba1-4af0-844c-437b4ee2601c.png", title: "Workwear", text: "Your logo printed on t-shirts, hoodies and hi-vis, to match the van.", link: "/collections/workwear", link_label: "See workwear" } } }
 | .sections.services.block_order = ["s1","s2","s3","s4","s5","s6"]' $t > j.out && cp j.out $t
rm -f j.out

# 9. Dead link on the review plate designer.
sed -i 's#<a href="/products/review-plate">Back to the Review Plate product</a>#<a href="/pages/design-online">See everything you can design online</a>#' templates/page.review-plate-editor.liquid

# 10. Not VAT registered: "Taxes included" becomes "No VAT to add"; prices without "GBP".
f=locales/en.default.json
sed -i 's/"taxes_included": "Taxes included\."/"taxes_included": "No VAT to add."/; s/"taxes_included_shipping_at_checkout_without_policy": "Taxes included\. /"taxes_included_shipping_at_checkout_without_policy": "No VAT to add. /; s/"taxes_included_shipping_at_checkout_with_policy_html": "Taxes included\. /"taxes_included_shipping_at_checkout_with_policy_html": "No VAT to add. /' $f
sed -i 's/"currency_code_enabled": true/"currency_code_enabled": false/g' config/settings_data.json
sed -i 's/| money_with_currency/| money/g' sections/main-cart-footer.liquid snippets/cart-drawer.liquid sections/main-cart-items.liquid
