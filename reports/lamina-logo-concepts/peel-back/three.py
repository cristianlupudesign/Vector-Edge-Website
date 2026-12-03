from peel4 import peel, word_geo, tag, vb, hp, gd, GID
from shapely.geometry import Point
from shapely import affinity
import math
def disc_icon(letters, depth=13):
    la = word_geo(letters, 56 if len(letters) > 1 else 70, 0, 0); b = la.bounds
    la = affinity.translate(la, 50 - (b[0]+b[2])/2, 51 - (b[1]+b[3])/2)
    st = Point(50, 50).buffer(44, quad_segs=24)
    dx = dy = -1/math.sqrt(2); C = (50+44*.7071, 50+44*.7071)
    F = (C[0]+dx*depth, C[1]+dy*depth); ux, uy = -dy, dx
    hA = hp(F[0],F[1],ux,uy,1); hB = hp(F[0],F[1],ux,uy,-1)
    far, near = (hA,hB) if hA.contains(Point(C[0]+5,C[1]+5)) else (hB,hA)
    a=ux*ux-uy*uy; bb=2*ux*uy; d=uy*uy-ux*ux; e=F[0]-(a*F[0]+bb*F[1]); f=F[1]-(bb*F[0]+d*F[1])
    fr = affinity.affine_transform(st.intersection(far), [a,bb,bb,d,e,f])
    GID[0]+=1; g=f'dg{GID[0]}'
    return (f'<linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{F[0]:.1f}" y1="{F[1]:.1f}" x2="{F[0]+dx*depth:.1f}" y2="{F[1]+dy*depth:.1f}"><stop offset="0" stop-color="#d9d5cb"/><stop offset=".3" stop-color="#f7f5ef"/><stop offset="1" stop-color="#cfcbc0"/></linearGradient>'
            f'<path class="sh" d="{gd(affinity.translate(st.intersection(near),1.5,3))}"/><path class="disc" d="{gd(st.intersection(near))}"/>'
            f'<path class="dl" d="{gd(la.intersection(near))}"/><path class="fsh" filter="url(#soft)" d="{gd(affinity.translate(fr,2,4))}"/><path fill="url(#{g})" d="{gd(fr)}"/>')
rows=[]
DEP={'armr':9,'clad':12,'peeld':14}
for name, icon, col, bg, note in [
    ('armr','a','#151513','#d9d6cf','ARMR SKINS · armrskins.com'),
    ('clad','c','#E5432A','#fbe1d9','CLAD SKINS · cladskins.com'),
    ('peeld','p','#2B4DE0','#dfe5ff','PEELD SKINS · peeldskins.com')]:
    W = word_geo(name, 100, 0, 100, track=0.5); wb = W.bounds
    body, bd = peel(W, 10, DEP[name])
    tg, tb = tag(wb[0]+92, wb[3]+16, -5, 13)
    rows.append((name.upper(), col, bg, note, vb([bd,tb]), body+tg, disc_icon(icon)))
css='''*{box-sizing:border-box}body{margin:0;background:#ebe7de;font-family:"IBM Plex Mono",monospace;padding:28px;width:1240px;display:grid;gap:18px}
h1{font:700 15px monospace;letter-spacing:.14em;margin:0 0 4px;color:#444}
.row{display:grid;grid-template-columns:1.35fr 1.35fr .55fr .9fr;gap:12px}
.t{border-radius:16px;display:flex;align-items:center;justify-content:center;padding:26px;min-height:210px;position:relative}
.t small{position:absolute;left:16px;bottom:12px;font-size:11px;letter-spacing:.1em;opacity:.6}
.L{background:#f5f2eb;color:#222;--tag:#151513;--tagtext:#fff}.D{background:#151517;color:#eee;--tag:#fff;--tagtext:#151513}
.B{color:#222;--tag:#151513;--tagtext:#fff}
.hdr{flex-direction:column;align-items:stretch;gap:12px;justify-content:center}
.bar{background:#f5f2eb;border-radius:10px;padding:10px 12px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 0 rgba(0,0,0,.12);font:500 11px sans-serif;color:#444;--tag:#151513;--tagtext:#fff}
.bar span{margin-left:auto;white-space:nowrap}
.ph{width:86px;aspect-ratio:71/146;border-radius:16px;margin:auto;display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px;box-shadow:0 10px 20px -12px rgba(0,0,0,.6);position:relative}
.ph i{position:absolute;top:7px;left:7px;width:30px;height:30px;border-radius:9px;background:rgba(0,0,0,.22)}
svg .lt{fill:var(--lt)} svg .pp{fill:#fff} svg .sh{fill:#000;opacity:.13} svg .ghost{fill:none;stroke:currentColor;stroke-opacity:.25;stroke-dasharray:2 3}
svg .fsh{fill:#000;opacity:.32} svg .tg{fill:var(--tag)} svg .tgt{fill:var(--tagtext)} svg .disc{fill:var(--lt)} svg .dl{fill:#fff}
.ph svg .disc{fill:#fff} .ph svg .dl{fill:var(--lt)}'''
h=f'<style>{css}</style><svg width="0" height="0" style="position:absolute"><defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs></svg><h1>ARMR · CLAD · PEELD — SAME PEELING-STICKER STYLE</h1>'
for n,col,bg,note,v,b,ic in rows:
    lk=f'<svg viewBox="{v}" style="width:100%;max-width:420px">{b}</svg>'
    h+=(f'<div class="row" style="--lt:{col}"><div class="t B" style="background:{bg}">{lk}<small>{note}</small></div>'
        f'<div class="t D">{lk}<small>ON DARK</small></div>'
        f'<div class="t L"><svg viewBox="0 0 100 100" width="96">{ic}</svg><small>ICON</small></div>'
        f'<div class="t L hdr"><div class="bar"><svg viewBox="{v}" height="30">{b}</svg><span>Phones&nbsp; Laptops</span></div>'
        f'<div class="ph" style="background:{col}"><i></i><svg viewBox="0 0 100 100" width="34">{ic}</svg></div><small>HEADER · ON A SKIN</small></div></div>')
open('three.html','w').write(h)
