#!/bin/bash
# One quote form for everything (27 Nov 2026).
# Van That Sells, Shop Window Graphics and Office Glass lose their own small forms:
# every "free mockup" button goes to /pages/get-a-quote with the service already picked.
# Prices page buttons go there too. Leave "Send mockup buttons to" empty in the editor to get the old form back.
set -e

# ---------- 1. van-that-sells.liquid (live van page, older section) ----------
f=sections/van-that-sells.liquid
if ! grep -q 'quote_url' "$f"; then
awk '
  /assign form_anchor = .vts-form-. \| append: section.id/ {
    print
    print "  assign quote_url = section.settings.quote_url"
    print "  if quote_url != blank"
    print "    assign cta_href = quote_url"
    print "  else"
    print "    assign cta_href = \"#\" | append: form_anchor"
    print "  endif"
    next
  }
  { gsub(/href="#\{\{ form_anchor \}\}"/, "href=\"{{ cta_href }}\"") }
  /^        <div class="vts-form">$/ && !done1 {
    print "        {%- if quote_url != blank -%}"
    print "        <div class=\"vts-form vts-form--link\">"
    print "          <a class=\"vts-btn vts-btn--yellow\" style=\"display:block;width:100%;text-align:center\" href=\"{{ quote_url }}\" data-ve-event=\"mockup_link\">{{ section.settings.hero_cta }}</a>"
    print "        </div>"
    print "        {%- else -%}"
    print; infrm=1; done1=1; next
  }
  infrm && /\{%- endform -%\}/ { print; getline; print; print "        {%- endif -%}"; infrm=0; next }
  /"id": "form_h2"/ && !done2 {
    print "    { \"type\": \"text\", \"id\": \"quote_url\", \"label\": \"Send mockup buttons to\", \"info\": \"e.g. /pages/get-a-quote?service=van. Leave empty to show the form on this page.\" },"
    print; done2=1; next
  }
  { print }
' "$f" > /tmp/vts && mv /tmp/vts "$f"
fi

# ---------- 2. ve-offer-page.liquid (Shop Window Graphics, Office Glass) ----------
f=sections/ve-offer-page.liquid
if ! grep -q 'quote_url' "$f"; then
awk '
  /^\{%- liquid$/ && !done0 {
    print
    print "  assign quote_url = section.settings.quote_url"
    print "  if quote_url != blank"
    print "    assign cta_href = quote_url"
    print "  else"
    print "    assign cta_href = \"#vts-form\""
    print "  endif"
    done0=1; next
  }
  { gsub(/href="#vts-form"/, "href=\"{{ cta_href }}\"") }
  /\{%- form .contact., id: .vts-contact-form./ && !done1 {
    print "      {%- if quote_url != blank -%}"
    print "      <div class=\"vts-form__submit\" style=\"max-width:720px\">"
    print "        <a href=\"{{ quote_url }}\" class=\"vts-btn vts-btn--primary vts-btn--block\" data-ve-event=\"mockup_link\">{{ section.settings.hero_cta_label }}</a>"
    print "      </div>"
    print "      {%- if section.settings.form_footer != blank -%}"
    print "      <p class=\"vts-form__note\">{{ section.settings.form_footer }} · <a href=\"tel:{{ section.settings.phone_tel }}\" data-ve-event=\"call_click\">{{ section.settings.phone_display }}</a> · <a href=\"mailto:{{ section.settings.email }}\">{{ section.settings.email }}</a></p>"
    print "      {%- endif -%}"
    print "      {%- else -%}"
    print; infrm=1; done1=1; next
  }
  infrm && /\{%- endform -%\}/ { print; print "      {%- endif -%}"; infrm=0; next }
  /"id": "form_h2"/ && !done2 {
    print "    { \"type\": \"text\", \"id\": \"quote_url\", \"label\": \"Send mockup buttons to\", \"info\": \"e.g. /pages/get-a-quote?service=shop. Leave empty to show the form on this page.\" },"
    print; done2=1; next
  }
  { print }
' "$f" > /tmp/vop && mv /tmp/vop "$f"
fi

# ---------- 3. Point each page at the quote form ----------
setq () { # file  url
  local t="$1" u="$2"
  if grep -q '"quote_url"' "$t"; then
    sed -i "s#\"quote_url\": *\"[^\"]*\"#\"quote_url\": \"$u\"#" "$t"
  else
    # add as the first setting of the main section's settings object
    awk -v u="$u" '
      !done && /"settings": *\{\}/ && seen_blocks_end {
        sub(/"settings": *\{\}/, "\"settings\": { \"quote_url\": \"" u "\" }")
        done=1
      }
      !done && /"settings": *\{/ && seen_blocks_end {
        sub(/"settings": *\{/, "\"settings\": { \"quote_url\": \"" u "\",")
        done=1
      }
      /"block_order"/ { seen_blocks_end=1 }
      { print }
    ' "$t" > /tmp/tpl && mv /tmp/tpl "$t"
  fi
  grep -c '"quote_url"' "$t"
}
setq templates/page.shop-window-graphics.json "/pages/get-a-quote?service=shop"
setq templates/page.office-glass.json "/pages/get-a-quote?service=office"
for t in templates/page.van-that-sells*.json; do setq "$t" "/pages/get-a-quote?service=van"; done

# Prices page: quote and mockup buttons go to the one quote form
sed -i 's#"/pages/contact"#"/pages/get-a-quote"#; s#"/pages/van-that-sells\#vts-form"#"/pages/get-a-quote"#' templates/page.prices.json

grep -rn 'pages/contact\|vts-form"' templates | cut -c1-160 || true
echo OK
