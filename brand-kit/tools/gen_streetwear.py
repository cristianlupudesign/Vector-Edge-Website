"""Generate reflective HTV cut files (mm) + a JS path table for the streetwear mockups."""
import re, json, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

KIT = '/home/user/Vector-Edge-Website/brand-kit'
mark = open(KIT + '/assets/logo-mark.svg').read()
(blue_d, yel_d) = [d for _, d in re.findall(r'fill="(#[0-9A-F]+)" fill-rule="evenodd" d="([^"]+)"', mark)]

NUM = re.compile(r'(-?\d+\.?\d*),(-?\d+\.?\d*)')
def pts(d): return [(float(a), float(b)) for a, b in NUM.findall(d)]
def bbox_d(d):
    p = pts(d); xs = [a for a, _ in p]; ys = [b for _, b in p]
    return min(xs), min(ys), max(xs), max(ys)
def xform(d, s, ox, oy):
    return NUM.sub(lambda m: f"{(float(m.group(1)) - ox) * s:.2f},{(float(m.group(2)) - oy) * s:.2f}", d)

# Bebas Neue glyph outlines -> mm path
font = TTFont(KIT + '/assets/fonts/BebasNeue-400.woff2')
gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
def text_path(txt, cap_mm, tracking_em=0.04, dx=0, dy=0):
    # returns (d, width_mm, height_mm) with top of caps at y=0
    capH = font['OS/2'].sCapHeight or 700
    s = cap_mm / capH
    x = 0; ds = []
    for ch in txt:
        g = cmap[ord(ch)]; glyph = gs[g]
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (s, 0, 0, -s, x * s + dx, capH * s + dy))
        glyph.draw(tp); ds.append(pen.getCommands())
        x += glyph.width + tracking_em * upm
    x -= tracking_em * upm
    return ' '.join(ds), x * s, cap_mm

def rect(x, y, w, h): return f"M{x:.2f},{y:.2f} L{x+w:.2f},{y:.2f} L{x+w:.2f},{y+h:.2f} L{x:.2f},{y+h:.2f} Z"
def shift_path(d, dx, dy):
    # works for SVGPathPen output: commands followed by space separated coords "x y"
    out = []; toks = re.findall(r'[MLQCZ]|-?\d+\.?\d*(?:e-?\d+)?', d)
    i = 0; cmd = None; buf = []
    for t in toks:
        if t in 'MLQCZ': out.append(t); continue
        buf.append(float(t))
        if len(buf) == 2:
            out.append(f"{buf[0] + dx:.2f} {buf[1] + dy:.2f}"); buf = []
    return ' '.join(out)

E = {}
# a) hoodie back: whole mark 380 mm wide. Blue part = DTF print, shard = reflective HTV.
MW = 380; s = MW / 232
bx0, by0, bx1, by1 = bbox_d(blue_d); yx0, yy0, yx1, yy1 = bbox_d(yel_d)
ox, oy = min(bx0, yx0), min(by0, yy0)
E['hoodieMarkBlue'] = dict(d=xform(blue_d, s, ox, oy), w=(max(bx1, yx1) - ox) * s, h=(max(by1, yy1) - oy) * s, kind='dtf')
E['hoodieBackShard'] = dict(d=xform(yel_d, s, yx0, yy0), w=(yx1 - yx0) * s, h=(yy1 - yy0) * s, kind='reflective',
                            offset=[(yx0 - ox) * s, (yy0 - oy) * s])
# b) cap mark: whole mark, 55 mm wide, single colour
cs = 55 / (max(bx1, yx1) - ox)
E['capMark'] = dict(d=xform(blue_d, cs, ox, oy) + ' ' + xform(yel_d, cs, ox, oy), w=55, h=(max(by1, yy1) - oy) * cs, kind='reflective')
# c) stripes / bands
def stripes(w, h, n, gap):
    return ' '.join(rect(0, i * (h + gap), w, h) for i in range(n)), w, n * h + (n - 1) * gap
d, w, h = stripes(170, 18, 2, 10); E['hoodieSleeveStripes'] = dict(d=d, w=w, h=h, kind='reflective')
d, w, h = stripes(120, 10, 2, 6); E['teeSleeveStripes'] = dict(d=d, w=w, h=h, kind='reflective')
d, w, h = stripes(190, 20, 2, 12); E['cargoHemBands'] = dict(d=d, w=w, h=h, kind='reflective')
d, w, h = stripes(100, 12, 1, 0); E['cargoFlapStrip'] = dict(d=d, w=w, h=h, kind='reflective')
# d) coach jacket yoke bar with knocked-out "MAKE THEM SELL."
_, tw, th = text_path('MAKE THEM SELL.', 20)
BW, BH = 300, 34
td, _, _ = text_path('MAKE THEM SELL.', 20, 0.04, (BW - tw) / 2, (BH - th) / 2)
E['coachYokeBar'] = dict(d=rect(0, 0, BW, BH) + ' ' + td, w=BW, h=BH, kind='reflective', evenodd=True)
# e) tee back: reflective "CUT · WEED · APPLY" line under the back graphic (solid letters)
td, tw, th = text_path('CUT · WEED · APPLY', 16, 0.12)
E['teeBackLine'] = dict(d=td, w=tw, h=th, kind='reflective')

# cut files (only the reflective ones)
names = {'hoodieBackShard': 'hoodie-back-shard', 'capMark': 'cap-mark', 'hoodieSleeveStripes': 'hoodie-sleeve-stripes',
         'teeSleeveStripes': 'tee-sleeve-stripes', 'cargoHemBands': 'cargo-hem-bands', 'cargoFlapStrip': 'cargo-flap-strip',
         'coachYokeBar': 'coach-yoke-bar', 'teeBackLine': 'tee-back-line'}
for k, fn in names.items():
    e = E[k]; W, H = round(e['w'], 2), round(e['h'], 2)
    svg = (f'<?xml version="1.0" encoding="UTF-8"?>\n<!-- Vector Edge streetwear · reflective HTV cut file · {fn} · {W} x {H} mm actual size.\n'
           f'     Mirror before cutting reflective HTV. Weed, then heat-press to the reflective vinyl maker\'s time and temperature. -->\n'
           f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">'
           f'<path fill="#9EA2A6" fill-rule="{"evenodd" if e.get("evenodd") else "nonzero"}" d="{e["d"]}"/></svg>\n')
    open(f'{KIT}/artwork/cut/{fn}.svg', 'w').write(svg)
    e['file'] = f'artwork/cut/{fn}.svg'
for e in E.values(): e['w'] = round(e['w'], 2); e['h'] = round(e['h'], 2)
open(KIT + '/src/33-streetwear-paths.js', 'w').write('/* Generated: reflective + mark geometry in mm (shared by 33/34). */\nwindow.VE_PATHS = ' + json.dumps(E) + ';\n')
for k, e in E.items(): print(k, e['w'], e['h'], e.get('offset', ''))
