#!/usr/bin/env node
/**
 * MONDAY 06:00 UK — research and write. Never publishes anything.
 *
 *   node automation/monday.mjs                 # this week
 *   node automation/monday.mjs --week=2026-12-14
 *   node automation/monday.mjs --only=week,guides,newsletter,video
 *
 * Steps (each one skips cleanly and says why if a secret is missing or it fails):
 *  1. TfL road disruptions (TFL_APP_KEY)
 *  2. Research this week's hotspots, closures and rule changes → src/content/weeks/<monday>.md
 *  3. Write the next draft guide and refresh the most out-of-date guide
 *  4. Write this week's newsletter issue → src/content/newsletter/<monday>.md
 *  5. Write the video script → video/scripts/<monday>.json
 * Then the workflow renders the video, runs check/lint/build, and monday-pr.mjs opens the PR.
 *
 * Everything Claude writes is validated here before it touches the repo: sources must be https
 * and seen in this run's searches (or open), style rules must pass, and guides must keep every
 * section they had. Anything that fails is left out and listed in the PR.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import * as yaml from 'js-yaml';
import {
  ROOT,
  Report,
  secret,
  envNum,
  claude,
  BudgetError,
  houseRules,
  fenced,
  extractJson,
  checkSource,
  writeAllowed,
  writeOut,
  readCollection,
  splitFrontMatter,
  findStyleProblems,
  stubQueue,
  wordCount,
  isoDay,
  isHttps,
  londonToday,
  mondayOf,
  addDays,
  longDate,
  daysBetween,
  readJson,
  runUsage,
  exists,
  log,
} from './lib.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const today = londonToday();
const week = mondayOf(/^\d{4}-\d{2}-\d{2}$/.test(args.week ?? process.env.WEEK ?? '') ? (args.week ?? process.env.WEEK) : today);
const weekEnd = addDays(week, 6);
const only = args.only ? new Set(args.only.split(',')) : null;
const want = (s) => !only || only.has(s);
const GUIDES_NEW = envNum('GUIDES_NEW', 1);
const GUIDES_REFRESH = envNum('GUIDES_REFRESH', 1);
const REFRESH_AFTER_DAYS = Number(process.env.REFRESH_AFTER_DAYS || 45);

const report = new Report('monday');
const out = { week, today, files: [], facts: [], unverified: [], dropped: [], guides: [], newsletterPreview: '' };
const RUN = 'monday';

log(`The Rank — Monday run for week of ${week} (today ${today})\n`);

if (!secret('ANTHROPIC_API_KEY')) {
  report.skipMissing('Research and writing', 'ANTHROPIC_API_KEY');
  log('\nNothing to write without ANTHROPIC_API_KEY. Add it under Settings → Secrets and variables → Actions.');
  await finish();
  process.exit(0);
}

const system = await houseRules();
const LONDON = { minLat: 51.25, maxLat: 51.72, minLon: -0.56, maxLon: 0.34 };

/* ================================================================== */
/* 1. TfL                                                              */
/* ================================================================== */
let tfl = [];
if (want('week')) {
  if (!secret('TFL_APP_KEY')) {
    report.skipMissing('TfL road disruptions', 'TFL_APP_KEY');
  } else {
    try {
      tfl = await tflDisruptions();
      report.done('TfL road disruptions', `${tfl.length} serious or closure disruptions loaded`);
    } catch (e) {
      report.fail('TfL road disruptions', e);
    }
  }
}

/* ================================================================== */
/* 2. Week file                                                         */
/* ================================================================== */
let weekData = null;
const weekRel = `src/content/weeks/${week}.md`;
if (want('week')) {
  try {
    weekData = await researchWeek();
  } catch (e) {
    report.fail('This Week research', e);
  }
} else if (exists(weekRel)) {
  weekData = splitFrontMatter(await fs.readFile(path.join(ROOT, weekRel), 'utf8')).data;
}

/* ================================================================== */
/* 3. Guides                                                            */
/* ================================================================== */
if (want('guides')) {
  const guides = await readCollection(path.join(ROOT, 'src/content/guides'));
  const queue = stubQueue(guides).slice(0, GUIDES_NEW);
  const stale = guides
    .filter((g) => !g.data?.draft && daysBetween(isoDay(g.data.lastChecked), today) >= REFRESH_AFTER_DAYS)
    .sort((a, b) => isoDay(a.data.lastChecked).localeCompare(isoDay(b.data.lastChecked)))
    .slice(0, GUIDES_REFRESH);
  if (!queue.length) report.skip('New guide', 'no draft stubs left in the queue');
  if (!stale.length) report.skip('Guide refresh', `no published guide is older than ${REFRESH_AFTER_DAYS} days`);
  for (const g of queue) await writeGuide(g, guides, 'new');
  for (const g of stale) await writeGuide(g, guides, 'refresh');
}

/* ================================================================== */
/* 4. Newsletter                                                        */
/* ================================================================== */
if (want('newsletter')) {
  if (!weekData) report.skip('Newsletter', 'no checked week data to write from');
  else {
    try {
      await writeNewsletter();
    } catch (e) {
      report.fail('Newsletter', e);
    }
  }
}

/* ================================================================== */
/* 5. Video script                                                      */
/* ================================================================== */
if (want('video')) {
  if (!weekData) report.skip('Video script', 'no checked week data to write from');
  else {
    try {
      await writeVideoScript();
    } catch (e) {
      report.fail('Video script', e);
    }
  }
}

await finish();

/* ================================================================== */
/* Implementation                                                       */
/* ================================================================== */

async function finish() {
  const u = runUsage();
  report.add('Claude API usage', 'done', `${u.calls} calls, ${u.input.toLocaleString('en-GB')} input + ${u.output.toLocaleString('en-GB')} output tokens, ${u.webSearches} web searches`);
  await writeOut('monday.json', { ...out, steps: report.steps, usage: u });
  await report.jobSummary(`Monday — week of ${week}`);
  log(`\nWrote automation/out/monday.json (${out.files.length} files changed).`);
}

async function tflDisruptions() {
  const url = `https://api.tfl.gov.uk/Road/all/Disruption?stripContent=true&app_key=${encodeURIComponent(secret('TFL_APP_KEY'))}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`TfL API ${r.status}`);
  const all = await r.json();
  const rank = { Severe: 0, Serious: 1, Moderate: 2, Minimal: 3 };
  return all
    .filter((d) => d.hasClosures || ['Severe', 'Serious'].includes(d.severity))
    .filter((d) => !d.endDateTime || d.endDateTime.slice(0, 10) >= week)
    .filter((d) => !d.startDateTime || d.startDateTime.slice(0, 10) <= weekEnd)
    .sort((a, b) => (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9) || Number(b.hasClosures) - Number(a.hasClosures))
    .slice(0, 30)
    .map((d) => ({
      id: d.id,
      location: d.location,
      corridor: d.corridorIds?.join(', '),
      severity: d.severity,
      category: `${d.category}${d.subCategory ? ` / ${d.subCategory}` : ''}`,
      closures: d.hasClosures,
      start: d.startDateTime,
      end: d.endDateTime,
      comments: (d.comments ?? '').slice(0, 500),
      update: (d.currentUpdate ?? '').slice(0, 300),
      source: `https://api.tfl.gov.uk/Road/all/Disruption/${d.id}`,
    }));
}

async function researchWeek() {
  const previous = await latestFile('src/content/weeks', week);
  const prompt = `Research the week of ${longDate(week)} (Monday) to ${longDate(weekEnd)} (Sunday) for London PCO drivers.

Find, using web search and checking each fact on the venue's, organiser's or official page:
1. 8 to 12 HOTSPOTS: big events where lots of people will need a car home: arena concerts (The O2, OVO Arena Wembley, Wembley Stadium), football (Premier League, Champions League, cup games in London), Twickenham, ExCeL, Olympia, Alexandra Palace, big West End or seasonal events. Only events on dates inside this week. For each: start or doors time from the official page, an estimated finish (say "finish time not published" if you're estimating), and a short practical pick-up tip. lat/lon of the venue to 3 decimal places.
2. ROAD CLOSURES: pick the 4 to 8 most useful for a driver from the TfL data below (only these, use their source URL exactly). Say what to do instead. If there is no TfL data, return closures you confirmed on tfl.gov.uk or a council page, or an empty list.
3. RULE, FEE OR TAX CHANGES that a London PCO driver needs to know about this week or soon: TfL private hire notices, Congestion Charge / ULEZ, HMRC deadlines, operator fee changes published on the operator's own site. Only items confirmed on tfl.gov.uk, gov.uk or the operator's own site. 0 to 4 items.

TfL road disruption data (from the TfL Unified API, ${tfl.length} items):
${tfl.length ? JSON.stringify(tfl, null, 1) : '(not available this week — TFL_APP_KEY not set or the call failed)'}

Here is last week's file so you can match the tone and format:
<previous_week>
${previous ?? '(none)'}
</previous_week>

Rules:
- Every hotspot, closure and change needs "source": the https URL of the page you actually read that confirms it. No source, leave it out.
- Don't invent finish times, curfews, road names or fees. Estimates must say they are estimates.
- British English, short sentences, practical, no hype. Follow the style guide.
- Times as 18:30. Dates as YYYY-MM-DD in the date fields.

Reply with one JSON object in a \`\`\`json fenced block, nothing after it:
{
  "title": "Week of ${longDate(week)}",
  "summary": "One or two sentences: the big picture for the week.",
  "hotspots": [{ "name": "", "venue": "", "area": "", "date": "YYYY-MM-DD", "time": "HH:MM", "finish": "", "tip": "", "lat": 0, "lon": 0, "source": "https://..." }],
  "closures": [{ "road": "", "area": "", "when": "", "detail": "", "source": "https://..." }],
  "changes": [{ "title": "", "detail": "", "effective": "", "source": "https://..." }],
  "notes": "Optional Markdown for the bottom of the page: 1 to 3 short paragraphs of extra context (busy nights, things to watch). Plain text, no headings."
}`;

  const { text, seenUrls } = await claude({ run: RUN, label: 'research-week', system, prompt, maxTokens: 32000, webSearches: Number(process.env.WEEK_SEARCHES || 20) });
  for (const t of tfl) seenUrls.add(t.source);
  const raw = extractJson(text);

  const hotspots = [];
  for (const h of raw.hotspots ?? []) {
    const why = [];
    if (!h.name || !h.venue || !h.tip) why.push('missing name, venue or tip');
    const d = String(h.date ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < week || d > weekEnd) why.push(`date ${d} is outside the week`);
    if (!/^\d{2}:\d{2}$/.test(String(h.time ?? ''))) why.push('time not HH:MM');
    if (typeof h.lat !== 'number' || typeof h.lon !== 'number' || h.lat < LONDON.minLat || h.lat > LONDON.maxLat || h.lon < LONDON.minLon || h.lon > LONDON.maxLon)
      why.push('lat/lon not in London');
    const src = await checkSource(h.source, seenUrls);
    if (!src.keep) why.push('source missing or could not be confirmed');
    if (why.length) {
      out.dropped.push(`Hotspot "${h.name ?? '?'}": ${why.join('; ')}`);
      continue;
    }
    if (!src.verified) out.unverified.push(h.source);
    hotspots.push({
      name: h.name,
      venue: h.venue,
      area: h.area ?? '',
      date: d,
      time: h.time,
      ...(h.finish ? { finish: h.finish } : {}),
      tip: h.tip,
      lat: Math.round(h.lat * 1000) / 1000,
      lon: Math.round(h.lon * 1000) / 1000,
      source: h.source,
    });
    out.facts.push({ text: `${d} ${h.time} — ${h.name} at ${h.venue}`, source: h.source });
  }
  hotspots.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const closures = [];
  for (const c of raw.closures ?? []) {
    const src = await checkSource(c.source, seenUrls);
    if (!c.road || !c.when || !src.keep) {
      out.dropped.push(`Closure "${c.road ?? '?'}": ${!src.keep ? 'source could not be confirmed' : 'missing road or dates'}`);
      continue;
    }
    closures.push({ road: c.road, area: c.area ?? '', when: c.when, detail: c.detail ?? '', source: c.source });
    out.facts.push({ text: `Closure: ${c.road} (${c.when})`, source: c.source });
  }

  const changes = [];
  for (const c of raw.changes ?? []) {
    const src = await checkSource(c.source, seenUrls);
    const official = /(^|\.)(tfl\.gov\.uk|gov\.uk|legislation\.gov\.uk|uber\.com|bolt\.eu|free-now\.com|freenow\.com)$/.test(hostOf(c.source));
    if (!c.title || !c.detail || !src.keep || !official) {
      out.dropped.push(`Change "${c.title ?? '?'}": ${!official ? 'source is not an official site' : 'source could not be confirmed'}`);
      continue;
    }
    changes.push({ title: c.title, detail: c.detail, effective: c.effective ?? '', source: c.source });
    out.facts.push({ text: `Change: ${c.title} (${c.effective ?? ''})`, source: c.source });
  }

  if (hotspots.length < 3) throw new Error(`only ${hotspots.length} hotspots survived the source checks (need 3+)`);

  const data = {
    weekOf: week,
    title: raw.title || `Week of ${longDate(week)}`,
    summary: raw.summary ?? '',
    lastChecked: today,
    hotspots,
    closures,
    changes,
  };
  const notes = String(raw.notes ?? '').trim();
  const problems = findStyleProblems(`${data.summary}\n${hotspots.map((h) => h.tip).join('\n')}\n${closures.map((c) => c.detail).join('\n')}\n${changes.map((c) => c.detail).join('\n')}\n${notes}`);
  if (problems.length) report.warn('This Week style', problems.map((p) => `${p.match} (${p.hint})`).join(', '));

  const file = `---\n${yaml.dump(data, { lineWidth: -1, noRefs: true })}---\n${notes ? notes + '\n' : ''}`;
  await writeAllowed(weekRel, file);
  out.files.push(weekRel);
  report.done('This Week', `${hotspots.length} hotspots, ${closures.length} closures, ${changes.length} changes${out.dropped.length ? `; ${out.dropped.length} items left out` : ''}`);
  return data;
}

async function writeGuide(g, allGuides, mode) {
  const step = mode === 'new' ? `New guide: ${g.id}` : `Refresh: ${g.id}`;
  try {
    const catalogue = allGuides.map((x) => `- ${x.id} (${x.data?.category}${x.data?.draft ? ', draft' : ''}): ${x.data?.title}`).join('\n');
    const affiliates = (await readJson('src/data/affiliates.json', [])).map((a) => `- ${a.id} (${a.category}): ${a.name}`).join('\n');
    const kit = (await readJson('src/data/kit.json', [])).map((k) => `- ${k.id}: ${k.name} (tested: ${k.tested ? 'yes' : 'no'})`).join('\n');
    const brief =
      mode === 'new'
        ? `Write the full guide for this draft stub. Use the outline as a starting point, not a cage. 1,200 to 2,000 words. Set draft: false, publishedAt: ${today}, lastChecked: ${today}, outline: [].`
        : `Refresh this published guide. Re-check every fact, fee, date and rule against its primary source today. Update anything that has changed and say from when. Keep every existing ## section (you can improve the text, add sections, or add a short note if something no longer applies), keep publishedAt as it is, set lastChecked: ${today}. Don't shorten it.`;
    const prompt = `${brief}

The file (front matter + body):
<current_file path="src/content/guides/${g.id}.md">
${g.raw}
</current_file>

All guides on the site (use these slugs for "related" and for inline links like /guides/<slug>/; link only to ones that are not drafts):
${catalogue}

Affiliate partner ids you may list in "affiliates" if the guide is genuinely relevant (don't write partner copy; the page adds it):
${affiliates}

Driver Kit products (never say a product is "tested" unless tested: yes):
${kit}

Research with web search. Confirm every fact on an official or primary source (tfl.gov.uk, gov.uk, HMRC, legislation.gov.uk, the operator's or company's own site). If you can't confirm something, leave it out. List every page you relied on in "sources" (3 or more). The category stays "${g.data.category}".

Reply with the complete file in one \`\`\`markdown fenced block, nothing after it.`;

    let { text, seenUrls } = await claude({ run: RUN, label: `guide-${mode}-${g.id}`, system, prompt, maxTokens: 48000, webSearches: Number(process.env.GUIDE_SEARCHES || 15) });
    let candidate = fenced(text, 'markdown') ?? fenced(text, 'md');
    if (!candidate) throw new Error('no markdown block in the reply');

    let checked = await validateGuide(candidate, g, mode, allGuides, seenUrls);
    if (checked.style.length) {
      // One repair pass for style only, no new research.
      const fix = await claude({
        run: RUN,
        label: `guide-style-fix-${g.id}`,
        system,
        prompt: `This guide breaks the house style in these places:\n${checked.style.map((p) => `- line ${p.line}: "${p.match}" — ${p.hint}`).join('\n')}\n\nRewrite only those sentences. Change nothing else, keep every fact and source. Reply with the complete file in one \`\`\`markdown fenced block.\n\n${checked.file}`,
        maxTokens: 48000,
        effort: 'medium',
      });
      candidate = fenced(fix.text, 'markdown') ?? fenced(fix.text, 'md') ?? checked.file;
      checked = await validateGuide(candidate, g, mode, allGuides, seenUrls);
      if (checked.style.length) throw new Error(`still breaks the style guide: ${checked.style.map((p) => p.match).join(', ')}`);
    }

    const rel = `src/content/guides/${g.id}.md`;
    await writeAllowed(rel, checked.file);
    out.files.push(rel);
    out.guides.push({ slug: g.id, mode, title: checked.data.title, words: checked.words, sources: checked.data.sources, unverified: checked.unverified });
    out.unverified.push(...checked.unverified);
    for (const s of checked.data.sources) out.facts.push({ text: `Guide ${g.id}: ${s.title}`, source: s.url });
    report.done(step, `${checked.words} words, ${checked.data.sources.length} sources${checked.unverified.length ? `, ${checked.unverified.length} unconfirmed` : ''}`);
  } catch (e) {
    if (e instanceof BudgetError) report.skip(step, e.message);
    else report.fail(step, e);
  }
}

async function validateGuide(file, g, mode, allGuides, seenUrls) {
  const { data, body } = splitFrontMatter(file.trim() + '\n');
  if (!data) throw new Error('front matter missing or not valid YAML');
  const before = g.data;
  const slugs = new Set(allGuides.map((x) => x.id));
  const needsNote = ['insurance', 'money-tax', 'rules-pcns'].includes(before.category);

  if (!data.title || typeof data.title !== 'string') throw new Error('title missing');
  if (!data.description || String(data.description).length > 200) throw new Error('description missing or over 200 characters');
  if (!data.shortAnswer || /to be written/i.test(data.shortAnswer)) throw new Error('shortAnswer missing');

  // Sources: https, and seen in this run's searches or opening.
  const sources = [];
  const unverified = [];
  for (const s of data.sources ?? []) {
    if (!s?.title || !isHttps(s?.url)) continue;
    const c = await checkSource(s.url, seenUrls);
    if (!c.keep) continue;
    if (!c.verified) unverified.push(s.url);
    sources.push({ title: s.title, url: s.url });
  }
  if (sources.length < 3) throw new Error(`only ${sources.length} sources could be confirmed (need 3+)`);

  const related = [...new Set((data.related ?? before.related ?? []).filter((s) => slugs.has(s) && s !== g.id))];
  if (related.length < 3) throw new Error('needs 3+ related guides that exist');

  const knownAffiliates = new Set((await readJson('src/data/affiliates.json', [])).map((a) => a.id));
  const words = wordCount(body);
  if (mode === 'new' && words < 900) throw new Error(`too short (${words} words)`);
  if (mode === 'refresh') {
    const oldWords = wordCount(g.body);
    if (words < oldWords * 0.85) throw new Error(`refresh would cut the guide from ${oldWords} to ${words} words`);
    const headings = (md) => [...md.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim().toLowerCase());
    const missing = headings(g.body).filter((h) => !headings(body).includes(h));
    if (missing.length) throw new Error(`refresh drops sections: ${missing.join('; ')}`);
  }
  if (/\btested\b/i.test(body) && !/not (been )?tested|haven't tested|untested/i.test(body)) {
    // Not fatal: flagged for the reviewer.
    unverified.push(`(${g.id} mentions "tested": check the wording against kit.json)`);
  }

  const clean = {
    title: data.title,
    description: String(data.description),
    category: before.category,
    shortAnswer: data.shortAnswer,
    publishedAt: mode === 'new' ? today : isoDay(before.publishedAt),
    lastChecked: today,
    draft: false,
    generalInfoNote: needsNote ? true : Boolean(data.generalInfoNote),
    affiliates: (data.affiliates ?? []).filter((a) => knownAffiliates.has(a)),
    related,
    ...(Array.isArray(data.keyFigures) && data.keyFigures.length ? { keyFigures: data.keyFigures.slice(0, 4) } : {}),
    ...(Array.isArray(data.faq) && data.faq.length ? { faq: data.faq.filter((f) => f?.q && f?.a) } : {}),
    sources,
  };
  const out = `---\n${yaml.dump(clean, { lineWidth: -1, noRefs: true })}---\n\n${body.replace(/<!--[\s\S]*?-->/g, '').trim()}\n`;
  const style = findStyleProblems(`${clean.title}\n${clean.description}\n${clean.shortAnswer}\n${(clean.faq ?? []).map((f) => `${f.q} ${f.a}`).join('\n')}\n${body}`);
  return { file: out, data: clean, words, unverified, style };
}

async function writeNewsletter() {
  const issues = await readCollection(path.join(ROOT, 'src/content/newsletter'));
  const rel = `src/content/newsletter/${week}.md`;
  const existing = issues.find((i) => i.id === week);
  const issue = existing?.data?.issue ?? Math.max(0, ...issues.map((i) => Number(i.data?.issue) || 0)) + 1;
  const previous = issues.filter((i) => i.id < week).at(-1);
  const live = (await readJson('src/data/affiliates.json', [])).filter((a) => a.active && isHttps(a.url) && String(a.approvedCopy ?? '').trim());
  const guideLines = out.guides.map((g) => `- /guides/${g.slug}/ — ${g.title} (${g.mode === 'new' ? 'new this week' : 'updated this week'})`).join('\n');

  const prompt = `Write issue ${issue} of The Rank newsletter for the week of ${longDate(week)}. It goes out on Thursday and is also published at ${'/newsletter/' + week + '/'}.

Use ONLY the checked facts below. Don't add facts, events, prices or rules that aren't here. You may add general driving advice that needs no source.

<this_week>
${JSON.stringify(weekData, null, 1)}
</this_week>

Guides new or updated this week:
${guideLines || '(none)'}

Live partner offers you may use for "Deal of the week" — copy the approved wording exactly, link to /go/<id>/:
${live.length ? live.map((a) => `- ${a.id}: ${a.approvedCopy}`).join('\n') : '(none live: in "Deal of the week" say there isn\'t one this week and point to the earnings calculator at /tools/earnings-calculator/ instead. Never invent a deal.)'}

Last issue, for tone and layout:
<previous_issue>
${previous?.raw ?? '(none)'}
</previous_issue>

Structure: a one-line opener, then the sections from the content schema in order (Hotspots this week, Road closures and roadworks, Rule and fee changes, One money tip, Deal of the week, Driver tip or story). Skip "Rule and fee changes" if there are none. 350 to 650 words. The money tip must come from a rule change above or from a guide listed above, with a link.

Front matter: title (a punchy, factual headline, no clickbait), issue: ${issue}, date: ${week}, summary (one line, used as the email preheader), sources (every URL you used from the data above, as { title, url }).

Reply with the complete file in one \`\`\`markdown fenced block, nothing after it.`;

  const { text } = await claude({ run: RUN, label: 'newsletter', system, prompt, maxTokens: 16000, effort: 'high' });
  const md = fenced(text, 'markdown') ?? fenced(text, 'md');
  if (!md) throw new Error('no markdown block in the reply');
  const { data, body } = splitFrontMatter(md.trim() + '\n');
  if (!data?.title || !data?.summary) throw new Error('title or summary missing');

  const allowed = new Set([...(weekData.hotspots ?? []), ...(weekData.closures ?? []), ...(weekData.changes ?? [])].map((x) => x.source));
  for (const g of out.guides) for (const s of g.sources) allowed.add(s.url);
  const sources = (data.sources ?? []).filter((s) => s?.title && allowed.has(s.url));
  if (!sources.length) throw new Error('no sources that match this week’s checked data');
  // Any absolute link in the body must be one of the checked sources or our own site.
  const strayLinks = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]).filter((u) => !allowed.has(u) && !u.startsWith('https://therank.uk'));
  if (strayLinks.length) throw new Error(`links to pages that weren't checked: ${strayLinks.join(', ')}`);

  const problems = findStyleProblems(`${data.title}\n${data.summary}\n${body}`);
  if (problems.length) throw new Error(`style: ${problems.map((p) => `${p.match} (${p.hint})`).join(', ')}`);

  const clean = { title: data.title, issue, date: week, summary: data.summary, sources };
  const file = `---\n${yaml.dump(clean, { lineWidth: -1, noRefs: true })}---\n${body.trim()}\n`;
  await writeAllowed(rel, file);
  out.files.push(rel);
  out.newsletterPreview = file;
  report.done('Newsletter', `issue ${issue}, ${wordCount(body)} words`);
}

async function writeVideoScript() {
  const rel = `video/scripts/${week}.json`;
  const previous = await latestFile('video/scripts', week, '.json');
  const readme = await fs.readFile(path.join(ROOT, 'video/README.md'), 'utf8').catch(() => '');
  const prompt = `Write the script for this week's 45 to 75 second vertical video (Instagram Reel and TikTok) for London PCO drivers, week of ${longDate(week)}.

Use ONLY the checked facts below. Pick the 3 or 4 strongest hotspots, the 1 most disruptive closure, 1 rule change if there is one, and 1 money tip (from a rule change or a guide below, never invented).

<this_week>
${JSON.stringify(weekData, null, 1)}
</this_week>

Guides new or updated this week: ${out.guides.map((g) => `${g.title} (/guides/${g.slug}/)`).join('; ') || 'none'}

The scene schema:
<video_readme>
${readme}
</video_readme>

Last week's script, for format and tone:
<previous_script>
${previous ?? '(none)'}
</previous_script>

Rules: 6 to 9 scenes, starting with "intro" and ending with "outro" (url "therank.uk"). Hotspot lat/lon copied exactly from the data. Voiceover in natural spoken British English, like a driver talking to a driver: say numbers the way you'd say them out loud. Total voiceover 120 to 170 words. On-screen text short (it has to fit a phone screen). Caption: hook (one line), 2 to 4 lines, and 4 to 7 hashtags. No brand logos or names of apps in hashtags. "date": "${week}".

Reply with the JSON in one \`\`\`json fenced block, nothing after it.`;

  const { text } = await claude({ run: RUN, label: 'video-script', system, prompt, maxTokens: 12000, effort: 'medium' });
  const s = extractJson(text);
  s.date = week;
  validateVideo(s);
  const problems = findStyleProblems(s.scenes.map((x) => x.voiceover).join('\n') + '\n' + s.caption.hook + '\n' + s.caption.lines.join('\n'));
  if (problems.length) throw new Error(`style: ${problems.map((p) => p.match).join(', ')}`);
  await writeAllowed(rel, JSON.stringify(s, null, 2) + '\n');
  out.files.push(rel);
  const words = s.scenes.reduce((n, x) => n + x.voiceover.split(/\s+/).length, 0);
  report.done('Video script', `${s.scenes.length} scenes, ${words} words of voiceover`);
}

function validateVideo(s) {
  const types = new Set(['intro', 'hotspot', 'closure', 'rule', 'money', 'outro']);
  if (!Array.isArray(s.scenes) || s.scenes.length < 5 || s.scenes.length > 10) throw new Error('needs 5 to 10 scenes');
  if (s.scenes[0].type !== 'intro' || s.scenes.at(-1).type !== 'outro') throw new Error('must start with intro and end with outro');
  const venues = (weekData.hotspots ?? []).map((h) => [h.lat, h.lon]);
  s.scenes.forEach((sc, i) => {
    if (!types.has(sc.type)) throw new Error(`scene ${i + 1}: unknown type ${sc.type}`);
    if (!sc.voiceover) throw new Error(`scene ${i + 1}: voiceover missing`);
    if (sc.type === 'hotspot') {
      if (typeof sc.lat !== 'number' || typeof sc.lon !== 'number') throw new Error(`scene ${i + 1}: lat/lon missing`);
      if (!venues.some(([a, b]) => Math.abs(a - sc.lat) < 0.002 && Math.abs(b - sc.lon) < 0.002)) throw new Error(`scene ${i + 1}: lat/lon don't match a checked hotspot`);
    }
  });
  if (!s.caption?.hook || !Array.isArray(s.caption.lines) || !Array.isArray(s.caption.hashtags)) throw new Error('caption missing');
  const words = s.scenes.reduce((n, x) => n + x.voiceover.split(/\s+/).length, 0);
  if (words < 90 || words > 200) throw new Error(`voiceover is ${words} words (aim for 120 to 170)`);
}

async function latestFile(dir, before, ext = '.md') {
  const files = (await fs.readdir(path.join(ROOT, dir)).catch(() => [])).filter((f) => f.endsWith(ext) && f.replace(ext, '') < before).sort();
  return files.length ? fs.readFile(path.join(ROOT, dir, files.at(-1)), 'utf8') : null;
}

function hostOf(u) {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
