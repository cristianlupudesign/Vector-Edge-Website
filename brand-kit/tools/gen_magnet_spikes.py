"""Generate hand-cut "speed spike" magnet outlines (straight edges, sharp corners).

Body: the arrowhead door magnet (nose forward). Tail: spikes off the back, all aimed at one
vanishing point V. Tips are cut flat (TIP mm) so nothing is needle-thin.
Outputs (offside = nose right; nearside = mirrored):
  artwork/shapes/spikes-<idea>-<side>.svg  black on white with a wide margin
  artwork/shapes/spikes-<idea>-<side>-cut-1to1.svg  1:1 outline for a cutter/plotter template
  src/47-magnet-spike-ideas.js              vertices for the marking-out sheet
Run from brand-kit/:  python3 tools/gen_magnet_spikes.py
"""
import json, math

TAIL = 300      # how far the spikes reach behind the body (mm, before scaling)
ROOT_X = 85     # how deep the cuts between spikes go into the body (mm, before scaling)
FIT_W = 800     # final overall width (mm) so it fits a typical van cab door
TIP = 10        # width of the flat end cut across each spike tip (mm)
NOSE = [(498, 0), (600, 128), (540, 300)]   # front of the body (top-front, nose point, bottom-front)

def cut_tip(prev, tip, nxt, w=TIP):
    """Replace a sharp tip by a flat end about w mm wide (two points cut back along each edge)."""
    a1 = math.atan2(prev[1] - tip[1], prev[0] - tip[0]); a2 = math.atan2(nxt[1] - tip[1], nxt[0] - tip[0])
    ang = abs((a1 - a2 + math.pi) % (2 * math.pi) - math.pi)
    d = w / (2 * math.sin(ang / 2))
    def back(a, b):
        dx, dy = a[0] - b[0], a[1] - b[1]; L = math.hypot(dx, dy)
        return (b[0] + dx / L * d, b[1] + dy / L * d)
    return [back(prev, tip), back(nxt, tip)]

def spikes(anchor):
    """Return the tail outline points running from the top of the body's back to the bottom.
    anchor: 'top' (V on the top line), 'bottom' (V on the bottom line) or 'mid'."""
    if anchor == 'mid':
        V = (-TAIL, 150)
        bases = [(0, 72), (72, 228), (228, 300)]
        ts = [0.58, 1.0, 0.58]               # one centre spike reaches the point
    else:
        V = (-TAIL, 0) if anchor == 'top' else (-TAIL, 300)
        bases = [(0, 78), (78, 158), (158, 238), (238, 300)]
        ts = [1.0, 0.68, 0.48, 0.30]          # top spike longest, then shorter
        if anchor == 'bottom':
            bases = [(300 - b, 300 - a) for a, b in bases][::-1]
            ts = ts[::-1]
    pts = []
    for (a, b), t in zip(bases, ts):
        c = (ROOT_X, (a + b) / 2)
        tip = (c[0] + t * (V[0] - c[0]), c[1] + t * (V[1] - c[1])) if t < 1 else V
        top, bot = (ROOT_X, a), (ROOT_X, b)
        # outline runs top -> bottom along the back: base top, tip (cut flat), base bottom
        pts += [top] + cut_tip(top, tip, bot) + [bot]
    # merge duplicate notch points (bottom of one base == top of the next)
    out = []
    for p in pts:
        if out and abs(out[-1][0] - p[0]) < 1e-6 and abs(out[-1][1] - p[1]) < 1e-6:
            continue
        out.append(p)
    return out

def outline(anchor):
    tail = spikes(anchor)                     # top -> bottom along the back
    # clockwise: top line from the first tail point to the nose, around, back along the bottom
    pts = NOSE + tail[::-1]                   # tail reversed: bottom -> top
    # shift so the bounding box starts at 0,0, scale to FIT_W wide, round to whole mm for marking out
    minx = min(x for x, _ in pts); miny = min(y for _, y in pts)
    k = FIT_W / (max(x for x, _ in pts) - minx)
    pts = [(round((x - minx) * k), round((y - miny) * k)) for x, y in pts]
    clean = []
    for p in pts:
        if not clean or p != clean[-1]:
            clean.append(p)
    if clean[0] == clean[-1]:
        clean.pop()
    def collinear(a, b, c):
        return abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1e-9
    n = len(clean); keep = [clean[i] for i in range(n) if not collinear(clean[i - 1], clean[i], clean[(i + 1) % n])]
    return keep

def cut_svg(pts):
    """1:1 outline only (no fill), for a vinyl cutter or plotter to make a marking-out template."""
    W = max(x for x, _ in pts); H = max(y for _, y in pts)
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts) + 'Z'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">'
            f'<path d="{d}" fill="none" stroke="#000000" stroke-width="0.3"/></svg>\n')

def svg(pts, margin=250):
    W = max(x for x, _ in pts); H = max(y for _, y in pts)
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts) + 'Z'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W + 2*margin}mm" height="{H + 2*margin}mm" '
            f'viewBox="{-margin} {-margin} {W + 2*margin} {H + 2*margin}"><rect x="{-margin}" y="{-margin}" '
            f'width="{W + 2*margin}" height="{H + 2*margin}" fill="#FFFFFF"/><path d="{d}" fill="#000000"/></svg>\n')

if __name__ == '__main__':
    data = {}
    for idea, anchor in (('A', 'top'), ('B', 'bottom'), ('C', 'mid')):
        os_ = outline(anchor)
        W = max(x for x, _ in os_)
        ns = [(W - x, y) for x, y in os_][::-1]
        data[idea] = {'anchor': anchor, 'offside': os_, 'nearside': ns,
                      'width': W, 'height': max(y for _, y in os_)}
        for side, pts in (('offside', os_), ('nearside', ns)):
            open(f'artwork/shapes/spikes-{idea}-{side}.svg', 'w').write(svg(pts))
            open(f'artwork/shapes/spikes-{idea}-{side}-cut-1to1.svg', 'w').write(cut_svg(pts))
    open('src/47-magnet-spike-ideas.js', 'w').write('window.SPIKES = ' + json.dumps(data) + ';\n')
    for k, v in data.items():
        print(k, v['width'], 'x', v['height'], len(v['offside']), 'points')
