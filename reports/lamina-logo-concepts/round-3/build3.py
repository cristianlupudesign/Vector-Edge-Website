"""Round 3: six concepts where the idea lives inside the letters."""
from lib import *
from shapely.geometry import box, Point, Polygon as SPoly
from shapely import affinity
import random

OUT = []
def add(cid, name, line, idea, lockup, mark, hero_bg, notes, hero_cls='t-light'):
    OUT.append(dict(id=cid, name=name, line=line, idea=idea, lockup=lockup, mark=mark, hero=hero_bg, hero_cls=hero_cls, notes=notes))

def geo_d(geo):
    return poly_d(geo, holes=True)

def halfplane(px, py, ux, uy, side, big=4000):
    """Polygon covering the side of the line through (px,py) dir (ux,uy). side=+1 left normal."""
    nx, ny = -uy * side, ux * side
    a = (px - ux * big, py - uy * big); b = (px + ux * big, py + uy * big)
    return SPoly([a, b, (b[0] + nx * big, b[1] + ny * big), (a[0] + nx * big, a[1] + ny * big)])

def pts(poly):
    return ' '.join(f'{x:.1f},{y:.1f}' for x, y in list(poly.exterior.coords)[:-1])

# ============ 1. SLICE ============
t = text('chango', 'lamina', 84, 20, 100, track=-1)
geo = shape_of(t['polys'])
minx, miny, maxx, maxy = geo.bounds
ang = math.radians(-4.5)
ux, uy = math.cos(ang), math.sin(ang)
px, py = (minx + maxx) / 2, (t['g'][1]['top'] + t['g'][1]['bottom']) / 2 - 2
up = halfplane(px, py, ux, uy, +1)    # normal (-uy, ux) -> points down? compute and test
# decide which half is top: test a point well above
if up.contains(Point(px, py - 200)):
    top_hp, bot_hp = up, halfplane(px, py, ux, uy, -1)
else:
    top_hp, bot_hp = halfplane(px, py, ux, uy, -1), up
top = geo.intersection(top_hp)
bot = geo.intersection(bot_hp)
slide = 15
top = affinity.translate(top, -ux * slide + uy * 5, -uy * slide - ux * 5)
px, py = px + uy * 2.5, py - ux * 2.5
L0 = (minx - 34, py - uy / ux * (px - (minx - 34)))
L1 = (maxx + 30, py + uy / ux * ((maxx + 30) - px))
# blade: a scalpel tip at the right end of the cut
bx, by = L1
blade = (f'M{bx:.1f} {by:.1f}l{-ux*0:.1f} 0 ')
bl = [(0, 0), (26, -5), (34, -1), (28, 5), (0, 2)]
bl = [(bx + x * ux - y * uy, by + x * uy + y * ux) for x, y in bl]
blade_d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in bl) + 'Z'
handle = [(34, -1.6), (78, -2.4), (80, 0), (78, 2.6), (30, 3.2)]
handle = [(bx + x * ux - y * uy, by + x * uy + y * ux) for x, y in handle]
handle_d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in handle) + 'Z'
cut = f'M{L0[0]:.1f} {L0[1]:.1f}L{L1[0]:.1f} {L1[1]:.1f}'
sk = text('mono', 'SKINS · CUT TO FIT', 11, minx + 2, maxy + 30, track=2.6)
body = (f'<path fill="none" stroke="#E5432A" stroke-width="2.4" d="{cut}"/>'
        f'<path class="i" d="{geo_d(bot)}"/><path class="i" d="{geo_d(top)}"/>'
        f'<path fill="#E5432A" d="{blade_d}"/><path class="i" d="{handle_d}"/>'
        f'<path class="i" d="{sk["d"]}" opacity=".7"/>')
vbx = handle[2][0] + 6
lock = dict(vb=f'{L0[0]-4:.0f} {miny-26:.0f} {vbx-L0[0]+8:.0f} {maxy-miny+66:.0f}', body=body)
# mark: chango "l" + "a" sliced inside a tile
m = text('chango', 'la', 50, 0, 0)
mg = shape_of(m['polys']); b = mg.bounds
mg = affinity.translate(mg, 32 - (b[0] + b[2]) / 2, 34 - (b[1] + b[3]) / 2)
cx, cy = 32, 35
tp = mg.intersection(halfplane(cx, cy, ux, uy, -1 if halfplane(cx, cy, ux, uy, 1).contains(Point(cx, cy + 50)) else 1))
bt = mg.difference(tp)
tp = affinity.translate(tp, -ux * 5 + uy * 2.6, -uy * 5 - ux * 2.6)
mark = dict(vb='0 0 64 64', body=f'<path fill="none" stroke="#E5432A" stroke-width="2.2" d="M2 {cy + uy/ux*(2-cx) - 1.2:.1f}L62 {cy + uy/ux*(62-cx) - 1.2:.1f}"/>'
            f'<path class="i" d="{geo_d(bt)}"/><path class="i" d="{geo_d(tp)}"/>')
add('slice', 'Slice', 'Cut once, cut right',
    'A very wide, heavy wordmark with one cut straight through it, the top half slid along the blade. It is the moment a skin gets cut to your exact model, frozen in the name.',
    lock, mark, '#F1ECE2', 'Instantly ownable: nobody else in skins looks like this. The cut line and blade can run off the edge of the website hero, packaging and posts. The mark (la, sliced) works down to 16px.')

# ============ 2. PEEL-BACK ============
t = text('shrik', 'lamina', 92, 30, 108, track=0)
geo = shape_of(t['polys'])
st = geo.buffer(9, quad_segs=10)
st = unary_union([SPoly(g.exterior) for g in getattr(st, 'geoms', [st])])
minx, miny, maxx, maxy = st.bounds
# fold line across the end of the last letters
P1 = (maxx - 60, maxy + 2); P2 = (maxx + 2, maxy - 56)
fx, fy = P2[0] - P1[0], P2[1] - P1[1]; fl = math.hypot(fx, fy); ux, uy = fx / fl, fy / fl
hpA = halfplane(P1[0], P1[1], ux, uy, 1); hpB = halfplane(P1[0], P1[1], ux, uy, -1)
far = hpA if hpA.contains(Point(maxx + 50, maxy + 50)) else hpB
near = hpB if far is hpA else hpA
front = st.intersection(near)
flap = st.intersection(far)
# reflection across fold line
a = ux * ux - uy * uy; bb = 2 * ux * uy; d = uy * uy - ux * ux
e = P1[0] - (a * P1[0] + bb * P1[1]); f_ = P1[1] - (bb * P1[0] + d * P1[1])
M = f'matrix({a:.5f} {bb:.5f} {bb:.5f} {d:.5f} {e:.3f} {f_:.3f})'
flap_r = affinity.affine_transform(flap, [a, bb, bb, d, e, f_])
letters_front = geo.intersection(near)
letters_back = affinity.affine_transform(geo.intersection(far), [a, bb, bb, d, e, f_])
shadow = affinity.translate(flap_r, 3, 5)
ghost = st.intersection(far)
body = (f'<path fill="#000" opacity=".07" d="{geo_d(affinity.translate(front, 2, 4))}"/>'
        f'<path class="pp" d="{geo_d(front)}"/>'
        f'<path fill="none" class="si" stroke-width="1" stroke-dasharray="2 3" opacity=".35" d="{geo_d(ghost)}"/>'
        f'<path fill="#2B4DE0" d="{geo_d(letters_front)}"/>'
        f'<path fill="#000" opacity=".16" d="{geo_d(shadow)}"/>'
        f'<path fill="#DCD9D0" d="{geo_d(flap_r)}"/>'
        f'<path fill="#2B4DE0" opacity=".16" d="{geo_d(letters_back)}"/>')
allb = unary_union([st, flap_r]).bounds
sk = text('mono', 'SKINS', 12, allb[0] + 10, allb[3] + 22, track=3.4)
body += f'<path class="i" d="{sk["d"]}" opacity=".7"/>'
lock = dict(vb=f'{allb[0]-6:.0f} {allb[1]-6:.0f} {allb[2]-allb[0]+12:.0f} {allb[3]-allb[1]+36:.0f}', body=body)
# mark: the letter l as a peeling sticker
m = text('shrik', 'l', 58, 0, 0); mg = shape_of(m['polys']); b = mg.bounds
mg = affinity.translate(mg, 30 - (b[0] + b[2]) / 2, 33 - (b[1] + b[3]) / 2)
ms = mg.buffer(6, quad_segs=10); ms = SPoly(ms.exterior)
mb = ms.bounds
Q1 = (mb[2] - 18, mb[3] + 1); Q2 = (mb[2] + 1, mb[3] - 16)
qx, qy = Q2[0] - Q1[0], Q2[1] - Q1[1]; ql = math.hypot(qx, qy); vx, vy = qx / ql, qy / ql
h1 = halfplane(Q1[0], Q1[1], vx, vy, 1); h2 = halfplane(Q1[0], Q1[1], vx, vy, -1)
mf = h1 if h1.contains(Point(mb[2] + 20, mb[3] + 20)) else h2
mn = h2 if mf is h1 else h1
A = vx * vx - vy * vy; Bq = 2 * vx * vy; Dq = vy * vy - vx * vx
E = Q1[0] - (A * Q1[0] + Bq * Q1[1]); Fq = Q1[1] - (Bq * Q1[0] + Dq * Q1[1])
mfl = affinity.affine_transform(ms.intersection(mf), [A, Bq, Bq, Dq, E, Fq])
mark = dict(vb='0 0 64 64', body=f'<path class="pp" d="{geo_d(ms.intersection(mn))}"/><path fill="#2B4DE0" d="{geo_d(mg.intersection(mn))}"/>'
            f'<path fill="#000" opacity=".16" d="{geo_d(affinity.translate(mfl, 1.5, 2.5))}"/><path fill="#DCD9D0" d="{geo_d(mfl)}"/>')
add('peel', 'Peel-back', 'Lifting off the sheet',
    'A punchy retro script, printed as a die-cut sticker, with the end of the word peeling back to show the paler underside. Everyone knows that half-second of peeling a sticker. This logo is mid-peel.',
    lock, mark, '#2B4DE0', 'Warm, fun and full of movement. Very strong for social and unboxing. The peel can animate on the website (the corner lifts as you scroll). The small mark is the l as a peeling sticker.', hero_cls='t-cobalt')

# ============ 3. STICKER SET ============
random.seed(11)
cols = ['#3F5A22', '#E5432A', '#2B4DE0', '#E8A317', '#EE7DB0', '#1F8A7A']
def sticker_word(s, size, x0, base, rots, track, dot_col=None, cols=cols):
    t = text('titan', s, size, x0, base, track=track, drop_dot=tuple(i for i, c in enumerate(s) if c == 'i'))
    f = font('titan'); out = ''; shapes = []
    # rebuild per-letter shapes from glyph boxes
    x = x0; k = size / f['head'].unitsPerEm
    for idx, ch in enumerate(s):
        one = text('titan', ch, size, x, base, drop_dot=(0,) if ch == 'i' else ())
        g = shape_of(one['polys'])
        c = g.centroid
        r = rots[idx]
        dy = [0, -3, 2, -2, 3, -1][idx % 6]
        g2 = affinity.translate(affinity.rotate(g, r, origin=c), 0, dy)
        stv = g2.buffer(size * 0.085, quad_segs=10)
        stv = unary_union([SPoly(gg.exterior) for gg in getattr(stv, 'geoms', [stv])])
        shapes.append(stv)
        out += (f'<path fill="#000" opacity=".14" d="{geo_d(affinity.translate(stv, 1.5, 3))}"/>'
                f'<path class="pp" d="{geo_d(stv)}"/><path fill="{cols[idx % len(cols)]}" d="{geo_d(g2)}"/>')
        if ch == 'i' and one['g'][0].get('dot'):
            dd = one['g'][0]['dot']
            dcx, dcy = dd['cx'] + 5, dd['cy'] - 8
            dr = dd['r'] * 1.05
            out += (f'<circle fill="#000" opacity=".14" cx="{dcx+1.5:.1f}" cy="{dcy+3:.1f}" r="{dr+size*0.085:.1f}"/>'
                    f'<circle class="pp" cx="{dcx:.1f}" cy="{dcy:.1f}" r="{dr+size*0.085:.1f}"/>'
                    f'<circle fill="{dot_col or cols[(idx+2) % len(cols)]}" cx="{dcx:.1f}" cy="{dcy:.1f}" r="{dr:.1f}"/>')
            shapes.append(Point(dcx, dcy).buffer(dr + size * 0.085))
        x += f['hmtx'][f.getBestCmap()[ord(ch)]][0] * k + track
    return out, unary_union(shapes).bounds
body, bnd = sticker_word('lamina', 86, 20, 104, [-7, 4, -3, 6, -5, 8], 1)
sk = text('mono', 'SKINS', 12, bnd[2] - 52, bnd[3] + 22, track=3.4)
body += f'<path class="i" d="{sk["d"]}" opacity=".75"/>'
lock = dict(vb=f'{bnd[0]-6:.0f} {bnd[1]-6:.0f} {bnd[2]-bnd[0]+12:.0f} {bnd[3]-bnd[1]+36:.0f}', body=body)
mb_, mbn = sticker_word('la', 46, 6, 48, [-8, 7], -2)
mark = dict(vb=f'{mbn[0]-3:.0f} {mbn[1]-3 - ((mbn[2]-mbn[0]) - (mbn[3]-mbn[1]))/2:.0f} {mbn[2]-mbn[0]+6:.0f} {mbn[2]-mbn[0]+6:.0f}', body=mb_)
add('stickers', 'Sticker Set', 'Every letter is a sticker',
    'Each letter is its own die-cut sticker, stuck down by hand at a slight angle, each one a different colour. The i-dot is a separate round sticker that has drifted off. The name shows exactly what you sell.',
    lock, mark, '#F6E7C8', 'The most fun and the most "sticker". Colours can rotate per Series, per season or per post, so the logo never goes stale. Works brilliantly as real stickers in every parcel.')

# ============ 4. LENS (custom lettering) ============
T = 17; XT = 44; BASE = 104; ASC = 16; G = 9
def stem(x, y0, y1): return box(x, y0, x + T, y1)
def arch(x, w):
    R = w / 2; c = Point(x + R, XT + R)
    ring = c.buffer(R, quad_segs=24).difference(c.buffer(R - T, quad_segs=24))
    return ring.intersection(box(x - 1, XT - 1, x + w + 1, XT + R)), XT + R
parts = []; lenses = []
x = 8
# l
parts.append(unary_union([stem(x, ASC + T / 2, BASE), Point(x + T / 2, ASC + T / 2).buffer(T / 2, quad_segs=16)])); x += T + G
# a = lens ring + stem
def lens_a(x):
    R = (BASE - XT) / 2; c = (x + R, XT + R)
    ring = Point(c).buffer(R, quad_segs=32).difference(Point(c).buffer(R - T, quad_segs=32))
    st = box(x + 2 * R - T, XT, x + 2 * R, BASE)
    lenses.append((c[0], c[1], R - T))
    return unary_union([ring, st]), x + 2 * R
g, x = lens_a(x); parts.append(g); x += G
# m
cw = 15; w = 2 * T + cw
a1, mid = arch(x, w); a2, _ = arch(x + T + cw, w)
parts.append(unary_union([stem(x, XT + w / 2 - 1, BASE), a1, a2, stem(x + T + cw, mid - 1, BASE), stem(x + 2 * (T + cw), mid - 1, BASE),
                          stem(x, XT + 6, BASE)]))
x += 3 * T + 2 * cw + G
# i with flash dot
parts.append(stem(x, XT, BASE)); flash = (x + T / 2, ASC + T / 2); x += T + G
# n
a3, mid = arch(x, w)
parts.append(unary_union([a3, stem(x, XT + 6, BASE), stem(x, mid - 1, BASE), stem(x + T + cw, mid - 1, BASE)])); x += 2 * T + cw + G
g, x = lens_a(x); parts.append(g)
word = unary_union(parts)
def lens_svg(cx, cy, r, gid='lensg'):
    return (f'<circle fill="url(#{gid})" cx="{cx:.1f}" cy="{cy:.1f}" r="{r+0.6:.1f}"/>'
            f'<circle fill="none" stroke="#5B7CFF" stroke-opacity=".55" stroke-width="1.4" cx="{cx:.1f}" cy="{cy:.1f}" r="{r*0.62:.1f}"/>'
            f'<path fill="#9EF0D2" opacity=".75" d="M{cx - r*0.62:.1f} {cy+r*0.18:.1f}A{r*0.66:.1f} {r*0.66:.1f} 0 0 0 {cx+r*0.2:.1f} {cy+r*0.62:.1f}A{r*0.8:.1f} {r*0.8:.1f} 0 0 1 {cx - r*0.62:.1f} {cy+r*0.18:.1f}Z"/>'
            f'<circle fill="#fff" cx="{cx - r*0.32:.1f}" cy="{cy - r*0.34:.1f}" r="{r*0.17:.1f}"/>')
body = f'<path class="i" d="{geo_d(word)}"/>' + ''.join(lens_svg(*l) for l in lenses)
body += (f'<circle fill="#FFD24A" cx="{flash[0]:.1f}" cy="{flash[1]:.1f}" r="{T/2+0.5:.1f}"/>'
         f'<circle fill="#fff" opacity=".9" cx="{flash[0]-2:.1f}" cy="{flash[1]-2:.1f}" r="2.6"/>')
sk = text('mono', 'SKINS', 12, x - 50, BASE + 24, track=3.4)
body += f'<path class="i" d="{sk["d"]}" opacity=".7"/>'
lock = dict(vb=f'0 4 {x+8:.0f} {BASE+30:.0f}', body=body)
# mark: a camera island: rounded square with two lens a's? use one lens "a"
lenses.clear()
ma, mx = lens_a(0)
mb = ma.bounds
sc = 44 / (mb[3] - mb[1])
mabody = f'<path class="i" d="{geo_d(ma)}"/>' + lens_svg(*lenses[0])
_b = ma.bounds; _cx = (_b[0]+_b[2])/2; _cy = (XT-15 + BASE)/2; _s = BASE-(XT-15)+8
mark = dict(vb=f'{_cx-_s/2:.1f} {_cy-_s/2:.1f} {_s:.1f} {_s:.1f}', body=mabody + f'<circle fill="#FFD24A" cx="{mx-T/2:.1f}" cy="{XT-9:.1f}" r="5.5"/>')
add('lens', 'Lens', 'Letters built like a phone',
    'Custom-drawn geometric letters where both a\'s are camera lenses and the i-dot is the flash. Read it as a word and it is a camera module. Nobody needs telling it is about phones.',
    lock, mark, '#151513', 'Fully custom letters, so nothing can look like it. The lens a works as an app-style icon on its own. Slightly more tech than craft, so it suits phones, tablets and cameras very well.', hero_cls='t-dark')

# ============ 5. GECKO (mascot) ============
gk = '''<g stroke-linecap="round" stroke-linejoin="round" fill="none" class="gst">
<path stroke-width="15" d="M64 34 C 60 48, 54 60, 52 76"/>
<path stroke-width="10" d="M52 76 C 50 90, 60 100, 72 98 C 84 96, 84 82, 74 82 C 68 82, 67 89, 71 91"/>
<path stroke-width="6.5" d="M60 44 L 46 40 L 40 30"/>
<path stroke-width="6.5" d="M63 47 L 78 50 L 86 42"/>
<path stroke-width="6.5" d="M53 70 L 38 72 L 32 82"/>
<path stroke-width="6.5" d="M56 74 L 68 82"/>
</g>
<g class="gfill">
<ellipse cx="67" cy="21" rx="11.5" ry="14" transform="rotate(14 67 21)"/>
<circle cx="40" cy="30" r="3.4"/><circle cx="34.5" cy="31" r="3.1"/><circle cx="37" cy="24.6" r="3.1"/><circle cx="43" cy="24.6" r="3.1"/>
<circle cx="86" cy="42" r="3.4"/><circle cx="92" cy="43" r="3.1"/><circle cx="89.5" cy="36.5" r="3.1"/><circle cx="83" cy="36" r="3.1"/>
<circle cx="32" cy="82" r="3.4"/><circle cx="26" cy="81" r="3.1"/><circle cx="28.5" cy="87.5" r="3.1"/><circle cx="34.5" cy="88.5" r="3.1"/>
</g>
<circle cx="61.5" cy="14.5" r="3.4" fill="#151513"/><circle cx="73.5" cy="17.5" r="3.4" fill="#151513"/>
<circle cx="60.8" cy="13.6" r="1.1" fill="#fff"/><circle cx="72.8" cy="16.6" r="1.1" fill="#fff"/>'''
gecko = f'<g class="gecko">{gk}</g>'
t = text('bagel', 'lamina', 84, 104, 92, track=0.5)
sk = text('mono', 'SKINS THAT STICK', 11, 106, 116, track=2.6)
body = f'<g transform="translate(6 2) rotate(-12 60 60)">{gecko}</g><path class="i" d="{t["d"]}"/><path class="i" d="{sk["d"]}" opacity=".7"/>'
lock = dict(vb=f'0 -6 {t["x"]+10:.0f} 132', body=body)
mark = dict(vb='8 -2 104 104', body=f'<g transform="rotate(-12 60 52)">{gecko}</g>')
add('gecko', 'Gecko', 'Sticks to anything',
    'A small gecko, the animal that grips any surface, climbing beside a soft, chunky wordmark. A mascot gives the brand a face for stickers, packaging, the 404 page and "fits, or we reprint it" moments.',
    lock, mark, '#DCEBC4', 'The most memorable and the easiest to love. Mascots build repeat buyers and shareable posts. Can be drawn in poses (peeking, holding a phone). Risk: reads younger than the other directions.')

# ============ 6. TWO FINISHES ============
t = text('gloock', 'lamina', 116, 10, 104, track=1)
geo = shape_of(t['polys'])
minx, miny, maxx, maxy = geo.bounds
split = 72
topg = geo.intersection(box(minx - 5, miny - 5, maxx + 5, split - 1.2))
botg = geo.intersection(box(minx - 5, split + 1.2, maxx + 5, maxy + 5))
m1 = text('mono', 'MATTE', 10, maxx + 14, split - 6, track=2.4)
m2 = text('mono', 'GLOSS', 10, maxx + 14, split + 15, track=2.4)
body = (f'<path class="i" d="{geo_d(topg)}"/><path fill="url(#holo)" d="{geo_d(botg)}"/>'
        f'<path class="si" stroke-width="1" d="M{minx-10:.1f} {split}H{maxx+70:.1f}"/>'
        f'<path class="i" d="{m1["d"]}" opacity=".7"/><path class="i" d="{m2["d"]}" opacity=".7"/>')
lock = dict(vb=f'{minx-14:.0f} {miny-12:.0f} {maxx-minx+92:.0f} {maxy-miny+24:.0f}', body=body)
m = text('gloock', 'l', 74, 0, 0); mg = shape_of(m['polys']); b = mg.bounds
mg = affinity.translate(mg, 32 - (b[0] + b[2]) / 2, 32 - (b[1] + b[3]) / 2)
mt = mg.intersection(box(0, 0, 64, 33.2)); mbt = mg.intersection(box(0, 34.8, 64, 64))
mark = dict(vb='0 0 64 64', body=f'<path class="i" d="{geo_d(mt)}"/><path fill="url(#holo)" d="{geo_d(mbt)}"/><path class="si" stroke-width=".8" d="M8 34H56"/>')
add('finish', 'Two Finishes', 'Matte above, gloss below',
    'A sharp, high-contrast serif split cleanly in half: the top printed in flat ink, the bottom in holographic foil. It is the matte or gloss choice every customer makes, built into the name.',
    lock, mark, '#EDE9E1', 'The premium option, with real shine on packaging (foil stamping) and a shimmer on screen. Calm enough for laptops and cameras, still has a trick in it. The foil half can animate slowly on the website.')

json.dump(OUT, open('concepts3.json', 'w'))
print('ok', len(OUT))
