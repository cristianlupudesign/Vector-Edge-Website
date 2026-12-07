#!/usr/bin/env node
/**
 * Content rules that the Zod schemas can't express on their own.
 * Runs as part of `npm run check`. Errors fail the build; warnings don't.
 *
 *  - every published guide has 1+ sources (https), a lastChecked date not in the future,
 *    and 3+ related slugs that exist (published ones are what count towards the 3)
 *  - affiliates in a guide exist in affiliates.json
 *  - every hotspot, closure and change in a week has an https source
 *  - newsletter issues have sources and unique issue numbers
 *  - kit: `tested: true` only with `testedBy` and `testedOn` (marked by hand, never by automation)
 *  - affiliates: an active partner needs an https url and approved copy
 *  - house ads: never for licensed PHV wraps or graphics
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCollection, isoDay, isHttps } from './lib/content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = (f) => path.relative(root, f);
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const today = new Date().toISOString().slice(0, 10);
const readJson = async (p) => JSON.parse(await fs.readFile(path.join(root, p), 'utf8'));

const affiliates = await readJson('src/data/affiliates.json');
const affiliateIds = new Set(affiliates.map((a) => a.id));

/* ---------- guides ---------- */
const guides = await readCollection(path.join(root, 'src/content/guides'));
const published = new Set(guides.filter((g) => g.data && !g.data.draft).map((g) => g.id));
const allSlugs = new Set(guides.map((g) => g.id));

for (const g of guides) {
  const w = rel(g.file);
  const d = g.data;
  if (!d) {
    err(w, 'no front matter');
    continue;
  }
  for (const slug of d.related ?? []) {
    if (!allSlugs.has(slug)) err(w, `related slug "${slug}" does not exist`);
    if (slug === g.id) err(w, 'lists itself as related');
  }
  for (const id of d.affiliates ?? []) if (!affiliateIds.has(id)) err(w, `unknown affiliate id "${id}"`);
  if (d.draft) continue;

  const sources = d.sources ?? [];
  if (!sources.length) err(w, 'published guide has no sources');
  for (const s of sources) if (!isHttps(s?.url)) err(w, `source "${s?.title}" needs an https url`);
  const checked = isoDay(d.lastChecked);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checked)) err(w, 'lastChecked missing');
  else if (checked > today) err(w, `lastChecked ${checked} is in the future`);
  const liveRelated = (d.related ?? []).filter((s) => published.has(s));
  if ((d.related ?? []).length < 3) err(w, `needs 3+ related slugs (has ${(d.related ?? []).length})`);
  if (liveRelated.length < 3) warn(w, `only ${liveRelated.length} related guides are published; the page tops up from the same category`);
  if (['insurance', 'money-tax', 'rules-pcns'].includes(d.category) && !d.generalInfoNote)
    err(w, `category ${d.category} must set generalInfoNote: true`);
  const words = g.body.split(/\s+/).filter(Boolean).length;
  if (words < 400) warn(w, `body is short (${words} words)`);
}

/* ---------- weeks ---------- */
for (const wk of await readCollection(path.join(root, 'src/content/weeks'))) {
  const w = rel(wk.file);
  const d = wk.data ?? {};
  if (isoDay(d.weekOf) !== wk.id) err(w, `weekOf ${isoDay(d.weekOf)} doesn't match the file name`);
  else if (new Date(`${wk.id}T12:00:00Z`).getUTCDay() !== 1) err(w, 'weekOf must be a Monday');
  for (const [kind, list] of [['hotspot', d.hotspots], ['closure', d.closures], ['change', d.changes]]) {
    for (const item of list ?? []) {
      if (!isHttps(item.source)) err(w, `${kind} "${item.name ?? item.road ?? item.title}" needs an https source`);
    }
  }
}

/* ---------- newsletter ---------- */
const issues = new Map();
for (const n of await readCollection(path.join(root, 'src/content/newsletter'))) {
  const w = rel(n.file);
  const d = n.data ?? {};
  if (issues.has(d.issue)) err(w, `issue number ${d.issue} also used by ${issues.get(d.issue)}`);
  issues.set(d.issue, n.id);
  if (!d.draft && !(d.sources ?? []).length) err(w, 'published issue has no sources');
  for (const s of d.sources ?? []) if (!isHttps(s?.url)) err(w, `source "${s?.title}" needs an https url`);
}

/* ---------- kit ---------- */
for (const item of await readJson('src/data/kit.json')) {
  if (item.tested === true && !(item.testedBy && item.testedOn))
    err('src/data/kit.json', `"${item.id}" is tested: true without testedBy and testedOn (mark by hand after a real test)`);
}

/* ---------- affiliates ---------- */
for (const a of affiliates) {
  if (a.active && !isHttps(a.url)) err('src/data/affiliates.json', `"${a.id}" is active but has no https url`);
  if (a.active && !String(a.approvedCopy ?? '').trim()) err('src/data/affiliates.json', `"${a.id}" is active but has no approvedCopy`);
}

/* ---------- house ads ---------- */
const houseAds = await readJson('src/data/house-ads.json');
for (const h of houseAds) {
  const text = `${h.headline} ${h.body} ${h.cta}`.toLowerCase();
  if (/\b(phv|pco|private hire|minicab|uber|bolt)\b.*\b(wrap|wraps|graphics|livery|signage)\b|\b(wrap|wraps|livery)\b/.test(text))
    err('src/data/house-ads.json', `"${h.id}" looks like it advertises PHV wraps or graphics`);
  if (!isHttps(h.url)) err('src/data/house-ads.json', `"${h.id}" needs an https url`);
}

for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
if (errors.length) {
  console.error(`\ncheck-content: ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`check-content: ${published.size} published guides, ${guides.length - published.size} drafts — OK${warnings.length ? ` (${warnings.length} warnings)` : ''}.`);
