#!/usr/bin/env node
/** Fails the build if any internal link or asset in dist/ points at a page or file that doesn't exist. */
import fs from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve('dist');
async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}
const files = await walk(dist);
const exists = new Set(files.map((f) => '/' + path.relative(dist, f).split(path.sep).join('/')));
const resolves = (p) => {
  if (exists.has(p)) return true;
  if (exists.has(p.replace(/\/?$/, '/') + 'index.html')) return true;
  return false;
};
const broken = [];
let checked = 0;
for (const f of files.filter((f) => f.endsWith('.html'))) {
  const html = await fs.readFile(f, 'utf8');
  for (const m of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
    let u = m[1];
    if (!u.startsWith('/') || u.startsWith('//')) continue;
    u = decodeURI(u.split('#')[0].split('?')[0]);
    if (!u) continue;
    checked++;
    if (!resolves(u)) broken.push(`${path.relative(dist, f)} → ${m[1]}`);
  }
}
if (broken.length) {
  console.error(`✗ ${broken.length} broken internal link(s):\n  ` + [...new Set(broken)].join('\n  '));
  process.exit(1);
}
console.log(`✓ ${checked} internal links checked, none broken`);
