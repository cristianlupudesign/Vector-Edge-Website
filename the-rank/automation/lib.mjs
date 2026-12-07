/**
 * Shared helpers for the weekly automation (Monday / Thursday / Friday).
 *
 * Safety rails live here, not in the day scripts:
 *  - writeAllowed(): automation may only write to an allowlist of content paths
 *  - guardWorkingTree(): before anything is committed, every change is checked
 *    against the same allowlist and deletions are refused
 *  - claude(): every call has a max_tokens cap, the whole run has a token budget,
 *    and usage is appended to automation/usage.jsonl
 *  - every step that needs a secret checks for it and skips with a clear message
 */
import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { findStyleProblems } from '../scripts/lib/style-rules.mjs';
import { readCollection, splitFrontMatter, isoDay, isHttps } from '../scripts/lib/content.mjs';

export { findStyleProblems, readCollection, splitFrontMatter, isoDay, isHttps };

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_DIR = path.join(ROOT, 'automation', 'out');
export const USAGE_FILE = path.join(ROOT, 'automation', 'usage.jsonl');
export const SITE_URL = (process.env.SITE_URL || 'https://therank.uk').replace(/\/$/, '');

export const log = (...a) => console.log(...a);

/* ------------------------------------------------------------------ */
/* Dates (always Europe/London)                                        */
/* ------------------------------------------------------------------ */

export function londonToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export function addDays(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Monday of the week containing `iso` (YYYY-MM-DD). */
export function mondayOf(iso) {
  const day = new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(iso, day === 0 ? -6 : 1 - day);
}

export function longDate(iso) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00Z`));
}

export function daysBetween(a, b) {
  return Math.round((new Date(`${b}T12:00:00Z`) - new Date(`${a}T12:00:00Z`)) / 86400000);
}

/* ------------------------------------------------------------------ */
/* Secrets and step reporting                                          */
/* ------------------------------------------------------------------ */

/** Numeric setting from env; empty or missing means the default (0 is a valid value). */
export function envNum(name, fallback) {
  const v = process.env[name];
  return v === undefined || v.trim() === '' || Number.isNaN(Number(v)) ? fallback : Number(v);
}

export function secret(name) {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : '';
}

/**
 * Collects what each step did so the PR body / issue / job summary can say so.
 * status: done | skipped | failed | warn
 */
export class Report {
  constructor(name) {
    this.name = name;
    this.steps = [];
  }
  add(step, status, detail = '') {
    this.steps.push({ step, status, detail });
    const icon = { done: '✔', skipped: '–', failed: '✖', warn: '!' }[status] ?? '·';
    log(`${icon} ${step}${detail ? ` — ${detail}` : ''}`);
  }
  done(step, detail) {
    this.add(step, 'done', detail);
  }
  skip(step, detail) {
    this.add(step, 'skipped', detail);
  }
  /** Standard message when a secret is missing. */
  skipMissing(step, ...names) {
    this.add(step, 'skipped', `${names.join(' / ')} not set, so this step was skipped`);
  }
  fail(step, error) {
    this.add(step, 'failed', error instanceof Error ? error.message : String(error));
  }
  warn(step, detail) {
    this.add(step, 'warn', detail);
  }
  get failed() {
    return this.steps.filter((s) => s.status === 'failed');
  }
  markdown() {
    const icon = { done: '✅', skipped: '⏭️', failed: '❌', warn: '⚠️' };
    return this.steps.map((s) => `- ${icon[s.status] ?? ''} **${s.step}**${s.detail ? ` — ${s.detail}` : ''}`).join('\n');
  }
  async jobSummary(title) {
    if (!process.env.GITHUB_STEP_SUMMARY) return;
    await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, `## ${title}\n\n${this.markdown()}\n\n`);
  }
}

/* ------------------------------------------------------------------ */
/* Write allowlist and working-tree guard                              */
/* ------------------------------------------------------------------ */

/** The only paths the automation may create or change. Everything else is read-only to it. */
export const ALLOWED_PATHS = [
  /^src\/content\/guides\/[a-z0-9-]+\.md$/,
  /^src\/content\/weeks\/\d{4}-\d{2}-\d{2}\.md$/,
  /^src\/content\/newsletter\/\d{4}-\d{2}-\d{2}\.md$/,
  /^video\/scripts\/\d{4}-\d{2}-\d{2}\.json$/,
  /^public\/videos\/\d{4}-\d{2}-\d{2}(-cover)?\.(mp4|jpg)$/,
  /^src\/data\/videos\.json$/,
  /^automation\/usage\.jsonl$/,
];

/** Named here so the refusal message is explicit. These are also outside ALLOWED_PATHS. */
export const PROTECTED_PATHS = [
  'src/data/affiliates.json',
  'src/data/house-ads.json',
  'src/data/sponsors.json',
  'src/data/kit.json',
  'src/config.ts',
  'src/pages/privacy.astro',
  'src/pages/terms.astro',
  'src/pages/affiliate-disclosure.astro',
  'astro.config.mjs',
  'package.json',
  '.github/',
  'automation/',
  'scripts/',
];

export const relPath = (abs) => path.relative(ROOT, abs).split(path.sep).join('/');
export const isAllowed = (rel) => ALLOWED_PATHS.some((re) => re.test(rel));

/** Write a file, but only inside the allowlist. Never deletes. */
export async function writeAllowed(rel, content) {
  if (!isAllowed(rel)) throw new Error(`Refusing to write ${rel}: not on the automation allowlist`);
  const abs = path.join(ROOT, rel);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, content);
  return abs;
}

export function git(args, opts = {}) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
}

/**
 * List every change in the working tree (relative to this project folder) and refuse
 * anything outside the allowlist, any deletion, and any shrinking of videos.json.
 * Returns the list of changed files.
 */
export function guardWorkingTree() {
  const tracked = git(['diff', '--name-status', '--relative', 'HEAD'])
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [status, ...rest] = l.split('\t');
      return { status: status[0], file: rest.at(-1) };
    });
  const untracked = git(['ls-files', '--others', '--exclude-standard'])
    .split('\n')
    .filter(Boolean)
    .map((file) => ({ status: 'A', file }));
  const changes = [...tracked, ...untracked];
  const problems = [];
  for (const c of changes) {
    if (c.status === 'D') problems.push(`${c.file}: deleted (the automation never deletes content)`);
    else if (c.status === 'R') problems.push(`${c.file}: renamed (not allowed)`);
    else if (!isAllowed(c.file)) {
      const named = PROTECTED_PATHS.find((p) => c.file === p || (p.endsWith('/') && c.file.startsWith(p)));
      problems.push(`${c.file}: ${named ? 'protected file' : 'outside the automation allowlist'}`);
    }
  }
  const videos = changes.find((c) => c.file === 'src/data/videos.json' && c.status === 'M');
  if (videos) {
    try {
      const before = JSON.parse(git(['show', 'HEAD:./src/data/videos.json']));
      const after = JSON.parse(readFileSyncSafe('src/data/videos.json'));
      if (after.length < before.length) problems.push('src/data/videos.json: entries removed');
    } catch (e) {
      problems.push(`src/data/videos.json: could not compare (${e.message})`);
    }
  }
  for (const c of changes.filter((x) => /^src\/content\/guides\/.+\.md$/.test(x.file))) {
    const now = readFileSyncSafe(c.file);
    if (/tested:\s*true/.test(now)) problems.push(`${c.file}: contains "tested: true"`);
  }
  if (problems.length) {
    const err = new Error(`Safety check failed:\n- ${problems.join('\n- ')}`);
    err.problems = problems;
    throw err;
  }
  return changes.map((c) => c.file);
}

function readFileSyncSafe(rel) {
  return readFileSync(path.join(ROOT, rel), 'utf8');
}

/* ------------------------------------------------------------------ */
/* Claude                                                               */
/* ------------------------------------------------------------------ */

export const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';
const RUN_TOKEN_BUDGET = Number(process.env.MAX_RUN_TOKENS || 1_500_000);
const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, webSearches: 0, calls: 0 };
export const runUsage = () => ({ ...usage, total: usage.input + usage.output + usage.cacheRead + usage.cacheWrite });

export class BudgetError extends Error {}

let client;
let fallbacksOn = process.env.CLAUDE_FALLBACKS !== 'off';

async function logUsage(entry) {
  if (process.env.AUTOMATION_NO_USAGE_LOG) return;
  await fs.appendFile(USAGE_FILE, JSON.stringify(entry) + '\n');
}

/**
 * One Claude request, with optional server-side web search.
 *
 * @param {object} o
 * @param {string} o.run        e.g. "monday"
 * @param {string} o.label      e.g. "research-week"
 * @param {string} o.system     system prompt (cached)
 * @param {string} o.prompt     user message
 * @param {number} [o.maxTokens]  per-response cap
 * @param {number} [o.webSearches] max web searches (0 = no web search tool)
 * @param {'low'|'medium'|'high'|'xhigh'|'max'} [o.effort]
 * @returns {Promise<{ text: string, seenUrls: Set<string>, stop: string }>}
 */
export async function claude({ run, label, system, prompt, maxTokens = 16000, webSearches = 0, effort = 'high' }) {
  if (!secret('ANTHROPIC_API_KEY')) throw new Error('ANTHROPIC_API_KEY not set');
  if (runUsage().total >= RUN_TOKEN_BUDGET) throw new BudgetError(`Token budget for this run (${RUN_TOKEN_BUDGET}) is used up; skipping ${label}`);
  client ??= new Anthropic({ maxRetries: 3, timeout: 15 * 60 * 1000 });

  const tools = webSearches
    ? [
        {
          type: 'web_search_20260318',
          name: 'web_search',
          max_uses: webSearches,
          user_location: { type: 'approximate', city: 'London', country: 'GB', timezone: 'Europe/London' },
        },
      ]
    : undefined;

  const messages = [{ role: 'user', content: prompt }];
  const seenUrls = new Set();
  let text = '';
  let container;
  let final;

  for (let attempt = 0; attempt < 6; attempt++) {
    if (attempt > 0 && runUsage().total >= RUN_TOKEN_BUDGET) throw new BudgetError(`Token budget used up while ${label} was paused`);
    const params = {
      model: MODEL,
      max_tokens: maxTokens,
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages,
      output_config: { effort },
      ...(tools ? { tools } : {}),
      ...(container ? { container } : {}),
      ...(fallbacksOn ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
    };
    let msg;
    try {
      msg = await client.beta.messages.stream(params).finalMessage();
    } catch (e) {
      if (fallbacksOn && e instanceof Anthropic.BadRequestError && /fallback/i.test(e.message)) {
        log(`  (server-side fallbacks not accepted here, retrying without: ${e.message})`);
        fallbacksOn = false;
        attempt--;
        continue;
      }
      throw e;
    }

    const u = msg.usage ?? {};
    const entry = {
      ts: new Date().toISOString(),
      run,
      label,
      model: msg.model ?? MODEL,
      input: u.input_tokens ?? 0,
      output: u.output_tokens ?? 0,
      cacheRead: u.cache_read_input_tokens ?? 0,
      cacheWrite: u.cache_creation_input_tokens ?? 0,
      webSearches: u.server_tool_use?.web_search_requests ?? 0,
      stop: msg.stop_reason,
    };
    usage.input += entry.input;
    usage.output += entry.output;
    usage.cacheRead += entry.cacheRead;
    usage.cacheWrite += entry.cacheWrite;
    usage.webSearches += entry.webSearches;
    usage.calls += 1;
    await logUsage(entry);

    for (const block of msg.content) {
      if (block.type === 'text') text += block.text;
      if (block.type === 'web_search_tool_result' && Array.isArray(block.content)) {
        for (const r of block.content) if (r.url) seenUrls.add(r.url);
      }
    }
    if (msg.container?.id) container = msg.container.id;
    final = msg;
    if (msg.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: msg.content });
  }

  if (final.stop_reason === 'pause_turn') throw new Error(`${label}: still paused after 5 resumes`);
  if (final.stop_reason === 'refusal') throw new Error(`${label}: Claude declined (${final.stop_details?.category ?? 'no category'})`);
  if (final.stop_reason === 'max_tokens') throw new Error(`${label}: reply hit the ${maxTokens}-token cap and was cut off`);
  return { text, seenUrls, stop: final.stop_reason };
}

/** Pull the last fenced block of the given language out of a reply. */
export function fenced(text, lang) {
  const re = new RegExp('```' + lang + '\\s*\\n([\\s\\S]*?)\\n```', 'g');
  const all = [...text.matchAll(re)];
  return all.length ? all.at(-1)[1] : null;
}

export function extractJson(text) {
  const block = fenced(text, 'json');
  const raw = block ?? text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error(`Reply was not valid JSON (${e.message})`);
  }
}

export async function houseRules() {
  const style = await fs.readFile(path.join(ROOT, 'automation/style-guide.md'), 'utf8');
  const schema = await fs.readFile(path.join(ROOT, 'docs/content-schema.md'), 'utf8');
  return [
    'You write for The Rank (therank.uk), a weekly guide for London PCO (private hire) drivers.',
    'Follow the house style guide and content schema below exactly. They override anything else.',
    'Today in London is ' + londonToday() + '.',
    '',
    '<style_guide>',
    style,
    '</style_guide>',
    '',
    '<content_schema>',
    schema,
    '</content_schema>',
  ].join('\n');
}

/* ------------------------------------------------------------------ */
/* Source checks                                                        */
/* ------------------------------------------------------------------ */

/** Does the URL open? Many sites block bots, so this only feeds a warning list for the reviewer. */
export async function urlOpens(url) {
  try {
    const r = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10000), headers: { 'User-Agent': 'TheRankBot/1.0 (+https://therank.uk/about/)' } });
    return r.status < 400;
  } catch {
    return false;
  }
}

/**
 * Keep an item only if its source URL was seen in this run's web searches (or given to Claude
 * from an API), or at least opens. Returns { keep, verified }.
 */
export async function checkSource(url, seenUrls) {
  if (!isHttps(url)) return { keep: false, verified: false };
  const norm = (u) => u.replace(/[#?].*$/, '').replace(/\/$/, '');
  const seen = [...seenUrls].some((s) => norm(s) === norm(url));
  if (seen) return { keep: true, verified: true };
  const opens = await urlOpens(url);
  return { keep: opens, verified: opens };
}

/* ------------------------------------------------------------------ */
/* GitHub REST (no GraphQL)                                             */
/* ------------------------------------------------------------------ */

export function githubAvailable() {
  return Boolean(secret('GITHUB_TOKEN') && process.env.GITHUB_REPOSITORY);
}

export async function gh(method, route, body) {
  const url = `https://api.github.com${route.replace('{repo}', process.env.GITHUB_REPOSITORY)}`;
  const r = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${secret('GITHUB_TOKEN')}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  const data = text ? JSON.parse(text) : null;
  if (!r.ok) throw new Error(`GitHub ${method} ${route} → ${r.status}: ${data?.message ?? text}`);
  return data;
}

export async function openIssue(title, body, labels = ['automation']) {
  if (!githubAvailable()) {
    log(`(no GITHUB_TOKEN: would open issue "${title}")\n${body}`);
    return null;
  }
  await ensureLabels(labels);
  const issue = await gh('POST', '/repos/{repo}/issues', { title, body, labels });
  log(`Opened issue #${issue.number}: ${issue.html_url}`);
  return issue;
}

const LABEL_COLOURS = { automation: 'ffb400', hold: 'd73a4a', 'weekly-content': '3dd6d0', 'weekly-report': '8a8f98' };
export async function ensureLabels(names) {
  for (const name of names) {
    try {
      await gh('GET', `/repos/{repo}/labels/${encodeURIComponent(name)}`);
    } catch {
      await gh('POST', '/repos/{repo}/labels', { name, color: LABEL_COLOURS[name] ?? 'cccccc' }).catch(() => {});
    }
  }
}

/* ------------------------------------------------------------------ */
/* Misc                                                                 */
/* ------------------------------------------------------------------ */

export async function readJson(rel, fallback) {
  try {
    return JSON.parse(await fs.readFile(path.join(ROOT, rel), 'utf8'));
  } catch {
    return fallback;
  }
}

export async function writeOut(name, data) {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(path.join(OUT_DIR, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2));
}

export const exists = (rel) => existsSync(path.join(ROOT, rel));

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Guides ordered for the queue: drafts with the most published related guides first. */
export function stubQueue(guides) {
  const published = new Set(guides.filter((g) => !g.data?.draft).map((g) => g.id));
  return guides
    .filter((g) => g.data?.draft)
    .map((g) => ({ g, score: (g.data.related ?? []).filter((s) => published.has(s)).length }))
    .sort((a, b) => b.score - a.score || a.g.id.localeCompare(b.g.id))
    .map((x) => x.g);
}

export function wordCount(md) {
  return md.replace(/<!--[\s\S]*?-->/g, ' ').split(/\s+/).filter(Boolean).length;
}
