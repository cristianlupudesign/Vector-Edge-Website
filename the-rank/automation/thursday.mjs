#!/usr/bin/env node
/**
 * THURSDAY 08:00 UK — publish.
 *
 *  1. Find this week's open "Weekly content" PR. If it has the `hold` label: comment and stop.
 *  2. Merge it (squash) and trigger the deploy workflow.
 *  3. Newsletter → Beehiiv (BEEHIIV_API_KEY + BEEHIIV_PUBLICATION_ID). Without them, or if the
 *     API refuses, an issue is opened with the issue text ready to paste into Beehiiv.
 *  4. Video → Instagram Reel (IG_USER_ID + IG_ACCESS_TOKEN), once the MP4 is live on the site.
 *  5. Video → TikTok draft in the app inbox (TIKTOK_ACCESS_TOKEN, or TIKTOK_CLIENT_KEY +
 *     TIKTOK_CLIENT_SECRET + TIKTOK_REFRESH_TOKEN).
 *  6. Add the video to src/data/videos.json, push to main, deploy again.
 *  7. Open one issue listing anything that failed.
 *
 * Env from Actions: GITHUB_TOKEN, GITHUB_REPOSITORY. Optional: SITE_URL, BEEHIIV_STATUS=draft|confirmed,
 * GRAPH_API_VERSION, WEEK (to publish a specific week by hand).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';
import {
  ROOT,
  SITE_URL,
  Report,
  secret,
  gh,
  git,
  githubAvailable,
  openIssue,
  guardWorkingTree,
  writeAllowed,
  readJson,
  splitFrontMatter,
  longDate,
  mondayOf,
  londonToday,
  exists,
  sleep,
  log,
} from './lib.mjs';

const report = new Report('thursday');
const GRAPH = `https://graph.facebook.com/${process.env.GRAPH_API_VERSION || 'v23.0'}`;

if (!githubAvailable()) {
  log('GITHUB_TOKEN / GITHUB_REPOSITORY not set: Thursday only runs inside GitHub Actions.');
  process.exit(0);
}

/* ---------- 1. find the PR ---------- */
const open = await gh('GET', '/repos/{repo}/pulls?state=open&per_page=50');
const weekly = open.filter((p) => p.head.ref.startsWith('weekly/')).sort((a, b) => b.head.ref.localeCompare(a.head.ref));
const week = process.env.WEEK || weekly[0]?.head.ref.replace('weekly/', '') || mondayOf(londonToday());
const pr = weekly.find((p) => p.head.ref === `weekly/${week}`);

if (pr) {
  const labels = pr.labels.map((l) => l.name);
  if (labels.includes('hold')) {
    const comments = await gh('GET', `/repos/{repo}/issues/${pr.number}/comments?per_page=100`);
    const today = londonToday();
    if (!comments.some((c) => c.body.includes('<!-- rank-hold -->') && c.created_at.slice(0, 10) === today)) {
      await gh('POST', `/repos/{repo}/issues/${pr.number}/comments`, {
        body: `<!-- rank-hold -->\nOn hold: not merged and nothing published this Thursday.\n\nWhen it's ready, remove the \`hold\` label and run **Actions → Weekly — Thursday publish → Run workflow** to merge and publish.\n\n---\n_The Rank weekly automation_`,
      });
    }
    report.skip('Publish', `PR #${pr.number} has the hold label, so nothing was merged or published`);
    await report.jobSummary('Thursday');
    process.exit(0);
  }

  /* ---------- 2. merge + deploy ---------- */
  try {
    await gh('PUT', `/repos/{repo}/pulls/${pr.number}/merge`, { merge_method: 'squash', commit_title: `${pr.title} (#${pr.number})` });
    report.done('Merge', `PR #${pr.number}`);
  } catch (e) {
    report.fail('Merge', e);
    await failureIssue();
    process.exit(1);
  }
} else {
  report.skip('Merge', `no open PR for weekly/${week}; publishing what's already on main`);
}

git(['fetch', 'origin']);
const main = (await gh('GET', '/repos/{repo}')).default_branch;
git(['checkout', main]);
git(['reset', '--hard', `origin/${main}`]);
await deploy('Deploy (after merge)');

/* ---------- 3. Beehiiv ---------- */
const nlRel = `src/content/newsletter/${week}.md`;
if (!exists(nlRel)) {
  report.skip('Newsletter', `no issue at ${nlRel}`);
} else {
  const raw = await fs.readFile(path.join(ROOT, nlRel), 'utf8');
  const { data, body } = splitFrontMatter(raw);
  const pageUrl = `${SITE_URL}/newsletter/${week}/`;
  const html = emailHtml(data, body, pageUrl);
  if (!secret('BEEHIIV_API_KEY') || !secret('BEEHIIV_PUBLICATION_ID')) {
    report.skipMissing('Beehiiv', 'BEEHIIV_API_KEY', 'BEEHIIV_PUBLICATION_ID');
    await pasteIssue(data, body, pageUrl, 'Beehiiv keys are not set');
  } else {
    try {
      const status = process.env.BEEHIIV_STATUS === 'draft' ? 'draft' : 'confirmed';
      const r = await fetch(`https://api.beehiiv.com/v2/publications/${secret('BEEHIIV_PUBLICATION_ID')}/posts`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret('BEEHIIV_API_KEY')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: data.title, subtitle: data.summary, body_content: html, status }),
      });
      const text = await r.text();
      if (!r.ok) throw new Error(`Beehiiv API ${r.status}: ${text.slice(0, 300)}`);
      report.done('Beehiiv', status === 'draft' ? 'created as a draft: open Beehiiv to send it' : 'post created and sent');
    } catch (e) {
      report.fail('Beehiiv', e);
      await pasteIssue(data, body, pageUrl, `the Beehiiv API refused the post (${e.message})`);
    }
  }
}

/* ---------- 4 + 5. video ---------- */
const mp4Rel = `public/videos/${week}.mp4`;
const scriptRel = `video/scripts/${week}.json`;
let instagramUrl = '';
if (!exists(mp4Rel)) {
  report.skip('Instagram Reel', `no video at ${mp4Rel}`);
  report.skip('TikTok draft', `no video at ${mp4Rel}`);
} else {
  const script = await readJson(scriptRel, null);
  const caption = script ? [script.caption.hook, '', ...script.caption.lines, '', script.caption.hashtags.join(' ')].join('\n') : '';
  const videoUrl = `${SITE_URL}/videos/${week}.mp4`;

  if (!secret('IG_USER_ID') || !secret('IG_ACCESS_TOKEN')) {
    report.skipMissing('Instagram Reel', 'IG_USER_ID', 'IG_ACCESS_TOKEN');
  } else {
    try {
      await waitForUrl(videoUrl);
      instagramUrl = await postReel(videoUrl, caption, `${SITE_URL}/videos/${week}-cover.jpg`);
      report.done('Instagram Reel', instagramUrl);
    } catch (e) {
      report.fail('Instagram Reel', e);
    }
  }

  const hasTikTok = secret('TIKTOK_ACCESS_TOKEN') || (secret('TIKTOK_CLIENT_KEY') && secret('TIKTOK_CLIENT_SECRET') && secret('TIKTOK_REFRESH_TOKEN'));
  if (!hasTikTok) {
    report.skipMissing('TikTok draft', 'TIKTOK_ACCESS_TOKEN', 'TIKTOK_CLIENT_KEY + TIKTOK_CLIENT_SECRET + TIKTOK_REFRESH_TOKEN');
  } else {
    try {
      const id = await tiktokDraft(path.join(ROOT, mp4Rel));
      report.done('TikTok draft', `uploaded to your TikTok inbox (publish_id ${id}). Open TikTok, add the caption below and post.`);
      if (pr) await gh('POST', `/repos/{repo}/issues/${pr.number}/comments`, { body: `TikTok draft is in your inbox. Caption to paste:\n\n\`\`\`\n${caption}\n\`\`\`\n\n---\n_The Rank weekly automation_` });
    } catch (e) {
      report.fail('TikTok draft', e);
    }
  }

  /* ---------- 6. videos.json ---------- */
  try {
    const videos = await readJson('src/data/videos.json', []);
    const entry = videos.find((v) => v.date === week) ?? { date: week };
    entry.title = entry.title || (script ? `${script.title}: ${script.weekLabel ?? longDate(week)}` : `This week on the London roads: ${longDate(week)}`);
    entry.poster = `/videos/${week}-cover.jpg`;
    entry.mp4 = `/videos/${week}.mp4`;
    entry.instagramUrl = instagramUrl || entry.instagramUrl || '';
    entry.tiktokUrl = entry.tiktokUrl || '';
    const next = [...videos.filter((v) => v.date !== week), entry].sort((a, b) => b.date.localeCompare(a.date));
    await writeAllowed('src/data/videos.json', JSON.stringify(next, null, 2) + '\n');
    const files = guardWorkingTree();
    if (files.length) {
      git(['config', 'user.name', 'the-rank-bot']);
      git(['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);
      git(['add', '--', ...files]);
      git(['commit', '-m', `Add the ${longDate(week)} video to the videos page`]);
      git(['push', 'origin', main]);
      report.done('videos.json', 'updated and pushed');
      await deploy('Deploy (videos page)');
    } else {
      report.skip('videos.json', 'already up to date');
    }
  } catch (e) {
    report.fail('videos.json', e);
  }
}

/* ---------- 7. report ---------- */
if (pr) {
  await gh('POST', `/repos/{repo}/issues/${pr.number}/comments`, { body: `**Thursday publish**\n\n${report.markdown()}\n\n---\n_The Rank weekly automation_` }).catch(() => {});
}
if (report.failed.length) await failureIssue();
await report.jobSummary(`Thursday — week of ${week}`);

/* ================================================================== */

async function deploy(step) {
  try {
    await gh('POST', '/repos/{repo}/actions/workflows/deploy.yml/dispatches', { ref: main });
    report.done(step, 'deploy workflow started');
  } catch (e) {
    report.fail(step, e);
  }
}

async function failureIssue() {
  await openIssue(
    `Thursday publish: ${report.failed.length} step(s) failed — ${longDate(week)}`,
    `${report.markdown()}\n\nEach failed step can be retried by running **Actions → Weekly — Thursday publish → Run workflow** (it skips anything already done, apart from social posts: check Instagram first so you don't post twice).\n\n---\n_The Rank weekly automation_`,
    ['automation'],
  );
}

async function pasteIssue(data, body, pageUrl, why) {
  await openIssue(
    `Newsletter to send: ${data.title}`,
    `The newsletter wasn't sent automatically because ${why}.\n\nIt's live on the site at ${pageUrl}. To send it, create a post in Beehiiv and paste the text below (Beehiiv's editor accepts Markdown pasted as plain text, or copy from the live page).\n\n**Subject:** ${data.title}\n**Preview text:** ${data.summary}\n\n\`\`\`markdown\n${body.trim()}\n\`\`\`\n\n---\n_The Rank weekly automation_`,
    ['automation'],
  );
}

function emailHtml(data, body, pageUrl) {
  const abs = body.replace(/\]\(\//g, `](${SITE_URL}/`);
  const sources = (data.sources ?? []).map((s) => `<li><a href="${s.url}">${escapeHtml(s.title)}</a></li>`).join('');
  return `${marked.parse(abs)}
<hr>
<p><strong>Sources we checked this week</strong></p>
<ul>${sources}</ul>
<p>Read this issue on the web: <a href="${pageUrl}">${pageUrl}</a></p>
<p style="font-size:12px;color:#666">General information, not legal, tax or financial advice. Some links may be affiliate links: we may earn a commission at no cost to you. See ${SITE_URL}/affiliate-disclosure/</p>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

async function waitForUrl(url, minutes = 15) {
  const until = Date.now() + minutes * 60000;
  while (Date.now() < until) {
    try {
      const r = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
      if (r.ok) return;
    } catch {
      /* not live yet */
    }
    await sleep(30000);
  }
  throw new Error(`${url} wasn't live after ${minutes} minutes (did the deploy finish?)`);
}

async function graph(method, route, params) {
  const url = new URL(`${GRAPH}${route}`);
  const body = new URLSearchParams({ ...params, access_token: secret('IG_ACCESS_TOKEN') });
  const r = method === 'GET' ? await fetch(`${url}?${body}`) : await fetch(url, { method, body });
  const data = await r.json();
  if (!r.ok || data.error) throw new Error(`Instagram ${route}: ${data.error?.message ?? r.status}`);
  return data;
}

async function postReel(videoUrl, caption, coverUrl) {
  const user = secret('IG_USER_ID');
  const container = await graph('POST', `/${user}/media`, { media_type: 'REELS', video_url: videoUrl, caption, cover_url: coverUrl, share_to_feed: 'true' });
  for (let i = 0; i < 40; i++) {
    const s = await graph('GET', `/${container.id}`, { fields: 'status_code,status' });
    if (s.status_code === 'FINISHED') break;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error(`Instagram processing ${s.status_code}: ${s.status ?? ''}`);
    await sleep(15000);
  }
  const published = await graph('POST', `/${user}/media_publish`, { creation_id: container.id });
  const info = await graph('GET', `/${published.id}`, { fields: 'permalink' });
  return info.permalink ?? '';
}

async function tiktokToken() {
  if (secret('TIKTOK_CLIENT_KEY') && secret('TIKTOK_CLIENT_SECRET') && secret('TIKTOK_REFRESH_TOKEN')) {
    const r = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: secret('TIKTOK_CLIENT_KEY'),
        client_secret: secret('TIKTOK_CLIENT_SECRET'),
        grant_type: 'refresh_token',
        refresh_token: secret('TIKTOK_REFRESH_TOKEN'),
      }),
    });
    const data = await r.json();
    if (!r.ok || !data.access_token) throw new Error(`TikTok token refresh: ${data.error_description ?? data.error ?? r.status}`);
    return data.access_token;
  }
  return secret('TIKTOK_ACCESS_TOKEN');
}

async function tiktokDraft(file) {
  const token = await tiktokToken();
  const video = await fs.readFile(file);
  const size = video.length;
  const init = await fetch('https://open.tiktokapis.com/v2/post/publish/inbox/video/init/', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ source_info: { source: 'FILE_UPLOAD', video_size: size, chunk_size: size, total_chunk_count: 1 } }),
  });
  const data = await init.json();
  if (!init.ok || data.error?.code !== 'ok') throw new Error(`TikTok init: ${data.error?.message ?? init.status}`);
  const up = await fetch(data.data.upload_url, {
    method: 'PUT',
    headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(size), 'Content-Range': `bytes 0-${size - 1}/${size}` },
    body: video,
  });
  if (!up.ok) throw new Error(`TikTok upload ${up.status}`);
  return data.data.publish_id;
}
