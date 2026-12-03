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
D = SP + '/dl/'
F = {
  'instr_it': f'{SP}/dl/InstrumentSerif-Italic.ttf.ttf',
  'instr': f'{SP}/dl/InstrumentSerif-Regular.ttf.ttf',
  'mono': f'{SP}/fonts/plexmono.ttf',
  'fraunces': f'{SP}/fonts/fraunces.ttf',
  'bagel': D+'BagelFatOne-Regular.ttf', 'shrik': D+'Shrikhand-Regular.ttf', 'titan': D+'TitanOne-Regular.ttf',
  'gloock': D+'Gloock-Regular.ttf', 'chango': D+'Chango-Regular.ttf', 'dmit': D+'DMSerifDisplay-Italic.ttf',
}
VAR = {
  'unbounded': (f'{SP}/dl/Unbounded.ttf', {'wght': 560}),
  'fredoka': (f'{SP}/dl/Fredoka.ttf', {'wght': 680, 'wdth': 112}),
  'syne': (f'{SP}/dl/Syne.ttf', {'wght': 700}),
  'rubik': (D+'Rubik.ttf', {'wght': 900}), 'bigsh': (D+'BigShoulders.ttf', {'wght': 900, 'opsz': 72}),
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

