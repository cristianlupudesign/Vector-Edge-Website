#!/bin/sh
# Vector Edge, 2026-11-27 (part 2): the whole site for every customer type, not just vans.
# Run from the theme's root folder, after scripts/apply-2026-11-27.sh. Needs jq.
# Applied to "VE NEW MENU + PAGES 2026-11-27 (ready to publish)".
#   - Quote form: "What is it for?" with no default; new Office glass questions; shop window
#     questions of its own; ?service=van|shop|office|signs|stickers|workwear|fleet|tags preselects.
#   - Home page: rotating headlines for vans/shops/offices, four "Start here" buttons, six service
#     tiles with "from" prices, "What it costs" for vans/shops/offices/stickers, coverage and FAQ for
#     shops and offices, closing banner for everyone.
#   - Footer and Google titles no longer van-only; "wraps" wording removed (cut vinyl, not wraps).
set -e

# ---------- 1. Quote form (sections/ve-quote.liquid) ----------
f=sections/ve-quote.liquid
if ! grep -q 'data-svc="Office glass"' $f; then
cat > q-new.part <<'VEEOF'
            <div class="ve-q__full"><label for="q-service">What is it for?</label>
              <select id="q-service" name="contact[Service]" required>
                <option value="" disabled selected>Choose one</option>
                <option>Van or vehicle</option><option>Shop window</option><option>Office glass</option><option>Signs</option><option>Stickers &amp; labels</option><option>Workwear</option><option>Fleet numbers &amp; safety markings</option><option>QR / NFC tags</option><option>Something else</option>
              </select>
            </div>

            <div class="ve-q__svc" data-svc="Van or vehicle" hidden>
              <div class="ve-q__svc-title">A few details about the vehicle</div>
              <div><label for="q-v-make">Make &amp; model</label><input type="text" id="q-v-make" name="contact[Vehicle]" placeholder="e.g. Ford Transit Custom 2022"></div>
              <div><label for="q-v-colour">Vehicle colour</label><input type="text" id="q-v-colour" name="contact[Vehicle colour]" placeholder="e.g. white"></div>
              <div><label for="q-v-scope">What do you want on it?</label><select id="q-v-scope" name="contact[Signwriting scope]"><option>Name &amp; phone number</option><option>Name, phone &amp; services</option><option>Logo + full layout</option><option>Not sure — advise me</option></select></div>
              <div><label for="q-v-state">Vehicle right now</label><select id="q-v-state" name="contact[Vehicle state]"><option>Plain — never signwritten</option><option>Has old signwriting to remove</option><option>Partly done — adding to it</option></select></div>
            </div>

            <div class="ve-q__svc" data-svc="Shop window" hidden>
              <div class="ve-q__svc-title">A few details about the shop</div>
              <div><label for="q-w-shop">Shop name</label><input type="text" id="q-w-shop" name="contact[Shop name]" placeholder="e.g. The Corner Café"></div>
              <div><label for="q-w-size">Window size (roughly)</label><input type="text" id="q-w-size" name="contact[Window size]" placeholder="e.g. 3 m wide × 2 m tall"></div>
              <div class="ve-q__full"><label for="q-w-finish">What do you want?</label><select id="q-w-finish" name="contact[Window job]"><option>Window lettering (name, services, phone)</option><option>Opening hours on the door</option><option>Printed promotion or seasonal display</option><option>One-way vision</option><option>Remove old vinyl</option><option>Not sure — advise me</option></select></div>
            </div>

            <div class="ve-q__svc" data-svc="Office glass" hidden>
              <div class="ve-q__svc-title">A few details about the glass</div>
              <div><label for="q-o-count">How many glass doors or screens?</label><input type="text" id="q-o-count" name="contact[Glass doors / screens]" placeholder="e.g. 4 doors, 2 screens"></div>
              <div><label for="q-o-where">Type of building</label><select id="q-o-where" name="contact[Building]"><option>Office</option><option>Clinic or salon</option><option>School or nursery</option><option>Gym or studio</option><option>Shop or showroom</option><option>Other</option></select></div>
              <div class="ve-q__full"><label for="q-o-need">What do you need?</label><select id="q-o-need" name="contact[Glass job]"><option>Safety bands (Approved Document K heights)</option><option>Branded frost band with our logo</option><option>Privacy frosting for rooms</option><option>Reception logo on glass</option><option>A mix — advise me</option></select></div>
            </div>

            <div class="ve-q__svc" data-svc="Workwear" hidden>
              <div class="ve-q__svc-title">A few details about the workwear</div>
              <div><label for="q-k-items">What and how many?</label><input type="text" id="q-k-items" name="contact[Garments]" placeholder="e.g. 5 hoodies + 10 tees"></div>
              <div><label for="q-k-print">Decoration</label><select id="q-k-print" name="contact[Decoration]"><option>Print — front only</option><option>Print — front + back</option><option>Not sure — advise me</option></select></div>
              <div class="ve-q__full"><label for="q-k-sizes">Sizes</label><select id="q-k-sizes" name="contact[Sizes]"><option>I know the size breakdown</option><option>Not yet — help me sort it</option></select></div>
            </div>

            <div class="ve-q__svc" data-svc="Signs" hidden>
              <div class="ve-q__svc-title">A few details about the sign</div>
              <div><label for="q-s-type">Sign type</label><select id="q-s-type" name="contact[Sign type]"><option>Shop / business sign</option><option>Building number or name</option><option>A-board / pavement sign</option><option>Site boards</option><option>Wall lettering or logo</option><option>Indoor sign or display</option><option>Something else</option></select></div>
              <div><label for="q-s-size">Approx size</label><input type="text" id="q-s-size" name="contact[Sign size]" placeholder="e.g. 600 × 400 mm"></div>
              <div class="ve-q__full"><label for="q-s-out">Indoors or out?</label><select id="q-s-out" name="contact[Sign location]"><option>Outdoor</option><option>Indoor</option><option>Both / mixed</option></select></div>
            </div>

            <div class="ve-q__svc" data-svc="Fleet numbers &amp; safety markings" hidden>
              <div class="ve-q__svc-title">A few details about the fleet</div>
              <div><label for="q-f-count">How many vehicles?</label><input type="text" id="q-f-count" name="contact[Fleet size]" placeholder="e.g. 6"></div>
              <div><label for="q-f-need">What do you need?</label><select id="q-f-need" name="contact[Fleet needs]"><option>Fleet numbers</option><option>Chapter 8 chevrons</option><option>Cab height notices</option><option>Full fleet signwriting</option><option>Mix — advise me</option></select></div>
            </div>

            <div class="ve-q__svc" data-svc="Stickers &amp; labels" hidden>
              <div class="ve-q__svc-title">A few details about the stickers</div>
              <div><label for="q-t-qty">Quantity</label><input type="text" id="q-t-qty" name="contact[Sticker quantity]" placeholder="e.g. 100"></div>
              <div><label for="q-t-size">Size &amp; shape</label><input type="text" id="q-t-size" name="contact[Sticker size]" placeholder="e.g. 75 mm circle"></div>
              <div class="ve-q__full"><label for="q-t-use">Where will they live?</label><select id="q-t-use" name="contact[Sticker use]"><option>Outdoors / on tools</option><option>Packaging</option><option>Indoors</option><option>Mixed</option></select></div>
              <p class="ve-q__full" style="font-size:1.4rem;margin:0;">Quicker online: <a href="/pages/design-online">design them yourself</a> and see the price before you pay.</p>
            </div>

            <div class="ve-q__svc" data-svc="QR / NFC tags" hidden>
              <div class="ve-q__svc-title">A few details about the tags</div>
              <div><label for="q-q-link">Where should they link?</label><input type="text" id="q-q-link" name="contact[Tag destination]" placeholder="e.g. your Google reviews link"></div>
              <div><label for="q-q-qty">How many?</label><input type="text" id="q-q-qty" name="contact[Tag quantity]" placeholder="e.g. 10"></div>
              <div class="ve-q__full"><label for="q-q-form">Format</label><select id="q-q-form" name="contact[Tag format]"><option>Stickers</option><option>Review plates</option><option>Keyrings</option><option>Not sure</option></select></div>
            </div>

VEEOF
s=$(grep -n '<div class="ve-q__full"><label for="q-service">' $f | cut -d: -f1)
e=$(grep -n 'id="q-brief" hidden' $f | cut -d: -f1)
{ head -n $((s-1)) $f; cat q-new.part; tail -n +$e $f; } > $f.new && mv $f.new $f && rm q-new.part
fi
sed -i "s/Hi Vector Edge, here is my logo for a mockup\./Hi Vector Edge, here is my logo and a photo for my free mockup./" $f
sed -i "s/Got the logo on your phone? Send it straight over — no need for a link\./Got your logo or a photo of the van, window or glass on your phone? Send it straight over./" $f
sed -i "s/{% render 've-icon-wa' %} Send the logo on WhatsApp<\/a>/{% render 've-icon-wa' %} Send it on WhatsApp<\/a>/" $f
sed -i 's/Got your logo as a file? Email it to {{ section.settings.email }} and we&rsquo;ll match it to your request\./Got your logo or photos as files? Email them to {{ section.settings.email }} and we\&rsquo;ll match them to your request./' $f
sed -i "s#<h3 style=\"margin-top:1.4rem;\">Mobile fitting — travel</h3>#<h3 style=\"margin-top:1.4rem;\">We fit at your van, shop or office — travel</h3>#" $f
grep -q "SVCMAP" $f || awk '{ print } /sel.addEventListener\(.change., upd\);/ && !d { print "            /* SVCMAP: links can open the form on a service, e.g. /pages/get-a-quote?service=office */\n            try { var SVCMAP = { van: \"Van or vehicle\", vehicle: \"Van or vehicle\", shop: \"Shop window\", window: \"Shop window\", office: \"Office glass\", glass: \"Office glass\", signs: \"Signs\", stickers: \"Stickers & labels\", workwear: \"Workwear\", fleet: \"Fleet numbers & safety markings\", tags: \"QR / NFC tags\" }; var want = SVCMAP[(new URLSearchParams(location.search).get(\"service\") || \"\").toLowerCase()]; if (want) sel.value = want; } catch (e) {}"; d=1 }' $f > $f.new && mv $f.new $f

f=templates/page.quote.json
sed -i 's#"intro": "Tell us what you need and we will send you a free mockup and a fixed price within 48 hours. No call centres — you deal straight with the fitter."#"intro": "Van, shop window, office glass, signs or stickers: tell us what you need and we will send a free mockup and a fixed price within 48 hours. No VAT to add. You deal straight with the person who designs and fits it."#' $f
sed -i 's#"wa_text": "Hi Vector Edge, I would like a quote for"#"wa_text": "Hi Vector Edge, I would like a free mockup for my"#' $f

# ---------- 2. Home page banner: "Start here" buttons (sections/ve-hero.liquid) ----------
f=sections/ve-hero.liquid
grep -q "ve-hero__doors" $f || awk '
/^  @media \(max-width: 749px\) \{/ && !c { print "  #shopify-section-{{ section.id }} .ve-hero__doors { margin: -1.2rem 0 2.8rem; }\n  #shopify-section-{{ section.id }} .ve-hero__doors-label { display: block; font-size: 1.3rem; letter-spacing: .14em; text-transform: uppercase; opacity: .85; margin: 0 0 1rem; }\n  #shopify-section-{{ section.id }} .ve-hero__doors-list { display: flex; flex-wrap: wrap; gap: 1rem; list-style: none; margin: 0; padding: 0; }\n  #shopify-section-{{ section.id }} .ve-hero__door { display: inline-flex; align-items: center; gap: .6rem; min-height: 4.4rem; padding: 1rem 1.6rem; border: 2px solid rgba(255,255,255,.85); color: #fff; background: rgba(22,35,61,.55); text-decoration: none; font-weight: 700; font-size: 1.5rem; letter-spacing: .03em; }\n  #shopify-section-{{ section.id }} .ve-hero__door:hover { background: #E5E521; border-color: #E5E521; color: #16233D; }\n  #shopify-section-{{ section.id }} .ve-hero__door:focus-visible { outline: 3px solid #E5E521; outline-offset: 2px; }"; c=1 }
{ print }
/^  @media \(max-width: 749px\) \{/ && !m { print "    #shopify-section-{{ section.id }} .ve-hero__doors-list { display: grid; grid-template-columns: 1fr 1fr; }\n    #shopify-section-{{ section.id }} .ve-hero__door { justify-content: center; text-align: center; font-size: 1.4rem; padding: .9rem 1rem; }"; m=1 }
/<\/div>/ && prevctas && !d { print "      {%- if section.settings.door_label_1 != blank -%}\n      <nav class=\"ve-hero__doors\" aria-label=\"{{ section.settings.doors_label | escape }}\">\n        {%- if section.settings.doors_label != blank -%}<span class=\"ve-hero__doors-label\">{{ section.settings.doors_label }}</span>{%- endif -%}\n        <ul class=\"ve-hero__doors-list\">\n          {%- for i in (1..4) -%}\n            {%- assign dl = \"door_label_\" | append: i -%}{%- assign dk = \"door_link_\" | append: i -%}\n            {%- if section.settings[dl] != blank -%}<li><a class=\"ve-hero__door\" href=\"{{ section.settings[dk] }}\">{{ section.settings[dl] }} <span aria-hidden=\"true\">→</span></a></li>{%- endif -%}\n          {%- endfor -%}\n        </ul>\n      </nav>\n      {%- endif -%}"; d=1; prevctas=0 }
/button_label_2 != blank/ { prevctas=1 }
/"id": "button_link_2"/ && !s { print "    { \"type\": \"header\", \"content\": \"Start-here buttons (by customer type)\" },\n    { \"type\": \"text\", \"id\": \"doors_label\", \"label\": \"Label above the buttons\", \"default\": \"Start here\" },\n    { \"type\": \"text\", \"id\": \"door_label_1\", \"label\": \"Button 1\" },\n    { \"type\": \"url\", \"id\": \"door_link_1\", \"label\": \"Button 1 link\" },\n    { \"type\": \"text\", \"id\": \"door_label_2\", \"label\": \"Button 2\" },\n    { \"type\": \"url\", \"id\": \"door_link_2\", \"label\": \"Button 2 link\" },\n    { \"type\": \"text\", \"id\": \"door_label_3\", \"label\": \"Button 3\" },\n    { \"type\": \"url\", \"id\": \"door_link_3\", \"label\": \"Button 3 link\" },\n    { \"type\": \"text\", \"id\": \"door_label_4\", \"label\": \"Button 4\" },\n    { \"type\": \"url\", \"id\": \"door_link_4\", \"label\": \"Button 4 link\" },"; s=1 }
' $f > $f.new && mv $f.new $f

# ---------- 3. Home page content (templates/index.json) ----------
f=templates/index.json
sed '1,/\*\//d' $f > idx.tmp
[ -s idx.tmp ] || cp $f idx.tmp
cat > prog.jq <<'VEEOF'
.sections.hero.settings += {
  eyebrow: "Vans · Shop windows · Office glass · Stickers — West London",
  heading: "Your van, your window, your door. <em>Make them sell.</em>",
  heading_2: "Your next customer is <em>walking past your window</em>.",
  heading_3: "Your next customer is <em>stuck behind your van</em>.",
  heading_4: "Clear glass, plain vans, blank walls. <em>Let’s fix that.</em>",
  subheading: "Cut-vinyl signwriting for vans, shop windows and office glass, plus signs and stickers made to order. Designed and cut in our Ruislip workshop, fitted on your doorstep across West London.",
  button_label: "Get a Free Mockup", button_link: "/pages/get-a-quote",
  button_label_2: "", button_link_2: "",
  doors_label: "Start here",
  door_label_1: "I’ve got a van", door_link_1: "/pages/van-that-sells",
  door_label_2: "I’ve got a shop", door_link_2: "/pages/shop-window-graphics",
  door_label_3: "I’ve got an office", door_link_3: "/pages/office-glass",
  door_label_4: "I need stickers", door_link_4: "/pages/design-online",
  usp_1: "Free mockup & price in 48 hours", usp_2: "We fit at your van, shop or office", usp_3: "No VAT to add"
}
| .sections.trust.blocks.b2.settings.subtitle = "Vans, shops & offices"
| .sections.services.settings += { eyebrow: "What we do", title: "Signwriting for every surface you own", intro: "Your van, your shop window, your office glass and everything in between. One local signwriter, one free mockup, one fixed price." }
| .sections.services.blocks = {
    s1: { type: "service", settings: { image: "shopify://shop_images/ve-voltorb-side.jpg", title: "Vans & Vehicles", text: "Lettering from £149, the full van package from £995 fitted. Fleet numbers, chevrons and cab height notices too.", link: "/pages/van-that-sells", link_label: "See van graphics" } },
    s2: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-commercial-storefront-glass-door-fe__48124.png", title: "Shop Windows", text: "Window lettering from £180 fitted, opening hours from £75, one-way vision and seasonal displays.", link: "/pages/shop-window-graphics", link_label: "See shop windows" } },
    s3: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-commercial-product-image-for-a-fros__48123.png", title: "Office Glass", text: "Safety bands fitted at the Approved Document K heights from £60 a door, branded frost and privacy film.", link: "/pages/office-glass", link_label: "See office glass" } },
    s4: { type: "service", settings: { image: "shopify://shop_images/ve-listing-custom-printed-stickers.png", title: "Stickers & Labels", text: "Design online, see it to scale and see the price before you pay. Decals, labels, QR codes and review plates, posted UK-wide.", link: "/pages/design-online", link_label: "Design online" } },
    s5: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-professional-product-image-of-a-pav__48134.png", title: "Signs", text: "Panel signs from £120, building numbers, acrylic plaques, site boards and wall lettering.", link: "/collections/signs-displays", link_label: "See signs" } },
    s6: { type: "service", settings: { image: "shopify://shop_images/freepik__ultrarealistic-professional-ecommerce-product-imag__48128_3577ef71-0ba1-4af0-844c-437b4ee2601c.png", title: "Workwear", text: "Your logo printed on t-shirts, hoodies and hi-vis, to match the van.", link: "/collections/workwear", link_label: "See workwear" } }
  }
| .sections.services.block_order = ["s1","s2","s3","s4","s5","s6"]
| .sections.tiers.settings += { eyebrow: "Prices · no VAT to add", title: "What it costs", intro: "Starting prices for our most common jobs. Every job starts with a free mockup and a fixed price, so you know the cost before you commit.", footnote: "Fitted prices are for our free-fitting area (HA4, HA5, HA6, UB8, UB9, UB10, HA1, HA2, HA3, WD3). We’re not VAT registered, so there’s no VAT to add. Every price is on the Prices page." }
| .sections.tiers.blocks = {
    t1: { type: "tier", settings: { number: "01", name: "Vans & Vehicles", price_from: "£149", price_note: "lettering, fitted", description: "The full van package (design, print and fitting) from £995. Fleets of 3+ get 10% off.", features: "Name, phone & services\nFitted at your address\nFree mockup first", cta_label: "Van prices", cta_url: "/pages/van-that-sells" } },
    t2: { type: "tier", settings: { number: "02", name: "Shop Windows", price_from: "£180", price_note: "from, fitted", description: "Window lettering with your name, services and phone. Opening hours door decal from £75.", features: "Fitted around your opening hours\nOutdoor-rated vinyl\nMinimum fitted job £120", cta_label: "Window prices", cta_url: "/pages/shop-window-graphics", featured: true } },
    t3: { type: "tier", settings: { number: "03", name: "Office Glass", price_from: "£60", price_note: "a door, fitted", description: "Two frosted safety bands per door at the Approved Document K heights. Branded frost from £45 a metre.", features: "Your logo cut into the frost\nPrivacy frosting for rooms\nPeels off cleanly when you move", cta_label: "Glass prices", cta_url: "/pages/office-glass" } },
    t4: { type: "tier", settings: { number: "04", name: "Stickers & Labels", price_from: "£15.40", price_note: "10 cut vinyl decals, posted", description: "Design online, see it to scale and see the price before you pay. Made in Ruislip, posted UK-wide.", features: "Stickers, decals and labels\nQR codes and review plates\nNo minimum design fee", cta_label: "Design online", cta_url: "/pages/design-online" } }
  }
| .sections.tiers.block_order = ["t1","t2","t3","t4"]
| .sections.work.settings.intro = "Real jobs for local businesses, fitted at their yard, driveway or depot."
| .sections.coverage.settings += { copy: "Every job is fitted where you work: your yard, driveway, shop or office. No garage drop-offs, no closing up for the day. We bring the workshop to you.", points: "Vans fitted on your driveway, yard or depot\nShop windows fitted around your opening hours\nOffice glass fitted around your working day\nWeekend and evening slots available" }
| .sections.faq.blocks += {
    qa_shop: { type: "qa", settings: { question: "Do you do shop windows and office glass?", answer: "<p>Yes. Window lettering, opening hours, one-way vision and seasonal displays for shops, and safety bands, frosting and logos on glass for offices. Same free mockup, fitted at your premises. See <a href=\"/pages/shop-window-graphics\">shop windows</a> and <a href=\"/pages/office-glass\">office glass</a>.</p>" } },
    qa_plan: { type: "qa", settings: { question: "Do I need planning permission for window graphics?", answer: "<p>Graphics on the inside of a shop window usually have deemed consent, so no application is needed. Some councils discourage covering the whole window, so we design to keep your shop visible. Illuminated signs and fascias are different, so ask us if you’re unsure.</p>" } },
    qa_online: { type: "qa", settings: { question: "Can I order stickers and labels online?", answer: "<p>Yes. <a href=\"/pages/design-online\">Design them online</a>, see them to scale and see the price before you pay. Made in our Ruislip workshop and posted anywhere in the UK.</p>" } }
  }
| .sections.faq.block_order = (if (.sections.faq.block_order | index("qa_shop")) then .sections.faq.block_order else (.sections.faq.block_order[0:2] + ["qa_shop"] + .sections.faq.block_order[2:] + ["qa_plan","qa_online"]) end)
| .sections.faq.settings.intro = "What customers usually want to know before booking."
| .sections.faq.blocks.q8.settings.answer = "<p>No. We do cut-vinyl signwriting: crisp lettering, numbers and logos. For most businesses it does the same job as a wrap for far less, and it peels off cleanly when you sell or hand back the van. Ask for a free mockup and we’ll show you.</p>"
| .sections.cta.settings += { title: "Plain vans and blank windows don’t get calls.", text: "Tell us about your van, shop window, office glass or stickers. Free mockup and fixed price back within 48 hours. No VAT to add.", button_label_2: "Design stickers online", button_link_2: "/pages/design-online" }
| .sections.schema.settings.description = "Cut-vinyl signwriting for vans, shop windows and office glass, plus signs and stickers made to order. Designed, cut and fitted from Ruislip across West London. Free mockup and fixed price in 48 hours."
| .order = ["hero","marquee","trust","services","tiers","stats","stickers","steps","work","coverage","reviews","faq","shop_teaser","cta","schema"]
VEEOF
jq --tab -f prog.jq idx.tmp > idx.out && cp idx.out $f
rm -f idx.tmp idx.out prog.jq

# ---------- 4. Footer and Google wording ----------
sed -i 's#Vehicle graphics, van wraps, signage &amp; fleet branding — designed, printed and fitted in-house\.#Signwriting for vans, shop windows and office glass, plus signs and stickers — designed, cut and fitted in-house.#' sections/footer-group.json
h=snippets/ve-seo-head.liquid
sed -i 's#{%- assign seo_title = "Vehicle Graphics, Van Signwriting \& Signs, West London" -%}#{%- assign seo_title = "Signwriting for Vans, Shop Windows \& Office Glass, West London" -%}#' $h
sed -i 's#{%- assign seo_desc = "Van signwriting, fleet graphics, shop signs and window graphics, designed, printed and fitted by a mobile signwriter across West London. Free mockup and price in 48 hours." -%}#{%- assign seo_desc = "Cut-vinyl signwriting for vans, shop windows and office glass, plus signs and stickers made to order. Free mockup and fixed price in 48 hours, fitted across West London. No VAT to add." -%}#' $h
sed -i 's#Tell us what you need on your van, window or wall\. We send#Tell us what you need on your van, shop window, office glass, sign or stickers. We send#' $h
sed -i 's#{%- assign seo_title = "Van Graphics \& Signage FAQ" -%}#{%- assign seo_title = "Signwriting FAQ: Vans, Windows, Glass \& Signs" -%}#' $h
grep -q "'shop-window-graphics'" $h || awk '{ if ($0 ~ /\{%- when .shipping-delivery. -%\}/ && !d) { print "    {%- when '"'"'shop-window-graphics'"'"' -%}\n      {%- assign seo_title = \"Shop Window Graphics & Lettering, West London\" -%}\n      {%- assign seo_desc = \"Window lettering, opening hours, one-way vision and seasonal displays, designed and fitted at your shop across West London. From £180 fitted. Free mockup in 48 hours.\" -%}\n    {%- when '"'"'office-glass'"'"' -%}\n      {%- assign seo_title = \"Office Glass Manifestation & Frosting, West London\" -%}\n      {%- assign seo_desc = \"Safety bands fitted at the Approved Document K heights, branded frost and privacy film for offices, clinics and schools. From £60 a door, fitted. Free mockup in 48 hours.\" -%}\n    {%- when '"'"'prices'"'"' -%}\n      {%- assign seo_title = \"Prices: Van Signwriting, Shop Windows & Office Glass\" -%}\n      {%- assign seo_desc = \"Starting prices for vans, shop windows, office glass, walls and signs, fitted across West London. No VAT to add. Every job starts with a free mockup.\" -%}"; d=1 } print }' $h > $h.new && mv $h.new $h
c=snippets/ve-seo-copy.liquid
sed -i 's/Fitting is priced per zone\. Full colour-change wraps are quoted separately\./Fitting is priced per zone. We do cut-vinyl signwriting, not full colour-change wraps./' $c
sed -i 's/a full day for part wraps\. We come to you\./a full day for a full layout. We come to you./' $c
sed -i "s/What about a full wrap?::Use the free mockup link\. Wraps are measured and quoted for the exact vehicle\./What about a full wrap?::We don’t fit wraps. Cut-vinyl signwriting does the same job for less and peels off cleanly. Ask for a free mockup and we’ll show you./" $c
