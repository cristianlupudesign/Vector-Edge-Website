"""Build the brand kit catalogue page (catalogue-build/vector-edge-brand-kit.html) from manifest/*.json.
Run from anywhere: python3 brand-kit/tools/catalogue/make_catalogue.py  (needs Pillow)."""
import json, glob, os, html, re, shutil
from PIL import Image
KIT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
OUT=os.path.join(KIT,'catalogue-build')   # the browsable catalogue page + images (not committed)
os.makedirs(OUT+'/img',exist_ok=True)
items=[]
for f in sorted(glob.glob(KIT+'/manifest/*.json')):
    items+=json.load(open(f))
ORDER=['Logos and guidelines','To send by email and WhatsApp','Ads and posts','Stationery','Leaflets, posters and cards','Stickers and labels','Packaging and orders','On the job','Workwear and streetwear','Van and signs']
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
KINDS=('.pdf','.png','.jpg','.svg','.html','.gif')
def nice(o,it):
    # 'artwork/53-phone-cards-prices-vans.png' -> 'Prices vans'
    n=os.path.basename(o).rsplit('.',1)[0]; n=re.sub(r'^vector-edge-','',n)
    stem=os.path.basename(it['src']).rsplit('.',1)[0]
    if n==stem or n==re.sub(r'^\d+[a-z]?-','',stem): n='Print file' if o.endswith('.pdf') else it['title']
    elif n.startswith(stem+'-'): n=n[len(stem)+1:]
    n=re.sub(r'^\d+[a-z]?-','',n)
    n=n.replace('-',' ').strip(); return n[:1].upper()+n[1:]
def served(f):
    # one flat folder, the file's own name; a clash gets its folder in front
    rel='f/'+os.path.basename(f)
    if files.get(rel,f)!=f: rel='f/'+os.path.basename(os.path.dirname(f))+'-'+os.path.basename(f)
    files[rel]=f; return rel
def pics(it):
    # phone and ad pictures are their own previews, so nothing is stored twice
    o=it.get('outputs',[])
    if o and all(x.startswith(('digital/ads','artwork/53','artwork/54','artwork/34')) and x.endswith(('.jpg','.png')) for x in o): return [(served(os.path.join(KIT,x)),x) for x in o]
    return [(thumb(p),p) for p in it.get('previews',[]) if os.path.exists(os.path.join(KIT,p))]
def dims(s):
    if s.endswith('.svg'): return ''
    w,h=Image.open(files[s]).size; return f' width="{w}" height="{h}"'
def save_list(it):
    rows=[]
    for o in it.get('outputs',[]):
        src=os.path.join(KIT,o)
        for f in (sorted(glob.glob(src+'*')) if o.endswith('/') else [src]):
            if not os.path.exists(f) or not f.lower().endswith(KINDS): print('left out',o); continue
            rel=served(f)
            rows.append(f'<li><button type="button" class="save" data-file="{esc(rel)}">Save</button><span>{esc(nice(f,it))} <small>{f.rsplit(".",1)[1].upper()}, {size(os.path.getsize(f))}</small></span></li>')
    if not rows: return ''
    ul='<ul class="files">'+''.join(rows)+'</ul>'
    return ul if len(rows)<=3 else f'<details><summary>{len(rows)} files to save</summary>{ul}</details>'
def size(b): return f'{b/1048576:.1f} MB' if b>=1048576 else f'{max(1,round(b/1024))} KB'
secs=[]; nav=[]; count=0
for g in sorted(groups,key=gkey):
    gid=re.sub(r'[^a-z0-9]+','-',g.lower())
    nav.append(f'<a href="#{gid}">{esc(g)}</a>')
    cards=[]
    for it in groups[g]:
        count+=1
        figs=[f'<figure class="shot{" svg" if p.endswith(".svg") else ""}{" dark" if ("on-dark" in p or "white" in p) else ""}{" blue" if "on-blue" in p else ""}"><img src="{s}"{dims(s)} alt="{esc(it["title"])} preview {i+1}" loading="lazy"></figure>' for i,(s,p) in enumerate(pics(it))]
        show=4   # four pictures at first
        imgs=f'<div class="shots n{min(len(figs),show)}">{"".join(figs[:show])}</div>' if figs else ''
        if len(figs)>show: imgs+=f'<details class="more"><summary>See {len(figs)-show} more picture{"" if len(figs)-show==1 else "s"}</summary><div class="shots">{"".join(figs[show:])}</div></details>'
        notes=f'<details class="notes"><summary>Notes</summary><p>{esc(it["notes"])}</p></details>' if it.get('notes') else ''
        cards.append(f'''<article class="item">
  <header><h3>{esc(it["title"])}</h3><p class="size">{esc(it.get("size",""))}</p></header>
  {imgs}
  {save_list(it)}
  {notes}
</article>''')
    secs.append(f'<section id="{gid}" class="group"><div class="wrap"><h2><span>{esc(g)}</span><em>{len(groups[g])}</em></h2><div class="grid">{"".join(cards)}</div></div></section>')
def copy_cards(rows):
    return '<div class="grid words">'+''.join(f'<article class="item word"><header><h3>{esc(t)}</h3></header><p>{esc(x)}</p><button type="button" class="save copy">Copy</button></article>' for t,x in rows)+'</div>'
extra=lambda gid,title,rows: (f'<section id="{gid}" class="group"><div class="wrap"><h2><span>{title}</span><em>{len(rows)}</em></h2>{copy_cards(rows)}</div></section>', f'<a href="#{gid}">{title}</a>')
def put_after(after,part):
    i=next((k for k,s in enumerate(secs) if s.startswith(f'<section id="{after}"')),len(secs)-1); secs.insert(i+1,part[0]); nav.insert(i+1,part[1])
msgs=KIT+'/digital/messages.json'
if os.path.exists(msgs): put_after('to-send-by-email-and-whatsapp',extra('messages','Messages to copy',[(m['title'],m['text']) for m in json.load(open(msgs))]))
ads=KIT+'/digital/ads/ad-words.json'
def short(t,g):   # the subject is already on the fold
    t=t[len(g)+2:] if t.startswith(g+': ') else t; return t[:1].upper()+t[1:]
if os.path.exists(ads):
    W=json.load(open(ads)); G=list(dict.fromkeys(w['group'] for w in W))
    body=''.join(f'<details class="wg"><summary>{esc(g)}</summary>{copy_cards([(short(w["title"],g),w["text"]) for w in W if w["group"]==g])}</details>' for g in G)
    put_after('ads-and-posts',(f'<section id="ad-words" class="group"><div class="wrap"><h2><span>Words for the ads</span><em>{len(W)}</em></h2><p class="lead">Every Google line fits the length Google allows. Open a subject and copy what you need.</p>{body}</div></section>','<a href="#ad-words">Words for the ads</a>'))
shutil.copy(KIT+'/assets/logo-full-on-dark.svg',OUT+'/img/logo-full-on-dark.svg'); files['img/logo-full-on-dark.svg']=OUT+'/img/logo-full-on-dark.svg'
tpl=open(os.path.join(os.path.dirname(__file__),'catalogue.tpl.html')).read()
page=tpl.replace('{{NAV}}',''.join(nav)).replace('{{SECTIONS}}',''.join(secs)).replace('{{COUNT}}',str(count))
open(OUT+'/vector-edge-brand-kit.html','w').write(page)
json.dump(files,open(OUT+'/files.json','w'),indent=0)
print(count,'items',len(files),'images')
