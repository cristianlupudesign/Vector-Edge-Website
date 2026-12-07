#!/usr/bin/env node
/**
 * Generates every brand asset from code, so nothing depends on design software:
 *   public/brand/*.svg     wordmark (light + dark), mark
 *   public/favicon.svg, favicon.ico, icons/*.png (all PWA sizes + maskable), apple-touch-icon.png
 *   public/og-default.png  1200×630 social share image
 *   src/data/brand-paths.json  outlined glyph paths for the header logo (no font flash)
 *
 * Run: npm run icons
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = (...p) => path.join(root, 'public', ...p);
const fontDir = path.join(root, 'node_modules/@fontsource/barlow-condensed/files');

const C = {
  bg: '#121417',
  surface: '#1A1D21',
  amber: '#FFB400',
  ink: '#1B1400',
  text: '#F3F0E9',
  dark: '#15181B',
  cyan: '#3DD6D0',
};

const loadFont = async (weight) => {
  const buf = await fs.readFile(path.join(fontDir, `barlow-condensed-latin-${weight}-normal.woff`));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};

const f800 = await loadFont(800);
const f700 = await loadFont(700);

const n = (v) => (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '') || '0';
/** Serialise an opentype path with plain fixed-point numbers (librsvg rejects exponents). */
function pathToD(p) {
  return p.commands
    .map((c) => {
      if (c.type === 'M' || c.type === 'L') return `${c.type}${n(c.x)} ${n(c.y)}`;
      if (c.type === 'Q') return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
      if (c.type === 'C') return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
      return 'Z';
    })
    .join('');
}

/** Outline text to an SVG path, returning d + metrics. */
function outline(font, text, size, x = 0, baseline = 0, tracking = 0) {
  let cursor = x;
  const parts = [];
  const glyphs = font.stringToGlyphs(text);
  glyphs.forEach((g, i) => {
    const p = g.getPath(cursor, baseline, size);
    parts.push(pathToD(p));
    const adv = (g.advanceWidth / font.unitsPerEm) * size;
    const kern = i < glyphs.length - 1 ? (font.getKerningValue(g, glyphs[i + 1]) / font.unitsPerEm) * size : 0;
    cursor += adv + kern + tracking;
  });
  return { d: parts.join(''), width: cursor - x - tracking };
}

/* ---------- the mark: amber rank bay with an R ---------- */
// 64×64 grid. Rounded amber plate, dark R, rank-marking dashes along the bottom.
function markSvg({ size = 64, plate = C.amber, ink = C.ink, pad = 0, radius = 14, bg } = {}) {
  const s = 64;
  const scale = (s - pad * 2) / s;
  const r = outline(f800, 'R', 46, 0, 0);
  const rx = (s - r.width) / 2;
  const R = outline(f800, 'R', 46, rx, 41);
  const dashes = [0, 1, 2]
    .map((i) => `<rect x="${12 + i * 14.5}" y="49" width="10" height="5" rx="1.2" fill="${ink}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${size}" height="${size}">${
    bg ? `<rect width="64" height="64" fill="${bg}"/>` : ''
  }<g transform="translate(${pad} ${pad}) scale(${scale})"><rect width="64" height="64" rx="${radius}" fill="${plate}"/><path d="${R.d}" fill="${ink}"/>${dashes}</g></svg>`;
}

/* ---------- wordmark ---------- */
function wordmark(textColor) {
  const h = 64;
  const mark = markSvg({ size: h });
  const markInner = mark.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const word = outline(f800, 'THE RANK', 58, 78, 52, 1.2);
  const w = Math.ceil(78 + word.width + 2);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="The Rank"><title>The Rank</title>${markInner}<path d="${word.d}" fill="${textColor}"/></svg>`,
    width: w,
    height: h,
    wordPath: word.d,
  };
}

await fs.mkdir(pub('brand'), { recursive: true });
await fs.mkdir(pub('icons'), { recursive: true });

const wmLight = wordmark(C.text);
const wmDark = wordmark(C.dark);
await fs.writeFile(pub('brand', 'wordmark-on-dark.svg'), wmLight.svg);
await fs.writeFile(pub('brand', 'wordmark-on-light.svg'), wmDark.svg);
await fs.writeFile(pub('brand', 'mark.svg'), markSvg({ size: 512 }));
await fs.writeFile(pub('favicon.svg'), markSvg({ size: 64 }));

// Header logo paths for the Astro component
const markForJson = markSvg({ size: 64 })
  .replace(/^<svg[^>]*>/, '')
  .replace(/<\/svg>$/, '');
await fs.writeFile(
  path.join(root, 'src/data/brand-paths.json'),
  JSON.stringify({ width: wmLight.width, height: wmLight.height, mark: markForJson, word: wmLight.wordPath }, null, 2),
);

/* ---------- PNG icons ---------- */
const png = (svg, size, file) => sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toFile(file);

const anySizes = [48, 72, 96, 128, 144, 152, 192, 256, 384, 512];
for (const s of anySizes) {
  await png(markSvg({ size: s, bg: undefined, radius: 14 }), s, pub('icons', `icon-${s}.png`));
}
// Maskable: full-bleed charcoal background, mark inside the 80% safe zone.
for (const s of [192, 512]) {
  await png(markSvg({ size: s, pad: 11, bg: C.bg, radius: 12 }), s, pub('icons', `maskable-${s}.png`));
}
// Apple touch icon: no transparency.
await png(markSvg({ size: 180, pad: 6, bg: C.bg, radius: 12 }), 180, pub('apple-touch-icon.png'));
await png(markSvg({ size: 32 }), 32, pub('icons', 'favicon-32.png'));

// favicon.ico with an embedded 32px PNG (ICO supports PNG payloads)
{
  const p32 = await sharp(Buffer.from(markSvg({ size: 32 }))).resize(32, 32).png().toBuffer();
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(32, 0);
  entry.writeUInt8(32, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(p32.length, 8);
  entry.writeUInt32LE(22, 12);
  await fs.writeFile(pub('favicon.ico'), Buffer.concat([header, entry, p32]));
}

/* ---------- OG image 1200×630 ---------- */
function ogSvg({ title = 'The London PCO driver’s weekly edge', kicker = 'THERANK.UK' } = {}) {
  const W = 1200;
  const H = 630;
  const markInner = markSvg({ size: 120 }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const word = outline(f800, 'THE RANK', 150, 0, 0, 3);
  const wordX = 230;
  const wordP = outline(f800, 'THE RANK', 150, wordX, 228, 3);
  // wrap title into lines of ~28 chars
  const words = title.toUpperCase().split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 24) {
      lines.push(line.trim());
      line = w;
    } else line += ' ' + w;
  }
  lines.push(line.trim());
  const titlePaths = lines
    .slice(0, 2)
    .map((l, i) => outline(f700, l, 66, 80, 330 + i * 72, 0.5).d)
    .join('');
  const kickerP = outline(f700, kicker, 34, 80, 566, 5);
  // transit route line
  const route = `<path d="M80 500 H600 q28 0 46 -20 l38 -40 q18 -20 46 -20 H1120" fill="none" stroke="${C.cyan}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="80" cy="500" r="15" fill="${C.bg}" stroke="${C.text}" stroke-width="7"/>
  <circle cx="420" cy="500" r="15" fill="${C.bg}" stroke="${C.text}" stroke-width="7"/>
  <circle cx="880" cy="420" r="15" fill="${C.bg}" stroke="${C.text}" stroke-width="7"/>
  <circle cx="1120" cy="420" r="22" fill="${C.amber}" stroke="${C.bg}" stroke-width="7"/>`;
  const dashes = Array.from({ length: 14 }, (_, i) => `<rect x="${80 + i * 80}" y="600" width="54" height="12" rx="2" fill="${C.amber}"/>`).join('');
  void word;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><pattern id="d" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#ffffff" fill-opacity="0.05"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="${C.bg}"/><rect width="${W}" height="${H}" fill="url(#d)"/>
  <g transform="translate(80 100) scale(1.875)">${markInner}</g>
  <path d="${wordP.d}" fill="${C.text}"/>
  <path d="${titlePaths}" fill="${C.amber}"/>
  ${route}
  <path d="${kickerP.d}" fill="${C.text}" fill-opacity="0.75"/>
  ${dashes}
</svg>`;
}
await sharp(Buffer.from(ogSvg())).png({ compressionLevel: 9 }).toFile(pub('og-default.png'));
await fs.writeFile(path.join(root, 'docs', 'og-template.svg'), ogSvg());

console.log('Brand assets written: public/brand, public/icons, favicon.svg, favicon.ico, apple-touch-icon.png, og-default.png');
