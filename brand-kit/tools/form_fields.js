// Used by make_digital.py. node form_fields.js FILE.html QUERY         -> where the boxes to type in are, as JSON
//                          node form_fields.js FILE.html QUERY OUT.pdf -> the pages without the example words
const { chromium } = require('playwright');
const [file, query, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + file + (query || ''), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.emulateMedia({ media: 'print' });
  const res = await p.evaluate(() => [...document.querySelectorAll('.page')].map((pg) => {
    const o = pg.getBoundingClientRect(), list = []; const rel = (r) => ({ x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height });
    const text = (e) => e.innerText.replace(/\s+/g, ' ').trim(); const hide = (e) => { e.style.visibility = 'hidden'; };
    pg.querySelectorAll('.k-tick, .choice').forEach((e) => { const s = getComputedStyle(e, '::before'); if (!parseFloat(s.width)) return; const r = rel(e.getBoundingClientRect()), h = parseFloat(s.height), pt = parseFloat(getComputedStyle(e).paddingTop), top = getComputedStyle(e).alignItems === 'center' ? r.y + (r.h - h) / 2 : r.y + pt; list.push({ kind: 'tick', tip: text(e), x: r.x + parseFloat(getComputedStyle(e).paddingLeft), y: top, w: parseFloat(s.width), h }); });
    pg.querySelectorAll('.k-f').forEach((e) => {
      if (e.closest('.opts')) { const s = getComputedStyle(e, '::before'), r = rel(e.getBoundingClientRect()), cs = getComputedStyle(e); list.push({ kind: 'tick', tip: text(e), x: r.x + parseFloat(cs.paddingLeft), y: r.y + parseFloat(cs.paddingTop), w: parseFloat(s.width), h: parseFloat(s.height) }); return; }
      if (e.querySelector('svg, canvas')) return; if (e.querySelector('[data-owner]')) return;
      const lab = e.querySelector('b'); const r = rel(e.getBoundingClientRect()); const l = lab ? lab.getBoundingClientRect().bottom - o.top : r.y; const c = e.cloneNode(true); if (c.querySelector('b')) c.querySelector('b').remove();
      const h = r.y + r.h - l - 3; if (h < 10) return;
      [...e.childNodes].forEach((n) => { if (n !== lab) { if (n.nodeType === 3) n.textContent = ''; else hide(n); } });
      list.push({ kind: 'text', tip: lab ? text(lab) : 'Text', x: r.x + 5, y: l + 1, w: r.w - 10, h, multi: h > 30, size: 9.5 }); });
    pg.querySelectorAll('td').forEach((e) => { const t = text(e); const ex = e.querySelector('.k-ex') || e.classList.contains('k-ex'); if (/^[1-9]$/.test(t) && !e.previousElementSibling) return; 
      const r = rel(e.getBoundingClientRect()); if (r.h < 12) return; const head = e.closest('table').querySelectorAll('th')[e.cellIndex];
      const label = !e.closest('table').querySelector('th'); if (label && !ex) return; [...e.childNodes].forEach((n) => { if (n.nodeType === 3) n.textContent = ''; else hide(n); });
      list.push({ kind: 'text', tip: head ? text(head) : (e.previousElementSibling ? text(e.previousElementSibling) : 'Text'), x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 6, multi: r.h > 40, size: 9.5, right: e.classList.contains('k-n') }); });
    pg.querySelectorAll('.grand .k-price').forEach((e) => { const r = rel(e.getBoundingClientRect()); hide(e); list.push({ kind: 'text', tip: 'Total', x: r.x - 60, y: r.y - 2, w: r.w + 60, h: r.h + 4, size: 18, right: true }); });
    pg.querySelectorAll('.bodyarea').forEach((e) => { hide(e); e.querySelectorAll('.k-ex').forEach((x) => x.classList.remove('k-ex')); const r = rel(e.getBoundingClientRect()); list.push({ kind: 'text', tip: 'Your letter', x: r.x, y: r.y, w: 658, h: 700, multi: true, size: 10.5 }); });
    pg.querySelectorAll('.k-ex').forEach((e) => { if (e.style.visibility === 'hidden' || e.closest('td') || e.closest('.k-f')) return; const r = rel(e.getBoundingClientRect()); if (!r.w) return; const big = parseFloat(getComputedStyle(e).fontSize) * .75; hide(e);
      const row = e.closest('.k-row'), w = Math.max(r.w, 90);
      list.push({ kind: 'text', tip: row ? text(row.firstElementChild) : text(e), right: !!row, x: row ? r.x + r.w - w : r.x, y: r.y - 2, w, h: Math.max(r.h, big * 1.9) + 2, size: Math.min(big, 18) }); });
    return list; }));
  if (out) await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true, width: '210mm', height: '297mm' }); else process.stdout.write(JSON.stringify(res));
  await b.close();
})();
