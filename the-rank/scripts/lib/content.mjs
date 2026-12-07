/** Small helpers to read content files outside Astro (checks and automation). */
import fs from 'node:fs/promises';
import path from 'node:path';
import * as yaml from 'js-yaml';

export function splitFrontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: null, body: raw };
  return { data: yaml.load(m[1]) ?? {}, body: m[2] };
}

export async function readCollection(dir) {
  const out = [];
  for (const f of (await fs.readdir(dir).catch(() => [])).sort()) {
    if (!/\.mdx?$/.test(f)) continue;
    const file = path.join(dir, f);
    const raw = await fs.readFile(file, 'utf8');
    const { data, body } = splitFrontMatter(raw);
    out.push({ id: f.replace(/\.mdx?$/, ''), file, raw, data, body });
  }
  return out;
}

export const isoDay = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? '').slice(0, 10));
export const isHttps = (u) => typeof u === 'string' && /^https:\/\/[^\s]+\.[^\s]+/.test(u);
