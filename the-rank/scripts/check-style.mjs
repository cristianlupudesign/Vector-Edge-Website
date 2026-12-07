#!/usr/bin/env node
/**
 * Style lint for copy: banned phrases and American spellings.
 * Runs as part of `npm run lint`. Fails (exit 1) on any finding.
 *
 * Checked: Markdown content, JSON data strings, video scripts, and the
 * visible text of .astro pages and components (styles and scripts stripped).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findStyleProblems } from './lib/style-rules.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function walk(dir, exts) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p, exts)));
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

function jsonStrings(value, keyPath = '') {
  if (typeof value === 'string') return /url|href|src|poster|mp4|image|id|slug|tag$/i.test(keyPath) ? [] : [value];
  if (Array.isArray(value)) return value.flatMap((v) => jsonStrings(v, keyPath));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => jsonStrings(v, k));
  return [];
}

function astroText(src) {
  return src
    .replace(/^---[\s\S]*?---/, ' ') // frontmatter (code)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/\{[^{}]*\}/g, ' ') // expressions
    .replace(/<[^>]+>/g, ' '); // tags and attributes
}

const files = [
  ...(await walk(path.join(root, 'src/content'), ['.md', '.mdx'])),
  ...(await walk(path.join(root, 'src/data'), ['.json'])),
  ...(await walk(path.join(root, 'video/scripts'), ['.json'])),
  ...(await walk(path.join(root, 'src/pages'), ['.astro'])),
  ...(await walk(path.join(root, 'src/components'), ['.astro'])),
  ...(await walk(path.join(root, 'src/layouts'), ['.astro'])),
].filter((f) => !f.endsWith('brand-paths.json'));

let problems = 0;
for (const file of files) {
  const raw = await fs.readFile(file, 'utf8');
  let text;
  if (file.endsWith('.json')) text = jsonStrings(JSON.parse(raw)).join('\n');
  else if (file.endsWith('.astro')) text = astroText(raw);
  else text = raw;
  // Source titles quote other sites verbatim; only check spelling in our own words.
  const ownWords = file.endsWith('.md') ? text.replace(/^\s*-\s*\{\s*title:.*$/gm, ' ') : text;
  const found = findStyleProblems(ownWords, { spelling: true });
  for (const f of found) {
    problems++;
    const where = file.endsWith('.md') ? `:${f.line}` : '';
    console.error(`${path.relative(root, file)}${where}  ${f.rule}: "${f.match}" — ${f.hint}`);
  }
}

if (problems) {
  console.error(`\ncheck-style: ${problems} problem(s) in ${files.length} files.`);
  process.exit(1);
}
console.log(`check-style: ${files.length} files clean.`);
