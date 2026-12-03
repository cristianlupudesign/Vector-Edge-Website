from peel4 import peel, word_geo, tag, vb
import re
rows=[]
for name,lbl,col in [('peeld','PEELD SKINS','#2B4DE0'),('stukd','STUKD SKINS','#E5432A'),('kutz','KUTZ SKINS','#151513')]:
    W=word_geo(name,100,0,100,track=0.5); wb=W.bounds
    body,bd=peel(W,10,22)
    tg,tb=tag(wb[0]+92,wb[3]+16,-5,13,'SKINS')
    rows.append((lbl,col,vb([bd,tb]),body+tg))
css='''body{margin:0;background:#e9e5dc;font:600 14px sans-serif;padding:24px;display:grid;gap:16px;width:760px}
.t{background:#f4f1ea;border-radius:14px;padding:30px 36px 18px;display:grid;gap:10px;justify-items:center}
.t span{font:500 12px monospace;letter-spacing:.1em;color:#666}
svg .lt{fill:var(--lt)} svg .pp{fill:#fff} svg .sh{fill:#000;opacity:.13} svg .ghost{fill:none;stroke:#000;stroke-opacity:.25;stroke-dasharray:2 3}
svg .fsh{fill:#000;opacity:.32} svg .tg{fill:#151513} svg .tgt{fill:#fff}'''
h=f'<style>{css}</style><svg width="0" height="0" style="position:absolute"><defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs></svg>'
for lbl,col,v,b in rows:
    h+=f'<div class="t" style="--lt:{col}"><svg viewBox="{v}" height="150">{b}</svg><span>{lbl}</span></div>'
open('names.html','w').write(h)
