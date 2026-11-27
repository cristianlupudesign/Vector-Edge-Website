#!/bin/bash
# Home page main picture (27 Nov 2026): real N Tyre job photo, van shown on the right
# on wide screens (1100 px+) with the text on solid navy. Phones keep the full-width photo.
set -e
f=sections/ve-hero.liquid
if ! grep -q '27 Nov: photo' "$f"; then
cat > /tmp/ins.txt <<'CSS'
  /* 27 Nov: photo sits on the right on wide screens so the van is clear, text stays on solid navy */
  @media (min-width: 1100px) {
    #shopify-section-{{ section.id }} .ve-hero { background: #16233D; }
    #shopify-section-{{ section.id }} .ve-hero__bg {
      left: 46%; background-size: auto 120%; background-position: 0% 45%;
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 24%);
      mask-image: linear-gradient(90deg, transparent 0, #000 24%);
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
