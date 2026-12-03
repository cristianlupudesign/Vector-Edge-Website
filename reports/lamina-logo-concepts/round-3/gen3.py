import json, html
from defs import DEFS, CSS
C = json.load(open('concepts3.json'))
N = [0]
def uniq(b):
    N[0] += 1
    return b
def ar(vb):
    p = [float(v) for v in vb.split()]; return p[2] / p[3]
def lock(c, cls):
    return f'<svg class="{cls}" viewBox="{c["lockup"]["vb"]}" style="aspect-ratio:{ar(c["lockup"]["vb"]):.3f}" role="img" aria-label="{c["name"]} logo">{c["lockup"]["body"]}</svg>'
def mark(c, cls):
    return f'<svg class="{cls}" viewBox="{c["mark"]["vb"]}" role="img" aria-label="{c["name"]} icon">{c["mark"]["body"]}</svg>'

ov = ''.join(f'<a class="ov" href="#{c["id"]}"><span class="ov__art {c["hero_cls"]}" style="background:{c["hero"]}">{lock(c, "ov__svg")}</span>'
             f'<span class="ov__name">{c["name"]}</span><span class="ov__line">{html.escape(c["line"])}</span></a>' for c in C)

cards = ''
for c in C:
    cards += f'''
<section class="concept" id="{c['id']}" aria-labelledby="h-{c['id']}">
  <div class="hero {c['hero_cls']}" style="background:{c['hero']}">{lock(c, 'hero__svg')}</div>
  <div class="concept__text">
    <div class="concept__head"><h2 id="h-{c['id']}">{c['name']}</h2><span class="line">{html.escape(c['line'])}</span></div>
    <p>{html.escape(c['idea'])}</p>
    <p class="note"><span class="lbl">Why it could work</span>{html.escape(c['notes'])}</p>
  </div>
  <div class="apps">
    <div class="tile t-light">{lock(c, 'mid')}</div>
    <div class="tile t-dark">{lock(c, 'mid')}</div>
    <div class="tile t-light tile--sq">{mark(c, 'mk')}<span class="cap">Icon</span></div>
    <div class="tile tile--phone t-paper">
      <div class="phone {c['hero_cls']}" style="background:{c['hero']}" aria-hidden="true">
        <span class="cam"><i></i><i></i><i></i></span>
        {mark(c, 'phone__mk')}
      </div>
      <span class="cap">On a skin</span>
    </div>
    <div class="tile t-paper tile--ctx">
      <div class="bar t-light"><span class="bar__logo">{lock(c, 'hdr')}</span><span class="bar__nav"><span>Phones</span><span>Tablets</span><span>Laptops</span></span><span class="bar__cart"></span></div>
      <div class="ctxrow">
        <span class="tab">{mark(c, 'fav')}<span>lamina skins</span></span>
        <span class="av t-dark">{mark(c, 'avm')}</span>
        <span class="av {c['hero_cls']}" style="background:{c['hero']}">{mark(c, 'avm')}</span>
      </div>
      <span class="cap">Shop header, browser tab, profile pictures</span>
    </div>
  </div>
</section>'''

page = f'''<title>lamina Logo Round 3</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500&display=swap">
<style>
/* Layout: one poster-sized plate per concept (hero on its own colour), then real uses underneath. */
:root {{
  --bg: #ece8df; --surface: #f7f5ef; --fg: #191916; --muted: #66655b; --line: #d4cfc2; --focus: #2B4DE0;
  --display: "Bricolage Grotesque", "IBM Plex Sans", system-ui, sans-serif; --sans: "IBM Plex Sans", system-ui, sans-serif; --mono: "IBM Plex Mono", ui-monospace, monospace;
}}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{ --bg: #121210; --surface: #1c1c19; --fg: #ece8dd; --muted: #a4a297; --line: #35342f; --focus: #93a8ff; color-scheme: dark }} }}
:root[data-theme="dark"] {{ --bg: #121210; --surface: #1c1c19; --fg: #ece8dd; --muted: #a4a297; --line: #35342f; --focus: #93a8ff; color-scheme: dark }}
body {{ background: var(--bg); color: var(--fg); font: 400 16px/1.55 var(--sans); }}
.wrap {{ max-width: 1200px; margin: 0 auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); padding-block: 40px 80px; display: grid; gap: 56px; }}
:focus-visible {{ outline: 2px solid var(--focus); outline-offset: 3px; }}
a {{ color: inherit; }}
.lbl, .line, .cap, .eyebrow {{ font: 500 11.5px/1.25 var(--mono); letter-spacing: .09em; text-transform: uppercase; color: var(--muted); }}
.intro {{ display: grid; gap: 14px; max-width: 70ch; }}
h1 {{ font: 800 clamp(38px, 6vw, 68px)/.98 var(--display); letter-spacing: -.025em; margin: 0; text-wrap: balance; }}
h2 {{ font: 800 40px/1 var(--display); letter-spacing: -.02em; margin: 0; }}
.intro p {{ margin: 0; color: var(--muted); }}

.ovs {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }}
.ov {{ text-decoration: none; display: grid; gap: 3px; padding: 8px 8px 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; }}
.ov:hover {{ border-color: var(--muted); }}
.ov__art {{ height: 84px; border-radius: 9px; display: flex; align-items: center; justify-content: center; padding: 12px; margin-bottom: 6px; }}
.ov__svg {{ max-height: 56px; max-width: 100%; height: auto; width: 100%; }}
.ov__name {{ font: 800 19px/1.1 var(--display); padding-inline: 4px; }}
.ov__line {{ font: 400 13px var(--sans); color: var(--muted); padding-inline: 4px; }}

.concept {{ display: grid; gap: 20px; scroll-margin-top: 16px; }}
.hero {{ border-radius: 20px; min-height: 330px; display: flex; align-items: center; justify-content: center; padding: 48px clamp(20px, 6vw, 90px); }}
.hero__svg {{ width: 100%; max-width: 720px; height: auto; max-height: 230px; }}
.concept__text {{ display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px 40px; align-items: start; }}
.concept__head {{ display: grid; gap: 8px; grid-row: span 2; }}
.concept__text p {{ margin: 0; max-width: 62ch; }}
.note {{ display: grid; gap: 4px; color: var(--muted); }}

.apps {{ display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; }}
.tile {{ border-radius: 14px; display: flex; align-items: center; justify-content: center; position: relative; min-height: 170px; padding: 24px 22px; min-width: 0; }}
.apps > .tile:nth-child(1), .apps > .tile:nth-child(2) {{ grid-column: span 3; }}
.apps > .tile:nth-child(3) {{ grid-column: span 1; }}
.apps > .tile:nth-child(4) {{ grid-column: span 2; }}
.apps > .tile:nth-child(5) {{ grid-column: span 3; }}
.mid {{ width: 100%; max-width: 380px; height: auto; max-height: 110px; }}
.mk {{ width: 84%; max-width: 110px; height: auto; aspect-ratio: 1; }}
.cap {{ position: absolute; left: 14px; bottom: 11px; color: inherit; opacity: .55; }}

/* phone back */
.tile--phone {{ padding-block: 18px 34px; }}
.phone {{ width: 112px; aspect-ratio: 71 / 146; border-radius: 18px; position: relative; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 26px; box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.12), 0 8px 18px -10px rgba(0,0,0,.45); }}
.cam {{ position: absolute; top: 9px; left: 9px; width: 42px; height: 42px; border-radius: 12px; background: rgba(0,0,0,.16); display: grid; grid-template-columns: 1fr 1fr; place-items: center; padding: 4px; }}
.cam i {{ width: 14px; height: 14px; border-radius: 50%; background: #0e0f14; box-shadow: inset 0 0 0 2px #3b3d46; }}
.cam i:nth-child(3) {{ grid-column: 1; }}
.phone__mk {{ width: 40px; height: 40px; }}

/* context */
.tile--ctx {{ flex-direction: column; align-items: stretch; gap: 12px; padding-bottom: 34px; }}
.bar {{ border-radius: 10px; display: flex; align-items: center; gap: 14px; padding: 11px 13px; box-shadow: 0 1px 0 rgba(0,0,0,.12); min-width: 0; }}
.bar__logo {{ display: flex; min-width: 0; flex: 0 1 auto; }}
.hdr {{ height: 30px; width: auto; max-width: 100%; }}
.bar__nav {{ display: flex; gap: 11px; margin-left: auto; font: 500 12px var(--sans); color: #3c3c36; }}
.bar__cart {{ width: 17px; height: 15px; border: 1.6px solid #151513; border-radius: 3px 3px 5px 5px; flex: none; }}
.ctxrow {{ display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }}
.tab {{ display: inline-flex; align-items: center; gap: 8px; background: #fbfaf6; color: #3c3c36; font: 400 12px var(--sans); padding: 8px 13px; border-radius: 9px 9px 0 0; }}
.fav {{ width: 16px; height: 16px; }}
.av {{ width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }}
.avm {{ width: 32px; height: 32px; }}

/* fixed swatches */
.t-light {{ --ink: #151513; --sticker: #ffffff; --gecko: #4E8F2C; background: #f3f0e8; color: #151513; }}
.t-dark {{ --ink: #ece8de; --sticker: #fbfaf6; --gecko: #9fd46a; background: #151513; color: #ece8de; }}
.t-cobalt {{ --ink: #ffffff; --sticker: #ffffff; --gecko: #c6f08a; background: #2B4DE0; color: #ffffff; }}
.t-paper {{ --ink: #151513; --sticker: #ffffff; --gecko: #4E8F2C; background: #e2ddd0; color: #151513; }}
{CSS}

.next {{ background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 24px; display: grid; gap: 8px; max-width: 80ch; }}
.next h2 {{ font-size: 28px; }}
.next p {{ margin: 0; }}

@media (max-width: 860px) {{
  .concept__text {{ grid-template-columns: 1fr; }}
  .concept__head {{ grid-row: auto; }}
  .apps {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
  .apps > .tile:nth-child(n) {{ grid-column: span 1; }}
  .apps > .tile:nth-child(1), .apps > .tile:nth-child(2), .apps > .tile:nth-child(5) {{ grid-column: span 2; }}
  .hero {{ min-height: 220px; padding: 36px 20px; }}
  h2 {{ font-size: 32px; }}
}}
@media (max-width: 420px) {{ .bar__nav span:nth-child(n+2) {{ display: none; }} }}
</style>
{DEFS}
<main class="wrap">
  <header class="intro">
    <span class="eyebrow">lamina skins &middot; logo round 3</span>
    <h1>Six logos with a trick in them</h1>
    <p>Last round put a plain font next to a simple icon, which is why it felt generic. This time every logo has one idea built into the letters themselves: a cut, a peel, a camera, a mascot. Each is shown big, on light and dark, as an icon, on the back of a phone and in the shop.</p>
  </header>
  <nav class="ovs" aria-label="All six">{ov}</nav>
  {cards}
  <aside class="next" aria-labelledby="h-next">
    <h2 id="h-next">What next</h2>
    <p>Name the one you like, or a mix (for example the Gecko next to the Slice lettering, or Sticker Set colours on Peel-back). I'll refine it at full size, make the full file set and put it on the unpublished theme so you can see it on the real site first.</p>
  </aside>
</main>
'''
open('logo-round-3.html', 'w').write(page)
print(len(page))
