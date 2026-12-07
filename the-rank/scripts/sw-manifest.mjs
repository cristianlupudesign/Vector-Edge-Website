#!/usr/bin/env node
/**
 * Post-build: fills the service worker's precache list with the pages that must work
 * offline and every CSS/JS/font asset those pages load, plus a build id for cache busting.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const dist = path.resolve('dist');
const CORE_PAGES = ['/', '/offline/', '/this-week/', '/tools/earnings-calculator/', '/saved/', '/guides/'];
const STATIC = ['/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/apple-touch-icon.png'];

const assets = new Set();
for (const p of CORE_PAGES) {
  const file = path.join(dist, p, 'index.html');
  const html = await fs.readFile(file, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\/_astro\/[^"]+)"/g)) assets.add(m[1]);
  // CSS may reference fonts
  for (const css of [...html.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map((m) => m[1])) {
    const body = await fs.readFile(path.join(dist, css), 'utf8');
    for (const f of body.matchAll(/url\((\/_astro\/[^)]+latin[^)]*\.woff2)\)/g)) assets.add(f[1]);
  }
  for (const s of [...html.matchAll(/src="(\/_astro\/[^"]+\.js)"/g)].map((m) => m[1])) {
    const body = await fs.readFile(path.join(dist, s), 'utf8');
    for (const imp of body.matchAll(/["'](?:\.\/|\/_astro\/)([\w.-]+\.js)["']/g)) assets.add(`/_astro/${imp[1]}`);
  }
}
const list = [...CORE_PAGES, ...STATIC, ...[...assets].sort()];
const swPath = path.join(dist, 'sw.js');
let sw = await fs.readFile(swPath, 'utf8');
const id = crypto.createHash('sha1').update(list.join('|') + Date.now()).digest('hex').slice(0, 10);
sw = sw.replace("'__BUILD_ID__'", JSON.stringify(id)).replace('__PRECACHE__', JSON.stringify(list, null, 2));
await fs.writeFile(swPath, sw);
console.log(`sw.js: ${list.length} URLs precached (build ${id})`);
