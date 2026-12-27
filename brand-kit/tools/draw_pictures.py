#!/usr/bin/env python3
"""Draw the kit's own one-colour pictures (round box stickers) and pack them into assets/drawn.js.

  python3 tools/draw_pictures.py

Our own drawings, so they can stand in this public repo. They match the stock set: solid shapes, one flat colour,
real holes (no second colour painted on top), so they work on Oxford, yellow and paper.
Needs: pip install skia-pathops fonttools brotli segno
"""
import json, math, pathlib
import pathops
from pathops import Path, PathOp, LineCap, LineJoin
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen

KIT = pathlib.Path(__file__).resolve().parent.parent
FONTS = {'head': 'BarlowCondensed-900italic', 'num': 'BebasNeue-400', 'cond': 'BarlowCondensed-700'}
_f = {}


def font(n):
    if n not in _f:
        t = TTFont(KIT / 'assets/fonts' / (FONTS[n] + '.woff2'))
        _f[n] = (t, t.getGlyphSet(), t.getBestCmap(), t['head'].unitsPerEm, t['OS/2'].sCapHeight or 700)
    return _f[n]


def stroke(q, w, cap=LineCap.ROUND_CAP, join=LineJoin.ROUND_JOIN, miter=4):
    q.stroke(w, cap, join, miter); q.convertConicsToQuads(.02); q.simplify(); return q


class S:
    """A shape. a + b joins, a - b cuts b out of a, a & b keeps what both cover."""
    def __init__(self, p): self.p = p
    def _op(self, o, k): return S(pathops.op(self.p, o.p, k))
    def __add__(self, o): return self._op(o, PathOp.UNION)
    def __sub__(self, o): return self._op(o, PathOp.DIFFERENCE)
    def __and__(self, o): return self._op(o, PathOp.INTERSECTION)
    def tf(self, a, b, c, d, e, f):
        q = Path(); self.p.draw(TransformPen(q.getPen(glyphSet=None), (a, b, c, d, e, f))); return S(q)
    def mv(self, x, y): return self.tf(1, 0, 0, 1, x, y)
    def sc(self, k, cx=0, cy=0, ky=None):
        ky = k if ky is None else ky
        return self.tf(k, 0, 0, ky, cx - k * cx, cy - ky * cy)
    def flip(self, cx): return self.tf(-1, 0, 0, 1, 2 * cx, 0)
    def rot(self, deg, cx, cy):
        t = math.radians(deg); c, s = math.cos(t), math.sin(t)
        return self.tf(c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy)
    def grow(self, w):
        """the shape with a margin of w all round: used to leave a gap where two things cross"""
        q = Path(); self.p.draw(q.getPen(glyphSet=None)); return self + S(stroke(q, 2 * w))


def _poly(pts, close=True):
    q = Path(); n = q.getPen(glyphSet=None); n.moveTo(pts[0])
    for a in pts[1:]: n.lineTo(a)
    n.closePath() if close else n.endPath()
    return q


def PG(*pts, r=0):
    """polygon; r rounds its corners outwards from a slightly smaller one, so the size stays"""
    if not r: return S(_poly(pts))
    inner = S(_poly(pts)) - S(stroke(_poly(pts), 2 * r))          # shrink by r
    w = Path(); inner.p.draw(w.getPen(glyphSet=None)); return inner + S(stroke(w, 2 * r))


K = 0.5522847498


def E(cx, cy, rx, ry=None):
    ry = rx if ry is None else ry
    q = Path(); n = q.getPen(glyphSet=None)
    n.moveTo((cx + rx, cy))
    n.curveTo((cx + rx, cy + K * ry), (cx + K * rx, cy + ry), (cx, cy + ry))
    n.curveTo((cx - K * rx, cy + ry), (cx - rx, cy + K * ry), (cx - rx, cy))
    n.curveTo((cx - rx, cy - K * ry), (cx - K * rx, cy - ry), (cx, cy - ry))
    n.curveTo((cx + K * rx, cy - ry), (cx + rx, cy - K * ry), (cx + rx, cy))
    n.closePath(); return S(q)


def R(x, y, w, h, r=0):
    r = min(r, w / 2, h / 2)
    if r <= 0: return S(_poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)]))
    q = Path(); n = q.getPen(glyphSet=None); k = r * (1 - K)
    n.moveTo((x + r, y)); n.lineTo((x + w - r, y)); n.curveTo((x + w - k, y), (x + w, y + k), (x + w, y + r))
    n.lineTo((x + w, y + h - r)); n.curveTo((x + w, y + h - k), (x + w - k, y + h), (x + w - r, y + h))
    n.lineTo((x + r, y + h)); n.curveTo((x + k, y + h), (x, y + h - k), (x, y + h - r))
    n.lineTo((x, y + r)); n.curveTo((x, y + k), (x + k, y), (x + r, y)); n.closePath()
    return S(q)


def L(*pts, w=4, cap='round', join='round'):
    return S(stroke(_poly(pts, close=False), w, LineCap.ROUND_CAP if cap == 'round' else LineCap.BUTT_CAP, LineJoin.ROUND_JOIN if join == 'round' else LineJoin.MITER_JOIN, 6))


def B(*c, w=4, cap='round'):
    """stroked curve: B((x,y), (c1,c2,p), (c1,c2,p) ...)"""
    q = Path(); n = q.getPen(glyphSet=None); n.moveTo(c[0])
    for s in c[1:]: n.curveTo(*s)
    n.endPath(); return S(stroke(q, w, LineCap.ROUND_CAP if cap == 'round' else LineCap.BUTT_CAP))


def F(start, *segs):
    """filled shape from curves and lines: a segment is one point (line) or three (curve)"""
    q = Path(); n = q.getPen(glyphSet=None); n.moveTo(start)
    for s in segs: n.lineTo(s) if isinstance(s[0], (int, float)) else n.curveTo(*s)
    n.closePath(); return S(q)


def ARC(cx, cy, r, a0, a1, w, cap='round'):
    k = max(8, int(abs(a1 - a0) / 3))
    return L(*[(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / k)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / k))) for i in range(k + 1)], w=w, cap=cap)


def T(text, x, y, cap, f='num', anchor='m', gap=0):
    """words as outlines. cap = height of the capitals, y = foot of the letters"""
    t, gs, cm, em, ch = font(f); k = cap / ch; adv = 0; q = Path(); widths = []
    for c in text: widths.append(gs[cm[ord(c)]].width * k + gap)
    w = sum(widths) - gap
    x0 = x - (w / 2 if anchor == 'm' else w if anchor == 'e' else 0)
    if f == 'head': x0 -= .06 * cap          # the slant leans right
    for c, a in zip(text, widths):
        gs[cm[ord(c)]].draw(TransformPen(q.getPen(glyphSet=gs), (k, 0, 0, -k, x0 + adv, y))); adv += a
    q.simplify(); return S(q)


def J(*a):
    s = a[0]
    for b in a[1:]: s = s + b
    return s


def star(cx, cy, r, inner=.45):
    return PG(*[(cx + (r if i % 2 == 0 else r * inner) * math.sin(math.pi * i / 5), cy - (r if i % 2 == 0 else r * inner) * math.cos(math.pi * i / 5)) for i in range(10)])


def heart(cx, cy, s):
    k = s / 20
    return F((cx, cy + 9 * k), ((cx - 14 * k, cy - 1 * k), (cx - 11 * k, cy - 10 * k), (cx - 5 * k, cy - 10 * k)), ((cx - 2 * k, cy - 10 * k), (cx - .6 * k, cy - 8 * k), (cx, cy - 6 * k)),
             ((cx + .6 * k, cy - 8 * k), (cx + 2 * k, cy - 10 * k), (cx + 5 * k, cy - 10 * k)), ((cx + 11 * k, cy - 10 * k), (cx + 14 * k, cy - 1 * k), (cx, cy + 9 * k)))


D = {}


def pic(fn): D[fn.__name__.strip('_')] = fn(); return fn


# ---- vehicles ----------------------------------------------------------------------------------------------------------
def _van(panel=None):
    """a plain van from the side, 124 x 66, facing right"""
    body = PG((2, 4), (76, 4), (96, 27), (116, 33), (120, 38), (120, 57), (2, 57), r=4)
    glass = PG((74.5, 11), (89, 28), (74.5, 28), r=1.5)
    v = body - glass - R(66.5, 11, 3, 38, 1.5) - E(27, 56, 13.5) - E(95, 56, 13.5) + (E(27, 56, 9.5) - E(27, 56, 3.4)) + (E(95, 56, 9.5) - E(95, 56, 3.4))
    return v if panel is None else v - panel


@pic
def van_your_logo():
    box = R(9, 13, 51, 27, 1) - R(11.4, 15.4, 46.2, 22.2)
    dash = J(*[R(9 + i * 7.6, 0, 4.4, 60) for i in range(8)]) + J(*[R(0, 13 + i * 5.6, 70, 3.2) for i in range(6)])
    return _van((box & dash) + T('YOUR', 34.6, 25.4, 6.6, 'cond') + T('LOGO', 34.6, 34.6, 6.6, 'cond'))


@pic
def cab_height():
    bar = R(8, 0, 118, 11, 2) - J(*[PG((x, 11), (x + 9, 0), (x + 17, 0), (x + 8, 11)) for x in range(16, 126, 18)])
    up = R(143, 14, 5, 68) + PG((145.5, 2), (155, 17), (136, 17)) + PG((145.5, 94), (155, 79), (136, 79))
    return bar + _van().mv(2, 26) + R(0, 96, 158, 4.5, 2) + up + R(134, -3.5, 23, 3.5, 1.5)


@pic
def reflective():
    lamp = F((40, 6), ((14, 6), (2, 26), (2, 44)), ((2, 62), (14, 82), (40, 82)), ((44, 82), (46, 80), (46, 76)), (46, 12), ((46, 8), (44, 6), (40, 6)))
    rays = PG((54, 14), (88, 24), (88, 28.6), (54, 21)) + PG((54, 40.5), (88, 42.2), (88, 45.8), (54, 47.5)) + PG((54, 74), (88, 64), (88, 59.4), (54, 67))
    plate = R(94, 8, 62, 72, 6) - T('07', 125.4, 63.5, 39)
    glint = J(*[L((x, y), (x + dx, y + dy), w=4.4) for x, y, dx, dy in [(125, 1, 0, -11), (150, 3, 6, -9), (100, 3, -6, -9), (161, 22, 10, -4)]])
    return lamp + rays + plate + glint


@pic
def delivery_box():
    box = PG((6, 26), (108, 26), (108, 122), (6, 122), r=8)
    grip = ARC(57, 26, 21, 180, 360, 8) + R(32, 20, 50, 8)
    lid = R(14, 35, 86, 3.4, 1.7)
    bun = F((30, 72), ((30, 54), (43, 46), (57, 46)), ((71, 46), (84, 54), (84, 72))) - J(E(46, 60, 2.8, 1.8), E(57, 54, 2.8, 1.8), E(68, 60, 2.8, 1.8), E(57, 64, 2.8, 1.8))
    fill = R(26, 77, 62, 6.5, 3.2)
    leaf = PG((28, 88), (86, 88), (80, 93.5), (74, 88.6), (68, 93.5), (62, 88.6), (56, 93.5), (50, 88.6), (44, 93.5), (38, 88.6), (33, 93.5))
    base = F((30, 98.5), (84, 98.5), (84, 101), ((84, 108), (79, 111), (73, 111)), (41, 111), ((35, 111), (30, 108), (30, 101)))
    return box + grip - lid - bun - fill - leaf - base


# ---- windows and shops ---------------------------------------------------------------------------------------------------
@pic
def window_name():
    frame = R(5, 0, 120, 74, 4) - R(11.5, 6.5, 107, 61, 1)
    return frame + T('NAME', 64.5, 50, 28, 'head') + R(0, 79, 130, 7.5, 2)


@pic
def frosted_window():
    f = R(0, 0, 92, 96, 4)
    for x in (7, 49.5):
        f = f - R(x, 7, 35.5, 38) - R(x, 51, 35.5, 38)
        f = f + J(*[E(x + 4.9 + i * 6.45 + (3.2 if j % 2 else 0), 55.4 + j * 5.85, 2) for j in range(6) for i in range(5 if j % 2 == 0 else 4)])
        f = f + L((x + 9, 33), (x + 21, 17), w=3.4) + L((x + 17, 35), (x + 27, 22), w=3.4)
    return f + R(-6, 100, 104, 6.5, 2)


@pic
def frosted_logo():
    door = R(0, 0, 60, 104, 4) - R(6.5, 6.5, 47, 91, 1)
    logo = E(30, 40, 16.5) - star(30, 40.6, 10.5)
    return door + logo + R(15, 64, 22, 3.6, 1.8) + R(18, 71, 16, 3.6, 1.8) + L((46.5, 52), (46.5, 80), w=3.8)


@pic
def eye():
    al = E(62, 100, 84) & E(62, -20, 84)
    return al - E(62, 40, 21) + (E(62, 40, 14.5) - E(68, 34, 4.6))


@pic
def poster():
    sheet = R(10, 6, 72, 96, 3)
    pictu = R(18, 22, 56, 40, 1)
    cup = PG((33, 31), (56, 31), (53.5, 55), (35.5, 55), r=2.5) + (ARC(57, 40, 6, -80, 80, 3.4))
    tape = PG((0, 12), (17, -4), (24, 4), (7, 20)); tape2 = tape.flip(46)
    return (sheet - pictu + cup - R(18, 70, 56, 6.5, 1) - R(18, 82, 38, 6.5, 1)) - tape.grow(3) - tape2.grow(3) + tape + tape2


@pic
def glass_doors():
    o = None
    for x in (0, 55):
        d = R(x, 0, 51, 100, 3) - R(x + 6, 6, 39, 88, 1)
        d = d + J(*[R(x + 9.6 + i * 8.6, y, 6, 6) for i in range(4) for y in (38, 47)])
        o = d if o is None else o + d
    return o + L((42, 60), (42, 78), w=3.8) + L((64, 60), (64, 78), w=3.8)


@pic
def window_picture():
    n = 7; aw = PG((8, 0), (122, 0), (130, 24), (0, 24), r=2)
    stripes = J(*[PG((8 + 114 * (i + .5) / n - 1.5, -1), (8 + 114 * (i + .5) / n + 1.5, -1), (130 * (i + .5) / n + 1.5, 25), (130 * (i + .5) / n - 1.5, 25)) for i in range(n)])
    scal = J(*[E(130 * (i + .5) / n, 24, 130 / n / 2 - 1.2, 9) for i in range(n)]) & R(0, 23.5, 130, 20)
    win = R(6, 40, 118, 56, 2) - R(12, 40, 106, 50)
    art = E(36, 62, 9.5) + (F((14, 88), ((34, 70), (50, 66), (64, 76)), ((74, 58), (92, 50), (116, 74)), (116, 88)) - F((58, 88), ((66, 78), (72, 80), (76, 88))))
    return aw - stripes + scal + win + art + R(0, 98.5, 130, 6, 2)


@pic
def hoarding():
    o = None
    for i in range(4):
        p = R(i * 34, 56, 31.4, 46, 1.5); o = p if o is None else o + p
    o = o - T('YOUR NAME', 66, 88, 20, 'head')
    feet = J(*[R(10 + i * 34, 104, 12, 4, 1) for i in range(4)])
    crane = R(30, 6, 7, 46) + R(6, 9, 106, 6, 1.5) + PG((33.5, -6), (44, 9), (23, 9)) + R(6, 9, 15, 14, 2) + R(88.6, 15, 2.8, 14) + ARC(90, 33, 4.4, -90, 150, 3.2)
    return o + feet + crane


@pic
def footprints():
    sole = F((20, 0), ((31, 0), (37, 11), (36, 25)), ((35, 37), (30, 45), (29, 54)), ((29, 58), (11, 58), (10.5, 54)), ((10, 44), (3, 36), (3, 24)), ((3, 10), (9, 0), (20, 0)))
    heel = F((11, 63), (29, 63), ((31, 74), (28, 86), (20, 86)), ((12, 86), (9, 74), (11, 63)))
    one = (sole + heel - R(10, 14, 19, 3.6, 1.8) - R(9, 23, 21, 3.6, 1.8) - R(10, 32, 18, 3.6, 1.8)).rot(-9, 20, 43)
    return one + one.flip(20).mv(48, 22)


@pic
def counter_sign():
    sheet = R(12, 0, 66, 76, 3) - R(19, 7, 52, 62, 1)
    inside = heart(45, 25, 20) + R(27, 42, 36, 5.5, 1) + R(27, 52, 24, 5.5, 1)
    return sheet + inside + PG((6, 81), (84, 81), (90, 94), (0, 94), r=2)


@pic
def wifi():
    return E(60, 82, 8) + ARC(60, 82, 27, 226, 314, 10.5) + ARC(60, 82, 48, 226, 314, 10.5) + ARC(60, 82, 69, 226, 314, 10.5)


@pic
def stars():
    return J(*[star(30 + 58 * i, 44 - (0, 8, 11, 8, 0)[i], 28) for i in range(5)])


@pic
def heart_bubble():
    b = R(0, 0, 118, 74, 13) + PG((40, 70), (59, 94), (76, 70), r=1.5)
    return b - heart(38, 38, 34) - R(66, 24, 34, 7, 2) - R(66, 39, 24, 7, 2)


# ---- stickers and labels ---------------------------------------------------------------------------------------------------
@pic
def draw_letter():
    fr = R(8, 6, 92, 66) - R(11, 9, 86, 60)
    nodes = J(*[R(x - 5, y - 5, 10, 10) for x in (9.5, 54, 98.5) for y in (7.5, 70.5)] + [R(x - 5, 34, 10, 10) for x in (9.5, 98.5)])
    a = T('ABC', 54, 55.5, 34, 'head')
    cur = PG((96, 58), (96, 100), (106, 91), (113, 106), (121, 102), (114, 88), (127, 86.5))
    return (fr + nodes + a) - cur.grow(4) + cur


@pic
def numbers_in_order():
    o = None
    for i, t in enumerate(('001', '002', '003')):
        p = R(i * 8, i * 32, 96, 27, 4) - E(i * 8 + 12, i * 32 + 13.5, 4) - T(t, i * 8 + 55, i * 32 + 22.6, 18)
        o = p if o is None else o + p
    return o


@pic
def digger():
    track = R(0, 78, 76, 22, 11) - J(*[E(12 + i * 17.4, 89, 4.6) for i in range(4)])
    house = PG((4, 46), (66, 46), (72, 72), (0, 72), r=4)
    cab = PG((34, 12), (60, 12), (68, 42), (68, 60), (34, 60), r=4) - PG((41, 19), (56, 19), (62, 40), (41, 40), r=1.5)
    boom = L((66, 54), (92, 8), (124, 34), w=11)
    bucket = PG((115, 33), (133, 33), (137, 62), (108, 66), (106, 58), (115, 52), r=2)
    return track + R(22, 72, 30, 6) + (house + cab) + (boom - (house + cab).grow(3)) - E(92, 10, 2.8) + bucket - E(123, 40, 2.8)


@pic
def key_tag():
    tag = PG((26, 22), (42, 6), (124, 6), (124, 58), (42, 58), (26, 42), r=4)
    ring = E(17, 32, 17) - E(17, 32, 11)
    return tag - E(41, 32, 5.4) - T('12', 86, 48, 32) + (ring - tag.grow(2.6))


@pic
def race_flag():
    w = lambda x, y: (x, y + 4.2 * math.sin((x - 14) / 15.5))
    def cell(x, y, dx, dy):
        n = 24; return PG(*([w(x + dx * i / n, y) for i in range(n + 1)] + [w(x + dx * (n - i) / n, y + dy) for i in range(n + 1)]))
    flag = cell(12, 8, 100, 60)
    dark = J(*[cell(16 + 18.4 * i, 12 + 13 * j, 18.4, 13) for i in range(5) for j in range(4) if (i + j) % 2])
    return R(0, 0, 7.5, 108, 3) + (flag - dark)


@pic
def roundel():
    return (E(50, 50, 50) - E(50, 50, 45.6)) + (E(50, 50, 41.5) - T('27', 50.5, 71, 42))


@pic
def torch():
    b = R(0, 22, 58, 26, 5) - R(26, 31, 18, 7, 3.5)
    neck = PG((61.5, 22), (80, 8), (80, 62), (61.5, 48), r=1.5)
    head = R(83.5, 6, 9, 58, 3)
    beam = PG((98, 10), (128, 0), (128, 11), (98, 20)) + PG((98, 30), (130, 30), (130, 40), (98, 40)) + PG((98, 60), (128, 70), (128, 59), (98, 50))
    return (b + neck + head + beam).rot(-24, 60, 35)


@pic
def shirt_number():
    s = PG((34, 0), (76, 0), (108, 14), (110, 18), (100, 44), (84, 38), (84, 102), (26, 102), (26, 38), (10, 44), (0, 18), (2, 14), r=3)
    neck = E(55, -3, 14, 13) + (E(55, -3, 19.5, 18.5) - E(55, -3, 16.5, 15.5))
    return s - neck - T('10', 55.5, 78, 40) - R(26, 91, 58, 3)


# ---- buildings, sites and events ---------------------------------------------------------------------------------------------
@pic
def door_number():
    f = R(0, 0, 70, 104, 3) - R(5.5, 5.5, 59, 100)
    d = R(9.5, 9.5, 51, 94.5, 1.5) - T('12', 35, 48, 24) - E(52, 64, 3.8)
    return (f & R(0, 0, 70, 104)) + d


@pic
def office_door():
    d = R(0, 0, 66, 104, 4)
    glass = R(12, 10, 42, 40, 1)
    who = E(33, 24, 7.5) + (E(33, 50, 16, 15) & R(12, 10, 42, 40))
    return d - glass + who - R(12, 57, 42, 11, 1) + R(17, 60.6, 32, 3.8, 1) - R(50, 76, 5, 15, 2.5)


@pic
def signpost():
    b = [PG((38, 8), (92, 8), (105, 19), (92, 30), (38, 30), r=1.5), PG((72, 35), (14, 35), (1, 46), (14, 57), (72, 57), r=1.5), PG((38, 62), (84, 62), (97, 73), (84, 84), (38, 84), r=1.5)]
    pole = R(51, 0, 8, 104, 2)
    return J(*b) + (pole - J(*[x.grow(2.6) for x in b])) + R(34, 101, 42, 6.5, 2)


@pic
def racks():
    o = R(0, 0, 7, 104, 2) + R(121, 0, 7, 104, 2) + J(*[R(0, y, 128, 6) for y in (30, 64, 96)])
    def bx(x, y, w, h): return R(x, y - h, w, h, 1.5) - R(x + w / 2 - 6, y - h + 5, 12, 5, 1)
    return o + bx(13, 28.5, 30, 24) + bx(47, 28.5, 26, 18) + bx(81, 28.5, 34, 26) + bx(13, 62.5, 40, 26) + bx(57, 62.5, 24, 20) + bx(85, 62.5, 30, 24) + bx(13, 94.5, 26, 22) + bx(43, 94.5, 36, 25) + bx(83, 94.5, 32, 20)


@pic
def bays():
    o = J(*[PG((x + 16, 0), (x + 22, 0), (x + 6, 78), (x, 78)) for x in (0, 44, 88, 132)])
    return o + J(*[T(t, x + 33, 62, 25) for t, x in (('14', 0), ('15', 44), ('16', 88))]) + R(0, 84, 154, 6, 1.5)


@pic
def desk():
    top = R(0, 62, 126, 8, 2) + R(8, 70, 8, 34) + R(110, 70, 8, 34) + R(78, 70, 28, 18, 1) - R(86, 77, 12, 3.4, 1.5)
    mon = R(30, 6, 62, 44, 4) - R(35.5, 11.5, 51, 33, 1) + T('14', 61, 37.5, 20) + R(56, 50, 10, 6) + R(46, 55.5, 30, 4.5, 2)
    return top + mon + R(100, 46, 12, 14, 2) + (E(113, 52.5, 5) - E(113, 52.5, 2))


@pic
def seats():
    def one(x, t):
        return (R(x, 0, 52, 58, 12) - T(t, x + 26, 41, 24)) + R(x - 1, 62.5, 54, 17, 6) + R(x + 20, 81, 12, 21)
    a = R(-10, 44, 7, 44, 3)
    return one(0, '9') + one(65, '10') + a + a.mv(65.2, 0) + a.mv(130.4, 0)


@pic
def no_parking():
    ring = E(50, 50, 50) - E(50, 50, 41)
    sl = L((18, 18), (82, 82), w=9, cap='butt')
    return ring + (T('P', 51.5, 75, 50) - L((14, 14), (86, 86), w=16, cap='butt')) + sl


@pic
def canvas():
    f = R(0, 22, 116, 78, 3) - R(8, 30, 100, 62, 1)
    hills = F((12, 88), ((26, 68), (36, 56), (46, 56)), ((56, 56), (62, 70), (68, 72)), ((74, 74), (80, 62), (88, 62)), ((96, 62), (102, 76), (104, 88)))
    return f + hills + E(76, 46, 8) + L((26, 23), (58, 4), (90, 23), w=4) + E(58, 4, 4.6)


@pic
def roller_banner():
    b = R(8, 0, 54, 84, 2) - E(35, 22, 12) + star(35, 22.6, 8) - R(17, 44, 36, 6, 1) - R(17, 55, 36, 6, 1) - R(17, 66, 24, 6, 1)
    return b + R(0, 88, 70, 11, 3) + R(4, 101, 14, 4, 1) + R(52, 101, 14, 4, 1)


@pic
def pvc_banner():
    p = R(0, 0, 7, 104, 2) + R(133, 0, 7, 104, 2)
    b = PG((18, 14), (122, 14), (122, 72), (18, 72), r=2) - J(*[E(x, y, 2.6) for x in (24.5, 47, 70, 93, 115.5) for y in (20.5, 65.5)])
    ropes = L((4, 9), (21, 18), w=3) + L((4, 78), (21, 68), w=3) + L((136, 9), (119, 18), w=3) + L((136, 78), (119, 68), w=3)
    return p + b + ropes - T('OPEN DAY', 70, 53, 20, 'head')


@pic
def pitch():
    f = R(0, 18, 140, 82, 2)
    ln = lambda *a, **k: a[0]
    lines = (R(5, 23, 130, 72) - R(8, 26, 124, 66)) + R(68.5, 23, 3, 72) + (E(70, 59, 15) - E(70, 59, 12)) + E(70, 59, 3)
    box = (R(5, 40, 24, 38) - R(5, 43, 21, 32)) + (R(5, 50, 10, 18) - R(5, 53, 7, 12))
    adv = J(*[R(i * 28.4, 0, 26.4, 13, 1.5) for i in range(5)]) - J(*[R(i * 28.4 + 5, 5, 16.4, 3.2, 1) for i in range(5)])
    return f - lines - box - box.flip(70) + adv


@pic
def house_number():
    roof = L((5, 52), (58, 7), (111, 52), w=11)
    ch = R(82, 6, 13, 24, 1)
    body = PG((18, 56), (58, 22), (98, 56), (98, 106), (18, 106))
    return roof + (ch - roof.grow(0)) + (body - roof.grow(4)) - T('12', 58, 92, 34)


# ---- the offer and who it is for ---------------------------------------------------------------------------------------------
@pic
def laptop():
    s = R(14, 0, 116, 78, 6) - R(21, 7, 102, 62, 2)
    v = _van().sc(.62).mv(33, 20)
    return s + v + PG((0, 83), (144, 83), (134, 95), (10, 95), r=2.5) - R(60, 83, 24, 4.5, 1)


@pic
def parcel():
    top = PG((60, 0), (114, 25), (60, 50), (6, 25)); g = 2.2
    lft = PG((4, 30), (60 - g, 56), (60 - g, 112), (4, 86)); rgt = PG((116, 30), (60 + g, 56), (60 + g, 112), (116, 86))
    tape = PG((31, 13.4), (40, 9.2), (94, 34.3), (85, 38.5)); drop = PG((85, 44.2), (94, 40), (94, 58), (89.5, 56), (85, 62))
    lab = PG((14, 58), (36, 68.2), (36, 84), (14, 73.8))
    return top - tape + lft - lab + rgt - drop


@pic
def roll():
    body = R(20, 0, 96, 52) + E(116, 26, 11, 26)
    end = E(20, 26, 14, 26)
    sheet = F((20, 56), (116, 56), ((122, 56), (126, 60), (128, 66)), (138, 98), (42, 98), (32, 66), ((30, 60), (26, 56), (20, 56)))
    return (body - end.grow(3)) + end - E(20, 26, 8, 16) + E(20, 26, 4, 9) + sheet - PG((52, 70), (80, 70), (82.4, 78), (54.4, 78)) - PG((57, 84), (102, 84), (103.6, 89.4), (58.6, 89.4))


@pic
def tools():
    ham = R(44, 34, 13, 74, 5) + PG((24, 6), (66, 6), (76, 14), (76, 30), (24, 30), r=3) - R(33, 6, 3.4, 24)
    span = (R(44, 28, 13, 58, 2) + E(50.5, 18, 19) - PG((43, -6), (58, -6), (58, 17), (43, 17), r=2)) + E(50.5, 92, 15) - E(50.5, 92, 6.5)
    a = ham.rot(-42, 50.5, 56); b = span.rot(42, 50.5, 56)
    return (b - a.grow(3.4)) + a


@pic
def cup():
    lid = R(14, 0, 48, 9, 3) + R(6, 11, 64, 11, 3)
    body = PG((11, 26), (65, 26), (58, 104), (18, 104), r=3)
    return lid + body - R(0, 48, 80, 3.4) - R(0, 78, 80, 3.4) - heart(38, 65, 15)


@pic
def dumbbell():
    half = R(18, 8, 18, 74, 6) + R(2, 20, 13, 50, 5)
    return (half + half.flip(70) + R(39, 38, 62, 14) + R(-6, 39, 5, 12, 2) + R(141, 39, 5, 12, 2)).rot(-24, 70, 45)


@pic
def office():
    a = R(0, 0, 64, 106, 3) - J(*[R(9 + i * 17, 10 + j * 17, 12, 10.5, 1) for i in range(3) for j in range(4)]) - R(24, 82, 16, 24)
    b = R(68, 40, 38, 66, 3) - J(*[R(75 + i * 14, 49 + j * 17, 10, 10.5, 1) for i in range(2) for j in range(3)])
    return a + b + R(-6, 108.5, 118, 5, 2)


@pic
def pin():
    p = E(38, 37, 37) + PG((4.6, 53), (71.4, 53), (38, 104), r=1)
    return p - E(38, 37, 15)


@pic
def idea_to_picture():
    a = R(0, 8, 60, 74, 3) - R(5, 13, 50, 64, 1)
    pen = (R(0, 0, 9, 36, 1) + PG((0, 39), (9, 39), (4.5, 50))).rot(38, 4, 25).mv(36, 18)
    a = a + B((13, 60), ((18, 48), (24, 66), (30, 56)), ((33, 51), (36, 58), (40, 60)), w=3.6)
    arrow = R(68, 41, 14, 8) + PG((82, 33), (96, 45), (82, 57))
    c = R(104, 8, 74, 74, 3)
    v = _van().sc(.5).mv(111, 24)
    return a - pen.grow(2.6) + pen + arrow + c - v - R(112, 66, 58, 5, 1)


@pic
def letters_growing():
    return T('A', 10, 92, 24, 'head') + T('A', 42, 92, 48, 'head') + T('A', 98, 92, 92, 'head')


@pic
def signature():
    line = R(0, 78, 128, 5, 2.5)
    ink = B((10, 62), ((22, 20), (40, 18), (30, 46)), ((24, 66), (14, 62), (28, 50)), ((44, 36), (44, 66), (54, 54)), ((60, 46), (62, 60), (72, 54)), w=5.4)
    pen = (R(0, 0, 14, 50, 2) - R(0, 9, 14, 3.2) + PG((0, 53.5), (14, 53.5), (7, 70))).rot(40, 7, 70).mv(70, -13)
    return line + (ink - pen.grow(3)) + pen


@pic
def phone_photo():
    p = R(0, 0, 60, 108, 9) - R(6, 11, 48, 80, 1) - R(23, 97, 14, 4.4, 2.2)
    v = _van().sc(.36).mv(8.4, 30)
    b = R(42, 50, 48, 35, 8) + PG((72, 80), (82, 97), (86, 78), r=1)
    return p + v + R(12, 62, 20, 4.4, 1) + R(12, 70, 14, 4.4, 1) - b.grow(3.4) + b - heart(66, 68, 19)


@pic
def logo_message():
    b = R(0, 0, 116, 74, 12) + PG((16, 68), (12, 92), (44, 70), r=1.5)
    return b - T('LOGO', 58.6, 52, 30, 'head')


@pic
def two_shops():
    def shop(x, y, k, named):
        w = R(x, y + 16 * k, 56 * k, 40 * k, 1.5) - R(x + 5 * k, y + 21 * k, 29 * k, 24 * k, .5) - R(x + 39 * k, y + 21 * k, 11 * k, 35 * k, .5)
        return (R(x, y, 56 * k, 13 * k, 1) - R(x + 3 * k, y + 3 * k, 50 * k, 7 * k)) + w if not named else (R(x, y, 56 * k, 13 * k, 1) - T('YOUR NAME', x + 27.6 * k, y + 10 * k, 7.6 * k, 'head')) + w + star(x + 19.5 * k, y + 33.6 * k, 10 * k)
    return shop(0, 0, 1, False) + shop(82, -8, 1.3, True) + PG((61, 24), (68, 24), (68, 17), (79, 28), (68, 39), (68, 32), (61, 32))


# ---- codes: one path each, no seams between the squares -----------------------------------------------------------------------
def squares(m):
    """rows of 0 and 1 -> the outline of the dark squares"""
    q = Path(); n = q.getPen(glyphSet=None)
    for y, row in enumerate(m):
        x = 0
        while x < len(row):
            if row[x]:
                e = x
                while e < len(row) and row[e]: e += 1
                n.moveTo((x, y)); n.lineTo((e, y)); n.lineTo((e, y + 1)); n.lineTo((x, y + 1)); n.closePath(); x = e
            else: x += 1
    q.simplify(); return q


@pic
def qr():
    import segno
    m = [list(r) for r in segno.make('https://vectoredge.co.uk', error='m', boost_error=False).matrix]
    return S(squares(m))


@pic
def barcode():
    """Code 128 that reads vectoredge.co.uk"""
    t = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 '
         '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 '
         '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 '
         '314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 '
         '111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 '
         '114131 311141 411131 211412 211214 211232 2331112').split()
    codes = [104] + [ord(c) - 32 for c in 'vectoredge.co.uk']
    codes += [sum(c * max(i, 1) for i, c in enumerate(codes)) % 103, 106]
    x, out = 0, []
    for i, w in enumerate(''.join(t[c] for c in codes)):
        if i % 2 == 0: out.append(R(x, 0, int(w), 56))
        x += int(w)
    return J(*out)


# ---- write -------------------------------------------------------------------------------------------------------------------
def fmt(v):
    r = f'{v:.2f}'.rstrip('0').rstrip('.'); return '0' if r in ('-0', '') else r


def out(s):
    """path data, moved so the picture starts at 0 0, and its size"""
    s.p.simplify(); l, t, r, b = s.p.bounds; d = []
    for k, pts in s.p.segments:
        q = [fmt(c - (l if i == 0 else t)) for p in pts for i, c in enumerate(p)]
        if k == 'moveTo': d.append('M' + ' '.join(q))
        elif k == 'lineTo': d.append('L' + ' '.join(q))
        elif k == 'curveTo': d.append('C' + ' '.join(q))
        elif k == 'qCurveTo':
            for i in range(0, len(q) - 2, 2):     # TrueType curves can leave out the points between
                pass
            if len(pts) == 2: d.append('Q' + ' '.join(q))
            else:
                c = [(p[0] - l, p[1] - t) for p in pts]
                for i in range(len(c) - 1):
                    e = c[-1] if i == len(c) - 2 else ((c[i][0] + c[i + 1][0]) / 2, (c[i][1] + c[i + 1][1]) / 2)
                    d.append('Q' + ' '.join(map(fmt, (*c[i], *e))))
        elif k in ('closePath', 'endPath'): d.append('Z')
    return [round(r - l, 2), round(b - t, 2), ''.join(d)]


if __name__ == '__main__':
    data = {k.replace('_', '-'): out(v) for k, v in D.items()}
    js = ('/* Our own one-colour pictures. Made by tools/draw_pictures.py: change them there. */\n'
          'window.VE_DRAWN = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in data.items()) + '\n};\n')
    (KIT / 'assets/drawn.js').write_text(js)
    print(len(data), 'pictures -> assets/drawn.js', len(js) // 1024, 'KB')
