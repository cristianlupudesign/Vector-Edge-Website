#!/usr/bin/env node
/**
 * A6 newsletter QR card, print-ready PDF.
 *
 *   npm run qr-card        → docs/print/qr-card-a6.pdf (+ a PNG preview)
 *
 * - Trim 105 × 148 mm (A6 portrait), 3 mm bleed on every side, crop marks in the slug
 * - TrimBox and BleedBox set, so print software knows where to cut
 * - CMYK colours; the QR code is 100% K on white for clean scanning
 * - All text outlined to vectors (no fonts to embed or go missing at the printer)
 * - QR → https://therank.uk/newsletter/
 *
 * Tell the printer: "A6, 3 mm bleed included, crop marks included, 350gsm silk or matt."
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import QRCode from 'qrcode';
import { PDFDocument, cmyk } from 'pdf-lib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs', 'print');
const URL_TARGET = 'https://therank.uk/newsletter/';
const URL_LABEL = 'therank.uk/newsletter';

/* ---------- units and geometry (mm) ---------- */
const PT = 72 / 25.4;
const TRIM_W = 105;
const TRIM_H = 148;
const BLEED = 3;
const SLUG = 10; // room for crop marks outside the bleed
const PAGE_W = TRIM_W + SLUG * 2;
const PAGE_H = TRIM_H + SLUG * 2;

/* ---------- colours (CMYK) ---------- */
const INK = cmyk(0.75, 0.65, 0.6, 0.85); // rich black, matches #121417
const AMBER = cmyk(0, 0.3, 1, 0); // #FFB400
const PAPER = cmyk(0.02, 0.03, 0.07, 0); // off-white #f3f0e9
const MUTED = cmyk(0.1, 0.08, 0.12, 0.25);
const WHITE = cmyk(0, 0, 0, 0);
const QR_K = cmyk(0, 0, 0, 1);
const REG = cmyk(1, 1, 1, 1); // registration, for crop marks

/* ---------- fonts (outlined) ---------- */
async function loadFont(weight) {
  const buf = await fs.readFile(path.join(root, 'node_modules/@fontsource/barlow-condensed/files', `barlow-condensed-latin-${weight}-normal.woff`));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}
const f800 = await loadFont(800);
const f600 = await loadFont(600);

const n = (v) => (Math.round(v * 1000) / 1000).toFixed(3).replace(/\.?0+$/, '') || '0';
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
function measure(font, text, size, tracking = 0) {
  const glyphs = font.stringToGlyphs(text);
  let w = 0;
  glyphs.forEach((g, i) => {
    w += (g.advanceWidth / font.unitsPerEm) * size + tracking;
    if (i < glyphs.length - 1) w += (font.getKerningValue(g, glyphs[i + 1]) / font.unitsPerEm) * size;
  });
  return w - tracking;
}
/** Outline one line of text. Coordinates in mm, y = baseline, y-down like SVG. */
function outline(font, text, size, x, baseline, tracking = 0) {
  let cursor = x;
  const glyphs = font.stringToGlyphs(text);
  const parts = [];
  glyphs.forEach((g, i) => {
    parts.push(pathToD(g.getPath(cursor, baseline, size)));
    cursor += (g.advanceWidth / font.unitsPerEm) * size + tracking;
    if (i < glyphs.length - 1) cursor += (font.getKerningValue(g, glyphs[i + 1]) / font.unitsPerEm) * size;
  });
  return parts.join('');
}
function wrap(font, text, size, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (measure(font, test, size) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/* ---------- PDF ---------- */
const pdf = await PDFDocument.create();
pdf.setTitle('The Rank — newsletter QR card (A6)');
pdf.setAuthor('The Rank');
pdf.setSubject(`QR code to ${URL_TARGET}`);
pdf.setCreator('scripts/make-qr-card.mjs');
const page = pdf.addPage([PAGE_W * PT, PAGE_H * PT]);
page.setTrimBox(SLUG * PT, SLUG * PT, TRIM_W * PT, TRIM_H * PT);
page.setBleedBox((SLUG - BLEED) * PT, (SLUG - BLEED) * PT, (TRIM_W + BLEED * 2) * PT, (TRIM_H + BLEED * 2) * PT);

// Helpers in trim-relative mm with y measured from the TOP of the trim.
const X = (mm) => (SLUG + mm) * PT;
const Y = (mm) => (PAGE_H - SLUG - mm) * PT; // PDF y is bottom-up
const rect = (x, y, w, h, color) => page.drawRectangle({ x: X(x), y: Y(y + h), width: w * PT, height: h * PT, color });
const svgPath = (d, color, ox = 0, oy = 0, scale = 1) => page.drawSvgPath(d, { x: X(ox), y: Y(oy), scale: scale * PT, color });
function roundRect(x, y, w, h, r, color) {
  const d = `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`;
  svgPath(d, color, x, y);
}
const text = (font, s, size, x, baseline, color, tracking = 0) => svgPath(outline(font, s, size, 0, 0, tracking), color, x, baseline);

// Background to the bleed
rect(-BLEED, -BLEED, TRIM_W + BLEED * 2, TRIM_H + BLEED * 2, INK);

// Rank markings along the top edge (bleeds off)
for (let i = 0; i < 9; i++) rect(-BLEED + i * 13.2, -BLEED, 8.5, BLEED + 3, AMBER);

/* Logo: the amber bay with an R, and the wordmark */
const M = 8; // safe margin inside the trim
const markSize = 13;
roundRect(M, 13, markSize, markSize, markSize * 0.22, AMBER);
{
  const s = markSize / 64;
  const rW = measure(f800, 'R', 46);
  svgPath(outline(f800, 'R', 46, (64 - rW) / 2, 41), INK, M, 13, s);
  for (let i = 0; i < 3; i++) {
    const dx = M + (12 + i * 14.5) * s;
    roundRect(dx, 13 + 49 * s, 10 * s, 5 * s, 1.2 * s, INK);
  }
}
text(f800, 'THE RANK', 10.5, M + markSize + 3.5, 13 + markSize * 0.74, PAPER, 0.35);

/* Headline: sized so the longest line fits inside the safe margins */
const headLines = ['Your week on', 'the London roads'];
const maxW = TRIM_W - M * 2;
const headSize = Math.min(15, ...headLines.map((l) => (15 * maxW) / measure(f800, l, 15)));
let y = 40;
for (const line of headLines) {
  text(f800, line, headSize, M, y, PAPER);
  y += headSize * 0.98;
}
const underline = y - headSize * 0.98 + 3.4;
rect(M, underline, 30, 1.6, AMBER); // amber bay marking
y = underline + 8.5;

/* Sub copy */
const subSize = 5.4;
for (const line of wrap(f600, 'Event hotspots, road closures and rule changes for London PCO drivers. One email, free, every Thursday.', subSize, maxW)) {
  text(f600, line, subSize, M, y, MUTED);
  y += subSize * 1.22;
}

/* QR code on a white panel, flowing under the copy */
const qr = QRCode.create(URL_TARGET, { errorCorrectionLevel: 'M' });
const modules = qr.modules.size;
const quiet = 4; // modules of white around the code (the spec minimum)
const panel = 44;
const panelX = M;
const panelY = y - subSize + 6;
const footerBaseline = TRIM_H - M + 1.5;
if (panelY + panel > footerBaseline - 5) throw new Error(`layout overflow: QR panel ends at ${(panelY + panel).toFixed(1)} mm`);
const cell = panel / (modules + quiet * 2);
roundRect(panelX, panelY, panel, panel, 2.5, WHITE);
for (let r = 0; r < modules; r++) {
  let run = -1;
  for (let c = 0; c <= modules; c++) {
    const on = c < modules && qr.modules.get(r, c);
    if (on && run < 0) run = c;
    if (!on && run >= 0) {
      // tiny overlap so modules don't show hairline gaps at the print RIP
      rect(panelX + (quiet + run) * cell, panelY + (quiet + r) * cell, (c - run) * cell + 0.01, cell + 0.01, QR_K);
      run = -1;
    }
  }
}

/* Beside the QR */
const sideX = panelX + panel + 6;
const sideW = TRIM_W - M - sideX;
let sy = panelY + 8;
text(f800, 'SCAN TO', 8, sideX, sy, AMBER, 0.2);
sy += 8;
text(f800, 'SIGN UP', 8, sideX, sy, AMBER, 0.2);
sy += 8;
for (const line of wrap(f600, 'Takes ten seconds. Unsubscribe any time.', 4.6, sideW)) {
  text(f600, line, 4.6, sideX, sy, MUTED);
  sy += 4.6 * 1.25;
}
sy += 3;
for (const line of wrap(f600, 'Or type:', 4.6, sideW)) {
  text(f600, line, 4.6, sideX, sy, MUTED);
  sy += 4.6 * 1.3;
}
// URL label, shrunk to fit the column if needed
let urlSize = 5.2;
while (measure(f800, URL_LABEL, urlSize) > sideW && urlSize > 3) urlSize -= 0.1;
text(f800, URL_LABEL, urlSize, sideX, sy, PAPER);

/* Footer */
const foot = 'Independent. Not connected to Uber, Bolt, FREENOW or TfL.';
text(f600, foot, 3.4, M, footerBaseline, MUTED);

/* Crop marks: in the slug, starting 3 mm outside the trim (clear of the bleed) */
const markLen = 5;
const gap = BLEED;
const hair = 0.25; // pt
const line = (x1, y1, x2, y2) => page.drawLine({ start: { x: X(x1), y: Y(y1) }, end: { x: X(x2), y: Y(y2) }, thickness: hair, color: REG });
for (const [cx, sx] of [[0, -1], [TRIM_W, 1]]) {
  for (const [cy, syn] of [[0, -1], [TRIM_H, 1]]) {
    line(cx + sx * gap, cy, cx + sx * (gap + markLen), cy); // horizontal
    line(cx, cy + syn * gap, cx, cy + syn * (gap + markLen)); // vertical
  }
}

/* ---------- save ---------- */
await fs.mkdir(outDir, { recursive: true });
const file = path.join(outDir, 'qr-card-a6.pdf');
await fs.writeFile(file, await pdf.save());
console.log(`Wrote ${path.relative(root, file)} — ${PAGE_W}×${PAGE_H} mm page, ${TRIM_W}×${TRIM_H} mm trim, ${BLEED} mm bleed, QR ${modules}×${modules} → ${URL_TARGET}`);

// Optional PNG preview if poppler is installed (not needed for printing).
try {
  execFileSync('pdftoppm', ['-png', '-r', '150', '-singlefile', file, path.join(outDir, 'qr-card-a6-preview')], { stdio: 'ignore' });
  console.log(`Wrote ${path.relative(root, path.join(outDir, 'qr-card-a6-preview.png'))}`);
} catch {
  console.log('(pdftoppm not found: skipped the PNG preview)');
}
