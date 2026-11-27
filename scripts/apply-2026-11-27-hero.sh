#!/bin/bash
# Home page main picture (27 Nov 2026): real Vertex Roofing job photo (ve-hero-vertex-roofing.jpg in Shopify Files), shown on the right
# on wide screens (1100 px+) with the text on solid navy. Phones keep the full-width photo.
set -e
f=sections/ve-hero.liquid
if ! grep -q '27 Nov: photo' "$f"; then
cat > /tmp/ins.txt <<'CSS'
  /* 27 Nov: photo sits on the right on wide screens so the van is clear, text stays on solid navy */
  @media (min-width: 1100px) {
    #shopify-section-{{ section.id }} .ve-hero { background: #16233D; }
    #shopify-section-{{ section.id }} .ve-hero__bg {
      left: 44%; background-size: cover; background-position: 50% 55%;
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 14%);
      mask-image: linear-gradient(90deg, transparent 0, #000 14%);
    }
    #shopify-section-{{ section.id }} .ve-hero__bg::after {
      background: linear-gradient(90deg, rgba(22,35,61,0.6) 0%, rgba(22,35,61,0.12) 40%, rgba(22,35,61,0.05) 100%);
    }
  }
CSS
# insert straight after the closing brace of the .ve-hero__bg::after rule
awk 'NR==FNR{ins=ins $0 "\n"; next} {print} /\.ve-hero__bg::after/{inafter=1} inafter && /^  }$/{printf "%s", ins; inafter=0}' /tmp/ins.txt "$f" > /tmp/hero.new && mv /tmp/hero.new "$f"
fi
sed -i 's#shopify://shop_images/ve-voltorb-side.jpg#shopify://shop_images/ntyre_3q_finished.jpg#; s#files/ve-voltorb-side.jpg?v=1782201105#files/ntyre_3q_finished.jpg?v=1780577155#' templates/index.json
echo OK
# Picture: Vertex Roofing (replaces the N Tyre line above if run after it)
sed -i 's#shopify://shop_images/\(ve-voltorb-side\|ntyre_3q_finished\).jpg#shopify://shop_images/ve-hero-vertex-roofing.jpg#; s#files/\(ve-voltorb-side.jpg?v=1782201105\|ntyre_3q_finished.jpg?v=1780577155\)#files/ve-hero-vertex-roofing.jpg?v=1795810690#' templates/index.json
# 27 Nov, his final pick for now: GR8 Guard Volvo (Vertex stays in Files for later)
sed -i 's#shopify://shop_images/ve-hero-vertex-roofing.jpg#shopify://shop_images/ve-hero-gr8-guard.jpg#; s#files/ve-hero-vertex-roofing.jpg?v=1795810690#files/ve-hero-gr8-guard.jpg?v=1795810977#' templates/index.json
