#!/usr/bin/env python3
"""Everything to send by email or WhatsApp, made from the built print files.
  digital/send/*.pdf          customer pieces with the bleed trimmed off, light enough to attach
  digital/fill-in/*.pdf       forms you can type in on a phone or computer
  digital/private/...         the same with the owner's name and address (git-ignored)
Run after build.js:  python3 tools/make_digital.py      Needs: pypdf, reportlab, node + playwright."""
import io, json, os, subprocess, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DictionaryObject, NameObject, NumberObject, RectangleObject
from reportlab.pdfgen import canvas
from reportlab.lib.colors import Color
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MM = 72 / 25.4
SEND = [('13-price-list-a5', 'price-list'), ('10-flyer-a5', 'flyer'), ('11-leaflet-dl', 'van-leaflet'), ('11b-leaflet-windows', 'window-leaflet'), ('35-aftercare-leaflet', 'aftercare-leaflet'),
        ('19-gift-voucher', 'gift-voucher'), ('14-referral-card', 'referral-card')]
FORMS = [('05-quote-invoice', 'quote-and-invoice'), ('40-job-paperwork', 'job-sheets'), ('02-letterhead', 'letter')]
CARDS = ['decals', 'stickers', 'window-graphics', 'frosted-film', 'signs-and-plaques', 'qr-plates-and-nfc-tags', 'floor-graphics', 'magnets', 'banners-and-canvas', 'workwear']

def trim(src, out, pages=None, bleed=3):
    r, w = PdfReader(src), PdfWriter()
    for p in (r.pages if pages is None else [r.pages[i] for i in pages]):
        b = p.mediabox; m = bleed * MM
        box = RectangleObject((float(b.left) + m, float(b.bottom) + m, float(b.right) - m, float(b.top) - m))
        p.mediabox = p.cropbox = p.trimbox = p.bleedbox = p.artbox = box
        w.add_page(p)
    os.makedirs(os.path.dirname(out), exist_ok=True); w.compress_identical_objects(); w.write(out)

def fields(src_html, query):
    js = os.path.join(K, 'tools/form_fields.js')
    return json.loads(subprocess.check_output(['node', js, os.path.join(K, 'src', src_html), query]))

def fill_in(name, out, query=''):
    pages = fields(name + '.html', query)
    base = os.path.join(K, 'private' if query else '', 'print', name + '.pdf')
    r = PdfReader(base); H = float(r.pages[0].mediabox.height); W = float(r.pages[0].mediabox.width)
    # the form pages are printed without their example words, so nothing sits under what you type
    blank = os.path.join(K, 'private', 'blank.pdf'); os.makedirs(os.path.dirname(blank), exist_ok=True)
    subprocess.check_call(['node', os.path.join(K, 'tools/form_fields.js'), os.path.join(K, 'src', name + '.html'), query, blank])
    buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(W, H)); none = Color(0, 0, 0, 0); ink = Color(0, 32 / 255, 92 / 255); n = 0
    for fs in pages:
        s = 72 / 96
        for f in fs:
            n += 1; x, y, w, h = f['x'] * s, H - (f['y'] + f['h']) * s, f['w'] * s, f['h'] * s
            if f['kind'] == 'tick':
                c.acroForm.checkbox(name=f'tick{n}', tooltip=f['tip'], x=x, y=y, size=min(w, h), buttonStyle='check', borderWidth=0, borderColor=none, fillColor=none, textColor=ink, forceBorder=False)
            else:
                c.acroForm.textfield(name=f'box{n}', tooltip=f['tip'], x=x, y=y, width=w, height=h, value=f.get('value', ''), fontName='Helvetica', fontSize=f.get('size', 9.5), borderWidth=0, borderColor=none,
                                     fillColor=none, textColor=ink, forceBorder=False, fieldFlags='multiline' if f.get('multi') else '', maxlen=2000)
        c.showPage()
    c.save(); buf.seek(0)
    w = PdfWriter(clone_from=PdfReader(buf))
    right = {f'box{i}' for i, f in enumerate((f for fs in pages for f in fs), 1) if f.get('right')}
    for p in w.pages:
        for a in p.get('/Annots', []):
            if a.get_object()['/T'] in right: a.get_object()[NameObject('/Q')] = NumberObject(2)
    w.root_object['/AcroForm']['/DR']['/Font'][NameObject('/ZaDb')] = DictionaryObject({NameObject('/Type'): NameObject('/Font'), NameObject('/Subtype'): NameObject('/Type1'), NameObject('/BaseFont'): NameObject('/ZapfDingbats')})
    for p, b in zip(w.pages, PdfReader(blank).pages): p.merge_page(b, over=False)
    if name == '02-letterhead':  # printed with 3 mm bleed: cut it off for the screen
        m = 3 * MM; box = RectangleObject((m, m, W - m, H - m))
        for p in w.pages: p.mediabox = p.cropbox = p.trimbox = p.bleedbox = p.artbox = box
    os.makedirs(os.path.dirname(out), exist_ok=True); w.write(out); os.remove(blank)
    print('form', os.path.relpath(out, K), n, 'boxes')

for s, o in SEND:
    p = os.path.join(K, 'print', s + '.pdf')
    if os.path.exists(p): trim(p, os.path.join(K, 'digital/send', f'vector-edge-{o}.pdf')); print('send', o, os.path.getsize(os.path.join(K, 'digital/send', f'vector-edge-{o}.pdf')) // 1024, 'KB')
    else: print('missing', s)
for i, o in enumerate(CARDS): trim(os.path.join(K, 'print/38-product-instructions.pdf'), os.path.join(K, f'digital/send/how-to-{o}.pdf'), (2 * i, 2 * i + 1))
if os.path.exists(os.path.join(K, 'private/print/01-business-card.pdf')): trim(os.path.join(K, 'private/print/01-business-card.pdf'), os.path.join(K, 'digital/private/send/vector-edge-business-card.pdf'))
for s, o in FORMS:
    fill_in(s, os.path.join(K, 'digital/fill-in', f'vector-edge-{o}.pdf'))
    if os.path.exists(os.path.join(K, 'private/print', s + '.pdf')): fill_in(s, os.path.join(K, 'digital/private/fill-in', f'vector-edge-{o}.pdf'), '?owner')
