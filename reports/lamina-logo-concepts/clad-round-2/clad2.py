"""CLAD round 2: the peel-sticker logo in many fonts, plus new concept ideas."""
import re, math, json
import lib
from lib import text, shape_of, poly_d
from peel4 import peel, tag, vb, hp, gd, outer
from shapely.geometry import Point, box, Polygon
from shapely.ops import unary_union
from shapely import affinity

D2 = lib.SP + '/dl2/'
for k, f in {'rmono': 'RubikMonoOne-Regular', 'bowlby': 'BowlbyOne-Regular', 'dela': 'DelaGothicOne-Regular',
             'lilita': 'LilitaOne-Regular', 'racing': 'RacingSansOne-Regular', 'knewave': 'Knewave-Regular',
             'bungee': 'Bungee-Regular', 'righteous': 'Righteous-Regular', 'rammetto': 'RammettoOne-Regular',
             'archivo': 'ArchivoBlack-Regular', 'russo': 'RussoOne-Regular', 'paytone': 'PaytoneOne-Regular',
             'passion': 'PassionOne-Bold', 'sniglet': 'Sniglet-ExtraBold', 'modak': 'Modak-Regular'}.items():
    lib.F[k] = D2 + f + '.ttf'

RED, INK, WHITE = '#E5432A', '#151513', '#FFFFFF'
def fills(body, lt=RED, tagc=INK, tagt=WHITE, paper=WHITE, ghost=INK):
    m = {'lt': f'fill="{lt}"', 'pp': f'fill="{paper}"', 'sh': 'fill="#000" fill-opacity=".13"',
         'ghost': f'fill="none" stroke="{ghost}" stroke-opacity=".25" stroke-dasharray="2 3"',
         'fsh': 'fill="#000" fill-opacity=".32"', 'tg': f'fill="{tagc}"', 'tgt': f'fill="{tagt}"'}
    return re.sub(r'class="(\w+)"', lambda mm: m[mm.group(1)], body)

def word(key, s, size=100, track=0.5, base=100):
    t = text(key, s, size, 0, base, track=track)
    g = shape_of(t['polys'])
    # normalise to cap/x height ~ similar visual size: scale so height is 100
    b = g.bounds; sc = 100 / (b[3] - b[1])
    g = affinity.scale(g, sc, sc, origin=(0, 0))
    b = g.bounds
    return affinity.translate(g, -b[0], -b[1])

def peel_logo(g, depth=12, border=10, tagx=92, tagdy=16):
    wb = g.bounds
    body, bd = peel(g, border, depth)
    tg, tb = tag(wb[0] + tagx, wb[3] + tagdy, -5, 13)
    return vb([bd, tb]), fills(body + tg)

# ---------- sheet 1: fonts ----------
FONTS = [
    ('shrik', 'clad', 'Shrikhand', 'current pick: retro script-ish, warm'),
    ('bagel', 'clad', 'Bagel Fat One', 'puffy, friendly, Korean-pop feel'),
    ('titan', 'clad', 'Titan One', 'round and chunky, toy-like'),
    ('lilita', 'clad', 'Lilita One', 'condensed bubble, very readable'),
    ('sniglet', 'clad', 'Sniglet ExtraBold', 'soft rounded, kids-safe'),
    ('modak', 'clad', 'Modak', 'super-inflated, loud'),
    ('rammetto', 'clad', 'Rammetto One', 'wide slab-ish, sign-painter'),
    ('chango', 'clad', 'Chango', 'heavy wide, playful'),
    ('bowlby', 'clad', 'Bowlby One', 'fat grotesk, poster weight'),
    ('archivo', 'clad', 'Archivo Black', 'plain heavy sans, serious'),
    ('dela', 'clad', 'Dela Gothic One', 'Japanese-style gothic, streetwear'),
    ('rubik', 'clad', 'Rubik Black', 'rounded corners, tech-friendly'),
    ('paytone', 'clad', 'Paytone One', 'bold rounded sans, sporty'),
    ('passion', 'clad', 'Passion One', 'tall condensed, compact'),
    ('righteous', 'clad', 'Righteous', 'geometric, 70s arcade'),
    ('racing', 'clad', 'Racing Sans One', 'slanted, motorsport decal'),
    ('russo', 'CLAD', 'Russo One', 'squared caps, gamer / tech'),
    ('rmono', 'CLAD', 'Rubik Mono One', 'blocky caps, skate deck'),
    ('bungee', 'CLAD', 'Bungee', 'signage caps, urban'),
    ('knewave', 'clad', 'Knewave', 'brush marker, hand-done'),
    ('unbounded', 'clad', 'Unbounded', 'wide modern, crypto-ish'),
    ('bigsh', 'CLAD', 'Big Shoulders', 'tall industrial caps'),
]
fonts = []
for key, s, name, note in FONTS:
    for tr in (2, -6, -14, -24):
        try:
            g = word(key, s, track=tr)
            v, b = peel_logo(g, depth=6 if key=='unbounded' else 12, tagx=min(92, (g.bounds[2]) * .3))
            fonts.append(dict(key=key, name=name, note=note, vb=v, body=b)); break
        except Exception as e:
            print('retry', key, tr, e)

# ---------- sheet 2: ideas ----------
ideas = []
def add(title, note, vbx, body, bg='#F3F0E8'):
    ideas.append(dict(title=title, note=note, vb=vbx, body=body, bg=bg))

SH = 'fill="#000" fill-opacity=".13"'

# A. kiss-cut sheet: each letter its own sticker, the d peeled off and lying beside its empty slot
g = word('bagel', 'clad', track=14)
t = text('bagel', 'clad', 100, 0, 100, track=14)
letters = [shape_of(gl['polys']) if 'polys' in gl else None for gl in t.get('glyphs', [])]
# fall back: split connected components by x
comps = sorted(list(getattr(g, 'geoms', [g])), key=lambda p: p.bounds[0])
groups = []
for c in comps:
    if groups and c.bounds[0] < groups[-1].bounds[2] - 2: groups[-1] = groups[-1].union(c)
    else: groups.append(c)
body = ''
sheet = box(-22, -22, g.bounds[2] + 150, 122)
body += f'<rect x="-22" y="-22" width="{g.bounds[2]+172:.0f}" height="144" rx="16" fill="#DCD9D0"/>'
for i, L in enumerate(groups):
    st = outer(L.buffer(9, quad_segs=10))
    if i == len(groups) - 1:
        body += f'<path fill="none" stroke="{INK}" stroke-opacity=".35" stroke-dasharray="4 4" stroke-width="1.5" d="{gd(st)}"/>'
        moved = affinity.translate(affinity.rotate(unary_union([st, L]), 16, origin='centroid'), 95, 10)
        stm = affinity.translate(affinity.rotate(st, 16, origin=st.centroid), 95, 10)
        Lm = affinity.translate(affinity.rotate(L, 16, origin=st.centroid), 95, 10)
        body += f'<path {SH} d="{gd(affinity.translate(stm, 3, 6))}"/><path fill="{WHITE}" d="{gd(stm)}"/><path fill="{RED}" d="{gd(Lm)}"/>'
    else:
        body += f'<path {SH} d="{gd(affinity.translate(st, 1.5, 3))}"/><path fill="{WHITE}" d="{gd(st)}"/><path fill="{RED}" d="{gd(L)}"/>'
add('Sticker sheet', 'Each letter is its own kiss-cut sticker on the backing sheet. The d has been peeled off and dropped beside its empty slot. Good for packaging and the hero.',
    f'-30 -30 {g.bounds[2]+190:.0f} 160', body)

# B. wrapped round the edge: the d folds round the side of the device
g = word('dela', 'clad', track=4)
st = outer(g.buffer(9, quad_segs=10))
comps_b = sorted(getattr(g,'geoms',[g]), key=lambda p:p.bounds[0])
xs = max(p.bounds[0] for p in comps_b if p.area > 200) - 6
left = box(-50, -50, xs, 200); right = box(xs, -50, 500, 200)
M = [0.55, 0, -0.0, 1, xs - 0.55 * xs, 0]  # squash after fold
def sk(geo):
    r = affinity.affine_transform(geo, M)
    return affinity.skew(r, ys=-14, origin=(xs, 0))
body = (f'<path {SH} d="{gd(affinity.translate(st.intersection(left), 1.5, 3))}"/>'
        f'<path fill="{WHITE}" d="{gd(st.intersection(left))}"/><path fill="{RED}" d="{gd(g.intersection(left))}"/>'
        f'<path fill="#e6e2d9" d="{gd(sk(st.intersection(right)))}"/><path fill="#B8321A" d="{gd(sk(g.intersection(right)))}"/>'
        f'<line x1="{xs}" y1="-14" x2="{xs}" y2="114" stroke="{INK}" stroke-opacity=".25" stroke-width="1.2"/>')
ideas_b_vb = vb([st.intersection(left).bounds, sk(st.intersection(right)).bounds], 14)
add('Wrapped edge', 'The sticker folds round the side of a device, so the logo shows the "back + sides" option. Heavy gothic lettering.', ideas_b_vb, body)

# C. phone-skin badge: the logo IS a phone back with a camera block
g = word('rmono', 'CLAD', track=6)
gb = g.bounds; w = gb[2] + 70; h = 150
ph = Polygon(box(0, 0, w, h).exterior).buffer(0)
body = (f'<rect x="3" y="6" width="{w:.0f}" height="{h}" rx="30" fill="#000" fill-opacity=".14"/>'
        f'<rect width="{w:.0f}" height="{h}" rx="30" fill="{RED}"/>'
        f'<rect x="14" y="14" width="44" height="44" rx="13" fill="{INK}" fill-opacity=".85"/>'
        f'<circle cx="28" cy="28" r="7" fill="#3a3a36"/><circle cx="44" cy="44" r="7" fill="#3a3a36"/><circle cx="44" cy="26" r="3" fill="#3a3a36"/>')
gg = affinity.translate(affinity.scale(g, .55, .55, origin=(0, 0)), 0, 0)
b = gg.bounds; gg = affinity.translate(gg, (w - (b[2] - b[0])) / 2 + 10, 50)
body += f'<path fill="{WHITE}" d="{gd(gg)}"/>'
tt = text('mono', 'SKINS', 11, 0, 0, track=11 * .3)
body += f'<path fill="{INK}" d="{text("mono", "SKINS", 11, (w - tt["x"]) / 2 + 10, 150 - 16, track=11 * .3)["d"]}"/>'
add('Phone back', 'The logo is a phone with a CLAD skin on it: camera block top left, name across the back. Instantly says what we sell.', f'-6 -6 {w+16:.0f} {h+18}', body)

# D. round seal with text running round
cx, cy, R = 100, 100, 92
body = f'<circle cx="{cx+2}" cy="{cy+4}" r="{R}" fill="#000" fill-opacity=".13"/><circle cx="{cx}" cy="{cy}" r="{R}" fill="{INK}"/><circle cx="{cx}" cy="{cy}" r="{R-30}" fill="{RED}"/>'
ring = 'CLAD SKINS · CUT TO FIT · PEEL · STICK · '
n = len(ring); rr = R - 19
for i, ch in enumerate(ring):
    if ch == ' ': continue
    ang = -90 + 360 * i / n
    tg_ = text('mono', ch, 15, 0, 0)
    pol = shape_of(tg_['polys']) if tg_['polys'] else None
    if pol is None or pol.is_empty: continue
    pb = pol.bounds
    pol = affinity.translate(pol, -(pb[0] + pb[2]) / 2, 5)
    pol = affinity.rotate(pol, ang + 90, origin=(0, 0))
    pol = affinity.translate(pol, cx + rr * math.cos(math.radians(ang)), cy + rr * math.sin(math.radians(ang)))
    body += f'<path fill="{WHITE}" d="{gd(pol)}"/>'
c = word('shrik', 'c', track=0); b = c.bounds
c = affinity.scale(c, .78, .78, origin=(0, 0)); b = c.bounds
c = affinity.translate(c, cx - (b[0] + b[2]) / 2, cy - (b[1] + b[3]) / 2)
body += f'<path fill="{WHITE}" d="{gd(c)}"/>'
add('Seal', 'A round seal with the promise running round it. For the box, the back of a skin, and the social avatar.', '0 0 206 210', body)

# E. slap-sticker stack: two stickers layered, ink behind, red in front
g = word('knewave', 'clad', track=2)
st = outer(g.buffer(10, quad_segs=10))
back = affinity.rotate(affinity.translate(st, 10, 12), 5, origin='centroid')
body = (f'<path {SH} d="{gd(affinity.translate(back, 2, 4))}"/><path fill="{INK}" d="{gd(back)}"/>'
        f'<path {SH} d="{gd(affinity.translate(st, 2, 4))}"/><path fill="{WHITE}" d="{gd(st)}"/><path fill="{RED}" d="{gd(g)}"/>')
tg, tb = tag(g.bounds[2] - 40, g.bounds[3] + 14, 6, 13)
add('Slap stack', 'Two stickers slapped on top of each other, brush lettering, the way stickers end up on a laptop lid.', vb([back.bounds, st.bounds, tb], 10), body + fills(tg))

# F. blade cut line: solid letters, dashed cut path around with a gap where the blade is
g = word('racing', 'clad', track=2)
st = outer(g.buffer(12, quad_segs=10))
ring_ = st.exterior
L = ring_.length
from shapely.ops import substring
cutp = substring(ring_, 0.06 * L, 0.97 * L)
pts = list(cutp.coords)
dd = 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
ex, ey = pts[-1]
body = (f'<path fill="{RED}" d="{gd(g)}"/>'
        f'<path fill="none" stroke="{INK}" stroke-width="2.2" stroke-dasharray="7 5" stroke-linecap="round" d="{dd}"/>'
        f'<g transform="translate({ex:.1f} {ey:.1f}) rotate(-35)"><path fill="{INK}" d="M0 0 L26 -6 L64 -6 L64 6 L26 6 Z"/><rect x="40" y="-7" width="2" height="14" fill="#F3F0E8"/></g>')
b = st.bounds
add('Cut line', 'Motorsport-style slanted letters with the blade still going round them. Says "cut to fit" without words.', f'{b[0]-10:.0f} {b[1]-30:.0f} {b[2]-b[0]+80:.0f} {b[3]-b[1]+50:.0f}', body)

# G. weeded vinyl block: red sticker, letters knocked out to the white paper, corner peeling
g = word('bowlby', 'clad', track=4)
gb = g.bounds
blk = box(gb[0] - 22, gb[1] - 20, gb[2] + 22, gb[3] + 20).buffer(14, join_style=1).buffer(-14, join_style=1)
blk = Polygon(blk.exterior).buffer(0)
geo = blk.difference(g)
bd_, bb = peel(geo, 0.01, 16)
add('Vinyl block', 'A solid red block with the letters weeded out, like cut vinyl. Strong at small sizes and on packaging tape.', vb([bb], 10), fills(bd_))

# H. holo edition of the current logo
g = word('shrik', 'clad', track=2)
v, b = peel_logo(g)
b = b.replace(f'fill="{RED}"', 'fill="url(#holo)"')
holo = ('<linearGradient id="holo" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#ff6fae"/><stop offset=".25" stop-color="#6fd8ff"/>'
        '<stop offset=".5" stop-color="#9dff8a"/><stop offset=".72" stop-color="#ffd86f"/><stop offset="1" stop-color="#b48cff"/></linearGradient>')
add('Holo drop', 'Same logo, holographic letters, kept for special-finish drops so it means something when it appears.', v, holo + b, bg='#151513')

json.dump(dict(fonts=fonts, ideas=ideas), open('clad2.json', 'w'))
print(len(fonts), 'fonts', len(ideas), 'ideas')
