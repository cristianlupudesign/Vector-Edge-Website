"""Seven logo concepts for lamina skins. Text is outlined to SVG paths.
Fills use classes so one source renders in any colourway:
 .i ink fill, .a accent fill, .p paper fill, .si/.sa/.sp strokes (no fill)."""
import json, math, sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import RecordingPen, DecomposingRecordingPen
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon
from shapely.ops import unary_union

SP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = {
  'instr_it': f'{SP}/dl/InstrumentSerif-Italic.ttf.ttf',
  'instr': f'{SP}/dl/InstrumentSerif-Regular.ttf.ttf',
  'mono': f'{SP}/fonts/plexmono.ttf',
  'fraunces': f'{SP}/fonts/fraunces.ttf',
}
VAR = {
  'unbounded': (f'{SP}/dl/Unbounded.ttf', {'wght': 560}),
  'fredoka': (f'{SP}/dl/Fredoka.ttf', {'wght': 680, 'wdth': 112}),
  'syne': (f'{SP}/dl/Syne.ttf', {'wght': 700}),
  'brico': (f'{SP}/dl/BricolageGrotesque.ttf', {'wght': 800, 'wdth': 75, 'opsz': 96}),
}
_cache = {}
def font(key):
    if key in _cache: return _cache[key]
    if key in VAR:
        path, loc = VAR[key]
        f = TTFont(path)
        axes = {a.axisTag for a in f['fvar'].axes}
        f = instancer.instantiateVariableFont(f, {k: v for k, v in loc.items() if k in axes})
    else:
        f = TTFont(F[key])
    _cache[key] = f
    return f

class Flat(BasePen):
    def __init__(self, gs, steps=14):
        super().__init__(gs); self.c = []; self.cur = None; self.steps = steps
    def _moveTo(self, p): self.cur = [p]; self.c.append(self.cur)
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for k in range(1, self.steps + 1):
            t = k / self.steps; u = 1 - t
            self.cur.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],
                             u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]
        for k in range(1, self.steps + 1):
            t = k / self.steps; u = 1 - t
            self.cur.append((u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0], u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]))
    def _closePath(self): pass
    def _endPath(self): pass

def contours(gs, gname):
    rec = DecomposingRecordingPen(gs); gs[gname].draw(rec)
    out, cur = [], []
    for op, args in rec.value:
        cur.append((op, args))
        if op in ('closePath', 'endPath'): out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def text(key, s, size, x0, base, track=0, drop_dot=(), case=None):
    """Return dict(d, x_end, polys, glyphs[]) for a line of text.
    drop_dot: indexes of characters whose topmost contour (the dot) is removed."""
    f = font(key); gs = f.getGlyphSet(); cmap = f.getBestCmap()
    upm = f['head'].unitsPerEm; k = size / upm; hm = f['hmtx']
    x = x0; d = ''; polys = []; glyphs = []
    for idx, ch in enumerate(s):
        g = cmap[ord(ch)]
        cs = contours(gs, g)
        # per-contour bounds (font units)
        info = []
        for c in cs:
            fl = Flat(gs)
            rp = RecordingPen(); rp.value = c; rp.replay(fl)
            pts = [p for cc in fl.c for p in cc]
            info.append((c, fl.c, max(p[1] for p in pts), min(p[1] for p in pts), min(p[0] for p in pts), max(p[0] for p in pts)))
        dot = None
        if idx in drop_dot and len(info) > 1:
            dot = max(info, key=lambda t: t[3])  # highest bottom edge = the tittle
            info = [t for t in info if t is not dot]
        tf = (k, 0, 0, -k, x, base)
        gx = []
        for c, fls, top, bot, l, r in info:
            pen = SVGPathPen(gs); rp = RecordingPen(); rp.value = c; rp.replay(TransformPen(pen, tf))
            d += pen.getCommands()
            for pl in fls:
                if len(pl) > 2: polys.append([(x + px * k, base - py * k) for px, py in pl])
            gx.append((l, r, top, bot))
        if not gx:
            x += hm[g][0] * k + track; continue
        L = min(t[0] for t in gx); R = max(t[1] for t in gx); T = max(t[2] for t in gx); B = min(t[3] for t in gx)
        glyph = dict(ch=ch, x0=x + L * k, x1=x + R * k, top=base - T * k, bottom=base - B * k)
        if dot:
            glyph['dot'] = dict(cx=x + (dot[4] + dot[5]) / 2 * k, cy=base - (dot[2] + dot[3]) / 2 * k,
                                r=(dot[2] - dot[3]) / 2 * k)
        glyphs.append(glyph)
        x += hm[g][0] * k + track
    return dict(d=d, x=x - track, polys=polys, g=glyphs)

def shape_of(polys):
    geo = None
    for p in polys:
        P = Polygon(p).buffer(0)
        geo = P if geo is None else geo.symmetric_difference(P)
    return geo

def poly_d(geo, holes=False):
    geos = getattr(geo, 'geoms', [geo])
    out = ''
    for g in geos:
        rings = [g.exterior] + (list(g.interiors) if holes else [])
        for r in rings:
            cs = list(r.coords)
            out += 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in cs[:-1]) + 'Z'
    return out

def rrect(x, y, w, h, r):
    return (f'M{x+r:.2f} {y:.2f}H{x+w-r:.2f}A{r} {r} 0 0 1 {x+w:.2f} {y+r:.2f}V{y+h-r:.2f}'
            f'A{r} {r} 0 0 1 {x+w-r:.2f} {y+h:.2f}H{x+r:.2f}A{r} {r} 0 0 1 {x:.2f} {y+h-r:.2f}'
            f'V{y+r:.2f}A{r} {r} 0 0 1 {x+r:.2f} {y:.2f}Z')

def leaf(cx, cy, length, width, angle):
    """Pointed leaf (vesica) centred at cx,cy."""
    a = math.radians(angle); ca, sa = math.cos(a), math.sin(a)
    def P(u, v): return (cx + u * ca - v * sa, cy + u * sa + v * ca)
    h = length / 2; w = width
    p0 = P(-h, 0); p1 = P(h, 0); c1 = P(0, -w); c2 = P(0, w)
    return (f'M{p0[0]:.2f} {p0[1]:.2f}Q{c1[0]:.2f} {c1[1]:.2f} {p1[0]:.2f} {p1[1]:.2f}'
            f'Q{c2[0]:.2f} {c2[1]:.2f} {p0[0]:.2f} {p0[1]:.2f}Z')

C = []
def add(cid, name, kind, idea, lockup, mark, notes):
    C.append(dict(id=cid, name=name, kind=kind, idea=idea, lockup=lockup, mark=mark, notes=notes))

# ---------------- 1. Leaf: elegant italic serif ----------------
t = text('instr_it', 'lamina', 104, 4, 86, track=-1, drop_dot=(3,))
dot = t['g'][3]['dot']
leafd = leaf(dot['cx'] + 4, dot['cy'] - 4, 30, 8.5, -40)
sk = text('instr', 'SKINS', 17, 0, 0)
skw = sk['x']
sx = t['x'] - skw * 1.0 - 4 * 6  # tracked width approx
s2 = text('instr', 'SKINS', 17, t['x'] - 92, 118, track=6)
body = f'<path class="i" d="{t["d"]}"/><path class="a" d="{leafd}"/>' \
       f'<path class="si" stroke-width="1" d="M{t["g"][0]["x0"]+4:.1f} 112.5H{t["x"]-104:.1f}"/>' \
       f'<path class="i" d="{s2["d"]}"/>'
lock = dict(vb=f'0 0 {t["x"]+8:.0f} 126', body=body)
m = text('instr_it', 'l', 74, 0, 0)
mw = m['g'][0]['x1'] - m['g'][0]['x0']
m = text('instr_it', 'l', 74, 32 - mw / 2 - (m['g'][0]['x0']), 55)
mark = dict(vb='0 0 64 64', body=f'<circle class="si" stroke-width="1.6" cx="32" cy="32" r="30"/>'
            f'<path class="i" d="{m["d"]}"/><path class="a" d="{leaf(43.5, 16.5, 15, 4.4, -38)}"/>')
add('leaf', 'Leaf', 'Elegant', 'In botany a lamina is the blade of a leaf. A fine italic serif with the dot of the i drawn as a single leaf, and SKINS set small and wide underneath.',
    lock, mark, 'Feels premium and calm. Leaf dot works in one colour. Thin strokes need care below 24px, so the favicon uses the monogram.')

# ---------------- 2. Offset: modern geometric ----------------
t = text('unbounded', 'lamina', 60, 74, 58, track=-1.5, drop_dot=(3,))
ig = t['g'][3]
dw = ig['x1'] - ig['x0']
slab = rrect(ig['x0'] + 2.5, 9.5, dw, dw * 0.62, 2)
markb = (f'<path class="si" stroke-width="3.6" d="{rrect(4, 14, 34, 52, 8)}"/>'
         f'<path class="a" d="{rrect(18, 4, 34, 52, 8)}"/>'
         f'<circle class="p" cx="27" cy="13" r="3.4"/>')
sk = text('mono', 'skins', 17, t['x'] + 12, 58, track=0.5)
body = f'<g>{markb}</g><path class="i" d="{t["d"]}"/><path class="a" d="{slab}"/><path class="i" d="{sk["d"]}" opacity=".62"/>'
lock = dict(vb=f'0 0 {sk["x"]+6:.0f} 72', body=body)
mark = dict(vb='0 0 64 64', body=f'<g transform="translate(3 2)">{markb}</g>')
add('offset', 'Offset', 'Modern', 'A device outline with a solid skin slid off it, as if mid-application. A wide geometric wordmark where the i takes a small offset panel instead of a dot.',
    lock, mark, 'Simple, confident and scalable. Reads as tech accessories at a glance. The mark is two rounded rectangles, so it works as an app-style icon and on packaging tape.')

# ---------------- 3. Peel: quirky sticker ----------------
t = text('fredoka', 'lamina', 74, 34, 92, track=-1)
W = t['x'] + 30; H = 128
fold = 30
x1, y1 = W - 6, 12
sticker = (f'M{12+18} {y1}H{x1-fold}L{x1} {y1+fold}V{H-18-6}A18 18 0 0 1 {x1-18} {H-6}'
           f'H30A18 18 0 0 1 12 {H-24}V{y1+18}A18 18 0 0 1 30 {y1}Z')
flap = f'M{x1-fold} {y1}L{x1-fold+2} {y1+fold-4}Q{x1-fold+3} {y1+fold-1} {x1-4} {y1+fold}L{x1} {y1+fold}Z'
shadow = f'M{x1-fold+2} {y1+fold-2}L{x1-2} {y1+fold+2}L{x1} {y1+fold}Z'
sk = text('mono', 'SKINS', 12, 36, 112, track=2.4)
body = (f'<g transform="rotate(-4 {W/2:.0f} {H/2:.0f})">'
        f'<path class="a" d="{sticker}"/>'
        f'<path class="p" d="{t["d"]}"/>'
        f'<path class="p" d="{sk["d"]}" opacity=".8"/>'
        f'<path class="i" d="{shadow}" opacity=".18"/>'
        f'<path class="pp" d="{flap}"/></g>')
lock = dict(vb=f'-4 -6 {W+8:.0f} {H+12}', body=body)
ml = text('fredoka', 'l', 62, 0, 0); lw = ml['g'][0]['x1'] - ml['g'][0]['x0']
ml = text('fredoka', 'l', 62, 30 - lw / 2 - ml['g'][0]['x0'], 52)
mark = dict(vb='0 0 64 64', body=(f'<g transform="rotate(-6 32 32)"><path class="a" d="M18 6H42L58 22V44A14 14 0 0 1 44 58H20A14 14 0 0 1 6 44V18A12 12 0 0 1 18 6Z"/>'
            f'<path class="p" d="{ml["d"]}"/><path class="pp" d="M42 6L43 20Q43.5 21.5 45 21.5L58 22Z"/></g>'))
add('peel', 'Peel', 'Quirky', 'The logo is a sticker. A soft, chunky wordmark on a die-cut label with its corner lifting, slightly off-square like it was stuck on by hand.',
    lock, mark, 'Friendly and fun, says exactly what the product is. Great for social, stickers in parcels and kids-to-gamers audiences. Less premium than the others.')

# ---------------- 4. Proof: print-room technical ----------------
t = text('mono', 'LAMINA', 46, 78, 62, track=7)
bx0, bx1, by0, by1 = 70, t['x'] + 10, 20, 72
def crop(x, y, dx, dy):
    return f'M{x} {y-dy*6}V{y-dy*18}M{x-dx*6} {y}H{x-dx*18}'
crops = ''.join(crop(x, y, dx, dy) for x, y, dx, dy in
                ((bx0, by0, 1, 1), (bx1, by0, -1, 1), (bx0, by1, 1, -1), (bx1, by1, -1, -1)))
reg = lambda cx, cy, r: (f'<circle class="si" stroke-width="2" cx="{cx}" cy="{cy}" r="{r}"/>'
                         f'<path class="si" stroke-width="2" d="M{cx-r-7} {cy}H{cx+r+7}M{cx} {cy-r-7}V{cy+r+7}"/>'
                         f'<circle class="a" cx="{cx}" cy="{cy}" r="{r*0.42:.1f}"/>')
sk = text('mono', 'SKINS', 10.5, bx0 + 1, 94, track=2.4)
dim = text('mono', '70.9 x 146.7 MM', 10.5, 0, 0, track=1.2)
dim = text('mono', '70.9 x 146.7 MM', 10.5, bx1 - dim['x'] - 1, 94, track=1.2)
body = (reg(30, 46, 15) + f'<path class="si" stroke-width="1.3" d="{crops}"/>'
        f'<path class="i" d="{t["d"]}"/><path class="i" d="{sk["d"]}"/><path class="a" d="{dim["d"]}"/>')
lock = dict(vb=f'0 0 {bx1+20:.0f} 102', body=body)
mark = dict(vb='0 0 64 64', body=reg(32, 32, 17) + '<path class="si" stroke-width="1.6" d="M4 14V4H14M50 4H60V14M60 50V60H50M14 60H4V50"/>')
add('proof', 'Proof', 'Technical', 'Borrowed from the print room: a registration target, crop marks and a monospaced wordmark with a real device size printed beside it. Precision is the brand.',
    lock, mark, 'Credible and distinctive for a made-to-measure product. The size line can change per product, page or post. Can feel cold, so the accent colour has to do the warmth.')

# ---------------- 5. Strata: stacked sheets ----------------
def stack(x, y, n=5, w=40, h=7.5, gap=3.2, step=3.6, cls=('i', 'i', 'i', 'i', 'a')):
    s = ''
    for k in range(n):
        s += f'<path class="{cls[k]}" d="{rrect(x + k*step, y + k*(h+gap), w - (n-1)*step, h, h/2)}"/>'
    return s
t = text('syne', 'lamina', 58, 70, 54, track=-1)
sk = text('mono', 'skins', 15, t['x'] + 10, 54, track=0.5)
body = stack(4, 6) + f'<path class="i" d="{t["d"]}"/><path class="a" d="{sk["d"]}"/>'
lock = dict(vb=f'0 0 {sk["x"]+6:.0f} 66', body=body)
mark = dict(vb='0 0 64 64', body=stack(6, 6.5, n=5, w=48, h=8, gap=2.6, step=3.2))
add('strata', 'Strata', 'Bold', 'Lamina also means a thin layer. Five sheets stacked and offset, the last one in colour: vinyl, laminate, adhesive, your device. Paired with a wide, slightly odd sans.',
    lock, mark, 'Abstract enough to grow beyond phones. The offset stack is memorable and animates well (sheets sliding in). Wordmark has character without being silly.')

# ---------------- 6. Kiss-cut: contour sticker ----------------
t = text('brico', 'lamina', 92, 30, 98, track=2.5, drop_dot=(3,))
ig = t['g'][3]['dot']
geo = shape_of(t['polys'])
dotc = Polygon([(ig['cx'] + ig['r'] * 1.1 * math.cos(a / 20 * math.tau), ig['cy'] + ig['r'] * 1.1 * math.sin(a / 20 * math.tau)) for a in range(20)])
outline = unary_union([geo, dotc]).buffer(13, quad_segs=10).buffer(-4, quad_segs=10)
outline = Polygon(outline.exterior) if outline.geom_type == 'Polygon' else unary_union([Polygon(g.exterior) for g in outline.geoms])
od = poly_d(outline)
minx, miny, maxx, maxy = outline.bounds
sk = text('mono', 'SKINS', 13, 0, 0, track=3)
sk = text('mono', 'SKINS', 13, maxx - sk['x'], maxy + 22, track=3)
body = (f'<path class="p" d="{od}"/><path class="sa" stroke-width="2.2" stroke-dasharray="7 5" stroke-linecap="round" d="{od}"/>'
        f'<path class="i" d="{t["d"]}"/><circle class="a" cx="{ig["cx"]:.1f}" cy="{ig["cy"]:.1f}" r="{ig["r"]*1.1:.1f}"/>'
        f'<path class="i" d="{sk["d"]}" opacity=".7"/>')
lock = dict(vb=f'{minx-4:.0f} {miny-4:.0f} {maxx-minx+8:.0f} {maxy-miny+32:.0f}', body=body)
ml = text('brico', 'l', 58, 0, 0, drop_dot=())
lw = ml['g'][0]['x1'] - ml['g'][0]['x0']
ml = text('brico', 'l', 58, 26 - lw / 2 - ml['g'][0]['x0'], 50)
g2 = unary_union([shape_of(ml['polys']), Polygon([(44 + 7 * math.cos(a / 20 * math.tau), 43 + 7 * math.sin(a / 20 * math.tau)) for a in range(20)])])
o2 = g2.buffer(9, quad_segs=10).buffer(-2, quad_segs=10)
o2 = Polygon(o2.exterior) if o2.geom_type == 'Polygon' else unary_union([Polygon(g.exterior) for g in o2.geoms])
o2d = poly_d(o2)
mark = dict(vb='0 0 64 64', body=f'<path class="p" d="{o2d}"/><path class="sa" stroke-width="1.8" stroke-dasharray="5 3.5" stroke-linecap="round" d="{o2d}"/><path class="i" d="{ml["d"]}"/><circle class="a" cx="44" cy="43" r="7"/>')
add('kisscut', 'Kiss-cut', 'Playful', 'A heavy condensed wordmark with the cutting line traced around it, exactly how a contour-cut sticker leaves the plotter. The i-dot is a round colour sticker.',
    lock, mark, 'Shows the craft of cutting to shape. Loud and recognisable from across a feed. The dashed line needs a 2px minimum, so very small uses drop it.')

# ---------------- 7. Contour: topographic device ----------------
import random
random.seed(7)
def contour_mark(x, y, w, h, r, cid):
    cx, cy = x + w * 0.66, y + h * 0.26
    ph = [random.uniform(0, math.tau) for _ in range(3)]
    rings = ''
    for k in range(1, 13):
        R = k * 5.2
        pts = []
        for s in range(72):
            a = s / 72 * math.tau
            rr = R * (1 + 0.13 * math.sin(2 * a + ph[0] + k * .15) + 0.07 * math.sin(3 * a + ph[1]) + 0.05 * math.sin(5 * a + ph[2] - k * .2))
            pts.append((cx + rr * math.cos(a) * 1.05, cy + rr * math.sin(a)))
        rings += 'M' + ' L'.join(f'{px:.1f} {py:.1f}' for px, py in pts) + 'Z'
    return (f'<clipPath id="{cid}"><path d="{rrect(x, y, w, h, r)}"/></clipPath>'
            f'<path class="a" d="{rrect(x, y, w, h, r)}"/>'
            f'<path class="sp" stroke-width="1.15" clip-path="url(#{cid})" d="{rings}"/>'
            f'<circle class="p" cx="{cx:.1f}" cy="{cy:.1f}" r="2.6"/>')
t = text('fraunces', 'lamina', 62, 62, 56, track=-0.5)
sk = text('mono', 'skins', 15, t['x'] + 10, 56, track=0.5)
body = contour_mark(4, 4, 40, 64, 9, 'cl1') + f'<path class="i" d="{t["d"]}"/><path class="i" d="{sk["d"]}" opacity=".6"/>'
lock = dict(vb=f'0 0 {sk["x"]+6:.0f} 72', body=body)
mark = dict(vb='0 0 64 64', body=contour_mark(13, 2, 38, 60, 9, 'cl2'))
add('contour', 'Contour', 'Natural', 'A phone back filled with contour lines that ring the camera like a summit on a map: every device has its own terrain. Soft serif wordmark from the current type.',
    lock, mark, 'Warm, outdoorsy and specific to devices. Ties into the nature-inspired Series 01 designs. The line pattern needs at least 40px to read; a solid version covers favicons.')

json.dump(C, open(sys.argv[1], 'w'))
print('built', len(C))
