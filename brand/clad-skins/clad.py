"""CLAD Skins final logo set: standalone SVGs with explicit fills."""
import os, re, math, json
from peel4 import peel, word_geo, tag, vb, hp, gd, GID, outer
from lib import text, shape_of
from shapely.geometry import Point
from shapely import affinity

RED, INK, WHITE, PAPER = '#E5432A', '#151513', '#FFFFFF', '#F3F0E8'
OUT = '/home/user/Vector-Edge-Website/brand/clad-skins/logo'
os.makedirs(OUT, exist_ok=True)
DEFS = '<defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>'

def fills(body, lt=RED, tagc=INK, tagt=WHITE, paper=WHITE, disc=RED, dl=WHITE, ghost=INK):
    m = {'lt': f'fill="{lt}"', 'pp': f'fill="{paper}"', 'sh': 'fill="#000" fill-opacity=".13"',
         'ghost': f'fill="none" stroke="{ghost}" stroke-opacity=".25" stroke-dasharray="2 3"',
         'fsh': 'fill="#000" fill-opacity=".32"', 'tg': f'fill="{tagc}"', 'tgt': f'fill="{tagt}"',
         'disc': f'fill="{disc}"', 'dl': f'fill="{dl}"'}
    return re.sub(r'class="(\w+)"', lambda mm: m[mm.group(1)], body)

def svg(name, viewbox, body, title):
    w, h = [float(v) for v in viewbox.split()[2:]]
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" width="{w:.0f}" height="{h:.0f}" role="img">'
         f'<title>{title}</title>{DEFS}{body}</svg>')
    open(f'{OUT}/{name}.svg', 'w').write(s)
    return s

W = word_geo('clad', 100, 0, 100, track=0.5); wb = W.bounds
DEPTH = 12
body, bd = peel(W, 10, DEPTH)
tg, tb = tag(wb[0] + 92, wb[3] + 16, -5, 13)
tg2, tb2 = tag((wb[0] + wb[2]) / 2, wb[3] + 30, -3, 17)
V = {}
V['primary'] = (vb([bd, tb]), body + tg)
V['stacked'] = (vb([bd, tb2]), body + tg2)
V['wordmark'] = (vb([bd]), body)

out = {}
out['clad-skins-primary'] = svg('clad-skins-primary', V['primary'][0], fills(V['primary'][1]), 'CLAD Skins')
out['clad-skins-stacked'] = svg('clad-skins-stacked', V['stacked'][0], fills(V['stacked'][1]), 'CLAD Skins')
out['clad-wordmark'] = svg('clad-wordmark', V['wordmark'][0], fills(V['wordmark'][1]), 'CLAD')
# reversed: for dark backgrounds, white tag with ink text, ghost line in white
out['clad-skins-primary-reversed'] = svg('clad-skins-primary-reversed', V['primary'][0],
    fills(V['primary'][1], tagc=WHITE, tagt=INK, ghost=WHITE), 'CLAD Skins')
# ink version: letters ink (for red or photo backgrounds), tag ink
out['clad-skins-primary-ink'] = svg('clad-skins-primary-ink', V['primary'][0],
    fills(V['primary'][1], lt=INK), 'CLAD Skins')

# one-colour flat: sticker silhouette with letters knocked out + tag with text knocked out
st = outer(W.buffer(10, quad_segs=12))
flat_word = st.difference(W)
t = text('mono', 'SKINS', 13, 0, 0, track=13 * 0.28)
def flat_tag(x, y, angle, size):
    tt = text('mono', 'SKINS', size, 0, 0, track=size * 0.28)
    w = tt['x'] + size * 1.5; h = size * 2.05
    from shapely.geometry import box
    pill = box(x - w / 2 + h / 2, y - h / 2, x + w / 2 - h / 2, y + h / 2).union(
        Point(x - w / 2 + h / 2, y).buffer(h / 2, quad_segs=16)).union(Point(x + w / 2 - h / 2, y).buffer(h / 2, quad_segs=16))
    letters = shape_of(text('mono', 'SKINS', size, x - w / 2 + size * 0.75, y + size * 0.36, track=size * 0.28)['polys'])
    g = pill.difference(letters)
    return affinity.rotate(g, angle, origin=(x, y))
ft = flat_tag(wb[0] + 92, wb[3] + 16, -5, 13)
fvb = vb([st.bounds, ft.bounds])
for nm, col in [('clad-skins-1col-ink', INK), ('clad-skins-1col-white', WHITE), ('clad-skins-1col-red', RED)]:
    out[nm] = svg(nm, fvb, f'<path fill="{col}" fill-rule="evenodd" d="{gd(flat_word)}"/><path fill="{col}" fill-rule="evenodd" d="{gd(ft)}"/>', 'CLAD Skins')

# icons
def disc_icon(letter='c', depth=13, peeled=True, disc=RED, dl=WHITE, r=44):
    la = word_geo(letter, 70, 0, 0); b = la.bounds
    la = affinity.translate(la, 50 - (b[0] + b[2]) / 2, 51 - (b[1] + b[3]) / 2)
    stc = Point(50, 50).buffer(r, quad_segs=32)
    if not peeled:
        return f'<path fill="{disc}" d="{gd(stc)}"/><path fill="{dl}" d="{gd(la)}"/>'
    dx = dy = -1 / math.sqrt(2); C = (50 + r * .7071, 50 + r * .7071)
    F = (C[0] + dx * depth, C[1] + dy * depth); ux, uy = -dy, dx
    hA = hp(F[0], F[1], ux, uy, 1); hB = hp(F[0], F[1], ux, uy, -1)
    far, near = (hA, hB) if hA.contains(Point(C[0] + 5, C[1] + 5)) else (hB, hA)
    a = ux * ux - uy * uy; bb = 2 * ux * uy; d = uy * uy - ux * ux
    e = F[0] - (a * F[0] + bb * F[1]); f = F[1] - (bb * F[0] + d * F[1])
    fr = affinity.affine_transform(stc.intersection(far), [a, bb, bb, d, e, f])
    return (f'<linearGradient id="dg" gradientUnits="userSpaceOnUse" x1="{F[0]:.1f}" y1="{F[1]:.1f}" x2="{F[0]+dx*depth:.1f}" y2="{F[1]+dy*depth:.1f}">'
            f'<stop offset="0" stop-color="#d9d5cb"/><stop offset=".3" stop-color="#f7f5ef"/><stop offset="1" stop-color="#cfcbc0"/></linearGradient>'
            f'<path fill="#000" fill-opacity=".13" d="{gd(affinity.translate(stc.intersection(near), 1.5, 3))}"/>'
            f'<path fill="{disc}" d="{gd(stc.intersection(near))}"/><path fill="{dl}" d="{gd(la.intersection(near))}"/>'
            f'<path fill="#000" fill-opacity=".32" filter="url(#soft)" d="{gd(affinity.translate(fr, 2, 4))}"/><path fill="url(#dg)" d="{gd(fr)}"/>')
out['clad-icon'] = svg('clad-icon', '0 0 100 100', disc_icon(), 'CLAD Skins')
out['clad-icon-ink'] = svg('clad-icon-ink', '0 0 100 100', disc_icon(disc=INK), 'CLAD Skins')
out['clad-favicon'] = svg('clad-favicon', '0 0 100 100', disc_icon(peeled=False, r=50), 'CLAD Skins')
# social avatar: square red with white disc-free c (fills the circle crop on Instagram etc.)
la = word_geo('c', 86, 0, 0); b = la.bounds
la = affinity.translate(la, 50 - (b[0] + b[2]) / 2, 51 - (b[1] + b[3]) / 2)
out['clad-avatar'] = svg('clad-avatar', '0 0 100 100', f'<rect width="100" height="100" fill="{RED}"/><path fill="{WHITE}" d="{gd(la)}"/>', 'CLAD Skins')

json.dump({'primary_vb': V['primary'][0], 'primary_body': V['primary'][1], 'stacked_vb': V['stacked'][0],
           'stacked_body': V['stacked'][1], 'word_vb': V['wordmark'][0], 'word_body': V['wordmark'][1],
           'icon': disc_icon(), 'flat_vb': fvb, 'flat_word': gd(flat_word), 'flat_tag': gd(ft)},
          open('clad.json', 'w'))
for k, v in out.items(): print(k, len(v))
