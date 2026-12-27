"""Streetwear range, heat-transfer vinyl (HTV) only: cut files in mm + the data the sheets and pictures draw from.

Run:  python3 tools/gen_streetwear.py            (needs fonttools, brotli, shapely)
Out:  artwork/cut/<nn-design>-<film>.svg         one file per film colour per design, true size, NOT mirrored
      src/33-streetwear-data.js                  the same shapes for 33-streetwear-mockups.html and 34-streetwear-posts.html
Then it checks every file: closed paths, size, thinnest film, thinnest gap, layers that overlap, letter height.
Colours of film: blue, yellow, white, oxford, silver (reflective). Never more than 3 in a design."""
import re, json, os, glob, math
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity, maximum_inscribed_circle

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = {'blue': '#0057FF', 'yellow': '#E5E521', 'white': '#FFFFFF', 'oxford': '#00205C', 'silver': '#9EA2A6'}
FILMNAME = {'blue': 'Blue HTV', 'yellow': 'Yellow HTV', 'white': 'White HTV', 'oxford': 'Oxford blue HTV', 'silver': 'Silver reflective HTV'}
MAXW = 480            # widest any file may be, so it fits a 500 mm roll
GAP = 14              # space between parts on the film

# ---------------------------------------------------------------- shapes
class S:
    """A shape as SVG commands (curves kept as curves), even-odd filled."""
    def __init__(s, cmds): s.c = cmds
    def map(s, f): return S([(k, [f(*p) for p in ps]) for k, ps in s.c])
    def scale(s, a, b=None): b = a if b is None else b; return s.map(lambda x, y: (x * a, y * b))
    def move(s, dx, dy): return s.map(lambda x, y: (x + dx, y + dy))
    def rot(s, deg, o=(0, 0)):
        a = math.radians(deg); c, n = math.cos(a), math.sin(a)
        return s.map(lambda x, y: (o[0] + (x - o[0]) * c - (y - o[1]) * n, o[1] + (x - o[0]) * n + (y - o[1]) * c))
    def __add__(s, o): return S(s.c + o.c)
    def rings(s, n=24):
        out = []; cur = []
        for k, ps in s.c:
            if k == 'M': cur = [ps[0]]
            elif k == 'L': cur.append(ps[0])
            elif k == 'C':
                a = cur[-1]; b, c, d = ps
                for i in range(1, n + 1):
                    t = i / n; u = 1 - t
                    cur.append(tuple(u**3 * a[j] + 3*u*u*t * b[j] + 3*u*t*t * c[j] + t**3 * d[j] for j in (0, 1)))
            elif k == 'Q':
                a = cur[-1]; b, d = ps
                for i in range(1, n + 1):
                    t = i / n; u = 1 - t
                    cur.append(tuple(u*u * a[j] + 2*u*t * b[j] + t*t * d[j] for j in (0, 1)))
            elif k == 'Z': out.append(cur); cur = []
        assert not cur, 'open path'
        return out
    @property
    def g(s):
        n = 4 if len(s.c) > 60 else 24
        r = None
        for ring in s.rings(n):
            p = Polygon(ring).buffer(0)
            r = p if r is None else r.symmetric_difference(p)
        return r
    @property
    def d(s): return ' '.join(k + ' '.join(f'{x:.2f},{y:.2f}' for x, y in ps) for k, ps in s.c)

def of(g, tol=0.02):
    g = g.simplify(tol); ps = [g] if g.geom_type == 'Polygon' else [p for p in g.geoms if p.geom_type == 'Polygon']
    c = []
    for p in ps:
        for r in [p.exterior, *p.interiors]:
            q = list(r.coords)[:-1]; c += [('M', [q[0]])] + [('L', [v]) for v in q[1:]] + [('Z', [])]
    return S(c)

def parse(d):
    c = []; toks = re.findall(r'[MLCZ]|-?\d+\.?\d*', d); i = 0; k = None
    need = {'M': 1, 'L': 1, 'C': 3}
    while i < len(toks):
        if toks[i] in 'MLCZ':
            k = toks[i]; i += 1
            if k == 'Z': c.append(('Z', []))
            continue
        n = need[k]; v = list(map(float, toks[i:i + 2 * n])); i += 2 * n
        c.append((k, list(zip(v[::2], v[1::2]))))
        if k == 'M': k = 'L'
    return S(c)

def paths(name):
    t = open(f'{KIT}/assets/{name}.svg').read()
    return [parse(d) for _, d in re.findall(r'fill="(#[0-9A-F]+)" fill-rule="evenodd" d="([^"]+)"', t)]
ARROW, SHARD = [p.move(-0.8, 0) for p in paths('logo-mark')]          # the two paths of the supplied logo mark
FULL = [p.move(-0.8, 0) for p in paths('logo-full')]                  # arrowhead, shard, letters, edge
MW, MH = 229.5, 195.5

class Font:
    def __init__(s, f):
        t = TTFont(f'{KIT}/assets/fonts/{f}'); s.gs = t.getGlyphSet(); s.cm = t.getBestCmap(); s.cap = t['OS/2'].sCapHeight
    def glyph(s, ch):
        p = DecomposingRecordingPen(s.gs); s.gs[s.cm[ord(ch)]].draw(p); c = []; last = None
        for k, a in p.value:
            if k == 'moveTo': c.append(('M', [a[0]])); last = a[0]
            elif k == 'lineTo': c.append(('L', [a[0]])); last = a[0]
            elif k == 'curveTo': c.append(('C', list(a))); last = a[-1]
            elif k == 'qCurveTo':
                a = list(a)
                for i in range(len(a) - 1):
                    e = a[i + 1] if i == len(a) - 2 else ((a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2)
                    c.append(('Q', [a[i], e]))
            else: c.append(('Z', []))
        return S(c), s.gs[s.cm[ord(ch)]].width
    def text(s, txt, cap, track=0.02, kern=None):
        """top of the capitals at y=0, first letter's ink at x=0"""
        k = cap / s.cap; x = 0; out = S([]); pos = []
        for i, ch in enumerate(txt):
            g, w = s.glyph(ch)
            if ch != ' ': out += g.move(x, 0)
            pos.append(x); x += w + track * 1000 + (kern[i] if kern and i < len(kern) else 0)
        out = out.scale(k, -k).move(0, cap); x0 = out.g.bounds[0]
        out = out.move(-x0, 0); out.pos = [p * k - x0 for p in pos]
        return out
HEAD, BEBAS, BOLD = Font('BarlowCondensed-900italic.woff2'), Font('BebasNeue-400.woff2'), Font('BarlowCondensed-700.woff2')
def fit(font, txt, width, **kw):
    b = font.text(txt, 100, **kw).g.bounds; return font.text(txt, 100 * width / (b[2] - b[0]), **kw)
def bar(a, b, w, cap='flat'): return LineString([a, b]).buffer(w / 2, cap_style=cap)
def cutcorner(w, h, c): return Polygon([(0, 0), (w - c * .7536, 0), (w, c), (w, h), (0, h)])

def part(name, **films): return dict(name=name, films={k: (v if isinstance(v, S) else of(v)) for k, v in films.items()})
def norm(p):
    b = unary_union([s.g for s in p['films'].values()]).bounds
    p['films'] = {k: s.move(-b[0], -b[1]) for k, s in p['films'].items()}
    p['w'], p['h'] = b[2] - b[0], b[3] - b[1]; p['off'] = (b[0], b[1]); return p
def mark(w, a, b=None):
    k = w / MW; A, B = ARROW.scale(k), SHARD.scale(k)
    return part('Logo mark', **({a: A, b: B} if b else {a: A + B}))
def logo(w, film):
    s = S([]);
    for p in FULL: s += p
    return part('Full logo', **{film: s.scale(w / 654.2)})

# ---------------------------------------------------------------- the designs
D = []
def design(**k): D.append(k)
def at(view, i, x, y, rot=0): return dict(view=view, part=i, x=round(x, 1), y=round(y, 1), rot=rot)

# 1. each word is drawn at the stage it names: cut line, weeded waste, finished letter
W = 320
c = fit(HEAD, 'CUT', W, track=.01); cg = c.g; ch = cg.bounds[3]
cutw = cg.difference(cg.buffer(-3.2, join_style='mitre'))
w = fit(HEAD, 'WEED', W - 26, track=.01); wg = w.g; wh = wg.bounds[3]
slab = box(0, 0, W, wh + 26).difference(affinity.translate(wg, 13, 13))
a = fit(HEAD, 'APPLY', W, track=.01); ah = a.g.bounds[3]
back = part('Three words', oxford=of(cutw) + a.move(0, ch + wh + 26 + 24), blue=of(affinity.translate(slab, 0, ch + 12)))
design(id='cut-weed-apply', title='Cut, weed, apply', garment='tee', col='bone',
       idea='Each word is shown at the stage it names: the cut line, the film with the letters weeded out, the finished letters.',
       parts=[back, mark(62, 'blue')], place=[at('back', 0, 250, 128), at('front', 1, 480, 176)], new=False)

# 2. the mark as a sticker, with its cut line in reflective film
k = 336 / MW; A, B = ARROW.scale(k), SHARD.scale(k); u = unary_union([A.g, B.g]).buffer(40, 32).buffer(-28, 32)
u = Polygon(u.exterior) if u.geom_type == 'Polygon' else u
design(id='kiss-cut', title='Kiss cut', garment='hoodie', col='black',
       idea='The mark in full colour with its cut line round it. In headlights only the cut line lights up.',
       parts=[part('Mark and cut line', blue=A, yellow=B, silver=u.buffer(4).difference(u))], place=[at('back', 0, 226, 322)], new=False)

# 3. coach jacket: reflective yoke bar with the trade weeded out, one-colour logo under it
t = fit(BEBAS, 'SIGNS AND VAN GRAPHICS', 326, track=.05); tb = t.g.bounds; bh = tb[3] + 18
design(id='trade-bar', title='Trade bar', garment='coach', col='charcoal',
       idea='What we do, weeded out of one reflective bar across the shoulders. One-colour logo under it.',
       parts=[part('Yoke bar', silver=box(0, 0, 356, bh).difference(affinity.translate(t.g, 15, 9))), logo(290, 'white'), mark(70, 'white')],
       place=[at('back', 0, 0, 160), at('back', 1, 0, 160 + bh + 28), at('front', 2, 484, 180)], new=False)

# 4. cargo
bands = part('Hem bands', silver=unary_union([box(0, 0, 190, 20), box(0, 32, 190, 52)]))
design(id='hem-bands', title='Hem bands', garment='cargo', col='stone',
       idea='Reflective bands at both hems, one strip on the pocket flap and the one-colour logo down the shin.',
       parts=[logo(228, 'oxford'), bands, part('Flap strip', silver=box(0, 0, 100, 12))], qty=[1, 4, 1],
       place=[at('front', 0, 565, 706, 90), at('front', 1, 197, 958), at('front', 1, 433, 958), at('back', 1, 197, 958), at('back', 1, 433, 958), at('front', 2, 192, 468)], new=False)

# 5. cap and beanie
design(id='mark-headwear', title='Mark, one colour', garment='cap', garment2='beanie', col='black', col2='charcoal',
       idea='The logo mark and nothing else: reflective film on the cap, white stretch film on the beanie cuff.',
       parts=[mark(62, 'silver'), mark(62, 'white')], place=[at('front', 0, 119, 84), at('back', 1, 119, 162)], new=False)

# 6. a letter as the cutter sees it: outline, nodes, handles
def nodes_of(ring, corner=25):
    P = np.array(ring[:-1] if ring[0] == ring[-1] else ring); keep = [0]
    for i in range(1, len(P)):
        if np.hypot(*(P[i] - P[keep[-1]])) > .05: keep.append(i)
    P = P[keep]; n = len(P); d = np.roll(P, -1, 0) - P; ang = np.degrees(np.arctan2(d[:, 1], d[:, 0]))
    turn = (ang - np.roll(ang, 1) + 180) % 360 - 180; idx = []
    for i in range(n):
        a0, a1 = ang[i - 1], ang[i]
        if abs(turn[i]) > corner: idx.append((i, True)); continue
        for t in (0, 90, 180, -90, -180):
            r0, r1 = (a0 - t + 180) % 360 - 180, (a1 - t + 180) % 360 - 180
            if r0 * r1 <= 0 and abs(r0) < 60 and abs(r1) < 60: idx.append((i, False)); break
    return P, idx
def handles(P, i, j):
    """cubic from node i to j with the end directions of the outline, least squares"""
    n = len(P); run = [P[(i + k) % n] for k in range(((j - i) % n or n) + 1)]; Q = np.array(run)
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]
    if L[-1] < 30: return None
    t0 = Q[1] - Q[0]; t0 = t0 / np.hypot(*t0); t1 = Q[-2] - Q[-1]; t1 = t1 / np.hypot(*t1); ch = Q[-1] - Q[0]
    if abs(np.cross(np.r_[t0, 0], np.r_[ch, 0])[2]) / np.hypot(*ch) < .02: return None
    u = L / L[-1]
    for _ in range(12):
        b0, b1, b2, b3 = (1-u)**3, 3*u*(1-u)**2, 3*u*u*(1-u), u**3
        R = Q - np.outer(b0 + b1, Q[0]) - np.outer(b2 + b3, Q[-1])
        M = np.stack([np.outer(b1, t0).ravel(), np.outer(b2, t1).ravel()], 1); al = np.linalg.lstsq(M, R.ravel(), rcond=None)[0]
        C = np.outer(b0, Q[0]) + np.outer(b1, Q[0] + al[0]*t0) + np.outer(b2, Q[-1] + al[1]*t1) + np.outer(b3, Q[-1])
        seg = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]; u = np.clip(np.interp(L / L[-1], seg / seg[-1], u), 0, 1)
    return Q[0], Q[0] + al[0]*t0, Q[-1], Q[-1] + al[1]*t1
s = HEAD.text('S', 330); ring = s.rings(10)[0]; P, idx = nodes_of(ring)
line = Polygon(ring).buffer(2.6).difference(Polygon(ring).buffer(-2.6)); sq = []; hs = []
idx = [x for n_, x in enumerate(idx) if n_ == 0 or np.hypot(*(P[x[0]] - P[idx[n_ - 1][0]])) > 20]
for i, _ in idx: sq.append(box(*(P[i] - 7), *(P[i] + 7)))
for a_, b_ in zip(idx, idx[1:] + idx[:1]):
    h = handles(P, a_[0], b_[0])
    if h is None: continue
    for q0, q1 in (h[:2], h[2:]):
        if np.hypot(*(q1 - q0)) > 22: hs.append(bar(q0, q1, 2.6).union(Point(q1).buffer(6.5)))
sq = unary_union(sq); wfilm = line.union(sq); yfilm = unary_union(hs).difference(wfilm.buffer(1.8))
yfilm = unary_union([p for p in (yfilm.geoms if hasattr(yfilm, 'geoms') else [yfilm]) if p.area > 25])
design(id='nodes', title='Nodes and handles', garment='tee', col='charcoal',
       idea='One letter, S for signs, drawn the way it looks on screen before it is cut: outline, nodes and handles.',
       parts=[part('The letter S', white=wfilm, yellow=yfilm)], place=[at('back', 0, 0, 150)], new=True)

# 7. one sheet, both halves worn
k = 236 / 170.1; sh = SHARD.move(-59.4, -8.8).scale(k); b = sh.g.bounds
sheet = cutcorner(b[2] + 46, b[3] + 46, 34)
design(id='both-halves', title='Both halves', garment='tee', col='oxford',
       idea='The front wears the leftover, the back wears the piece that came out of it. One sheet of film, nothing in the bin.',
       parts=[part('Leftover sheet', yellow=of(sheet) + sh.move(23, 23)), part('The shard', yellow=sh)],
       place=[at('front', 0, 0, 178), at('back', 1, 0, 170)], new=True, onecut=True)

# 8. ruler, true to size, zero at the cuff
T = []; N = S([])
for mm in range(0, 351, 5):
    L = 20 if mm % 50 == 0 else 13 if mm % 10 == 0 else 8
    T.append(box(mm, 0, mm + (3 if mm % 50 == 0 else 1.8), L))
for mm in range(0, 351, 50):
    q = BEBAS.text(str(mm), 13, track=.04); N += q.move(mm, 24)
design(id='true-ruler', title='True ruler', garment='longsleeve', col='black',
       idea='A 350 mm ruler down the sleeve, zero at the cuff. The marks are true to size, so it measures.',
       parts=[part('Ruler', white=of(unary_union(T)) + N)], place=[at('front', 0, 812, 612, -104.2)], new=True)

# 9. crop marks round an empty back
X, Y = 330, 400; m = []
for cx, sx in ((0, 1), (X, -1)):
    for cy, sy in ((0, 1), (Y, -1)):
        m += [bar((cx - sx * 16, cy), (cx - sx * 72, cy), 6), bar((cx, cy - sy * 16), (cx, cy - sy * 72), 6)]
def target(x, y, r=19): return unary_union([Point(x, y).buffer(r).difference(Point(x, y).buffer(r - 4.6)), bar((x - r - 13, y), (x + r + 13, y), 4.6), bar((x, y - r - 13), (x, y + r + 13), 4.6)])
m += [target(X / 2, 0), target(X / 2, Y)]
design(id='crop-marks', title='Crop marks', garment='crew', col='charcoal',
       idea='Printer’s crop marks and register targets in reflective film, round a back left empty on purpose.',
       parts=[part('Crop marks', silver=unary_union(m)), part('Register target', silver=target(0, 0, 17))],
       place=[at('back', 0, 0, 106), at('front', 1, 520, 190)], new=True)

# 10. VAN with its kerning showing
kern = [-95, -25]; v = fit(HEAD, 'VAN', 330, track=0, kern=kern); cap = v.g.bounds[3]; f = cap / HEAD.cap; sl = math.tan(math.radians(12))
marks = []; nums = S([])
gx = []
for i, x in enumerate(v.pos[1:]):
    x = x + kern[i] * -f / 2
    gx.append(x)
for i, x in enumerate(gx):
    lo = lambda y: x + (cap / 2 - y) * sl * 0
    for y0, y1 in ((-46, -14), (cap + 14, cap + 46)): marks.append(bar((x, y0), (x, y1), 3))
    for sx in (-1, 1):
        y = -30; marks.append(unary_union([bar((x + sx * 14, y), (x + sx * 44, y), 3), Polygon([(x + sx * 4.5, y), (x + sx * 19, y - 8), (x + sx * 19, y + 8)])]))
    n_ = BEBAS.text('\u2212' + str(-kern[i]), 26, track=.03); nb = n_.g.bounds; nums += n_.move(x + 9, cap + 20)
design(id='kerning', title='Kerning', garment='tee', col='stone',
       idea='A word every sign maker letters, with the spacing marks left on. V and A always need pulling together.',
       parts=[part('VAN', oxford=v, blue=of(unary_union(marks)) + nums)], place=[at('back', 0, 0, 170)], new=True)

# 11. swatch fan
def blade(): return affinity.translate(cutcorner(100, 330, 26), -50, -300)
fan = []; done = None
for film, ang in (('blue', 0), ('yellow', 27), ('silver', -27)):
    b_ = affinity.rotate(blade(), ang, origin=(0, 0))
    if done is not None: b_ = b_.difference(done.buffer(4, join_style='mitre'))
    done = affinity.rotate(blade(), ang, origin=(0, 0)) if done is None else done.union(affinity.rotate(blade(), ang, origin=(0, 0)))
    if film == 'blue': b_ = b_.difference(Point(0, 0).buffer(11))
    if hasattr(b_, 'geoms'): b_ = max(b_.geoms, key=lambda p: p.area) if film != 'blue' else b_
    fan.append((film, b_))
design(id='swatch-fan', title='Swatch fan', garment='hoodie', col='stone',
       idea='Film swatches fanned out: blue, yellow and a silver one that lights up.',
       parts=[part('Swatch fan', **dict(fan))], place=[at('back', 0, 0, 316)], new=True)

# 12. the mark with its own size on it
k = 317 / MW; A, B = ARROW.scale(k), SHARD.scale(k)
ol = unary_union([g.difference(g.buffer(-4.6, join_style='mitre')) for g in (A.g, B.g)]); H = MH * k
def dim(p, q, off, label, vert):
    a_ = 15; o = []
    n_ = BEBAS.text(label, 24, track=.03); nb = n_.g.bounds; hw = nb[2] / 2 + 9
    if not vert:
        y = p[1] + off; mx = (p[0] + q[0]) / 2
        o += [bar((p[0] + a_, y), (mx - hw, y), 2.6), bar((mx + hw, y), (q[0] - a_, y), 2.6), bar((p[0] + 1.3, p[1] + math.copysign(9, off)), (p[0] + 1.3, y + math.copysign(9, off)), 2.6), bar((q[0] - 1.3, p[1] + math.copysign(9, off)), (q[0] - 1.3, y + math.copysign(9, off)), 2.6)]
        o += [Polygon([(p[0] + 2.6, y), (p[0] + a_ + 1, y - 6), (p[0] + a_ + 1, y + 6)]), Polygon([(q[0] - 2.6, y), (q[0] - a_ - 1, y - 6), (q[0] - a_ - 1, y + 6)])]
        return unary_union(o), n_.move(mx - nb[2] / 2, y - 12)
    g, n2 = dim((p[1], 0), (q[1], 0), off, label, False)
    turn = lambda x, y: (p[0] + 0 - y, x) # quarter turn, reads upward from the right side
    return affinity.affine_transform(g, [0, -1, 1, 0, p[0], 0]), n2.map(lambda x, y: (p[0] - y, x))
g1, n1 = dim((0, 0), (317, 0), -44, '317', False)
g2, n2 = dim((317, 0), (317, H), -44, '270', True)
design(id='own-dimensions', title='Its own dimensions', garment='hoodie', col='bone',
       idea='The mark as a workshop drawing. The numbers are its real size in millimetres on this hoodie.',
       parts=[part('Drawing', blue=of(ol) + of(g1) + n1 + of(g2) + n2)], place=[at('back', 0, 0, 322)], new=True)

# 13. the mark cut in two at the side seam
k = 460 / MW; A, B = ARROW.scale(k), SHARD.scale(k); X1 = 232; gapx = 24
L_, R_ = box(-9, -9, X1, 999), box(X1 + gapx, -9, 999, 999)
cl = lambda g, w_: of(g.intersection(w_))
design(id='round-the-side', title='Round the side', garment='tee', col='bone',
       idea='One mark, 460 mm wide, cut in two at the side seam. Half on the front, half on the back.',
       parts=[part('Front half', blue=cl(A.g, L_), yellow=cl(B.g, L_)), part('Back half', blue=cl(A.g, R_), yellow=cl(B.g, R_))],
       place=[at('front', 0, 0, 360), at('back', 1, 0, 360)], new=True, side=True)

# 14. HA4
h = fit(HEAD, 'HA4', 330, track=.01)
co = fit(BEBAS, '51.57° N  0.42° W', 300, track=.05)
design(id='ha4', title='HA4', garment='hoodie', col='oxford',
       idea='Our postcode area, as big as the chest allows. The map reference for Ruislip sits under the hood.',
       parts=[part('HA4', white=h), part('Map reference', white=co)], place=[at('front', 0, 0, 262), at('back', 1, 0, 306)], new=True)

# 15. nested shards, one taken
k = 205 / 170.1; sh = SHARD.move(-59.4, -8.8).scale(k); q_ = list(sh.g.convex_hull.simplify(1.2).exterior.coords)
tip = max(q_, key=lambda p: p[0]); lft = min(q_, key=lambda p: p[0])                        # long edge laid level
lv = sh.rot(-math.degrees(math.atan2(lft[1] - tip[1], lft[0] - tip[0])) + 180); lb = lv.g.bounds; lv = lv.move(-lb[0], -lb[1])
lb = lv.g.bounds; LW, LH = lb[2], lb[3]; fl = lv.rot(180, (LW / 2, LH / 2))
nest = S([]); n = 0; SPOT = 9; ghost = None; step = 5
prev = None
def drop(shape, y, floor):
    """slide a shape up under the ones above it until 6 mm away"""
    while floor is not None and affinity.translate(shape, 0, y).distance(floor) < 6: y += .5
    return y
y = 0; floor = None; rows = []
for r in range(8):
    q0 = lv if r % 2 == 0 else fl
    y = drop(q0.g, y, floor); placed = q0.move(0, y); floor = placed.g if floor is None else floor.union(placed.g); rows.append(placed)
for cidx in (0,):
    for r, pl in enumerate(rows):
        n += 1
        if r == 4: ghost = pl; continue
        nest += pl.move(cidx * (LW + 8), 0)
print('nest', LW, LH, 'rows to', floor.bounds)
gh = ghost.g; gh = gh.difference(gh.buffer(-2, join_style='mitre'))
design(id='one-taken', title='One taken', garment='crew', col='black',
       idea='Shards nested on the film the way a job is laid out to save material. The missing one is on the chest.',
       parts=[part('Nested sheet', white=nest + of(gh)), part('The one taken', yellow=sh)], place=[at('back', 0, 0, 150), at('front', 1, 0, 190)], new=True)

# 16. three test cuts
q = 32; tri = Polygon([(q/2, 6), (q - 5, q - 6.5), (5, q - 6.5)])
def sqr(x): return box(x, 0, x + q, q)
hair = tri.difference(tri.buffer(-1.6, join_style='mitre'))
test = [sqr(0), sqr(q + 7).difference(affinity.translate(hair, q + 7, 0)), sqr(2 * q + 14).difference(affinity.translate(tri, 2 * q + 14, 0))]
design(id='test-cut', title='Test cut', garment='cap', col='stone',
       idea='The little square a cutter does before a job: nothing, a cut line, then a triangle that weeds clean.',
       parts=[part('Test squares', oxford=unary_union(test))], place=[at('front', 0, 95, 98)], new=True)

# 17. MIRROR, mirrored
mi = fit(HEAD, 'MIRROR', 370, track=.01).scale(-1, 1)
design(id='mirror', title='Mirror', garment='tee', col='black',
       idea='Heat-transfer film is cut in mirror image. This one stays that way, so it reads right in a mirror.',
       parts=[part('MIRROR, reversed', white=mi)], place=[at('front', 0, 0, 214)], new=True)

# ---------------------------------------------------------------- lay out, write, check
CENTRE = 410
for i, d_ in enumerate(D):
    d_['no'] = i + 1; d_['parts'] = [norm(p) for p in d_['parts']]; d_.setdefault('qty', [1] * len(d_['parts']))
    for pl in d_['place']:
        p = d_['parts'][pl['part']]
        if pl['x'] == 0: pl['x'] = round(CENTRE - p['w'] / 2, 1)          # x=0 means centred on the body
        if d_.get('side'): pl['x'] = round(704 - p['w'], 1) if pl['view'] == 'front' else 116
    assert len({f for p in d_['parts'] for f in p['films']}) <= 3, d_['id']
for f in glob.glob(KIT + '/artwork/cut/*.svg'): os.remove(f)
def cross(x, y): return of(unary_union([bar((x - 6, y), (x + 6, y), 2), bar((x, y - 6), (x, y + 6), 2)]))
out = []; bad = []
def lost(g, w):
    """film (or gap) thinner than w along a stretch, in mm2. Sharp points taper to nothing, so they are not counted."""
    r = w / 2 * .97; x = g.difference(g.buffer(-r, 24).buffer(r * 1.02, 24)); worst = 0
    for b in (x.geoms if hasattr(x, 'geoms') else [x]):
        if b.is_empty or b.geom_type != 'Polygon' or b.length / 2 < 3 * w: continue
        widest = 2 * maximum_inscribed_circle(b).length; mean = b.area / (b.length / 2)
        if mean > .72 * widest: worst = max(worst, b.area)
    return worst
for d_ in D:
    films = sorted({f for p in d_['parts'] for f in p['films']}, key=lambda f: ['oxford', 'blue', 'white', 'yellow', 'silver'].index(f))
    # one layout per design: the same places in every film's file, so marks and layers line up
    items = [];
    for i, p in enumerate(d_['parts']):
        if d_.get('onecut') and i == 1: continue
        items += [(i, p)] * d_['qty'][i]
    x = y = rowh = 0; W = 0; pos = []
    for i, p in items:
        pad = 14 if len(p['films']) > 1 else 0; w_, h_ = p['w'] + 2 * pad, p['h'] + 2 * pad
        if x and x + w_ > MAXW: x = 0; y += rowh + GAP; rowh = 0
        pos.append((i, p, x + pad, y + pad, pad)); x += w_ + GAP; rowh = max(rowh, h_); W = max(W, x - GAP)
    H_ = y + rowh; d_['sheet'] = [round(W, 1), round(H_, 1)]; d_['files'] = []
    if W > MAXW: bad.append((d_['id'], 'too wide', W))
    for f in films:
        body = []; geoms = []; marks_ = []
        for i, p, px, py, pad in pos:
            if f not in p['films']: continue
            s_ = p['films'][f].move(px, py); body.append(s_); geoms.append(s_.g)
            if pad: marks_ += [cross(px - 7, py - 7), cross(px + p['w'] + 7, py + p['h'] + 7)]
        fn = f"{d_['no']:02d}-{d_['id']}-{f}.svg"
        note = 'MIRROR before cutting. ' + ('Pull the register crosses off the carrier before pressing. ' if marks_ else '') + ('The shard is cut once: lift it out and press it on the back. ' if d_.get('onecut') else '')
        svg = (f'<?xml version="1.0" encoding="UTF-8"?>\n<!-- Vector Edge streetwear {d_["no"]:02d}, {d_["title"]}. Film: {FILMNAME[f]}. {W:.1f} x {H_:.1f} mm, true size.\n     {note}Press to the film maker\'s own time, temperature and pressure. Test first. -->\n'
               f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.2f}mm" height="{H_:.2f}mm" viewBox="0 0 {W:.2f} {H_:.2f}">\n'
               + '\n'.join(f'<path fill="{FILM[f]}" fill-rule="evenodd" d="{b.d}"/>' for b in body)
               + (f'\n<g id="register" fill="{FILM[f]}">' + ''.join(f'<path d="{m_.d}"/>' for m_ in marks_) + '</g>' if marks_ else '') + '\n</svg>\n')
        open(f'{KIT}/artwork/cut/{fn}', 'w').write(svg); g = unary_union(geoms)
        d_['files'].append(dict(film=f, name=fn, body=' '.join(b.d for b in body), marks=' '.join(m_.d for m_ in marks_), area=round(g.area / 1e2)))
        need = 2.0 if f == 'silver' else 1.5; a1 = lost(g, need); a2 = lost(g.convex_hull.buffer(5).difference(g), 1.0)
        t_ = open(f'{KIT}/artwork/cut/{fn}').read(); ds = re.findall(r' d="([^"]+)"', t_)
        assert all(x_.count('M') == x_.count('Z') for x_ in ds) and '<text' not in t_ and 'stroke' not in t_, fn
        bb = g.bounds; assert bb[0] > -.01 and bb[1] > -.01 and bb[2] < W + .01 and bb[3] < H_ + .01, (fn, bb)
        print(f'{fn:42s} {W:6.1f} x {H_:6.1f} mm  film {g.area/1e2:6.0f} cm2  thin {a1:5.2f} mm2  narrow gap {a2:5.2f} mm2')
        if a1 > .6 or a2 > .6: bad.append((fn, 'thin', round(a1, 2), 'gap', round(a2, 2)))
    for p in d_['parts']:
        fs = list(p['films'].items())
        for i in range(len(fs)):
            for j in range(i):
                o = fs[i][1].g.intersection(fs[j][1].g).area; dist = fs[i][1].g.distance(fs[j][1].g)
                if o > .01: bad.append((d_['id'], fs[i][0], fs[j][0], 'overlap', o))
                print('    ', d_['id'], fs[i][0], '/', fs[j][0], f'apart {dist:.2f} mm')
    d_['films'] = films
    for p in d_['parts']: p['w'], p['h'] = round(p['w'], 1), round(p['h'], 1); p['films'] = {k_: v_.d for k_, v_ in p['films'].items()}; p.pop('off')
open(KIT + '/src/33-streetwear-data.js', 'w').write('/* Made by tools/gen_streetwear.py: every shape in mm. Do not edit by hand. */\nwindow.VE_SW = ' + json.dumps(D, ensure_ascii=False) + ';\n')
print('CHECK:', bad or 'all files pass')
