# Launch checklist

Work through this in order. Each step says where the setting lives. Nothing here needs code changes beyond `src/config.ts` and `src/data/affiliates.json`.

## 1. Repository and GitHub Pages

- [ ] Create the GitHub repository `the-rank` and push this folder to it (see README → "Moving to its own repository").
- [ ] GitHub Pages needs a **public** repository on a free plan (private repos need a paid plan).
- [ ] **Settings → Pages → Build and deployment → Source: GitHub Actions.**
- [ ] **Settings → Actions → General → Workflow permissions:** "Read and write permissions", and tick **"Allow GitHub Actions to create and approve pull requests"** (the Monday PR needs this).
- [ ] Push to `main` (or run **Actions → Deploy → Run workflow**) and check the site builds.

## 2. Domain: therank.uk

- [ ] At your domain registrar, add DNS records for the apex domain `therank.uk`:
  - `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  - `AAAA` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
  - `CNAME` for `www` → `<your-github-username>.github.io`
- [ ] **Settings → Pages → Custom domain:** `therank.uk` (the repo already has `public/CNAME`).
- [ ] Verify the domain for your account (**your profile → Settings → Pages → Add a domain**) so nobody else can claim it.
- [ ] Once the certificate is issued (can take up to an hour or so), tick **Enforce HTTPS**.
- [ ] Check https://therank.uk, https://www.therank.uk (should redirect), and that the app installs on your phone.

GitHub's current DNS values: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## 3. Newsletter (Beehiiv)

- [ ] Create the publication in Beehiiv.
- [ ] Make a subscribe form and paste its form action URL into `src/config.ts` → `NEWSLETTER.formAction`. Add `NEWSLETTER.publicUrl` too.
- [ ] Optional: a Beehiiv survey for reader tips → `NEWSLETTER.submissionUrl`.
- [ ] For automatic Thursday sends, add repository secrets `BEEHIIV_API_KEY` and `BEEHIIV_PUBLICATION_ID`. Creating posts through the API may need a paid Beehiiv plan: check yours. Without it, Thursday opens an issue with the issue text ready to paste.
- [ ] To start cautiously, set the repository variable `BEEHIIV_STATUS` to `draft`: Thursday then creates a draft for you to send.
- [ ] Set up the mailbox for `hello@therank.uk` (or change `SITE.contactEmail`).

## 4. Claude API and other keys

**Settings → Secrets and variables → Actions → Secrets:**

| Secret | Needed for | Without it |
|---|---|---|
| `ANTHROPIC_API_KEY` | Monday research and writing | Monday does nothing and says so |
| `TFL_APP_KEY` | live TfL road disruptions | closures come only from web research |
| `TTS_API_KEY` | video voiceover | captions-only video |
| `BEEHIIV_API_KEY`, `BEEHIIV_PUBLICATION_ID` | sending the newsletter | issue with text to paste |
| `IG_USER_ID`, `IG_ACCESS_TOKEN` | posting the Reel | skipped |
| `TIKTOK_ACCESS_TOKEN` *or* `TIKTOK_CLIENT_KEY` + `TIKTOK_CLIENT_SECRET` + `TIKTOK_REFRESH_TOKEN` | TikTok draft upload | skipped |

**Variables** (optional): `TTS_PROVIDER`, `TTS_VOICE`, `MAX_RUN_TOKENS` (default 1,500,000 per Monday run), `GUIDES_NEW` (default 1), `GUIDES_REFRESH` (default 1), `BEEHIIV_STATUS`.

- [ ] Get an Anthropic API key at https://console.anthropic.com → API keys. Set a monthly spend limit in the Console as a backstop.
- [ ] Get a free TfL API key at https://api-portal.tfl.gov.uk.

## 5. Instagram and TikTok ("therank")

- [ ] Register `therank` on Instagram and TikTok and add the handles to `src/config.ts` → `SOCIAL`.
- [ ] Instagram: switch to a Professional (Business or Creator) account linked to a Facebook Page. Create a Meta app with Instagram content publishing permission, then put the Instagram account ID in `IG_USER_ID` and a token in `IG_ACCESS_TOKEN`. Ordinary user tokens expire after about 60 days; a System User token from Meta Business Suite doesn't, so use that.
- [ ] TikTok: create an app at https://developers.tiktok.com with the Content Posting API and the `video.upload` scope. Authorise your account once and save the refresh token (it lasts about a year) with the client key and secret. Videos land in your TikTok inbox as drafts. You add the caption and post (the caption is in the PR comment on Thursday).

## 6. Music

- [ ] Add licensed tracks to `video/music/` and list each in `video/music/LICENCES.md` with proof of licence. Only listed files are used.

## 7. Affiliates

- [ ] Join Awin (https://www.awin.com) and put your publisher ID in `src/config.ts` → `AFFILIATE.awinPublisherId`.
- [ ] Apply to each partner programme listed in `src/data/affiliates.json` (on Awin or direct).
- [ ] When a partner approves you: paste the tracking URL into `url`, their **approved wording** into `approvedCopy`, and set `active: true`. Partners only appear when all three are set.
- [ ] Insurance partners: use only their approved wording and images. Never add your own recommendation.
- [ ] Re-read `/affiliate-disclosure/` once partners are live.

## 8. Amazon Associates (later)

- [ ] Wait until the site has steady traffic. Associates accounts close if they don't make three qualifying sales within 180 days.
- [ ] Then join Amazon Associates UK, put your tag in `src/config.ts` → `AMAZON.tag`, and set `AMAZON_ENABLED: true`.

## 9. The first week

- [ ] Monday 06:00: check the "Weekly content" PR. Read every fact against its source (the PR lists them). Edit on the branch if needed. Add the `hold` label if it isn't ready.
- [ ] Thursday 08:00: it merges and publishes unless held. Check the newsletter went, the Reel posted and the TikTok draft arrived.
- [ ] Friday 17:00: read the weekly report issue.
- [ ] To test before the first Monday: **Actions → Weekly — Monday research → Run workflow**.

## 10. Before you tell anyone

- [ ] Read `/privacy/`, `/terms/` and `/affiliate-disclosure/` and make sure they match how you run things.
- [ ] Check whether you need to pay the ICO data protection fee (you hold subscriber emails through Beehiiv): https://ico.org.uk/for-organisations/data-protection-fee/
- [ ] Add the site to Google Search Console and Bing Webmaster Tools and submit `https://therank.uk/sitemap-index.xml`.
- [ ] Optional: cookie-free analytics (`src/config.ts` → `ANALYTICS.plausibleDomain`).
- [ ] Print the QR cards (`docs/print/qr-card-a6.pdf`) and schedule the launch posts (`docs/social-posts.md`).
- [ ] If the business behind The Rank ever has more than three employees, buy a Remotion company licence (see `video/README.md`).
