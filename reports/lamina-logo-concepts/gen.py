import json, sys, html
C = json.load(open(sys.argv[1]))
out = sys.argv[2]

sym = ''
for c in C:
    sym += f'<symbol id="lk-{c["id"]}" viewBox="{c["lockup"]["vb"]}">{c["lockup"]["body"]}</symbol>'
    sym += f'<symbol id="mk-{c["id"]}" viewBox="{c["mark"]["vb"]}">{c["mark"]["body"]}</symbol>'

def vbw(vb):
    p = [float(v) for v in vb.split()]
    return p[2] / p[3]

N = [0]
def uniq(body):
    N[0] += 1
    return body.replace('cl1', f'cl1x{N[0]}').replace('cl2', f'cl2x{N[0]}')

def lock(c, h, cls=''):
    r = vbw(c['lockup']['vb'])
    return f'<svg class="{cls}" viewBox="{c["lockup"]["vb"]}" style="aspect-ratio:{r:.3f}" role="img" aria-label="{c["name"]} lockup">{uniq(c["lockup"]["body"])}</svg>'

def mark(c, cls=''):
    return f'<svg class="{cls}" viewBox="{c["mark"]["vb"]}" role="img" aria-label="{c["name"]} mark">{uniq(c["mark"]["body"])}</svg>'

overview = ''.join(
    f'<a class="ov" href="#{c["id"]}"><span class="ov__art t-light">{lock(c, 40, "ov__svg")}</span>'
    f'<span class="ov__name">{c["name"]}</span><span class="ov__kind">{c["kind"]}</span></a>' for c in C)

cards = ''
for n, c in enumerate(C, 1):
    cards += f'''
<section class="concept" id="{c['id']}" aria-labelledby="h-{c['id']}">
  <header class="concept__head">
    <span class="concept__kind">{c['kind']}</span>
    <h2 id="h-{c['id']}">{c['name']}</h2>
    <p class="concept__idea">{html.escape(c['idea'])}</p>
  </header>
  <div class="concept__grid">
    <div class="tile t-light tile--hero">{lock(c, 0, 'big')}</div>
    <div class="tile t-dark tile--hero">{lock(c, 0, 'big')}</div>
    <div class="tile t-light tile--mark">{mark(c, 'mk')}<span class="cap">Mark</span></div>
    <div class="tile t-paper tile--ctx">
      <div class="mock-bar">
        <span class="mock-logo">{lock(c, 0, 'hdr')}</span>
        <span class="mock-nav"><span>Phones</span><span>Tablets</span><span>Laptops</span></span>
        <span class="mock-cart" aria-hidden="true"></span>
      </div>
      <div class="mock-row">
        <span class="mock-tab">{mark(c, 'fav')}<span>lamina skins</span></span>
        <span class="mock-avatar t-dark">{mark(c, 'av')}</span>
        <span class="mock-avatar t-light">{mark(c, 'av')}</span>
      </div>
      <span class="cap">Header, browser tab at 16px, social avatars</span>
    </div>
  </div>
  <p class="concept__note"><span class="lbl">Notes</span>{html.escape(c['notes'])}</p>
</section>'''

page = f'''<title>lamina Logo Concepts</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500&display=swap">
<style>
/* Layout: a specimen sheet. Overview strip, then one plate per concept: two big tiles, mark, context. */
:root {{
  --bg: #efebe2; --surface: #f8f6f0; --fg: #1a1a17; --muted: #64645a; --line: #d6d1c4; --focus: #3f5a22;
  --serif: "Fraunces", Georgia, serif; --sans: "IBM Plex Sans", system-ui, sans-serif; --mono: "IBM Plex Mono", ui-monospace, monospace;
  /* logo colourways (tiles are fixed swatches, not themed) */
  --acc-l: #3f5a22; --acc-d: #b9dc7c;
}}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{
  --bg: #121210; --surface: #1b1b18; --fg: #ebe7dc; --muted: #a3a197; --line: #34332e; --focus: #b9dc7c; color-scheme: dark }} }}
:root[data-theme="dark"] {{ --bg: #121210; --surface: #1b1b18; --fg: #ebe7dc; --muted: #a3a197; --line: #34332e; --focus: #b9dc7c; color-scheme: dark }}
body {{ background: var(--bg); color: var(--fg); font: 400 16px/1.55 var(--sans); }}
.wrap {{ max-width: 1180px; margin: 0 auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); padding-block: 40px 72px; display: grid; gap: 40px; }}
a {{ color: inherit; }}
:focus-visible {{ outline: 2px solid var(--focus); outline-offset: 3px; }}

.intro {{ display: grid; gap: 14px; max-width: 68ch; }}
.eyebrow, .concept__kind, .cap, .lbl, .ov__kind, .cw__lbl {{ font: 500 11.5px/1.2 var(--mono); letter-spacing: .09em; text-transform: uppercase; color: var(--muted); }}
h1 {{ font: 600 clamp(34px, 5vw, 52px)/1.04 var(--serif); margin: 0; text-wrap: balance; letter-spacing: -.01em; }}
h2 {{ font: 600 32px/1.1 var(--serif); margin: 0; }}
.intro p {{ margin: 0; color: var(--muted); }}

/* colourway switch */
.cw {{ display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }}
.cw button {{ font: 500 13px var(--sans); color: var(--fg); background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 6px 12px 6px 8px; display: inline-flex; align-items: center; gap: 7px; cursor: pointer; }}
.cw button[aria-pressed="true"] {{ border-color: var(--fg); box-shadow: inset 0 0 0 1px var(--fg); }}
.cw i {{ width: 14px; height: 14px; border-radius: 50%; background: var(--sw); display: block; }}

/* overview */
.ovs {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }}
.ov {{ text-decoration: none; display: grid; gap: 4px; padding: 8px; border-radius: 12px; border: 1px solid var(--line); background: var(--surface); }}
.ov:hover {{ border-color: var(--muted); }}
.ov__art {{ height: 64px; border-radius: 8px; display: flex; align-items: center; justify-content: center; padding: 10px; }}
.ov__svg {{ max-height: 40px; max-width: 100%; width: auto; height: 100%; }}
.ov__name {{ font: 600 17px var(--serif); padding-inline: 4px; }}
.ov__kind {{ padding-inline: 4px; }}

/* concept plate */
.concept {{ display: grid; gap: 18px; padding-top: 28px; border-top: 1px solid var(--line); scroll-margin-top: 16px; }}
.concept__head {{ display: grid; gap: 6px; max-width: 70ch; }}
.concept__idea {{ margin: 4px 0 0; }}
.concept__grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }}
.tile {{ border-radius: 14px; display: flex; align-items: center; justify-content: center; position: relative; min-width: 0; }}
.tile--hero {{ min-height: 210px; padding: 36px 40px; }}
.big {{ width: 100%; max-width: 440px; max-height: 120px; height: auto; }}
.tile--mark {{ min-height: 200px; padding: 30px; }}
.mk {{ width: 116px; height: 116px; }}
.tile--ctx {{ flex-direction: column; align-items: stretch; justify-content: center; gap: 14px; padding: 22px 20px 16px; }}
.cap {{ position: absolute; left: 16px; bottom: 12px; color: inherit; opacity: .55; }}

.tile--ctx .cap {{ position: static; margin-top: 2px; }}
.concept__note {{ margin: 0; max-width: 78ch; display: grid; grid-template-columns: auto 1fr; gap: 14px; align-items: baseline; }}

/* fixed swatches for showing the logos */
.t-light {{ --ink: #151513; --paper: #f3f0e8; --pp: #ffffff; --acc: var(--acc-l); background: #f3f0e8; color: #151513; }}
.t-dark {{ --ink: #ece8de; --paper: #151513; --pp: #3a3a36; --acc: var(--acc-d); background: #151513; color: #ece8de; }}
.t-paper {{ --ink: #151513; --paper: #f3f0e8; --pp: #ffffff; --acc: var(--acc-l); background: #e4dfd2; color: #151513; }}
svg .i {{ fill: var(--ink); }} svg .a {{ fill: var(--acc); }} svg .p {{ fill: var(--paper); }} svg .pp {{ fill: var(--pp); }}
svg .si {{ fill: none; stroke: var(--ink); }} svg .sa {{ fill: none; stroke: var(--acc); }} svg .sp {{ fill: none; stroke: var(--paper); }}

/* context mocks */
.mock-bar {{ background: #f3f0e8; border-radius: 10px; display: flex; align-items: center; gap: 16px; padding: 12px 14px; box-shadow: 0 1px 0 #d6d1c4; min-width: 0; }}
.mock-logo {{ display: flex; flex: 0 1 auto; min-width: 0; }}
.hdr {{ height: 26px; width: auto; max-width: 100%; }}
.mock-nav {{ display: flex; gap: 12px; font: 500 12.5px var(--sans); margin-left: auto; color: #3c3c36; }}
.mock-cart {{ width: 18px; height: 16px; border: 1.6px solid #151513; border-radius: 3px 3px 5px 5px; flex: none; }}
.mock-row {{ display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }}
.mock-tab {{ display: inline-flex; align-items: center; gap: 8px; background: #fbfaf6; border-radius: 9px 9px 0 0; padding: 8px 14px; font: 400 12.5px var(--sans); color: #3c3c36; box-shadow: 0 -1px 0 #d6d1c4 inset; }}
.fav {{ width: 16px; height: 16px; }}
.mock-avatar {{ width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }}
.av {{ width: 30px; height: 30px; }}

.next {{ background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 22px 24px; display: grid; gap: 8px; max-width: 78ch; }}
.next h2 {{ font-size: 24px; }}
.next p, .next ul {{ margin: 0; }}
.next ul {{ padding-left: 1.1em; display: grid; gap: 4px; }}

@media (max-width: 760px) {{
  .concept__grid {{ grid-template-columns: 1fr; }}
  .tile--hero {{ min-height: 150px; padding: 28px 22px; }}
  .mock-nav span:nth-child(n+2) {{ display: none; }}
  
.tile--ctx .cap {{ position: static; margin-top: 2px; }}
.concept__note {{ grid-template-columns: 1fr; gap: 4px; }}
}}
</style>


<main class="wrap">
  <header class="intro">
    <span class="eyebrow">lamina skins · logo directions · round 2</span>
    <h1>Seven ways to sign a skin</h1>
    <p>Seven different directions, from quiet and premium to loud and playful. Each one is shown on light and dark, as a standalone mark, and at real sizes in the shop header, a browser tab and a social avatar. All lettering is drawn as shapes, so nothing depends on fonts being installed.</p>
    <div class="cw" role="group" aria-label="Accent colour">
      <span class="cw__lbl">Accent</span>
      <button type="button" aria-pressed="true" data-l="#3f5a22" data-d="#b9dc7c" style="--sw:#3f5a22"><i></i>Moss</button>
      <button type="button" aria-pressed="false" data-l="#2747d6" data-d="#93a8ff" style="--sw:#2747d6"><i></i>Cobalt</button>
      <button type="button" aria-pressed="false" data-l="#d4462a" data-d="#ff8d6e" style="--sw:#d4462a"><i></i>Tomato</button>
      <button type="button" aria-pressed="false" data-l="#b8860b" data-d="#f2c14e" style="--sw:#b8860b"><i></i>Ochre</button>
      <button type="button" aria-pressed="false" data-l="#151513" data-d="#ece8de" style="--sw:#151513"><i></i>One colour</button>
    </div>
  </header>

  <nav class="ovs" aria-label="All concepts">{overview}</nav>
  {cards}

  <aside class="next" aria-labelledby="h-next">
    <h2 id="h-next">Picking one</h2>
    <p>Tell me the name of the one you like, or two to combine (for example the Strata mark with the Leaf wordmark). I'll then:</p>
    <ul>
      <li>refine the letter spacing and details at full size,</li>
      <li>make the full file set: lockup, stacked version, mark, favicon, one-colour and reversed SVGs, plus PNGs for social profiles,</li>
      <li>put it in the shop header on the unpublished theme so you can see it live before anything goes public.</li>
    </ul>
  </aside>
</main>

<script>
(() => {{
  const btns = document.querySelectorAll('.cw button');
  const root = document.documentElement;
  const apply = (b) => {{
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    root.style.setProperty('--acc-l', b.dataset.l);
    root.style.setProperty('--acc-d', b.dataset.d);
    try {{ localStorage.setItem('lamina-acc', b.textContent.trim()); }} catch (e) {{}}
  }};
  btns.forEach((b) => b.addEventListener('click', () => apply(b)));
  try {{
    const saved = localStorage.getItem('lamina-acc');
    const b = [...btns].find((x) => x.textContent.trim() === saved);
    if (b) apply(b);
  }} catch (e) {{}}
}})();
</script>
'''
open(out, 'w').write(page)
print(len(page))
