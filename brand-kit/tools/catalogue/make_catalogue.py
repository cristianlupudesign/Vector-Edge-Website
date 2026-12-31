"""Build the brand kit catalogue page (catalogue-build/vector-edge-brand-kit.html) from manifest/*.json.
Run from anywhere: python3 brand-kit/tools/catalogue/make_catalogue.py  (needs Pillow).
"now": 1, 2, 3 ... in the manifest puts a piece in "Use now" at the top, in that order. Everything else is below "Later", on its shelf ("group").
In the manifest a file can have the name to show after a bar: "print/56-labels.pdf|A6 labels". "sets" is for many pictures in
groups: {"Vans and cars": ["artwork/a.png|Van lettering", ...]}, one fold per group with a Save button under every picture and
one for all of them. "save_as" is how their saved names begin. The page on claude.ai can hold 512 files, so each group is one file."""
import base64, json, glob, os, html, re, shutil
from PIL import Image
KIT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
OUT=os.path.join(KIT,'catalogue-build')   # the browsable catalogue page + images (not committed)
os.makedirs(OUT+'/img',exist_ok=True)
items=[]
for f in sorted(glob.glob(KIT+'/manifest/*.json')):
    items+=json.load(open(f))
NOW='Use now'
ORDER=[NOW,'Logos and guidelines','To send by email and WhatsApp','Ads and posts','Stationery','Leaflets, posters and cards','Stickers and labels','Packaging and orders','On the job','Workwear and streetwear','Van and signs']
def gkey(g):
    return ORDER.index(g) if g in ORDER else len(ORDER)
groups={}
for it in items: groups.setdefault(NOW if 'now' in it else it['group'],[]).append(it)
groups[NOW].sort(key=lambda it: it['now'])
files={}
def thumb(p):
    src=os.path.join(KIT,p); name=os.path.basename(p)
    if p.endswith('.svg'):
        dst='img/'+name; shutil.copy(src,OUT+'/'+dst); files[dst]=OUT+'/'+dst; return dst
    dst='img/'+name.rsplit('.',1)[0]+'.webp'; files[dst]=OUT+'/'+dst
    if os.path.exists(OUT+'/'+dst) and os.path.getmtime(OUT+'/'+dst)>os.path.getmtime(src): return dst   # made already
    im=Image.open(src); im.thumbnail((1100,1100))
    if im.mode in ('RGBA','LA','P'):
        im=im.convert('RGBA')
    im.save(OUT+'/'+dst,'WEBP',quality=84,method=6); return dst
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
    o=[x.split('|')[0] for x in it.get('outputs',[])]
    if o and all(x.startswith(('digital/ads','artwork/53','artwork/54','artwork/34')) and x.endswith(('.jpg','.png')) for x in o): return [(served(os.path.join(KIT,x)),x) for x in o]
    return [(served(os.path.join(KIT,p)) if p.endswith('.svg') and p in o else thumb(p),p) for p in it.get('previews',[]) if os.path.exists(os.path.join(KIT,p))]
def cut(s):
    # a round sticker has no corners, so no square shadow behind it
    if s.endswith('.svg'): return ''
    im=Image.open(files[s]); return ' cut' if im.mode in ('RGBA','LA') and im.convert('RGBA').getpixel((1,1))[3]==0 else ''
def caption(it,i):   # "captions" in the manifest: names under the first pictures, for pictures that look alike
    c=it.get('captions',[]); return f'<figcaption>{esc(c[i])}</figcaption>' if i<len(c) else ''
def dims(s):
    if s.endswith('.svg'): return ''
    w,h=Image.open(files[s]).size; return f' width="{w}" height="{h}"'
def save_list(it):
    rows=[]
    for o in it.get('outputs',[]):
        o,_,label=o.partition('|'); src=os.path.join(KIT,o)
        for f in (sorted(glob.glob(src+'*')) if o.endswith('/') else [src]):
            if not os.path.exists(f) or not f.lower().endswith(KINDS): print('left out',o); continue
            rel=served(f)
            rows.append(f'<li><button type="button" class="save" data-file="{esc(rel)}">Save</button><span>{esc(label or nice(f,it))} <small>{f.rsplit(".",1)[1].upper()}, {size(os.path.getsize(f))}</small></span></li>')
    if not rows: return ''
    ul='<ul class="files">'+''.join(rows)+'</ul>'
    return ul if len(rows)<=3 else f'<details><summary>{len(rows)} files to save</summary>{ul}</details>'
def set_folds(it):
    out=''; stem=os.path.basename(it['src']).rsplit('.',1)[0]; own=it.get('save_as','')
    for name,ps in it.get('sets',{}).items():
        rows=[]; total=0
        for o in ps:
            o,_,label=o.partition('|'); b=open(os.path.join(KIT,o),'rb').read(); total+=len(b); assert o.endswith('.png'),o
            rows.append(json.dumps({'name':own+re.sub(r'^\d-','',os.path.basename(o)[len(stem)+1:]),'title':label or nice(o,it),'data':'data:image/png;base64,'+base64.b64encode(b).decode()},ensure_ascii=False))
        slug=re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-'); rel=f'f/{stem}{"-"+slug if slug else ""}.json'
        os.makedirs(OUT+'/f',exist_ok=True); open(OUT+'/'+rel,'w').write('[\n'+',\n'.join(rows)+'\n]\n'); files[rel]=OUT+'/'+rel
        out+=f'<details class="more set" data-pack="{rel}" data-zip="{own}{slug or "pictures"}.zip"><summary>{esc(name)+": " if name else "All "}{len(ps)} pictures</summary><ul class="files"><li><button type="button" class="save">Save</button><span>All {len(ps)} in one file <small>ZIP, {size(total)}</small></span></li></ul><p class="state" role="status"></p><div class="shots"></div></details>'
    return out
def size(b): return f'{b/1048576:.1f} MB' if b>=1048576 else f'{max(1,round(b/1024))} KB'
LEAD='<p class="lead">What you need to win a van or window job and finish it. The rest is under Later.</p>'
secs=[]; nav=[]; count=0
for g in sorted(groups,key=gkey):
    gid=re.sub(r'[^a-z0-9]+','-',g.lower())
    nav.append(f'<a href="#{gid}">{esc(g)}</a>')
    cards=[]
    for it in groups[g]:
        count+=1
        figs=[f'<figure class="shot{" svg" if p.endswith(".svg") else ""}{cut(s)}{" dark" if ("on-dark" in p or "white" in p) else ""}{" blue" if "on-blue" in p else ""}"><img src="{s}"{dims(s)} alt="{esc(it["title"])} preview {i+1}" loading="lazy">{caption(it,i)}</figure>' for i,(s,p) in enumerate(pics(it))]
        show=4   # four pictures at first
        imgs=f'<div class="shots n{min(len(figs),show)}">{"".join(figs[:show])}</div>' if figs else ''
        if len(figs)>show: imgs+=f'<details class="more"><summary>See {len(figs)-show} more picture{"" if len(figs)-show==1 else "s"}</summary><div class="shots">{"".join(figs[show:])}</div></details>'
        notes=f'<details class="notes"><summary>Notes</summary><p>{esc(it["notes"])}</p></details>' if it.get('notes') else ''
        cards.append(f'''<article class="item">
  <header><h3>{esc(it["title"])}</h3><p class="size">{esc(it.get("size",""))}</p></header>
  {imgs}{set_folds(it)}
  {save_list(it)}
  {notes}
</article>''')
    secs.append(f'<section id="{gid}" class="group"><div class="wrap"><h2><span>{esc(g)}</span><em>{len(groups[g])}</em></h2>{LEAD if g==NOW else ""}<div class="grid">{"".join(cards)}</div></div></section>')
def copy_cards(rows):   # (title, text to copy) or (title, text, a hint that isn't copied)
    return '<div class="grid words">'+''.join(f'<article class="item word"><header><h3>{esc(t)}</h3></header><p>{esc(x)}</p>{"".join(f"<small>{esc(h)}</small>" for h in n if h)}<button type="button" class="save copy">Copy</button></article>' for t,x,*n in rows)+'</div>'
extra=lambda gid,title,rows: (f'<section id="{gid}" class="group"><div class="wrap"><h2><span>{title}</span><em>{len(rows)}</em></h2>{copy_cards(rows)}</div></section>', f'<a href="#{gid}">{title}</a>')
def put_after(after,part):
    i=next((k for k,s in enumerate(secs) if s.startswith(f'<section id="{after}"')),len(secs)-1); secs.insert(i+1,part[0]); nav.insert(i+1,part[1])
msgs=KIT+'/digital/messages.json'
if os.path.exists(msgs): put_after('use-now',extra('messages','WhatsApp messages',[(m['title'],m['text']) for m in json.load(open(msgs))]))
lst=KIT+'/digital/listings.json'   # free listings: where to sign up, in order, and the texts to paste there
if os.path.exists(lst):
    L=json.load(open(lst)); G=list(dict.fromkeys(w['group'] for w in L['texts']))
    where=''.join(f'<li><div><a href="{esc(x["link"])}" target="_blank" rel="noopener">{esc(x["name"])}</a><span>{esc(x["line"])}</span></div></li>' for x in L['steps'])
    body=f'<details class="wg"><summary>Where to sign up, in this order</summary><ol class="where">{where}</ol><p class="lead skip">{esc(L["skip"])}</p></details>'
    body+=''.join(f'<details class="wg"><summary>{esc(g)}: texts to paste</summary>{copy_cards([(w["title"],w["text"],w.get("note")) for w in L["texts"] if w["group"]==g])}</details>' for g in G)
    put_after('messages',(f'<section id="listings" class="group"><div class="wrap"><h2><span>Free listings</span><em>{len(L["steps"])}</em></h2><p class="lead">Places that show Vector Edge without paying for ads. Google Business Profile comes first.</p>{body}</div></section>','<a href="#listings">Free listings</a>'))
put_after('listings' if os.path.exists(lst) else 'messages',('<section id="later" class="group later"><div class="wrap"><h2><span>Later</span></h2><p class="lead">All of this is ready, but you can start without it.</p></div></section>','<a href="#later">Later</a>'))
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
