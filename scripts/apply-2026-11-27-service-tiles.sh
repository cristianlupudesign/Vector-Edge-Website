#!/bin/bash
# Home page "What we do" (27 Nov 2026): six matching navy tiles, 16:10 so the card never crops them.
# Pictures are in Shopify Files (ve-tile-*.jpg), made by Desktop\Claude\vectoredge-product-images\tiles.js
set -e
t=templates/index.json
sed -n '1,/\*\//p' $t > /tmp/head.txt
sed '1,/\*\//d' $t | jq '(.sections.services.blocks[] | select(.type=="service")) |= (.settings.image = ({"Vans & Vehicles":"van","Shop Windows":"shop","Office Glass":"office","Stickers & Labels":"stickers","Signs":"signs","Workwear":"workwear"}[.settings.title] as $k | if $k then "shopify://shop_images/ve-tile-" + $k + ".jpg" else .settings.image end))' > /tmp/body.json
cat /tmp/head.txt /tmp/body.json > $t
echo OK
# 27 Nov, later: more realistic van (real Transit L2H2 template, KERVO Sport Racing), signs and workwear
sed -i 's#shop_images/ve-tile-van.jpg#shop_images/ve-tile-van-transit.jpg#; s#shop_images/ve-tile-signs.jpg#shop_images/ve-tile-signs-real.jpg#; s#shop_images/ve-tile-workwear.jpg#shop_images/ve-tile-workwear-real.jpg#' templates/index.json
# 27 Nov, last: realistic photo tiles for shop, office and stickers (AI photo with blank glass + exact KERVO graphics added in tiles.js)
sed -i 's#shop_images/ve-tile-shop.jpg#shop_images/ve-tile-shop-real.jpg#; s#shop_images/ve-tile-office.jpg#shop_images/ve-tile-office-real.jpg#; s#shop_images/ve-tile-stickers.jpg#shop_images/ve-tile-stickers-real.jpg#' templates/index.json
# 27 Nov, final: signs and workwear with KERVO (not Vector Edge)
sed -i 's#shop_images/ve-tile-signs-real.jpg#shop_images/ve-tile-signs-kervo.jpg#; s#shop_images/ve-tile-workwear-real.jpg#shop_images/ve-tile-workwear-kervo.jpg#' templates/index.json
