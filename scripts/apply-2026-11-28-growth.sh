#!/bin/bash
# Growth Plan (28 Nov 2026): cross-sell bands on van / shop window / office glass pages,
# "We fit it too" line on sticker, label and vehicle products,
# and a "Trade Labels" personaliser (No Tools decals, Serviced By labels) with a spelling tick box.
# Run inside a theme folder (theme_bash). Applied to "VE ONE QUOTE FORM 2026-11-27" (194563703101).
set -e
cat > sections/ve-cross-sell.liquid <<'EOF'
{%- comment -%} Vector Edge cross-sell band (Growth Plan s8). One line + button. {%- endcomment -%}
<div class="ve-xs page-width">
  <div class="ve-xs__in">
    <div>
      {%- if section.settings.eyebrow != blank -%}<p class="ve-xs__eb">{{ section.settings.eyebrow }}</p>{%- endif -%}
      <h2 class="ve-xs__h">{{ section.settings.heading }}</h2>
      {%- if section.settings.text != blank -%}<p class="ve-xs__t">{{ section.settings.text }}</p>{%- endif -%}
    </div>
    {%- if section.settings.button_label != blank -%}<a class="ve-xs__btn" href="{{ section.settings.button_link | default: '/pages/get-a-quote' }}">{{ section.settings.button_label }}</a>{%- endif -%}
  </div>
</div>
<style>
  .ve-xs{margin:4rem auto}
  .ve-xs__in{background:#16233D;color:#F5F7FA;padding:3rem 3.2rem;display:flex;gap:2.4rem;align-items:center;justify-content:space-between;flex-wrap:wrap;clip-path:polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,0 100%)}
  .ve-xs__eb{margin:0 0 .6rem;color:#E8F338;font-family:'Barlow Condensed',var(--font-heading-family);font-weight:600;letter-spacing:.14em;text-transform:uppercase;font-size:1.3rem}
  .ve-xs__h{margin:0;color:#F5F7FA;font-family:'Barlow Condensed',var(--font-heading-family);font-weight:900;font-style:italic;text-transform:uppercase;font-size:clamp(2.6rem,4vw,3.6rem);line-height:1}
  .ve-xs__t{margin:.8rem 0 0;color:#BDC2CB;font-size:1.6rem;max-width:60ch}
  .ve-xs__btn{background:#E8F338;color:#16233D;font-weight:700;padding:1.3rem 2.4rem;border-radius:999px;text-decoration:none;font-size:1.6rem;white-space:nowrap}
  .ve-xs__btn:hover{opacity:.9}
</style>
{% schema %}
{
  "name": "VE cross-sell",
  "settings": [
    { "type": "text", "id": "eyebrow", "label": "Eyebrow" },
    { "type": "text", "id": "heading", "label": "Heading", "default": "Got a shop or office too? Match it." },
    { "type": "textarea", "id": "text", "label": "Text" },
    { "type": "text", "id": "button_label", "label": "Button label", "default": "Get a Free Mockup" },
    { "type": "url", "id": "button_link", "label": "Button link" }
  ],
  "presets": [{ "name": "VE cross-sell" }]
}
{% endschema %}
EOF
add() { f=templates/$1
  sed -i "s/\"order\": *\[\"main\"\]/\"order\": [\"main\",\"xs\"]/" $f
  sed -i "0,/\"sections\": *{/s//\"sections\": {\n    \"xs\": { \"type\": \"ve-cross-sell\", \"settings\": { \"eyebrow\": \"Same look, every surface\", \"heading\": \"$2\", \"text\": \"$3\", \"button_label\": \"Get a Free Mockup\", \"button_link\": \"$4\" } },/" $f; }
add page.van-that-sells.json "Got a shop or office too? Match it." "Shop windows, office glass, signs and stickers in the same colours and fonts as your van. One design, fitted in the same week." "\/pages\/get-a-quote?service=shop"
add page.shop-window-graphics.json "Got a van too? Match it." "Your van lettering in the same colours and fonts as your window. Free mockup and price in 48 hours." "\/pages\/get-a-quote?service=van"
add page.office-glass.json "Company vans too? Match them." "Fleet lettering in the same look as your reception glass. One design, every vehicle." "\/pages\/get-a-quote?service=van"
sed -i 's#"personaliser": { "type": "custom_liquid", "settings": { "custom_liquid": "{% render .ve-personaliser. %}" } },#&\n        "fitline": { "type": "custom_liquid", "settings": { "custom_liquid": "{% render '"'"'ve-fit-line'"'"' %}" } },#' templates/product.json
sed -i 's/"buy_buttons","description"/"buy_buttons","fitline","description"/' templates/product.json
cat > snippets/ve-fit-line.liquid <<'EOF'
{%- comment -%} Growth Plan s8 cross-sell: local fitting line on products people could have fitted. {%- endcomment -%}
{%- assign t = product.type -%}
{%- if t == 'Stickers & Labels' or t == 'Trade Labels' or t == 'Vehicle Signwriting' or t == 'Fleet ID & Compliance' or t == 'Window & Glass Graphics' -%}
<a class="ve-fit-line" href="/pages/get-a-quote">
  <strong>In HA4–HA6, UB8–UB10, HA1–HA3 or WD3? We fit it too.</strong>
  <span>Free mockup &amp; price in 48 hours &rarr;</span>
</a>
<style>
  .ve-fit-line{display:block;margin:1.6rem 0;padding:1.4rem 1.6rem;border-left:3px solid #2563EB;background:rgba(var(--color-foreground),.04);text-decoration:none;color:rgb(var(--color-foreground));font-size:1.45rem;line-height:1.45}
  .ve-fit-line strong{display:block}
  .ve-fit-line span{color:#2563EB;font-weight:600}
</style>
{%- endif -%}
EOF
cat > /tmp/ins.liquid <<'EOF'
  {%- when 'Trade Labels' -%}
    {%- if product.handle contains 'no-tools' -%}
    <div class="ve-pf__row"><label>Bottom line: business name or phone</label><input type="text" name="properties[Bottom line]" maxlength="30" required placeholder="e.g. KERVO HOME 07123 456 789"></div>
    <div class="ve-pf__row"><label>Vinyl colour</label><select name="properties[Vinyl colour]"><option>White</option><option>Black</option><option>Silver / Grey</option><option>Yellow</option><option>Red</option><option>Blue</option></select></div>
    {%- else -%}
    <div class="ve-pf__row"><label>Business name</label><input type="text" name="properties[Business name]" required placeholder="e.g. Kervo Heating"></div>
    <div class="ve-pf__grid">
      <div class="ve-pf__row"><label>Phone number</label><input type="text" name="properties[Phone number]" required placeholder="07…"></div>
      <div class="ve-pf__row"><label>Website or email (optional)</label><input type="text" name="properties[Website or email]" placeholder="www…"></div>
    </div>
    <div class="ve-pf__row"><label>Heading on the label</label><select name="properties[Heading]"><option>Serviced by</option><option>Installed by</option><option>Installed &amp; serviced by</option><option>Maintained by</option></select></div>
    <p class="ve-personaliser__intro">Send your logo after ordering (reply to the order email) or we'll set your name in a clean font. No trade-scheme logos such as Gas Safe.</p>
    {%- endif -%}
    <label style="display:flex;gap:.8rem;align-items:flex-start;margin-top:1rem"><input type="checkbox" name="properties[Spelling checked]" value="Yes" required> <span>I've checked the spelling</span></label>
EOF
awk 'FNR==NR{ins=ins $0 "\n"; next} /\{%- when .Design Services. -%\}/ && !done {printf "%s", ins; done=1} {print}' /tmp/ins.liquid snippets/ve-personaliser.liquid > /tmp/new.liquid
mv /tmp/new.liquid snippets/ve-personaliser.liquid
echo done
