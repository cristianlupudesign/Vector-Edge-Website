"""Round box stickers: the cut lines, one file per sheet, and small picture files.

  node build.js 55-                 first: the artwork
  python3 tools/box_stickers.py     then this

- print/55-round-box-stickers.pdf (five sheets) becomes five PDFs, one per sheet. Every sticker gets a 127 mm cut line in the
  spot colour CutContour, on its own layer, so the cutter finds it by itself (Roland VersaWorks and most others).
- print/55a-round-box-stickers-singles.pdf gets the same line on every page, and a bookmark for every sticker.
- artwork/55b-round-pictures-*.png get a palette, a third of the size with no change to see.
Needs: pypdf, Pillow. The sheet's measures are the ones in src/55-round-box-stickers.html.
"""
import glob, json, os, re, subprocess
from multiprocessing import Pool
from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.generic import (ArrayObject, DecodedStreamObject, DictionaryObject, FloatObject, NameObject, NumberObject, TextStringObject, BooleanObject)

KIT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MM = 72 / 25.4
R = 63.5                                    # the cut, mm
FIRST, PITCH, COLS, ROWS = 89, 136, 3, 7    # centre of the first sticker, from one to the next
N = NameObject

# names of the sheets and stickers, from the list itself
LIST = json.loads(subprocess.run(['node', '-e', '''
  globalThis.window = {}; require(process.argv[1]);
  console.log(JSON.stringify(window.VE_BOX.SHEETS.map((s) => [s.name, s.items.map((i) => i.id)])))''',
  os.path.join(KIT, 'src/55-box-stickers.js')], capture_output=True, text=True, check=True).stdout)


def circle(x, y, r):
    k = r * .5522847498
    p = lambda *v: ' '.join(f'{a:.3f}' for a in v)
    return (f'{p(x + r, y)} m {p(x + r, y + k, x + k, y + r, x, y + r)} c {p(x - k, y + r, x - r, y + k, x - r, y)} c '
            f'{p(x - r, y - k, x - k, y - r, x, y - r)} c {p(x + k, y - r, x + r, y - k, x + r, y)} c s')


class Cut:
    """adds the CutContour colour and the two layers to a writer, then the lines to its pages"""
    def __init__(self, w):
        self.w = w
        layer = lambda name: w._add_object(DictionaryObject({N('/Type'): N('/OCG'), N('/Name'): TextStringObject(name)}))
        self.art, self.cut = layer('Print'), layer('CutContour')
        both = lambda: ArrayObject([self.art, self.cut])
        w._root_object[N('/OCProperties')] = DictionaryObject({N('/OCGs'): both(), N('/D'): DictionaryObject({N('/Order'): both(), N('/ON'): both()})})
        nums = lambda *v: ArrayObject([FloatObject(a) for a in v])
        tint = DictionaryObject({N('/FunctionType'): NumberObject(2), N('/Domain'): nums(0, 1), N('/C0'): nums(0, 0, 0, 0), N('/C1'): nums(0, 1, 0, 0), N('/N'): NumberObject(1)})
        self.colour = w._add_object(ArrayObject([N('/Separation'), N('/CutContour'), N('/DeviceCMYK'), tint]))
        self.over = w._add_object(DictionaryObject({N('/Type'): N('/ExtGState'), N('/OP'): BooleanObject(True), N('/op'): BooleanObject(True), N('/OPM'): NumberObject(1)}))

    def stream(self, text):
        s = DecodedStreamObject(); s.set_data(text.encode()); return self.w._add_object(s.flate_encode())

    def page(self, p, centres, wide, high):
        res = p['/Resources'].get_object()
        p[N('/Resources')] = res = DictionaryObject(res)
        for key, name, ref in (('/ColorSpace', '/VeCut', self.colour), ('/ExtGState', '/VeOver', self.over), ('/Properties', '/VeArt', self.art), ('/Properties', '/VeLine', self.cut)):
            part = DictionaryObject(res[key].get_object()) if key in res else DictionaryObject()
            part[N(name)] = ref; res[N(key)] = part
        old = p['/Contents']; old = list(old.get_object()) if isinstance(old.get_object(), ArrayObject) else [p.raw_get('/Contents')]
        top = float(p.mediabox.top)
        for box in ('/MediaBox', '/CropBox', '/TrimBox', '/BleedBox', '/ArtBox'): p.pop(N(box), None)
        p[N('/MediaBox')] = ArrayObject([FloatObject(round(v, 3)) for v in (0, top - high * MM, wide * MM, top)])   # the browser rounds the page up
        lines = ' '.join(circle(x * MM, top - y * MM, R * MM) for x, y in centres)
        p[N('/Contents')] = ArrayObject([self.stream('/OC /VeArt BDC q'), *old, self.stream(f'Q EMC /OC /VeLine BDC q /VeOver gs /VeCut CS 1 SCN .25 w {lines} Q EMC')])


def save(w, name, title):
    w.add_metadata({'/Title': title, '/Author': 'Vector Edge', '/Producer': 'Vector Edge brand kit'})
    w.write(os.path.join(KIT, 'print', name)); print('pdf ', name, f'{os.path.getsize(os.path.join(KIT, "print", name)) // 1024} KB')


def sheet(i):
    name, ids = LIST[i]; r = PdfReader(SHEETS); assert len(r.pages) == len(LIST), 'sheets and list differ'
    grid = [(FIRST + c * PITCH, FIRST + r * PITCH) for r in range(ROWS) for c in range(COLS)]
    assert len(ids) == len(grid), f'{name}: {len(ids)} stickers on a sheet of {len(grid)}'
    w = PdfWriter(); w.add_page(r.pages[i]); Cut(w).page(w.pages[0], grid, 450, 994)
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    save(w, f'55-round-box-stickers-{i + 1}-{slug}.pdf', f'Round box stickers {i + 1} of {len(LIST)}: {name}, 127 mm')


def singles():
    r = PdfReader(ONE); ids = [i for _, l in LIST for i in l]; assert len(r.pages) == len(ids), 'pages and list differ'
    w = PdfWriter(); c = Cut(w); w.append(r, import_outline=False)
    for p in w.pages: c.page(p, [(66.5, 66.5)], 133, 133)
    at = 0
    for name, l in LIST:
        head = w.add_outline_item(name, at)
        for i in l: w.add_outline_item(i.replace('-', ' ').capitalize(), at, parent=head); at += 1
    save(w, os.path.basename(ONE), 'Round box stickers, one on a page, 127 mm')


def small(f):
    im = Image.open(f)
    if im.mode != 'P': im.convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f, optimize=True)


def go(job): return globals()[job[0]](*job[1:])


SHEETS, ONE = os.path.join(KIT, 'print/55-round-box-stickers.pdf'), os.path.join(KIT, 'print/55a-round-box-stickers-singles.pdf')
if __name__ == '__main__':
    jobs = [('sheet', i) for i in range(len(LIST))] if os.path.exists(SHEETS) else []
    if os.path.exists(ONE) and '/OCProperties' not in PdfReader(ONE).trailer['/Root']: jobs.append(('singles',))
    jobs += [('small', f) for f in sorted(glob.glob(os.path.join(KIT, 'artwork/55b-round-pictures-*.png')))]
    with Pool(4) as pool: pool.map(go, jobs, chunksize=1)
    if os.path.exists(SHEETS): os.remove(SHEETS)
    print('pictures', len(glob.glob(os.path.join(KIT, 'artwork/55b-round-pictures-*.png'))))
