#!/usr/bin/env node
/**
 * MONDAY, after monday.mjs, the video render and the build checks.
 *
 *  1. Copies the rendered video and cover into public/videos/ (if the render worked)
 *  2. Runs the safety guard: only allowlisted files changed, nothing deleted
 *  3. Commits to weekly/<monday>, pushes, and opens (or updates) the PR
 *     "Weekly content — <date>" — the review queue. Adds the `hold` label if the build failed.
 *
 * Env: GITHUB_TOKEN, GITHUB_REPOSITORY (set by Actions), BUILD_OK=true|false, ARTIFACT_URL (optional)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT, OUT_DIR, Report, gh, git, guardWorkingTree, githubAvailable, openIssue, ensureLabels, exists, longDate, log } from './lib.mjs';

const report = new Report('monday-pr');
const run = JSON.parse(await fs.readFile(path.join(OUT_DIR, 'monday.json'), 'utf8').catch(() => 'null'));
if (!run) {
  log('No automation/out/monday.json — run automation/monday.mjs first.');
  process.exit(0);
}
const { week } = run;
const buildOk = process.env.BUILD_OK === 'true';

/* ---------- 1. video files ---------- */
const mp4 = path.join(ROOT, 'video', 'out', week, `the-rank-${week}.mp4`);
const cover = path.join(ROOT, 'video', 'out', week, 'cover.png');
if (exists(path.relative(ROOT, mp4))) {
  await fs.mkdir(path.join(ROOT, 'public', 'videos'), { recursive: true });
  await fs.copyFile(mp4, path.join(ROOT, 'public', 'videos', `${week}.mp4`));
  if (exists(path.relative(ROOT, cover))) {
    await sharp(cover).resize(1080, 1920, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(ROOT, 'public', 'videos', `${week}-cover.jpg`));
  }
  report.done('Video files', `public/videos/${week}.mp4 and cover`);
} else {
  report.skip('Video files', 'no rendered video (render skipped or failed); the PR has no video');
}

/* ---------- 2. safety guard ---------- */
let files;
try {
  files = guardWorkingTree();
} catch (e) {
  report.fail('Safety check', e);
  await openIssue(`Weekly content — ${longDate(week)}: safety check stopped the PR`, `The Monday run changed files it isn't allowed to touch, so nothing was committed.\n\n${e.message}\n\nNo action is needed unless this keeps happening.`, ['automation']);
  process.exit(1);
}
if (!files.length) {
  report.skip('Pull request', 'nothing changed this week');
  await report.jobSummary('Monday PR');
  process.exit(0);
}
report.done('Safety check', `${files.length} files, all on the allowlist, nothing deleted`);

/* ---------- 3. commit, push, PR ---------- */
const branch = `weekly/${week}`;
const title = `Weekly content — ${longDate(week)}`;
const body = prBody();
await fs.writeFile(path.join(OUT_DIR, 'pr-body.md'), body);

if (!githubAvailable()) {
  log(`\n(no GITHUB_TOKEN: not committing). PR body written to automation/out/pr-body.md. Files:\n- ${files.join('\n- ')}`);
  process.exit(0);
}

git(['config', 'user.name', 'the-rank-bot']);
git(['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);
git(['checkout', '-B', branch]);
git(['add', '--', ...files]);
git(['commit', '-m', `${title}\n\nResearched and written by the weekly automation. Review before Thursday.`]);
git(['push', '--force', '-u', 'origin', branch]);

const [owner] = process.env.GITHUB_REPOSITORY.split('/');
const existing = await gh('GET', `/repos/{repo}/pulls?state=open&head=${owner}:${encodeURIComponent(branch)}`);
let pr;
if (existing.length) {
  pr = await gh('PATCH', `/repos/{repo}/pulls/${existing[0].number}`, { title, body });
} else {
  const base = (await gh('GET', '/repos/{repo}')).default_branch;
  pr = await gh('POST', '/repos/{repo}/pulls', { title, head: branch, base, body, maintainer_can_modify: true });
}
const labels = ['weekly-content', ...(buildOk ? [] : ['hold'])];
await ensureLabels(labels);
await gh('POST', `/repos/{repo}/issues/${pr.number}/labels`, { labels });
log(`PR #${pr.number}: ${pr.html_url}`);
report.done('Pull request', `#${pr.number}${buildOk ? '' : ' (held: the build failed)'}`);
await report.jobSummary('Monday PR');

function prBody() {
  const icon = { done: '✅', skipped: '⏭️', failed: '❌', warn: '⚠️' };
  const steps = [...run.steps, ...report.steps].map((s) => `- ${icon[s.status] ?? ''} **${s.step}**${s.detail ? ` — ${s.detail}` : ''}`).join('\n');
  const facts = run.facts.map((f) => `- ${f.text} — <${f.source}>`).join('\n');
  const guides = run.guides
    .map((g) => `- **${g.title}** (\`${g.slug}\`, ${g.mode === 'new' ? 'new' : 'refreshed'}, ${g.words} words) — preview after merge at /guides/${g.slug}/`)
    .join('\n');
  const u = run.usage ?? {};
  return `**Review queue for the week of ${longDate(week)}.** This merges automatically on Thursday at 08:00 UK unless it has the \`hold\` label. Edit anything on this branch before then.

${buildOk ? '' : '> ⚠️ **The build or checks failed on this branch, so it is on hold.** Fix it (see the workflow log), then remove the `hold` label.\n'}
### What ran
${steps}

### Files
${files.map((f) => `- \`${f}\``).join('\n')}

### Guides
${guides || '_None this week._'}

### Every fact and its source
Check anything that looks off. Items that failed the source checks were left out (listed below).

<details><summary>${run.facts.length} facts</summary>

${facts || '_None._'}

</details>

${run.dropped.length ? `### Left out (couldn't confirm)\n${run.dropped.map((d) => `- ${d}`).join('\n')}\n` : ''}
${run.unverified.length ? `### Please double-check\nThese sources weren't in this run's search results and didn't open for the bot. They may be fine (some sites block bots), but look before merging.\n${[...new Set(run.unverified)].map((u) => `- ${u}`).join('\n')}\n` : ''}
### Video
${exists(`public/videos/${week}.mp4`) ? `Rendered and added as \`public/videos/${week}.mp4\`.${process.env.ARTIFACT_URL ? ` Download to watch: ${process.env.ARTIFACT_URL}` : ''}` : 'No video this week (see the steps above).'}

### Newsletter preview
<details><summary>Show the issue as it will be sent</summary>

\`\`\`markdown
${run.newsletterPreview || '(no newsletter this week)'}
\`\`\`

</details>

### Claude API usage
${u.calls ?? 0} calls · ${(u.input ?? 0).toLocaleString('en-GB')} input + ${(u.output ?? 0).toLocaleString('en-GB')} output tokens · ${u.webSearches ?? 0} web searches

---
_Opened by the weekly automation. It can't edit affiliate links, house ads, config or legal pages, can't delete content, and never marks kit as tested._`;
}
