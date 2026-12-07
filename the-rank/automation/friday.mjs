#!/usr/bin/env node
/**
 * FRIDAY 17:00 UK — weekly report issue.
 *
 * What went out this week, what's queued, which guides need re-checking
 * (lastChecked over 60 days), open holds and failures, and Claude API usage and cost.
 * Without GITHUB_TOKEN (running locally) the report is printed instead.
 */
import path from 'node:path';
import fs from 'node:fs/promises';
import {
  ROOT,
  USAGE_FILE,
  Report,
  gh,
  githubAvailable,
  openIssue,
  readCollection,
  readJson,
  stubQueue,
  isoDay,
  londonToday,
  mondayOf,
  addDays,
  longDate,
  daysBetween,
  log,
} from './lib.mjs';

const today = londonToday();
const week = mondayOf(today);
const weekEnd = addDays(week, 6);
const STALE_DAYS = Number(process.env.STALE_DAYS || 60);
// Prices per million tokens and per 1,000 searches. Check the Claude pricing page and override if they change.
const PRICE_IN = Number(process.env.PRICE_INPUT_PER_M || 4);
const PRICE_OUT = Number(process.env.PRICE_OUTPUT_PER_M || 20);
const PRICE_CACHE_READ = Number(process.env.PRICE_CACHE_READ_PER_M || 0.2);
const PRICE_CACHE_WRITE = Number(process.env.PRICE_CACHE_WRITE_PER_M || 5);
const PRICE_SEARCH = Number(process.env.PRICE_SEARCH_PER_K || 10);

const report = new Report('friday');
const sections = [];

/* ---------- what went out ---------- */
const guides = await readCollection(path.join(ROOT, 'src/content/guides'));
const issues = await readCollection(path.join(ROOT, 'src/content/newsletter'));
const videos = await readJson('src/data/videos.json', []);
const inWeek = (d) => d >= week && d <= weekEnd;

const publishedThisWeek = guides.filter((g) => !g.data?.draft && inWeek(isoDay(g.data.publishedAt)));
const refreshedThisWeek = guides.filter((g) => !g.data?.draft && !inWeek(isoDay(g.data.publishedAt)) && inWeek(isoDay(g.data.lastChecked)));
const issueThisWeek = issues.filter((i) => inWeek(isoDay(i.data?.date)));
const videoThisWeek = videos.filter((v) => inWeek(v.date));

let merged = [];
let holds = [];
let failures = [];
if (githubAvailable()) {
  const closed = await gh('GET', '/repos/{repo}/pulls?state=closed&sort=updated&direction=desc&per_page=30');
  merged = closed.filter((p) => p.merged_at && p.merged_at.slice(0, 10) >= week);
  const open = await gh('GET', '/repos/{repo}/pulls?state=open&per_page=50');
  holds = open.filter((p) => p.labels.some((l) => l.name === 'hold'));
  failures = (await gh('GET', '/repos/{repo}/issues?state=open&labels=automation&per_page=30')).filter((i) => !i.pull_request);
}

const link = (g) => `[${g.data.title}](/guides/${g.id}/)`;
sections.push(
  [
    `### What went out (w/c ${longDate(week)})`,
    `- **New guides:** ${publishedThisWeek.map(link).join(', ') || 'none'}`,
    `- **Refreshed guides:** ${refreshedThisWeek.map(link).join(', ') || 'none'}`,
    `- **Newsletter:** ${issueThisWeek.map((i) => `issue ${i.data.issue}, "${i.data.title}"`).join(', ') || 'none'}`,
    `- **Video:** ${videoThisWeek.map((v) => `${v.title}${v.instagramUrl ? ` ([Instagram](${v.instagramUrl}))` : ''}`).join(', ') || 'none'}`,
    `- **Merged PRs:** ${merged.map((p) => `#${p.number} ${p.title}`).join(', ') || (githubAvailable() ? 'none' : '(GitHub not available locally)')}`,
  ].join('\n'),
);

/* ---------- needs attention ---------- */
const attention = [...holds.map((p) => `- On hold: #${p.number} ${p.title}`), ...failures.map((i) => `- Open automation issue: #${i.number} ${i.title}`)];
sections.push(`### Needs you\n${attention.join('\n') || '- Nothing.'}`);

/* ---------- queue ---------- */
const queue = stubQueue(guides);
sections.push(`### Queue\n${queue.length} draft guides waiting. Next up: ${queue.slice(0, 5).map((g) => `\`${g.id}\``).join(', ') || 'none'}.`);

/* ---------- stale ---------- */
const stale = guides
  .filter((g) => !g.data?.draft)
  .map((g) => ({ g, age: daysBetween(isoDay(g.data.lastChecked), today) }))
  .filter((x) => x.age > STALE_DAYS)
  .sort((a, b) => b.age - a.age);
const staleLines = stale.map((x) => `- ${link(x.g)}: last checked ${longDate(isoDay(x.g.data.lastChecked))} (${x.age} days)`);
sections.push(
  `### Guides not checked for ${STALE_DAYS}+ days\n` +
    (staleLines.join('\n') || `- None. Every published guide was checked in the last ${STALE_DAYS} days.`) +
    (stale.length ? '\n\nMonday refreshes the oldest one each week. To do one sooner, re-check it yourself and update `lastChecked`.' : ''),
);

/* ---------- usage ---------- */
const rows = (await fs.readFile(USAGE_FILE, 'utf8').catch(() => ''))
  .split('\n')
  .filter(Boolean)
  .map((l) => {
    try {
      return JSON.parse(l);
    } catch {
      return null;
    }
  })
  .filter(Boolean);
const sum = (list) => {
  const t = { calls: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, webSearches: 0 };
  for (const r of list) {
    t.calls += 1;
    t.input += r.input ?? 0;
    t.output += r.output ?? 0;
    t.cacheRead += r.cacheRead ?? 0;
    t.cacheWrite += r.cacheWrite ?? 0;
    t.webSearches += r.webSearches ?? 0;
  }
  t.cost = (t.input * PRICE_IN + t.output * PRICE_OUT + t.cacheRead * PRICE_CACHE_READ + t.cacheWrite * PRICE_CACHE_WRITE) / 1e6 + (t.webSearches * PRICE_SEARCH) / 1000;
  return t;
};
const fmt = (t) => `${t.calls} calls, ${t.input.toLocaleString('en-GB')} in / ${t.output.toLocaleString('en-GB')} out tokens, ${t.webSearches} searches, about $${t.cost.toFixed(2)}`;
const lastWeek = sum(rows.filter((r) => String(r.ts).slice(0, 10) >= addDays(today, -7)));
const month = sum(rows.filter((r) => String(r.ts).slice(0, 7) === today.slice(0, 7)));
sections.push(
  [
    '### Claude API usage',
    `- Last 7 days: ${fmt(lastWeek)}`,
    `- This month: ${fmt(month)}`,
    '',
    `Estimated at $${PRICE_IN} / $${PRICE_OUT} per million input / output tokens and $${PRICE_SEARCH} per 1,000 searches. Usage from a PR that wasn't merged isn't counted. The Claude Console has the real bill.`,
  ].join('\n'),
);

const body = `${sections.join('\n\n')}\n\n---\n_The Rank weekly automation. Paths are relative to https://therank.uk._`;
const title = `Weekly report — w/c ${longDate(week)}`;
if (githubAvailable()) {
  await openIssue(title, body, ['weekly-report']);
  report.done('Weekly report', 'issue opened');
} else {
  report.skipMissing('Weekly report issue', 'GITHUB_TOKEN');
  log(`\n# ${title}\n\n${body}`);
}
await report.jobSummary('Friday report');
