"""CLAD Skins final logo: Slap stack (Knewave, white sticker over an ink sticker, SKINS tag)."""
import os, re, json
import lib
from lib import text, shape_of
from peel4 import tag, vb, gd, outer
from shapely.geometry import Point, box
from shapely.ops import unary_union
from shapely import affinity

lib.F['knewave'] = lib.SP + '/dl2/Knewave-Regular.ttf'
RED, DEEP, INK, WHITE = '#E5432A', '#B8321A', '#151513', '#FFFFFF'
OUT = '/home/user/Vector-Edge-Website/brand/clad-skins/logo'
os.makedirs(OUT, exist_ok=True)
SH = 'fill="#000" fill-opacity=".13"'

def word(s):
    t = text('knewave', s, 100, 0, 100, track=2)
    g = shape_of(t['polys']); b = g.bounds; sc = 100 / (b[3] - b[1])
    g = affinity.scale(g, sc, sc, origin=(0, 0)); b = g.bounds
    return affinity.translate(g, -b[0], -b[1])

def svg(name, viewbox, body):
    w, h = [float(v) for v in viewbox.split()[2:]]
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" width="{w:.0f}" height="{h:.0f}" role="img">'
         f'<title>CLAD Skins</title>{body}</svg>')
    open(f'{OUT}/{name}.svg', 'w').write(s)
    return s

g = word('clad')
st = outer(g.buffer(10, quad_segs=10))
back = affinity.rotate(affinity.translate(st, 10, 12), 5, origin='centroid')
tx, ty, ta = g.bounds[2] - 40, g.bounds[3] + 14, 6

def tag_svg(tagc, tagt):
    t, tb = tag(tx, ty, ta, 13)
    return t.replace('class="sh"', SH).replace('class="tg"', f'fill="{tagc}"').replace('class="tgt"', f'fill="{tagt}"'), tb

def stack(backc=INK, paper=WHITE, lt=RED, with_tag=True, tagc=INK, tagt=WHITE):
    body = (f'<path {SH} d="{gd(affinity.translate(back, 2, 4))}"/><path fill="{backc}" d="{gd(back)}"/>'
            f'<path {SH} d="{gd(affinity.translate(st, 2, 4))}"/><path fill="{paper}" d="{gd(st)}"/><path fill="{lt}" d="{gd(g)}"/>')
    bnds = [back.bounds, affinity.translate(back, 2, 4).bounds, st.bounds]
    if with_tag:
        t, tb = tag_svg(tagc, tagt); body += t; bnds.append(tb)
    return vb(bnds, 8), body

out = {}
v, b = stack(); out['clad-skins-primary'] = svg('clad-skins-primary', v, b)
v, b = stack(with_tag=False); out['clad-wordmark'] = svg('clad-wordmark', v, b)
v, b = stack(backc=RED, tagc=WHITE, tagt=INK); out['clad-skins-reversed'] = svg('clad-skins-reversed', v, b)

# one colour: both stickers merged, letters knocked out, thin gap where the front sticker overlaps the back
gap = st.exterior.buffer(2.2)
solid = unary_union([back, st]).difference(gap).difference(g)
def flat_tag():
    size = 13
    tt = text('mono', 'SKINS', size, 0, 0, track=size * 0.28)
    w = tt['x'] + size * 1.5; h = size * 2.05; x, y = tx, ty
    pill = unary_union([box(x - w / 2 + h / 2, y - h / 2, x + w / 2 - h / 2, y + h / 2),
                        Point(x - w / 2 + h / 2, y).buffer(h / 2, quad_segs=16), Point(x + w / 2 - h / 2, y).buffer(h / 2, quad_segs=16)])
    letters = shape_of(text('mono', 'SKINS', size, x - w / 2 + size * 0.75, y + size * 0.36, track=size * 0.28)['polys'])
    return affinity.rotate(pill, ta, origin=(x, y)), affinity.rotate(letters, ta, origin=(x, y))
pill, pl = flat_tag()
solid = solid.difference(pill.buffer(2.2)).union(pill.difference(pl))
fv = vb([solid.bounds], 6)
for nm, col in [('clad-skins-1col-ink', INK), ('clad-skins-1col-white', WHITE), ('clad-skins-1col-red', RED)]:
    out[nm] = svg(nm, fv, f'<path fill="{col}" fill-rule="evenodd" d="{gd(solid)}"/>')

# icon: the c as its own slap stack
c = word('c')
cst = outer(c.buffer(9, quad_segs=10))
cback = affinity.rotate(affinity.translate(cst, 8, 9), 5, origin='centroid')
allb = unary_union([cst, cback, affinity.translate(cback, 2, 4)]).bounds
cx, cy = (allb[0] + allb[2]) / 2, (allb[1] + allb[3]) / 2
span = max(allb[2] - allb[0], allb[3] - allb[1])
def icon_body(sc, ox, oy, backc=INK):
    T = lambda geo: affinity.translate(affinity.scale(geo, sc, sc, origin=(cx, cy)), ox - cx, oy - cy)
    return (f'<path {SH} d="{gd(T(affinity.translate(cback, 2, 4)))}"/><path fill="{backc}" d="{gd(T(cback))}"/>'
            f'<path {SH} d="{gd(T(affinity.translate(cst, 2, 4)))}"/><path fill="{WHITE}" d="{gd(T(cst))}"/><path fill="{RED}" d="{gd(T(c))}"/>')
out['clad-icon'] = svg('clad-icon', '0 0 100 100', icon_body(92 / span, 50, 50))
out['clad-avatar'] = svg('clad-avatar', '0 0 100 100', f'<rect width="100" height="100" fill="{RED}"/>' + icon_body(80 / span, 50, 51))
# favicon: flat, no shadows; red rounded square, white c
cb = c.bounds; fs = 70 / max(cb[2] - cb[0], cb[3] - cb[1])
cf = affinity.translate(affinity.scale(c, fs, fs, origin=(0, 0)), 0, 0); fb = cf.bounds
cf = affinity.translate(cf, 50 - (fb[0] + fb[2]) / 2, 50 - (fb[1] + fb[3]) / 2)
out['clad-favicon'] = svg('clad-favicon', '0 0 100 100', f'<rect width="100" height="100" rx="24" fill="{RED}"/><path fill="{WHITE}" d="{gd(cf)}"/>')

json.dump({k: v for k, v in out.items()}, open('slap.json', 'w'))
for k, v in out.items(): print(k, len(v))
