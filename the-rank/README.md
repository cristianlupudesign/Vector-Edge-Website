# The Rank — therank.uk

Guides, tools and a free weekly briefing for London PCO drivers on Uber, Bolt and FREENOW.

- **Website and app:** Astro, static, hosted on GitHub Pages. Installable as an app (PWA) with offline reading and saved guides.
- **Newsletter:** Beehiiv, every Thursday.
- **Video:** a weekly 9:16 video made with Remotion, for Instagram Reels and TikTok.
- **Automation:** GitHub Actions with the Claude API research and write each week, and a person reviews it before anything goes out.

To launch, start with **[docs/launch-checklist.md](docs/launch-checklist.md)**.

---

## Run it locally

You need Node 22 (`.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # builds to dist/, then builds the service worker list and checks every internal link
npm run preview      # serves dist/
npm run check        # TypeScript + content schemas (astro check) + content rules (scripts/check-content.mjs)
npm run lint         # ESLint + house style: banned phrases, American spellings (scripts/check-style.mjs)
```

The deploy workflow runs `check`, `lint` and `build`, and won't deploy if any of them fail.

Other scripts:

| Command | What it does |
|---|---|
| `npm run icons` | regenerates the logo, favicons, PWA icons and OG image from `scripts/make-icons.mjs` |
| `npm run qr-card` | builds the A6 print QR card → `docs/print/qr-card-a6.pdf` |
| `npm run video:render -- 2026-12-07` | renders a week's video (run `npm install` in `video/` first) |
| `npm run automation:monday` / `:thursday` / `:friday` | runs a weekly job by hand (see below) |

## Where things live

| Path | What |
|---|---|
| `src/config.ts` | **every placeholder you fill in**: Beehiiv form, social handles, Awin ID, Amazon switch, TTS voice, feature flags |
| `src/content/guides/` | guides (Markdown). `draft: true` = stub, not built |
| `src/content/weeks/` | "This Week" data, one file per Monday |
| `src/content/newsletter/` | newsletter issues (also published on the site) |
| `src/data/affiliates.json` | affiliate partners. Live only when `active`, an https `url` and `approvedCopy` are all set |
| `src/data/house-ads.json` | VectorEdge house ads (max one per page, rotating) |
| `src/data/sponsors.json` | paid sponsor slots (empty) |
| `src/data/kit.json` | Driver Kit products. `tested: true` only by hand, with `testedBy` and `testedOn` |
| `src/data/calc-presets.json` | earnings calculator presets, each with its source |
| `automation/` | the weekly jobs and the house style guide |
| `video/` | Remotion project, scripts and music licences ([video/README.md](video/README.md)) |
| `docs/` | content schema, brand sheet, launch checklist, social posts, print files |

## Add a guide

1. Create `src/content/guides/<slug>.md`. The file name is the URL: `/guides/<slug>/`.
2. Copy the front matter from [docs/content-schema.md](docs/content-schema.md). The essentials:
   - `category`: one of the 11 ids in the schema doc
   - `shortAnswer`: two to four sentences that answer the question on their own
   - `lastChecked`: the date you checked the facts
   - `related`: three or more guide slugs
   - `sources`: every page you checked, with a title and an https URL. **A published guide with no sources fails the build.**
   - `generalInfoNote: true` for anything about insurance, tax, money or rules
3. Write the body in Markdown following [automation/style-guide.md](automation/style-guide.md): British English, short sentences, real numbers, `##` sections (they build the table of contents), tips as `> **Tip:** …`.
4. Check every fact against an official or primary source (TfL, GOV.UK, HMRC, the company's own site). If you can't confirm it, leave it out.
5. `npm run check && npm run lint && npm run build`, then commit.

Insurance guides explain how cover works and compare options. They never tell a reader which policy to buy (that's FCA-regulated advice). Partner wording comes only from `approvedCopy`.

## How the weekly automation works

Three scheduled workflows in `.github/workflows/`. Each is scheduled twice in UTC (for GMT and BST), and `automation/guard.mjs` lets only the right one run, so the London times hold all year.

### Monday 06:00: research and write (`weekly-monday.yml`)

1. **TfL:** pulls serious road disruptions and closures from the TfL API (`TFL_APP_KEY`).
2. **This Week:** Claude (with web search) finds the week's hotspots, closures and rule changes. Every item needs a source URL that turned up in that run's searches, or that opens. Anything else is dropped and listed in the PR. Rule changes must come from an official site.
3. **Guides:** writes the next draft stub in full, and refreshes the published guide whose `lastChecked` is oldest (once it's more than 45 days old). A refresh must keep every section and can't shrink the guide.
4. **Newsletter:** written only from the checked week data and that week's guides.
5. **Video script**, then the workflow renders the video (`TTS_API_KEY` for a voice).
6. Runs `check`, `lint` and `build`, then opens the PR **"Weekly content — <date>"** with every fact and its source, the newsletter preview, a link to download the video, and API usage. If the build failed, the PR gets the `hold` label.

**This PR is your review queue.** Read it, edit on the branch if needed, or add the `hold` label.

### Thursday 08:00: publish (`weekly-thursday.yml`)

If the PR has the `hold` label, it comments and stops. Otherwise it:

1. merges the PR and starts the deploy
2. sends the newsletter through Beehiiv, or opens an issue with the text to paste if Beehiiv isn't set up
3. posts the Instagram Reel once the video is live on the site
4. uploads the TikTok draft to your inbox (you add the caption and post: it's in a PR comment)
5. adds the video to `src/data/videos.json` and deploys again
6. opens an issue if any step failed

To publish a held week: remove `hold`, then **Actions → Weekly — Thursday publish → Run workflow**.

### Friday 17:00: report (`weekly-friday.yml`)

Opens a "Weekly report" issue covering what went out, the draft queue, guides not checked for 60+ days, anything held or failed, and Claude API usage with an estimated cost.

### Safety rails

- The automation can only write to an allowlist: guides, weeks, newsletter, video scripts, `public/videos/`, `src/data/videos.json` and `automation/usage.jsonl`. Before anything is committed, `guardWorkingTree()` (in `automation/lib.mjs`) checks every changed file against that list. It also refuses any deletion and any change to affiliate links, house ads, sponsors, kit, `src/config.ts`, legal pages, workflows or scripts. If the check fails, nothing is committed and an issue is opened.
- It never marks kit as tested. `npm run check` fails on `tested: true` without `testedBy` and `testedOn`.
- Every Claude call has a `max_tokens` cap, and each Monday run has a total token budget (`MAX_RUN_TOKENS`, default 1,500,000). Every call is logged to `automation/usage.jsonl`, and the Friday report adds it up.
- Every step checks for its secret first. If it's missing, the step is skipped and the log, PR or issue says which secret.
- Model: `claude-opus-5-5` with adaptive thinking (override with the `CLAUDE_MODEL` variable). Requests use server-side fallbacks, so a request the model declines can be retried on another model. Set `CLAUDE_FALLBACKS=off` to turn that off.

Run a job by hand locally (it won't commit or open anything without `GITHUB_TOKEN`):

```bash
ANTHROPIC_API_KEY=... npm run automation:monday      # writes files and automation/out/monday.json
node automation/monday-pr.mjs                        # safety check + PR body preview in automation/out/pr-body.md
npm run automation:friday                            # prints the report
```

## Where each key goes

**Never in the code.** Secrets go in **GitHub → Settings → Secrets and variables → Actions**. For local runs, put them in your shell or a `.env` file (git-ignored).

| Secret | Used by | What for |
|---|---|---|
| `ANTHROPIC_API_KEY` | Monday | research and writing (Claude API) |
| `TFL_APP_KEY` | Monday | TfL road disruptions |
| `TTS_API_KEY` | Monday | video voiceover (provider set in `src/config.ts` → `VIDEO`) |
| `BEEHIIV_API_KEY`, `BEEHIIV_PUBLICATION_ID` | Thursday | sending the newsletter |
| `IG_USER_ID`, `IG_ACCESS_TOKEN` | Thursday | posting the Reel |
| `TIKTOK_ACCESS_TOKEN`, or `TIKTOK_CLIENT_KEY` + `TIKTOK_CLIENT_SECRET` + `TIKTOK_REFRESH_TOKEN` | Thursday | TikTok draft upload |
| `GITHUB_TOKEN` | all | provided by Actions automatically |

Optional **variables** (same page, Variables tab): `TTS_PROVIDER`, `TTS_VOICE`, `MAX_RUN_TOKENS`, `GUIDES_NEW`, `GUIDES_REFRESH`, `BEEHIIV_STATUS` (`draft` to review in Beehiiv before sending), `CLAUDE_MODEL`.

Non-secret settings (form URLs, handles, Awin ID, Amazon tag) go in `src/config.ts`.

## Remotion licence

The video uses [Remotion](https://www.remotion.dev/). It's free for individuals and for companies with up to three employees. A larger company needs a paid company licence: https://www.remotion.dev/license. See [video/README.md](video/README.md).

## Moving to its own repository

This project was built in a `the-rank/` folder of another repository. To move it into a fresh `the-rank` repository with its history:

```bash
# in the current repository
git subtree split --prefix the-rank -b the-rank-only
# create an empty repo called the-rank on GitHub, then:
git push git@github.com:<you>/the-rank.git the-rank-only:main
```

Then follow [docs/launch-checklist.md](docs/launch-checklist.md). GitHub Pages needs the repository to be public on a free plan.

## Principles

- **Accuracy over volume.** Every guide shows when its facts were last checked and lists its sources. If a fact can't be confirmed, it's left out.
- **No third-party logos or branding.** Uber, Bolt, FREENOW and TfL are named in text only. All icons, the map and the logo are original.
- **No personal details in the repo.** No licence numbers, home addresses or personal phone numbers, ever.
- **Honest money.** Affiliate links are labelled and disclosed. No more than one house ad per page. Kit is never called "tested" unless it was.
