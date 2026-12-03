import sys, numpy as np, potrace
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
# upscale for smoother trace
W,H = im.size; k=4
im = im.resize((W*k,H*k), Image.LANCZOS)
a = np.array(im).astype(int)
r,g,b,al = a[...,0],a[...,1],a[...,2],a[...,3]
blue = (al>128) & (b>150) & (r<120)
yel  = (al>128) & (r>150) & (g>150) & (b<120)
def trace(mask):
    bm = potrace.Bitmap(~mask)
    p = bm.trace(turdsize=10, alphamax=0.9, opticurve=True, opttolerance=0.2)
    d=[]
    for c in p:
        s=c.start_point; d.append(f"M{s.x/k:.2f},{s.y/k:.2f}")
        for seg in c.segments:
            if seg.is_corner:
                d.append(f"L{seg.c.x/k:.2f},{seg.c.y/k:.2f}L{seg.end_point.x/k:.2f},{seg.end_point.y/k:.2f}")
            else:
                d.append(f"C{seg.c1.x/k:.2f},{seg.c1.y/k:.2f} {seg.c2.x/k:.2f},{seg.c2.y/k:.2f} {seg.end_point.x/k:.2f},{seg.end_point.y/k:.2f}")
        d.append("Z")
    return "".join(d)
db, dy = trace(blue), trace(yel)
open(out,'w').write(f'{{"w":{W},"h":{H},"blue":"{db}","yellow":"{dy}"}}')
print(len(db), len(dy))
