"""Build the brand kit catalogue page (catalogue-build/vector-edge-brand-kit.html) from manifest/*.json.
Run from anywhere: python3 brand-kit/tools/catalogue/make_catalogue.py  (needs Pillow)."""
import json, glob, os, html, shutil
from PIL import Image
KIT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
OUT=os.path.join(KIT,'catalogue-build')   # the browsable catalogue page + images (not committed)
os.makedirs(OUT+'/img',exist_ok=True)
items=[]
for f in sorted(glob.glob(KIT+'/manifest/*.json')):
    items+=json.load(open(f))
ORDER=['Brand core','Stationery','Marketing','Social & digital','Stickers & labels','Reviews','Product instructions','Packaging & orders','Job paperwork','On-site notices','Promotional','Toolbox & kit labels','Workshop & van','Uniforms & workwear','Streetwear range','Vehicles','Signage']
def gkey(g):
    return ORDER.index(g) if g in ORDER else len(ORDER)
groups={}
for it in items: groups.setdefault(it['group'],[]).append(it)
files={}
def thumb(p):
    src=os.path.join(KIT,p); name=os.path.basename(p)
    if p.endswith('.svg'):
        dst='img/'+name; shutil.copy(src,OUT+'/'+dst); files[dst]=OUT+'/'+dst; return dst
    im=Image.open(src); im.thumbnail((1100,1100))
    if im.mode in ('RGBA','LA','P'):
        im=im.convert('RGBA')
    dst='img/'+name.rsplit('.',1)[0]+'.webp'
    im.save(OUT+'/'+dst,'WEBP',quality=84,method=6); files[dst]=OUT+'/'+dst; return dst
def esc(s): return html.escape(s or '')
secs=[]; nav=[]; count=0
for g in sorted(groups,key=gkey):
    gid=g.lower().replace(' & ','-').replace(' ','-')
    nav.append(f'<a href="#{gid}">{esc(g)}</a>')
    cards=[]
    for it in groups[g]:
        count+=1
        imgs=''.join(f'<figure class="shot{" svg" if p.endswith(".svg") else ""}{" dark" if ("on-dark" in p or "white" in p) else ""}{" blue" if "on-blue" in p else ""}"><img src="{thumb(p)}" alt="{esc(it["title"])} preview {i+1}" loading="lazy"></figure>' for i,p in enumerate(it.get('previews',[])) if os.path.exists(os.path.join(KIT,p)))
        outs=''.join(f'<li><code>brand-kit/{esc(o)}</code></li>' for o in it.get('outputs',[]))
        cards.append(f'''<article class="item">
  <header><h3>{esc(it["title"])}</h3><p class="size">{esc(it.get("size",""))}</p></header>
  <div class="shots n{min(len(it.get("previews",[])),4)}">{imgs}</div>
  <p class="notes">{esc(it.get("notes",""))}</p>
  <details><summary>Files</summary><ul class="files">{outs}</ul></details>
</article>''')
    secs.append(f'<section id="{gid}" class="group"><div class="wrap"><h2><span>{esc(g)}</span><em>{len(groups[g])}</em></h2><div class="grid">{"".join(cards)}</div></div></section>')
shutil.copy(KIT+'/assets/logo-full-on-blue.svg',OUT+'/img/logo-full-on-blue.svg'); files['img/logo-full-on-blue.svg']=OUT+'/img/logo-full-on-blue.svg'
tpl=open(os.path.join(os.path.dirname(__file__),'catalogue.tpl.html')).read()
page=tpl.replace('{{NAV}}',''.join(nav)).replace('{{SECTIONS}}',''.join(secs)).replace('{{COUNT}}',str(count))
open(OUT+'/vector-edge-brand-kit.html','w').write(page)
json.dump(files,open(OUT+'/files.json','w'),indent=0)
print(count,'items',len(files),'images')
