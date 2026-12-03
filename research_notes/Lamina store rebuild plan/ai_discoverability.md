# AI Discoverability (GEO/AEO) and Agentic Commerce for a Small UK Shopify Store — status as of 3 December 2026

Context: lamina, a new UK Shopify store (Basic plan, GBP, no custom domain yet) selling made-to-order printed vinyl skins for about 97 device models in six original designs. All dates below are publication or "as observed" dates. This area changes month to month, so re-check anything marked "rolling out" before acting on it.

Evidence-quality labels used below:
- **[OFFICIAL]**: Shopify, OpenAI, or Google first-party documentation or announcement.
- **[STUDY]**: a named, data-backed third-party study (Ahrefs, Semrush, SE Ranking).
- **[SECONDARY]**: agency or vendor blogs and trade press. Treat as indicative only.

---

## 1. Agentic commerce channels for Shopify merchants: eligibility, UK, Basic plan

### Takeaway
A UK store on Shopify Basic is eligible for Shopify Catalog and Agentic Storefronts, which are on by default. That eligibility makes lamina's products discoverable in ChatGPT, Copilot, Google AI Mode/Gemini and Meta. However, every in-chat or agent checkout as of late November 2026 serves buyers in the US (and for Google, also Canada and Australia). No UK-buyer checkout exists yet. For lamina, the practical win today is discovery. AI assistants that find the product send UK shoppers to the store's own checkout. Native in-chat buying for UK shoppers is "later" on every platform.

### Cited Findings

**Shopify Agentic Storefronts and Shopify Catalog**
- [OFFICIAL] Timeline: Shopify announced on 24 March 2026 that Agentic Storefronts would roll out "this week". It covers ChatGPT, Microsoft Copilot, AI Mode in Google Search and the Gemini app, all managed from Shopify Admin. Products are "discoverable in ChatGPT by default via Agentic Storefronts" with "real-time inventory and pricing". Shopify says AI surfaces "favor structured data". There are no extra transaction fees beyond standard processing. The merchant stays merchant of record, and orders show ChatGPT referral attribution in the admin. — [Shopify News, 24 Mar 2026](https://shopify.com/news/agentic-commerce-momentum)
- [OFFICIAL] Default-on and controls: "Agentic storefronts is active by default for eligible stores." Requirements:
  - Products must be eligible for Shopify Catalog.
  - The merchant must agree to the Agentic Storefronts Supplemental Terms.
  - Terms of service, Privacy policy and Return and refund policy must be completed in Settings > Policies.

  Merchants choose channels under Sales channels > Agentic. "Each AI channel also has its own requirements, such as the countries that you sell to." Shop Pay does not need to be activated specifically for AI agents. Channels listed: ChatGPT, Google AI Mode and Gemini, Microsoft Copilot, and Meta (including Muse). Perplexity is not listed on this page. — [Shopify Help: Agentic storefronts](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)
- [OFFICIAL] Plan requirement: a store must be on the "Starter plan or higher", so **Basic qualifies**. It must not be password protected ("private mode") or B2B-only. Shopify Payments, if used, must be in good standing.

  Each product needs:
  - a title
  - at least one image
  - a price above £0
  - publication to the Online Store channel
  - a product URL
  - a status other than Unlisted, and not hidden from search engines

  Account history also counts:
  - verified email, 2FA, and identity/business verification
  - "genuine sales to real customers"
  - prompt fulfilment and a low chargeback rate

  "Eligibility is reviewed over time and can be lost." Excluded categories include alcohol, weapons, adult content, event tickets, "product add-ons" and "uncategorized products". Vinyl device skins are not an excluded category, but **uncategorised products are excluded**, so every product needs a Shopify product category. — [Shopify Help: Requirements for being included in Shopify Catalog](https://help.shopify.com/en/manual/shopify-catalog/requirements)
- [OFFICIAL] Geography (Shopify blog, published 30 Nov 2026):

  | Channel | Buyer availability |
  |---|---|
  | ChatGPT | "Available to eligible stores selling to US buyers, including stores based outside the US" |
  | Microsoft Copilot | "Shopify-powered direct checkout is on by default for eligible stores selling to US buyers" |
  | Google AI Mode/Gemini | Rolling out. Direct checkout is rolling out to buyers in the US, Canada and Australia. "The store can be based in any country" |
  | Meta AI/Muse | Direct checkout on by default for buyers in 11 countries, including the US, Canada and Mexico. The full list is not given |

  — [Shopify blog: How agentic commerce works](https://www.shopify.com/ca/blog/how-agentic-commerce-works)
- [OFFICIAL] How products reach each channel: through Shopify Catalog, web crawling and indexing, and product feeds. Google AI Mode/Gemini receive products via the **Google & YouTube sales channel** (Merchant Center). Meta receives them via the Facebook & Instagram channel.

  Data and controls:
  - Default attributes: title, description, options, images, price, availability.
  - Metafields, metaobjects, tag prefixes and title delimiters can be mapped on a "Channel mapping" page.
  - Variants can be grouped into a single listing.
  - Merchants can opt out of Catalog for ChatGPT or Copilot.

  "Agentic checkout is also rolling out to Google users and might not yet be available in your store." — [Shopify Help: Shopify Catalog and product discovery for agentic storefronts](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/products)
- [OFFICIAL] Knowledge base: Shopify lets merchants add non-product information, such as return processes, shipping timelines and brand values, to a knowledge base used by AI channels. Orders from AI channels show channel or referrer attribution, and Shopify provides search and sales performance insights. — [Shopify Help: Agentic storefronts](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts)

**ChatGPT (OpenAI)**
- [OFFICIAL, via trade press] On 24 March 2026 OpenAI scaled back Instant Checkout. The first version "did not offer the level of flexibility that we aspire to provide". OpenAI is now "allowing merchants to use their own checkout experiences while we focus our efforts on product discovery". Merchants wanting deeper integration can build ChatGPT apps, as Walmart did. — [Digital Commerce 360, 24 Mar 2026](https://www.digitalcommerce360.com/2026/03/24/openai-agentic-commerce-updates-chatgpt-walmart/)
- [OFFICIAL] Checkout after the change: users complete purchases in an in-app browser on mobile, while desktop opens the merchant store in a new tab. Merchant checkout customisations carry over. — [Shopify News, 24 Mar 2026](https://shopify.com/news/agentic-commerce-momentum)
- [SECONDARY] As of 23 Oct 2026: "No native checkout since 24 Mar 2026". Purchases finish on the merchant's own checkout. — [Sanbi.ai Q4 2026 tracker](https://sanbi.ai/blog/agentic-commerce-tracker-ai-checkout)
- [SECONDARY] Reportedly only about 30 Shopify merchants were live on Instant Checkout by February 2026 (attributed to Forrester). Another source says about a dozen, so the figure is disputed. Reports of a 4% fee were never confirmed by OpenAI. The ACP remains an open Apache-2.0 standard. — [web search summary of Digital Silk, Ringly and others](https://www.digitalsilk.com/digital-trends/digital-trends-chatgpt-ecommerce/)
- [OFFICIAL] OpenAI says "For merchants on Shopify, product data is already integrated into ChatGPT through Shopify Catalog." Non-Shopify merchants can apply for direct product feed access. — [OpenAI Help: Shopping with ChatGPT Search](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)

**Google (UCP, AI Mode, Gemini, Merchant Center)**
- [OFFICIAL, reported] Google's UCP Checkout Terms of Service page now reads "(US, Canada, Australia, and United Kingdom)". It previously covered the US only, and the change was spotted on 21 Nov 2026. However:
  - Google's onboarding page says the integration is rolling out in the US, with Australia and Canada following "next year".
  - At Google Marketing Live (20 May 2026), Google said the UK would come "later".
  - **No UK launch date appears on any Google page.**

  Requirements for UCP checkout:
  - a Merchant Center account in good standing, with products approved for free listings
  - return policies set in Merchant Center
  - a customer support contact
  - a Google Pay & Wallet Console account
  - a UCP technical integration and an interest form ("available for select merchants")
  - per-product `native_commerce(checkout_eligibility)=true` (the default is FALSE)

  **Exclusions include personalised goods**, along with subscriptions, instalments, pre-orders and digital goods. — [PPC Land, 29 Nov 2026](https://ppc.land/google-adds-the-uk-canada-and-australia-to-its-ai-checkout-terms/); [Google Merchant Center Help: UCP](https://support.google.com/merchants/answer/16837055?hl=en-my); [Google Developers: UCP](https://developers.google.com/merchant/ucp)
- [SECONDARY] Google UCP checkout with Google Pay has rolled out to eligible US merchants since 13 Nov 2025. Universal Cart launched in the US on 15 Oct 2026. — [Sanbi.ai, 23 Oct 2026](https://sanbi.ai/blog/agentic-commerce-tracker-ai-checkout)
- [OFFICIAL] Google says "Using products like Merchant Center" and "Google Business Profiles can help your products and services to be visible in both AI responses and other Google Search results." — [Google Search Central: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)

**Microsoft Copilot**
- [OFFICIAL] "Thousands of merchants are already selling in Microsoft Copilot" (Shopify, Mar 2026). Copilot direct checkout is on by default for eligible Shopify stores selling to **US buyers**. — [Shopify News](https://shopify.com/news/agentic-commerce-momentum); [Shopify blog, 30 Nov 2026](https://www.shopify.com/ca/blog/how-agentic-commerce-works)
- [SECONDARY] Copilot Checkout has been live in the US on Copilot.com since 8 Jan 2026 and runs via PayPal, Shopify and Stripe. No UK date. — [Sanbi.ai](https://sanbi.ai/blog/agentic-commerce-tracker-ai-checkout)
- [SECONDARY] Copilot product results reportedly draw on Bing Shopping, which ingests Microsoft Merchant Center feeds. Sources disagree on whether Merchant Center is required. I did not verify against Microsoft's docs. — [StoreSteady](https://www.storesteady.com/blog/get-products-into-microsoft-copilot-bing-shopping); [Menra](https://www.menra.ai/guides/copilot-ecommerce-visibility)

**Perplexity**
- [SECONDARY] The Perplexity Merchant Program launched in November 2024. It is free, with no commission, application-based, and uses Google-Shopping-style feeds. Instant Buy (via PayPal) launched for US users on 25 Nov 2025, and no UK availability was found. Shopify says its catalog syndicates to connected AI platforms "including Perplexity". However, Perplexity is **not** listed among the Agentic Storefronts channels in Shopify's help centre. — [WebFX](https://www.webfx.com/blog/ai/perplexity-merchant-program/); [Shopify blog: Perplexity shopping](https://www.shopify.com/blog/perplexity-shopping); [Sanbi.ai](https://sanbi.ai/blog/agentic-commerce-tracker-ai-checkout)

**Meta and Amazon (context)**
- [SECONDARY] Meta Muse agentic checkout launched in the US on 8 Sep 2026, with Shop Pay and PayPal added on 23 Sep. Amazon blocks outside agents. — [Sanbi.ai](https://sanbi.ai/blog/agentic-commerce-tracker-ai-checkout)

### Inferences
- lamina's Basic plan is not a blocker. The real blockers for Catalog inclusion are:
  - **password protection**: the store must be launched, with the password removed
  - **missing product categories**
  - **thin account history**, since Shopify wants "genuine sales to real customers"

  Expect eligibility to firm up after the first real orders.
- The custom domain does not affect eligibility, but it matters for brand-entity consistency (section 3). Change to the final domain **before** building citations and mentions, so AI systems and indexes do not learn the `*.myshopify.com` URL.
- Because checkout is US-buyer-only on ChatGPT and Copilot, lamina could get transactional exposure by enabling a US market, with USD pricing and US shipping. That is a business decision with shipping-cost and returns implications. For UK shoppers, the realistic path today is discovery that links to lamina's own checkout, so fast mobile checkout matters (Shop Pay, Apple Pay, Google Pay).
- Google's UCP excludes "personalised goods". lamina's skins are made-to-order but are fixed designs per device model, not per-customer personalisation. They should *probably* not count as personalised, but this is untested. Avoid framing the products as "personalised" or "custom" in feeds if the designs are fixed.
- Install the **Google & YouTube** Shopify channel and link Merchant Center (free listings). This is the documented route into AI Mode and Gemini, and Google says Merchant Center aids AI visibility.

### Gaps
- No official Shopify or OpenAI statement says when UK buyers will get ChatGPT or Copilot checkout. The full Meta 11-country list was not found (unknown whether it includes the UK).
- I did not find Microsoft's own Copilot Merchant Program or Microsoft Merchant Center pages, and I did not find Perplexity's official merchant pages. Claims about them are secondary.
- It is unclear whether Shopify Catalog syndication to ChatGPT still surfaces products to UK *users* in ChatGPT shopping results, as opposed to checkout. Shopify's "selling to US buyers" wording concerns the channel. Organic ChatGPT search can still cite UK store pages via OAI-SearchBot crawling (section 3).
- I found no data on how Shop app discovery interacts with AI channels for UK merchants.

---

## 2. How LLM assistants choose which products to recommend

### Takeaway
Officially, ChatGPT combines structured product metadata from merchants and third parties (price, description, availability) with "other third-party content" such as public reviews, then ranks merchants on availability, price, quality and whether the merchant is the maker. Data-backed studies show that **off-site brand mentions** (Reddit, web, news, YouTube) correlate more strongly with AI visibility than backlinks do. Big-brand bias is significant, though, and these are correlations rather than causes.

### Cited Findings
- [OFFICIAL] ChatGPT selection: "It considers your query and context (such as Memory or Custom instructions)."

  Inputs and outputs:
  - It uses structured metadata from first- and third-party providers, such as price and product description, plus "other third-party content".
  - Review summaries "are based on reviews from public websites".
  - It may "generate simplified product titles and descriptions".
  - "Merchants are ranked based on factors like availability, price, quality", including whether the merchant is the maker or primary seller.

  Product results "are not ads, nor influenced by any OpenAI partnerships". — [OpenAI Help: Shopping with ChatGPT Search](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)
- [OFFICIAL] After 24 Mar 2026, OpenAI's improvements emphasise "side-by-side comparisons for shoppers", plus speed, relevance and product coverage. — [Digital Commerce 360](https://www.digitalcommerce360.com/2026/03/24/openai-agentic-commerce-updates-chatgpt-walmart/)
- [STUDY] Ahrefs study (3 Nov 2026) of 10,000 US brands and 260M non-branded prompts across ChatGPT, AI Mode and AI Overviews. Spearman correlations with AI visibility:

  | Mention type | Correlation |
  |---|---|
  | Reddit mentions | 0.75 |
  | Domain and webpage mentions | 0.70 |
  | News mentions | 0.67 |
  | YouTube mentions | 0.64 |
  | TikTok mentions | 0.60 |

  Caveats:
  - ChatGPT correlations were lower, mostly 0.60–0.65.
  - Within search-volume bands (i.e. controlling for brand size), correlations fell to **0.34–0.54**.
  - "can't say mentions cause AI visibility"
  - The Reddit result may partly reflect Reddit's licensing deals with Google and OpenAI.
  - 10x more webpage mentions corresponded to about 3.7x more AI mentions.

  — [Ahrefs: Which types of mentions correlate the strongest with AI visibility](https://ahrefs.com/blog/mention-types-ai-visibility/)
- [STUDY] An earlier Ahrefs 75k-brand study (2025) found branded web mentions correlated about 0.66 with AI Overview visibility, versus about 0.22 for backlinks. A December 2025 follow-up reported 0.66–0.71 for web mentions and about 0.74 for YouTube mentions. These figures come via secondary summaries and were not verified on the original page. — [Ahrefs: branded web mentions](https://ahrefs.com/blog/branded-web-mentions-visibility-ai-search/); [summary](https://authoritytech.io/curated/ahrefs-brand-mentions-backlinks-ai-search-2026)
- [STUDY, secondary summary] A 2026 Semrush study of 18 social and UGC domains found that YouTube leads citations in Google's AI answers (238M citations, 45% of the tracked set). Reddit leads in ChatGPT (64.6M, about 52%), although Reddit's ChatGPT share fell more than 20% over the period. TikTok rose on all platforms. Separate Semrush prompt studies rank Reddit, LinkedIn and Wikipedia among the most-cited domains overall. — [Relevant Audience summary](https://www.relevantaudience.com/geo/semrush-ai-citations-social-media-ugc-google-chatgpt/); [Kairosy](https://kairosy.ai/blog/most-cited-ai-sources)
- [OFFICIAL] Shopify: AI surfaces "favor structured data", and Catalog supplies "clean attributes and real-time accuracy". — [Shopify News](https://shopify.com/news/agentic-commerce-momentum)
- [OFFICIAL] Google: generative AI features use "query fan-out", meaning "concurrent, related queries generated by the model". Creating content for fan-out queries "primarily to manipulate rankings or generative AI responses" violates the scaled content abuse policy. — [Google Search Central: AI features](https://developers.google.com/search/docs/appearance/ai-features)

### Inferences
- Product discovery runs through two tracks:
  - the **feed/catalog track**: Shopify Catalog to ChatGPT and Copilot, and Merchant Center to Google
  - the **web/citation track**: crawled pages plus third-party mentions and reviews

  lamina needs both. The feed track depends on clean attributes: an exact device model in each title and variant, the material, the finish (matte or gloss), and price and availability. The citation track depends on being mentioned off-site.
- For queries like "best skin for my Steam Deck in the UK", assistants will lean on comparison and listicle pages, Reddit threads (r/SteamDeck and similar), and YouTube. Established competitors such as dbrand already dominate those. A new brand's leverage is precise niche coverage, for example less-served models such as e-readers, cameras and drones, plus verifiable facts.
- The ChatGPT merchant ranking factor "whether the merchant is the maker" favours lamina, which designs and prints its own skins. State that explicitly and consistently (Organization schema, About page, product copy).
- Reviews count, because ChatGPT summarises "reviews from public websites". On-site reviews with schema plus third-party reviews give it material to summarise.

### Gaps
- No official source quantifies how much GTIN, MPN or compatibility attributes affect AI ranking.
- No reliable study isolates small-brand or new-store performance in AI shopping results. All the large studies are dominated by established US brands.

---

## 3. On-site tactics: structured data, copy, FAQ, llms.txt, robots.txt and AI crawlers

### Takeaway
Google states officially that no special schema, AI text files or llms.txt are needed. Generative AI eligibility is ordinary SEO plus indexability and snippet eligibility. Structured data still helps rich results and machine parsing. Shopify now auto-serves `/agents.md`, `/llms.txt` and `/llms-full.txt` and lets merchants customise them, but there is no evidence that llms.txt improves citations. The crawler rule that matters most is **allowing OAI-SearchBot** (ChatGPT search). Blocking GPTBot or Google-Extended affects only training and Gemini grounding, not search inclusion.

### Cited Findings
**Google's official position**
- [OFFICIAL] Google on structured data and files:
  - "Structured data isn't required for generative AI search, and there's no special schema.org markup you need to add". Google still recommends it for rich results.
  - "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search", and "Google Search itself doesn't use them", including llms.txt.
  - "SEO is still relevant". AEO and GEO are still SEO from Google's perspective.

  Eligibility: "a page must be indexed and eligible to be shown in Google Search with a snippet". A site must also be "included in Search generative AI features in Search Console". — [Google Search Central: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [OFFICIAL] "Google-Extended does not impact a site's inclusion in Google Search nor is it used as a ranking signal". It controls training of future Gemini models and grounding in Gemini Apps and Vertex AI. — [Google crawlers documentation](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers)

**OpenAI crawlers**
- [OFFICIAL] OpenAI crawler roles:

  | User agent | Purpose | Notes |
  |---|---|---|
  | OAI-SearchBot | Search ("OAI-SearchBot is for search") | OpenAI recommends allowing it for ChatGPT search. robots.txt changes take about 24 hours |
  | GPTBot | Training | "Each setting is independent of the others". Blocking GPTBot while allowing OAI-SearchBot is valid |
  | ChatGPT-User | User-initiated fetches | "robots.txt rules may not apply". Not used to determine Search inclusion |
  | OAI-AdsBot | Ad landing-page checks | Only visits pages submitted as ads |

  — [OpenAI: Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots)

**Shopify's robots.txt and agent files**
- [OFFICIAL] Shopify robots.txt and bot handling:
  - "The rules that you set in your /robots.txt file are directional and advisory", and "not all crawlers are guaranteed to follow them".
  - Blocking AI crawlers affects only open-web discoverability, not Catalog delivery to activated agentic storefronts.
  - "Bot management is handled directly for stores on Shopify", and Shopify does not recommend putting a proxy in front.
  - robots.txt is customised with `robots.txt.liquid`.

  Agent discovery files: `/agents.md` is the "canonical discovery URL", and `/llms.txt` and `/llms-full.txt` are compatible alternatives. Default content covers store name and URL, sitemap, store policies and discovery endpoints. Merchants customise via `agents.md.liquid`, `llms.txt.liquid` or `llms-full.txt.liquid`. These files "don't replace any Shopify Catalog capabilities". — [Shopify Help: Shopify Catalog and product discovery](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/products)
- [SECONDARY] Shopify reportedly began auto-serving several endpoints around late April or early May 2026, without a formal announcement:
  - `/llms.txt`, `/llms-full.txt` and `/agents.md`
  - `/.well-known/ucp`, a UCP discovery JSON
  - `/api/ucp/mcp`, an MCP endpoint with `search_catalog`, `lookup_catalog` and `get_product`
  - `sitemap_agentic_discovery.xml`

  agents.md reportedly states that checkout requires buyer approval. The claim that "some themes block GPTBot/ClaudeBot/PerplexityBot by default" is **unsourced**. — [Craftshift, May 2026](https://craftshift.com/shopify-native-llms-txt-agentic-discovery-rollout/)

**llms.txt evidence**
- [STUDY, secondary summaries]
  - SE Ranking analysed about 300k domains and found no clear link between having llms.txt and being cited, and its model's accuracy improved when the llms.txt variable was removed.
  - Ahrefs reportedly found 97% of llms.txt files got zero requests in a month.
  - One log analysis found 408 llms.txt requests out of more than 500M AI-bot visits.

  John Mueller (Google) reportedly compared llms.txt to the meta keywords tag. That attribution is via secondary sources, not verified at the primary source. — [Optimizely](https://www.optimizely.com/field-notes/articles/does-llms-txt-work); [Substack review of three studies](https://pritamr.substack.com/p/llmstxt-was-supposed-to-get-you-cited); [Nytro SEO](https://nytroseo.com/does-llms-txt-help-2026-evidence)

### Inferences (on-site playbook for lamina)

**Product pages: write each as a fact sheet**
- Exact device name and model numbers in the title and copy, e.g. "Steam Deck OLED (2023)" or "iPhone 17 Pro (A3xxx)", so assistants can match compatibility queries. Verify the actual model numbers.
- Finish (matte, gloss or textured), material (cast vinyl brand and type, adhesive type, thickness in mm or microns), and whether the skin is residue-free and repositionable.
- Coverage: which surfaces are covered and where the cutouts are.
- Made-to-order lead time in working days, UK delivery time and cost, and the returns position. Made-to-order goods have UK cancellation-rights nuances; check with a legal source.
- Price in GBP.
- Plain, quotable sentences rather than marketing fluff, because ChatGPT simplifies titles and descriptions anyway.

**Shopify product data**
- Set a Shopify product category on every product (Catalog excludes uncategorised items).
- Use category metafields and attributes, such as compatible device, material and finish, and map them via Channel mapping.
- Make variants carry the device model name.

**Structured data**
Shopify themes (Dawn and Horizon-era themes) output Product/Offer JSON-LD by default; verify with the Rich Results Test. Add or verify:
- `Organization`, with name, logo, `sameAs` to social profiles, and the final domain
- `Product`, with `brand`, `material`, `color`, `sku`, `mpn` (own SKU) and `aggregateRating` once reviews exist
- `Offer`, with `priceCurrency` GBP, availability, and shipping and return policy

Treat structured data as hygiene, not a growth lever; Google says it is not required for AI features.

**FAQ and answer content**
- Answer-style content works when it is genuinely useful: per-device install guides, "does it fit with a case?", "will it leave residue?", "matte vs gloss" and care instructions.
- Avoid mass-generated "fan-out" pages per query. Google explicitly flags that as scaled content abuse.

**Agent files**
- Leave `/agents.md` and `/llms.txt` at Shopify defaults, or lightly customise them with accurate policies and shipping times. They cost nothing, but expect no measurable lift.

**robots.txt**
- Keep Shopify's default robots.txt.
- Do not block OAI-SearchBot, PerplexityBot, Bingbot or Googlebot.
- Blocking GPTBot, ClaudeBot or Google-Extended is a training and IP choice with no documented search penalty. For a brand that wants maximum AI awareness, leaving them allowed is the default.
- Check `/robots.txt` on the live store after any theme or app change.

### Gaps
- I did not fetch Anthropic's or Perplexity's crawler documentation (ClaudeBot, Claude-SearchBot, Claude-User; PerplexityBot, Perplexity-User), so their exact semantics are unverified here.
- I did not verify Shopify's default robots.txt content for late 2026, e.g. whether it contains AI-agent or checkout language, against the live file.
- No first-party Shopify developer documentation for `/api/ucp/mcp` was fetched.
- I found no source on whether Shopify's Product JSON-LD now outputs `hasMerchantReturnPolicy` or `shippingDetails` by default.

---

## 4. Off-site tactics: comparison articles, Reddit, YouTube, press, entity signals, Google Business Profile

### Takeaway
Off-site mentions are the strongest *correlate* of AI visibility in the best available data (Ahrefs, Nov 2026): Reddit 0.75, web and domain mentions 0.70, news 0.67, YouTube 0.64. Google's AI answers lean heavily on YouTube, and ChatGPT leans on Reddit. For a new brand, the levers are being named in "best X skins UK" articles, genuine community participation, install videos, and niche tech press.

### Cited Findings
- [STUDY] Reddit, web, news and YouTube mention correlations, with caveats on causality and brand size. — [Ahrefs, 3 Nov 2026](https://ahrefs.com/blog/mention-types-ai-visibility/)
- [STUDY, secondary] YouTube is the top cited UGC source in Google AI Overviews, and Reddit is the top cited UGC source in ChatGPT. — [Semrush study summary](https://www.relevantaudience.com/geo/semrush-ai-citations-social-media-ugc-google-chatgpt/)
- [OFFICIAL] Google Business Profiles "can help your products and services to be visible in both AI responses". Search Console lets you add YouTube, Instagram, TikTok and X properties to see their performance in AI features. — [Google Search Central: AI features](https://developers.google.com/search/docs/appearance/ai-features)
- [OFFICIAL] ChatGPT review summaries draw on "reviews from public websites". — [OpenAI Help](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)

### Inferences
- **Comparison and listicle coverage**: pitch UK tech sites and bloggers that write "best Steam Deck accessories", "best Kindle skins" or "dbrand alternatives UK" with samples. Prioritise niche devices where competition is thin, such as e-readers, cameras, drones and earbuds.
- **Reddit**: participate transparently as the maker, and disclose affiliation. Follow each subreddit's self-promotion rules and Reddit's guidance. Answer fit and installation questions, and do not astroturf. The correlation data rewards being *discussed*, and fake posts risk bans and reputational damage. (Reddit's own rules were not fetched in this research.)
- **YouTube**: short per-device install videos ("How to apply a lamina skin to Steam Deck OLED") with the device model in the title. This supports both Google AI citation (YouTube-heavy) and on-site embedding.
- **Entity consistency**: use the same brand name, logo, description and URL across the site, Google Merchant Center, social profiles, review platforms and press. Set `sameAs` links. Wikipedia is not realistic for a new small brand. Focus on consistent profiles and press mentions instead.
- **Google Business Profile**: GBP eligibility historically requires in-person customer contact or a service area, so a pure online store may not qualify. Verify against current GBP guidelines before relying on this (not fetched).
- **Reviews**: collect product reviews on-site (with schema) and on an independent platform such as Trustpilot, Reviews.io or Google Customer Reviews via Merchant Center. Public reviews are what ChatGPT summarises.

### Gaps
- No controlled study shows that a specific off-site tactic *causes* AI recommendations for a small new brand.
- GBP eligibility for online-only businesses was not verified in this research.
- No data was found on how quickly new mentions propagate into AI answers (retrieval-based answers may react within days; training data far slower).

---

## 5. Measurement: AI referral traffic and visibility monitoring

### Takeaway
Use three layers:
1. Shopify's native AI-channel order attribution.
2. A GA4 custom "AI assistants" channel group using a referrer regex, placed above Referral.
3. Google Search Console's new generative AI performance report, for AI Overviews and AI Mode.

Much AI-driven traffic is undercounted: app referrers get stripped and arrive as Direct, and Google AI features report as Organic. Treat AI-visibility tools as sampling instruments, not ground truth.

### Cited Findings
- [OFFICIAL] Shopify: orders from AI channels show channel or referrer attribution in the admin, with search and sales performance insights for agentic storefronts. ChatGPT orders show ChatGPT referral attribution. — [Shopify Help: Agentic storefronts](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts); [Shopify News](https://shopify.com/news/agentic-commerce-momentum)
- [OFFICIAL] Google Search Console reporting:
  - A "Generative AI performance report" and an Insights report show which query groups led to the site appearing in AI features.
  - "Impression share shows how often generative AI responses for a query group included a link to your site."
  - You can add YouTube, Instagram, TikTok and X properties.

  — [Google Search Central: AI features](https://developers.google.com/search/docs/appearance/ai-features)
- [SECONDARY] GA4 setup:
  - Create a custom channel group with session source matching a regex like `chatgpt\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com`, and include `www.` variants.
  - Order it above Referral.
  - Sources conflict on whether GA4's default channel group now has a native AI channel, so check your own property.
  - AI traffic splits across Referral, Direct (stripped referrers) and Organic Search (Google AI features).

  — [Terminus](https://www.terminusapp.com/blog/ai-traffic-channel-in-ga4/); [Enrich Labs](https://www.enrichlabs.ai/blog/ai-search-analytics-ga4); [summary of multiple guides](https://abmatic.ai/blog/track-ai-referral-traffic-ga4)
- [STUDY] Ahrefs Brand Radar is the dataset behind the 260M-prompt study, which shows it as an established commercial AI-visibility tracker. Semrush publishes AI visibility research and tooling. — [Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/)

### Inferences
- Add `?utm_source=` tagging wherever lamina controls links: social bios, YouTube descriptions, press kits. This separates those visits from AI referrals.
- Add a "How did you hear about us?" post-purchase survey with "ChatGPT / AI assistant" as an option. It is cheap and catches the Direct-bucket leakage.
- Run a monthly manual prompt panel of about 20 fixed prompts across ChatGPT, Gemini/AI Mode, Perplexity, Copilot and Claude, logged in a sheet, e.g. "matte skin iPhone 17 Pro UK" or "Kindle Paperwhite skin UK". For a small store this is a reasonable substitute for paid trackers in the first months.

### Gaps
- I could not confirm whether Shopify Analytics has a dedicated "AI referrals" report beyond agentic-channel order attribution.
- No verified details were found for paid AI-visibility tools (Profound, Peec AI, Otterly and others), including pricing, methodology or accuracy. None are endorsed here.
- I did not confirm whether GA4's default channel group now includes an AI channel; sources conflict.

---

## 6. Evidence quality: proven vs. speculative

### Takeaway
The proven, official items are:
- Shopify Catalog and Agentic Storefronts eligibility (Starter plan or higher; policies; categories; no password)
- default-on syndication
- US-buyer-only checkout on ChatGPT and Copilot
- Google's statements that no special schema or llms.txt is needed
- OpenAI's crawler semantics
- OpenAI's description of the ChatGPT shopping inputs

Data-backed but correlational: the off-site mention studies. Speculative or hype:
- llms.txt as a ranking lever
- "GEO hacks"
- vendor claims that Bing or IndexNow powers ChatGPT
- unsourced percentages of "AI-attributed orders"

### Cited Findings
- [OFFICIAL] Google says AEO and GEO are still SEO, and that fan-out manipulation is spam. — [Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)
- [STUDY] Ahrefs explicitly cautions that "can't say mentions cause AI visibility", and the correlations weaken to 0.34–0.54 within brand-size bands. — [Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/)
- [SECONDARY, flagged] Craftshift's claims of "3–8% of orders" AI-attributed and of themes blocking AI bots by default are unsourced. — [Craftshift](https://craftshift.com/shopify-native-llms-txt-agentic-discovery-rollout/)
- [SECONDARY, flagged] One 2026 UK article claimed Agentic Storefronts were "live for every eligible Shopify store in the UK". That conflicts with Shopify's own US-buyer wording and appears to be an outlier. — [Anjin Digital](https://www.anjin.digital/blog-posts/ai-shopping-revolution-uk-retail); contradicted by [Shopify blog, 30 Nov 2026](https://www.shopify.com/ca/blog/how-agentic-commerce-works)
- [SECONDARY, flagged] The claim that Bing's index powers ChatGPT comes from an IndexNow vendor. Treat it with caution. — [indexnow.io](https://indexnow.io/)

### Inferences
- The highest-confidence actions for lamina are:
  1. launch (remove the password) and keep account standing clean
  2. categorise every product and fill in attributes
  3. complete the policies
  4. connect Google & YouTube and Merchant Center
  5. keep agentic channels on
  6. allow OAI-SearchBot and the other search bots
  7. write precise compatibility and spec copy
  8. earn reviews and off-site mentions
- Everything sold as "AI SEO" beyond these steps should be treated as unproven.

### Gaps
- Official data on Claude's (Anthropic's) shopping and product-recommendation behaviour was not researched in this pass.
- No UK-specific AI-shopping adoption data was verified.
