"""Peel-back, developed: realistic curl, lockups, icons, animation frames."""
from lib import *
from shapely.geometry import Point, LineString, box
from shapely.geometry import Polygon as SP
from shapely import affinity

GID = [0]
def gd(geo): return poly_d(geo, holes=True)
def hp(px, py, ux, uy, side, big=3000):
    nx, ny = -uy * side, ux * side
    a = (px - ux * big, py - uy * big); b = (px + ux * big, py + uy * big)
    return SP([a, b, (b[0] + nx * big, b[1] + ny * big), (a[0] + nx * big, a[1] + ny * big)])
def outer(g):
    return unary_union([SP(x.exterior) for x in getattr(g, 'geoms', [g])])

def word_geo(s='lamina', size=100, x=0, base=100, track=0):
    t = text('shrik', s, size, x, base, track=track)
    return shape_of(t['polys'])

def peel(geo, border, depth, corner='br', dir_=(-1, -0.95), cls='lt'):
    """Sticker of `geo` with `border`, its corner lifted by `depth` units.
    Returns svg body and the overall bounds."""
    st = outer(geo.buffer(border, quad_segs=12))
    minx, miny, maxx, maxy = st.bounds
    C = (maxx, maxy) if corner == 'br' else (minx, miny)
    dl = math.hypot(*dir_); dx, dy = dir_[0] / dl, dir_[1] / dl
    # move the fold in from the furthest sticker point along the direction
    proj = [((x - C[0]) * dx + (y - C[1]) * dy) for x, y in st.exterior.coords]
    start = min(proj)
    F = (C[0] + dx * (start + depth), C[1] + dy * (start + depth))
    ux, uy = -dy, dx
    hA = hp(F[0], F[1], ux, uy, 1); hB = hp(F[0], F[1], ux, uy, -1)
    probe = (F[0] - dx * 50, F[1] - dy * 50)  # beyond the fold, towards the corner
    far, near = (hA, hB) if hA.contains(Point(probe)) else (hB, hA)
    front = st.intersection(near); flap = st.intersection(far)
    letters_front = geo.intersection(near)
    out = ''
    if flap.is_empty or depth <= 0:
        out += f'<path class="sh" d="{gd(affinity.translate(st, 1.5, 3))}"/>'
        out += f'<path class="pp" d="{gd(st)}"/><path class="{cls}" d="{gd(geo)}"/>'
        return out, st.bounds
    a = ux * ux - uy * uy; b = 2 * ux * uy; d = uy * uy - ux * ux
    e = F[0] - (a * F[0] + b * F[1]); f = F[1] - (b * F[0] + d * F[1])
    M = [a, b, b, d, e, f]
    flap_r = affinity.affine_transform(flap, M)
    back_letters = affinity.affine_transform(geo.intersection(far), M)
    GID[0] += 1; g = f'pg{GID[0]}'
    L = max(depth, 8)
    gx1, gy1 = F; gx2, gy2 = F[0] + dx * L * 1.1, F[1] + dy * L * 1.1
    crease = LineString([(F[0] - ux * 2000, F[1] - uy * 2000), (F[0] + ux * 2000, F[1] + uy * 2000)]).intersection(st)
    cd = ''
    for seg in getattr(crease, 'geoms', [crease]):
        if seg.is_empty or seg.geom_type != 'LineString': continue
        cs = list(seg.coords); cd += f'M{cs[0][0]:.1f} {cs[0][1]:.1f}L{cs[-1][0]:.1f} {cs[-1][1]:.1f}'
    out += (f'<linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{gx1:.1f}" y1="{gy1:.1f}" x2="{gx2:.1f}" y2="{gy2:.1f}">'
            f'<stop offset="0" stop-color="#d9d5cb"/><stop offset=".28" stop-color="#f7f5ef"/><stop offset=".7" stop-color="#ebe8e0"/><stop offset="1" stop-color="#cfcbc0"/></linearGradient>')
    out += f'<path class="sh" d="{gd(affinity.translate(front, 1.5, 3))}"/>'
    out += f'<path class="ghost" d="{gd(flap)}"/>'
    out += f'<path class="pp" d="{gd(front)}"/><path class="{cls}" d="{gd(letters_front)}"/>'
    out += f'<path class="fsh" filter="url(#soft)" d="{gd(affinity.translate(flap_r, 2.5, 5))}"/>'
    out += f'<path fill="url(#{g})" d="{gd(flap_r)}"/>'
    out += f'<path class="{cls}" opacity=".09" d="{gd(back_letters)}"/>'
    if cd: out += f'<path fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.1" stroke-linecap="round" d="{cd}"/>'
    return out, unary_union([st, flap_r]).bounds

def tag(x, y, angle, size=13, label='SKINS'):
    t = text('mono', label, size, 0, 0, track=size * 0.28)
    w = t['x'] + size * 1.5; h = size * 2.05
    tt = text('mono', label, size, x - w / 2 + size * 0.75, y + size * 0.36, track=size * 0.28)
    r = h / 2
    return (f'<g transform="rotate({angle} {x:.1f} {y:.1f})">'
            f'<rect class="sh" x="{x-w/2+1:.1f}" y="{y-h/2+2:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r:.1f}"/>'
            f'<rect class="tg" x="{x-w/2:.1f}" y="{y-h/2:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r:.1f}"/>'
            f'<path class="tgt" d="{tt["d"]}"/></g>'), (x - w / 2 - 4, y - h / 2 - 6, x + w / 2 + 4, y + h / 2 + 6)

def vb(bnds, pad=6):
    x0 = min(b[0] for b in bnds) - pad; y0 = min(b[1] for b in bnds) - pad
    x1 = max(b[2] for b in bnds) + pad; y1 = max(b[3] for b in bnds) + pad
    return f'{x0:.0f} {y0:.0f} {x1-x0:.0f} {y1-y0:.0f}'

R = {}
W = word_geo('lamina', 100, 0, 100, track=0.5)
wb = W.bounds
DEPTH = 24
# 1. primary horizontal: word + SKINS tag stuck under the start
body, bd = peel(W, 10, DEPTH)
tg, tb = tag(wb[0] + 92, wb[3] + 16, -5, 13)
R['primary'] = dict(vb=vb([bd, tb]), body=body + tg)
# 2. stacked: word over a bigger centred tag
tg2, tb2 = tag((wb[0] + wb[2]) / 2 - 20, wb[3] + 30, -3, 17)
R['stacked'] = dict(vb=vb([bd, tb2]), body=body + tg2)
# 3. wordmark only
R['word'] = dict(vb=vb([bd]), body=body)
# animation frames: 0 -> deep
frames = []
for dpt in [0, 1.5, 3.5, 6, 9, 12.5, 16, 20, 24, 27]:
    b_, bd_ = peel(W, 10, dpt)
    frames.append(b_)
R['frames'] = dict(vb=vb([peel(W, 10, 27)[1], tb]), frames=frames, tag=tg)
# icons
lg = word_geo('l', 120, 0, 100)
lb = lg.bounds
lg = affinity.translate(lg, 50 - (lb[0] + lb[2]) / 2, 50 - (lb[1] + lb[3]) / 2 - 2)
ib, ibd = peel(lg, 9, 17, dir_=(-1, -1.1))
R['icon_l'] = dict(vb='0 0 100 100', body=ib)
# round sticker with la
la = word_geo('la', 56, 0, 0)
b_ = la.bounds
la = affinity.translate(la, 50 - (b_[0] + b_[2]) / 2, 52 - (b_[1] + b_[3]) / 2)
disc = Point(50, 50).buffer(44, quad_segs=24)
# disc sticker: treat disc as the geo with border 0 so the whole disc is the sticker
def peel_disc(depth):
    st = disc
    dx, dy = -1 / math.sqrt(2), -1 / math.sqrt(2)
    C = (50 + 44 * 0.7071, 50 + 44 * 0.7071)
    F = (C[0] + dx * depth, C[1] + dy * depth); ux, uy = -dy, dx
    hA = hp(F[0], F[1], ux, uy, 1); hB = hp(F[0], F[1], ux, uy, -1)
    far, near = (hA, hB) if hA.contains(Point(C[0] + 5, C[1] + 5)) else (hB, hA)
    a = ux * ux - uy * uy; b = 2 * ux * uy; d = uy * uy - ux * ux
    e = F[0] - (a * F[0] + b * F[1]); f = F[1] - (b * F[0] + d * F[1])
    fr = affinity.affine_transform(st.intersection(far), [a, b, b, d, e, f])
    GID[0] += 1; g = f'pg{GID[0]}'
    return (f'<linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{F[0]:.1f}" y1="{F[1]:.1f}" x2="{F[0]+dx*depth:.1f}" y2="{F[1]+dy*depth:.1f}">'
            f'<stop offset="0" stop-color="#d9d5cb"/><stop offset=".3" stop-color="#f7f5ef"/><stop offset="1" stop-color="#cfcbc0"/></linearGradient>'
            f'<path class="sh" d="{gd(affinity.translate(st.intersection(near), 1.5, 3))}"/>'
            f'<path class="disc" d="{gd(st.intersection(near))}"/><path class="dl" d="{gd(la.intersection(near))}"/>'
            f'<path class="fsh" filter="url(#soft)" d="{gd(affinity.translate(fr, 2, 4))}"/><path fill="url(#{g})" d="{gd(fr)}"/>')
R['icon_disc'] = dict(vb='0 0 100 100', body=peel_disc(14))
json.dump(R, open('peel4.json', 'w'))
print({k: (len(v.get('body', '')) if 'body' in v else sum(map(len, v['frames']))) for k, v in R.items()})
