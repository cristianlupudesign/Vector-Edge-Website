"""Generate hand-cut "swept tail" door magnet outlines (straight edges, sharp corners).

Body: the arrowhead door magnet (nose forward). Tail: the back sweeps into a single point.
  A  rises: top edge sweeps slightly up into the point; slim fingers along the lower edge
  B  drops: shorter sweep down to a point on the bottom line; fingers along the upper edge
  C  centre: one clean taper to a point at mid-height
Every finger and the main tip are cut flat (TIP mm) so nothing is needle-thin.
Outputs (offside = nose right; nearside = mirrored), run from brand-kit/:
  artwork/shapes/spikes-<idea>-<side>.svg            black on white with a wide margin
  artwork/shapes/spikes-<idea>-<side>-cut-1to1.svg   1:1 outline for a cutter/plotter template
  src/47-magnet-spike-ideas.js                        vertices + tail info for the A3 sheets
"""
import json, math

H = 300
NOSE = [(498, 0), (600, 128), (540, 300)]   # top-front, nose point, bottom-front (body back is at x = 0)
TIP = 10                                     # flat end across every tip (mm)
MAX_W, MAX_H = 800, 290                      # fit a typical van cab door (mm)

IDEAS = {
    # tip: where the tail points; inner: back corner where the finger edge starts;
    # fingers: positions (0..1 along the finger edge) where each finger ends; step: how far each
    # next finger sits in from the last (mm); slit: how far each slit runs back (mm)
    'A': dict(side='top', tip=(-250, -40), inner=(70, H), fingers=[0.30, 0.52, 0.72], step=30, slit=120),
    'B': dict(side='bottom', tip=(-200, H), inner=(90, 0), fingers=[0.30, 0.52, 0.72], step=30, slit=110),
    'C': dict(side='mid', tip=(-300, 150)),
}

def add(a, b, k=1): return (a[0] + b[0] * k, a[1] + b[1] * k)
def sub(a, b): return (a[0] - b[0], a[1] - b[1])
def unit(v): L = math.hypot(*v); return (v[0] / L, v[1] / L)

def intersect(p, r, q, s):
    """Intersection of lines p + t r and q + u s."""
    den = r[0] * s[1] - r[1] * s[0]
    t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / den
    return add(p, r, t)

def flat_tip(prev, tip, nxt, w=TIP):
    a1 = math.atan2(prev[1] - tip[1], prev[0] - tip[0]); a2 = math.atan2(nxt[1] - tip[1], nxt[0] - tip[0])
    ang = abs((a1 - a2 + math.pi) % (2 * math.pi) - math.pi)
    d = w / (2 * math.sin(ang / 2))
    back = lambda a: add(tip, unit(sub(a, tip)), d)
    return [back(prev), back(nxt)]

def finger_edge(cfg, outer_from):
    """Points from the inner back corner to the tail tip, with slim fingers that point at the tip."""
    P0, T = cfg['inner'], cfg['tip']
    d = sub(T, P0); L = math.hypot(*d); u = unit(d)
    # normal pointing in towards the outer edge
    n = (-u[1], u[0]) if cfg['side'] == 'bottom' else (u[1], -u[0])
    o_dir = unit(sub(T, outer_from))
    line = lambda k, s: add(add(P0, u, s * L), n, k * cfg['step'])
    pts = [P0]
    for k, s in enumerate(cfg['fingers']):
        pts.append(line(k, s))                                  # finger tip
        pts.append(line(k + 1, s - cfg['slit'] / L))            # back into the slit
    k = len(cfg['fingers'])
    tip = intersect(line(k, 0), u, outer_from, o_dir)           # last finger meets the outer edge
    # cut every finger tip flat (8 mm) so none is needle-thin
    out = [pts[0]]
    for i in range(1, len(pts)):
        if i % 2 == 1:                                          # finger tips sit at odd indices
            nxt = pts[i + 1]
            out += flat_tip(pts[i - 1], pts[i], nxt, w=8)
        else:
            out.append(pts[i])
    return out, tip

def outline(idea):
    cfg = IDEAS[idea]
    if cfg['side'] == 'mid':
        T = cfg['tip']
        top, bot = (0, 0), (0, H)
        tip = flat_tip(bot, T, top)
        pts = NOSE + [bot] + tip + [top]
        info = dict(tip=T, body=0)
    elif cfg['side'] == 'top':
        outer_from = (0, 0)
        edge, tip = finger_edge(cfg, outer_from)                # bottom-back corner -> tip
        last = edge[-1]
        t = flat_tip(last, tip, outer_from)
        pts = NOSE + edge + t + [outer_from]
        info = dict(tip=tip, body=cfg['inner'][0])
    else:  # bottom
        outer_from = (0, H)
        edge, tip = finger_edge(cfg, outer_from)                # top-back corner -> tip
        last = edge[-1]
        t = flat_tip(outer_from, tip, last)
        pts = NOSE + [outer_from] + t + edge[::-1]
        info = dict(tip=tip, body=cfg['inner'][0])
    # fit to the door: shift to 0,0 and scale evenly, then whole millimetres for marking out
    minx = min(x for x, _ in pts); miny = min(y for _, y in pts)
    W0 = max(x for x, _ in pts) - minx; H0 = max(y for _, y in pts) - miny
    k = min(MAX_W / W0, MAX_H / H0)
    f = lambda p: (round((p[0] - minx) * k), round((p[1] - miny) * k))
    pts = [f(p) for p in pts]
    clean = []
    for p in pts:
        if not clean or p != clean[-1]:
            clean.append(p)
    if clean[0] == clean[-1]:
        clean.pop()
    col = lambda a, b, c: abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1e-9
    n = len(clean)
    clean = [clean[i] for i in range(n) if not col(clean[i - 1], clean[i], clean[(i + 1) % n])]
    return clean, dict(tip=list(f(info['tip'])), bodyX=f((info['body'], 0))[0])

def svg(pts, margin=250):
    W = max(x for x, _ in pts); Hh = max(y for _, y in pts)
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts) + 'Z'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W + 2*margin}mm" height="{Hh + 2*margin}mm" '
            f'viewBox="{-margin} {-margin} {W + 2*margin} {Hh + 2*margin}"><rect x="{-margin}" y="{-margin}" '
            f'width="{W + 2*margin}" height="{Hh + 2*margin}" fill="#FFFFFF"/><path d="{d}" fill="#000000"/></svg>\n')

def cut_svg(pts):
    W = max(x for x, _ in pts); Hh = max(y for _, y in pts)
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts) + 'Z'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{Hh}mm" viewBox="0 0 {W} {Hh}">'
            f'<path d="{d}" fill="none" stroke="#000000" stroke-width="0.3"/></svg>\n')

if __name__ == '__main__':
    data = {}
    for idea in IDEAS:
        os_, info = outline(idea)
        W = max(x for x, _ in os_); Hh = max(y for _, y in os_)
        ns = [(W - x, y) for x, y in os_][::-1]
        data[idea] = {'side': IDEAS[idea]['side'], 'offside': os_, 'nearside': ns, 'width': W, 'height': Hh, **info}
        for side, pts in (('offside', os_), ('nearside', ns)):
            open(f'artwork/shapes/spikes-{idea}-{side}.svg', 'w').write(svg(pts))
            open(f'artwork/shapes/spikes-{idea}-{side}-cut-1to1.svg', 'w').write(cut_svg(pts))
    open('src/47-magnet-spike-ideas.js', 'w').write('window.SPIKES = ' + json.dumps(data) + ';\n')
    for k, v in data.items():
        print(k, v['width'], 'x', v['height'], len(v['offside']), 'points', 'tip', v['tip'], 'bodyX', v['bodyX'])
