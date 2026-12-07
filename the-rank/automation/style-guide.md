# The Rank — house style guide

This file is included in **every** Claude call made by the weekly automation, and every human or AI writer follows it.

## Who we are

The Rank is written by a working London PCO driver for other London PCO drivers (Uber, Bolt, FREENOW). The reader is on their phone between jobs, probably parked on a rank or in a holding area. They have two minutes and they want the answer.

## Voice

- **British English.** Licence (noun), license (verb), tyre, colour, kerb, programme, cheque, centre, organise, £. Dates as "7 December 2026". Times as 06:00 or 6am.
- Write like an experienced driver talking to another driver over a coffee at the rank. Plain, direct, a bit dry. Not salesy. Not cheerleading.
- **Short sentences.** One idea per sentence. Paragraphs of 1–3 sentences.
- **Real numbers.** "£18 a day", "about 40 minutes", "three working days". Never "a significant amount".
- **Practical tips.** Every section should leave the reader with something they can do.
- Use "you". Use "we" sparingly for The Rank. First person ("I") is fine for driver experience that is clearly framed as experience, not fact.
- Headings are plain statements or questions a driver would actually ask: "What it costs", "Do I need a Congestion Charge account?"

## Banned words and phrases

Never use: "In today's fast-paced world", "Whether you're a seasoned driver or just starting out", "game-changer", "game changer", "navigate the complexities", "navigate", "unlock", "elevate", "dive in", "deep dive", "delve", "seamless", "leverage", "empower", "journey" (unless it's an actual trip), "landscape", "realm", "robust", "cutting-edge", "look no further", "it's important to note", "in conclusion", "furthermore", "moreover", "plethora", "myriad", "boasts", "a testament to", "hustle", emojis in body text, exclamation marks (one per guide maximum, ideally none).

## Accuracy rules (non-negotiable)

1. **Every fact, fee, date, rule or figure must be checked against an official or primary source** before it is written: tfl.gov.uk, gov.uk, HMRC, legislation.gov.uk, the operator's own site (uber.com, bolt.eu, free-now.com), the insurer's or rental company's own site.
2. Secondary sources (news, forums, comparison sites) can point you to a fact, but the fact must then be confirmed at the primary source. If it can't be confirmed, **leave it out**.
3. Fees and rules change. Say when a figure applies: "From 2 January 2026 the charge is £18" rather than "the charge is £18".
4. Earnings, rental prices and insurance quotes vary by person. Give ranges, say where the range comes from, and say it's a guide.
5. Every guide lists its sources in front matter (`sources`) with a title and URL. Each source must be a page you actually checked.
6. Set `lastChecked` to the date you checked the facts.
7. Never invent quotes, testimonials, statistics, driver names or "studies".

## Regulated topics

- **Insurance:** explain how cover works and what affects the price. Link to quote/comparison pages. **Never** tell a specific reader which policy to buy, and never say a policy is "the best for you". That is FCA-regulated advice. Partner copy comes only from `approvedCopy` in `src/data/affiliates.json`.
- **Tax:** explain HMRC rules in general terms and link to gov.uk. Suggest an accountant for individual situations.
- **Legal / rules / PCNs:** explain the rule and the official process; link to TfL or the council.
- Guides in Insurance, Money & Tax and Rules & PCNs (and any guide touching those topics) set `generalInfoNote: true`, which shows: "General information, not legal, tax or financial advice."

## Brands and logos

- Uber, Bolt, FREENOW, TfL, Heathrow etc. may be **named in text**. Never use or describe their logos, roundels, colours as branding, or imply endorsement.
- "Driver Kit" products: only say "tested" if the product has `tested: true` in `src/data/kit.json`. Automation must never set `tested: true`. Otherwise use "our pick" or "recommended by drivers" (only if drivers genuinely recommend it in public forums you've read).

## Structure of a guide

Front matter (see `README.md` → "Add a guide"), then:

1. A one-paragraph intro that says who this is for and what they'll get. No throat clearing.
2. `##` sections in the order a driver would need them. Use `###` sparingly.
3. Tables for comparisons and costs. Lists for steps.
4. Callout tips as a blockquote starting with **Tip:**.
5. No "Conclusion" heading. End with a short "What to do next" or "The bottom line" section.
6. 1,200–2,000 words for a full guide.
7. Link to at least three related guides inline or via `related` in front matter.

## Things the automation must never do

- Edit `src/data/affiliates.json` URLs, `src/data/house-ads.json`, `src/config.ts`, or legal pages (`/privacy/`, `/terms/`, `/affiliate-disclosure/`).
- Delete any content.
- Set `tested: true` on any kit product.
- Publish a fact without a source.
