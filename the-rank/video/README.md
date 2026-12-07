# The Rank — weekly video

A 45–75 second vertical video (1080 × 1920, 30 fps, H.264) made with [Remotion](https://www.remotion.dev/) from a JSON script. It's the same video for Instagram Reels and TikTok, and it's shown on `/videos/`.

```bash
cd video && npm install          # once
npm run studio                   # preview and tweak in the browser
cd .. && npm run video:render                # newest script in video/scripts/
npm run video:render -- 2026-12-07           # a specific week
```

Output goes to `video/out/<date>/`:

| File | What it is |
|---|---|
| `the-rank-<date>.mp4` | the video |
| `cover.png` | cover frame (first hotspot scene) |
| `caption.txt` | caption and hashtags to paste |
| `render.json` | length, voice provider, music used |

On Mondays the GitHub Action renders the video, attaches it to the PR as an artifact, and copies the MP4 and a JPEG cover into `public/videos/`. On Thursday it posts the Reel, uploads the TikTok draft and adds the entry to `src/data/videos.json`.

## Script schema: `video/scripts/YYYY-MM-DD.json`

The date is the Monday of the week. Types are in `src/types.ts`.

```jsonc
{
  "date": "2026-12-07",
  "title": "This week on the London roads",
  "weekLabel": "7–13 Dec",
  "scenes": [ /* 6–9 scenes, intro first, outro last */ ],
  "caption": {
    "hook": "One line that makes a driver stop scrolling.",
    "lines": ["2 to 4 short lines"],
    "hashtags": ["#LondonDrivers", "#PCO"]
  }
}
```

Every scene has a `voiceover` (spoken, natural British English: say numbers the way you'd say them out loud). Scenes last as long as their voiceover: with TTS, the real audio length plus a beat; without, about 2.6 words a second.

| `type` | Fields | On screen |
|---|---|---|
| `intro` | `headline`, `sub` | logo, headline, the week |
| `hotspot` | `venue`, `area`, `event`, `day`, `time`, `finish?`, `lat`, `lon` | cartoon London map, pin drops on the venue, event card |
| `closure` | `road`, `area`, `when`, `detail` | red road barrier, cone tag and closure card |
| `rule` | `title`, `detail`, `effective` | rule change card |
| `money` | `title`, `figure`, `figureLabel?`, `detail` | big counting-up figure |
| `outro` | `headline`, `url` | sign-up call to action |

Keep on-screen text short: it has to read on a phone held at arm's length. `lat`/`lon` must be inside London (the map is clipped roughly to the M25). Facts in the script must come from that week's checked `src/content/weeks/<date>.md`.

## Voice

Set the provider in `src/config.ts` → `VIDEO.TTS_PROVIDER` (`elevenlabs`, `openai`, `google` or `none`) and the voice in `VIDEO.TTS_VOICE`. The key goes in the `TTS_API_KEY` repository secret (or your shell for local renders). With no key, or `none`, the video renders with captions only. If a TTS call fails part-way, the whole video falls back to captions only rather than half-voiced.

## Music

Only audio files in `video/music/` **that are listed in `video/music/LICENCES.md`** are used, ducked well under the voice. One is picked per week in rotation. Anything not listed is skipped with a warning. The automation never downloads music. No licensed tracks means no music.

## Brand rules

No third-party logos: no app logos, no TfL roundel, no Tube map styling. Uber, Bolt, FREENOW and TfL can be named in the voiceover and text. The map, pins and icons are drawn in code and are our own.

## Remotion licence

Remotion is free for individuals and companies with **three or fewer employees** (and for non-profits and evaluation). Larger companies need a paid Remotion company licence. If The Rank (or the business that owns it) grows past three people, buy a licence before rendering again: see https://www.remotion.dev/license.

## Rendering on a server

`render.mjs` uses Remotion's own headless Chrome. To use a browser you already have, set `BROWSER_EXECUTABLE=/path/to/chrome`. `ffprobe` (from ffmpeg) is used to measure voice clips if it's installed. Without it, timings fall back to word-count estimates.
