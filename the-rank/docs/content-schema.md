# Content schema

All content lives in `src/content/`. The schemas are enforced in `src/content.config.ts`; `npm run check` fails if front matter is wrong.

## Guides — `src/content/guides/<slug>.md`

The file name is the URL: `pco-licence-cost.md` → `/guides/pco-licence-cost/`.

```yaml
---
title: "Full PCO licence cost breakdown"          # H1 and <title>
description: "Every fee from application to badge…" # meta description, 120–160 chars
category: licensing        # one of the category ids below
shortAnswer: "Two to four plain sentences that answer the question on their own."
publishedAt: 2026-12-07
lastChecked: 2026-12-07    # date the facts were last verified
draft: false               # true = stub, not built into the site
generalInfoNote: true      # shows "General information, not legal, tax or financial advice"
affiliates: [freeagent]    # optional, ids from src/data/affiliates.json
related: [how-to-get-a-pco-licence, pco-insurance-explained, avoiding-pcns]  # 3+ slugs
keyFigures:                # optional, shown as big dashboard numbers (max 4)
  - { label: "Licence fee", value: "£xxx", note: "paid to TfL" }
faq:                       # optional, becomes FAQPage JSON-LD
  - { q: "Question?", a: "Answer." }
sources:                   # required for published guides, every page you checked
  - { title: "TfL – Private hire driver licence", url: "https://tfl.gov.uk/…" }
outline: []                # stubs only: list of planned section headings
---
```

Body: Markdown. Start with an intro paragraph (no H1 — the title is rendered by the layout). Use `##` for sections (these build the table of contents) and `###` sparingly. Tips are blockquotes beginning `**Tip:**`. Link to other guides with `/guides/<slug>/`.

### Category ids

| id | Name |
|---|---|
| `licensing` | Licensing |
| `cars-rental` | Cars & Rental |
| `insurance` | Insurance |
| `money-tax` | Money & Tax |
| `apps-earnings` | Apps & Earnings |
| `rules-pcns` | Rules & PCNs |
| `airports` | Airports |
| `ev-charging` | EV Charging |
| `health-comfort` | Health & Comfort |
| `safety` | Safety |
| `driver-kit` | Driver Kit |

### Guide slugs

Published at launch:

- `how-to-get-a-pco-licence`
- `pco-licence-cost`
- `pco-car-hire-vs-rent-to-buy-vs-buying`
- `cheapest-pco-car-rentals-london`
- `pco-insurance-explained`
- `uber-vs-bolt-vs-freenow`
- `ev-or-hybrid-for-pco`
- `self-assessment-for-uber-drivers`
- `avoiding-pcns`
- `how-much-do-pco-drivers-earn`
- `best-rapid-chargers-london`
- `driver-kit-essentials`

Draft stubs (written later by the weekly automation):

- `topographical-test-and-seru`, `temporary-pco-insurance`, `comfort-and-exec-vehicle-rules`, `congestion-charge-and-ulez`, `mileage-vs-actual-costs`, `best-accounting-apps-for-drivers`, `best-dashcams-for-pco`, `heathrow-guide-for-pco-drivers`, `how-to-appeal-a-pcn`, `staying-alert-on-night-shifts`, `back-pain-and-sitting-all-day`, `toilets-and-cheap-food-stops`, `dealing-with-difficult-passengers`, `reporting-an-incident`, `best-phone-mounts`, `best-car-hoovers`, `best-seat-cushions`

## Affiliate ids (`src/data/affiliates.json`)

`autonet`, `zixty`, `cuvva`, `gocompare`, `insurance-online`, `freeagent`, `quickbooks`, `hertz-pco`, `otto-car`

## This Week — `src/content/weeks/YYYY-MM-DD.md` (date = Monday)

```yaml
---
weekOf: 2026-12-07
title: "Week of 7 December 2026"
summary: "One or two sentences: the big picture for the week."
lastChecked: 2026-12-07
hotspots:
  - name: "Event name"
    venue: "The O2"
    area: "Greenwich Peninsula"
    date: 2026-12-08          # YYYY-MM-DD
    time: "19:30"              # start, or doors
    finish: "about 22:45"      # optional, when the crowd comes out
    tip: "Short practical pick-up tip."
    lat: 51.503
    lon: 0.003
    source: "https://…"        # the venue or organiser page you checked
closures:
  - road: "A road name / location"
    area: "Borough or area"
    when: "Until 19 December, nights 22:00–05:00"
    detail: "What's happening and what to do instead."
    source: "https://…"
changes:
  - title: "Rule or fee change headline"
    detail: "Plain English explanation."
    effective: "1 January 2027"
    source: "https://…"
---
Optional extra notes in Markdown.
```

## Newsletter — `src/content/newsletter/YYYY-MM-DD.md`

```yaml
---
title: "Issue headline"
issue: 1
date: 2026-12-07
summary: "One line for the archive and the email preheader."
sources:
  - { title: "…", url: "…" }
---
## Hotspots this week
## Road closures and roadworks
## Rule and fee changes
## One money tip
## Deal of the week
## Driver tip or story
```

## Video scripts — `video/scripts/YYYY-MM-DD.json`

See `video/README.md` for the full scene schema.
