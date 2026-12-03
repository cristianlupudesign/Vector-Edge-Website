import json
R = json.load(open('peel4.json'))

def svg(k, cls='', label='lamina skins logo'):
    return f'<svg class="{cls}" viewBox="{R[k]["vb"]}" role="img" aria-label="{label}">{R[k]["body"]}</svg>'

F = R['frames']
frames = ''.join(f'<g class="fr{" on" if i == len(F["frames"]) - 2 else ""}">{f}</g>' for i, f in enumerate(F['frames']))
anim = f'<svg class="anim__svg" viewBox="{F["vb"]}" role="img" aria-label="lamina skins logo, the sticker peeling at the corner">{frames}{F["tag"]}</svg>'

CW = [('Cobalt', '#2B4DE0', '#2B4DE0', '#dfe5ff'), ('Tomato', '#E5432A', '#E5432A', '#fde3dc'),
      ('Moss', '#3F5A22', '#3F5A22', '#e3ead6'), ('Ink', '#151513', '#151513', '#e9e5db'),
      ('Holo foil', 'url(#holo)', '#9a7cf0', '#efe9ff')]
cw_tiles = ''.join(f'<div class="cwt" style="--lt:{v};background:{bg}"><div class="cwt__art">{svg("primary", "cw__svg")}</div><span class="cap">{n}</span></div>' for n, v, sw, bg in CW)
cw_btns = ''.join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}" data-lt="{v}" data-sw="{sw}" style="--sw:{sw}"><i></i>{n}</button>' for i, (n, v, sw, bg) in enumerate(CW))

page = f'''<title>lamina Peel-back Logo</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shrikhand&family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>
/* Layout: one big animated hero on brand blue, then the kit (set, colours, small sizes), then the logo out in the world. */
:root {{
  --bg: #efebe3; --surface: #f9f7f2; --fg: #17171a; --muted: #62626a; --line: #d6d1c6; --brand: #2B4DE0; --focus: #2B4DE0;
  --display: "Shrikhand", Georgia, serif; --sans: "IBM Plex Sans", system-ui, sans-serif; --mono: "IBM Plex Mono", ui-monospace, monospace;
  --lt: #2B4DE0; --brandsw: #2B4DE0;
}}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{ --bg: #111114; --surface: #1b1b20; --fg: #ecebe6; --muted: #a3a3ab; --line: #34343b; --focus: #9fb2ff; color-scheme: dark }} }}
:root[data-theme="dark"] {{ --bg: #111114; --surface: #1b1b20; --fg: #ecebe6; --muted: #a3a3ab; --line: #34343b; --focus: #9fb2ff; color-scheme: dark }}
body {{ background: var(--bg); color: var(--fg); font: 400 16px/1.55 var(--sans); }}
.wrap {{ max-width: 1200px; margin: 0 auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); padding-block: 28px 80px; display: grid; gap: 64px; }}
:focus-visible {{ outline: 2px solid var(--focus); outline-offset: 3px; }}
.lbl, .cap, .eyebrow {{ font: 500 11.5px/1.25 var(--mono); letter-spacing: .09em; text-transform: uppercase; color: var(--muted); }}
h1 {{ font: 400 clamp(36px, 5.6vw, 64px)/1.05 var(--display); margin: 0; text-wrap: balance; }}
h2 {{ font: 400 34px/1.1 var(--display); margin: 0; }}
p {{ margin: 0; }}
.sec {{ display: grid; gap: 20px; }}
.sec__head {{ display: grid; gap: 8px; max-width: 70ch; }}
.sec__head p {{ color: var(--muted); }}

/* hero */
.hero {{ background: var(--brandsw); border-radius: 24px; padding: clamp(28px, 6vw, 72px) clamp(16px, 6vw, 80px) 28px; display: grid; gap: 24px; justify-items: center; color: #fff; --tag: #151513; --tagtext: #fff; }}
.hero[data-ink] {{ --tag: #fff; --tagtext: #151513; }}
.anim__svg {{ width: 100%; max-width: 820px; height: auto; }}
.hero__row {{ display: flex; gap: 12px; align-items: center; justify-content: space-between; width: 100%; flex-wrap: wrap; }}
.hero__row .cap {{ color: rgba(255,255,255,.8); position: static; }}
.play {{ font: 500 13px var(--sans); color: #fff; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.4); border-radius: 999px; padding: 7px 14px; cursor: pointer; }}
.fr {{ display: none; }} .fr.on {{ display: inline; }}

.intro {{ display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 20px 48px; align-items: start; }}
.intro__l {{ display: grid; gap: 14px; }}
.intro__l p {{ color: var(--muted); max-width: 58ch; }}
.changes {{ list-style: none; margin: 0; padding: 0; display: grid; gap: 0; border-top: 1px solid var(--line); }}
.changes li {{ display: grid; grid-template-columns: 9.5em 1fr; gap: 12px; padding: 11px 0; border-bottom: 1px solid var(--line); font-size: 15px; }}
.changes b {{ font: 500 11.5px/1.6 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }}

/* colour switch */
.cw {{ display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }}
.cw button {{ font: 500 13px var(--sans); color: var(--fg); background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 6px 12px 6px 8px; display: inline-flex; gap: 7px; align-items: center; cursor: pointer; }}
.cw button[aria-pressed="true"] {{ border-color: var(--fg); box-shadow: inset 0 0 0 1px var(--fg); }}
.cw i {{ width: 14px; height: 14px; border-radius: 50%; background: var(--sw); }}
.cw button:last-child i {{ background: linear-gradient(120deg, #ff9ccf, #ffd98a, #a6f5c8, #8fd3ff, #c3a2ff); }}

/* tiles */
.grid {{ display: grid; gap: 12px; grid-template-columns: repeat(6, minmax(0, 1fr)); }}
.tile {{ border-radius: 16px; position: relative; display: flex; align-items: center; justify-content: center; padding: 30px 26px 40px; min-height: 200px; min-width: 0; }}
.s3 {{ grid-column: span 3; }} .s2 {{ grid-column: span 2; }} .s4 {{ grid-column: span 4; }} .s6 {{ grid-column: span 6; }}
.cap {{ position: absolute; left: 16px; bottom: 13px; color: inherit; opacity: .6; }}
.l-light {{ background: #f4f1ea; color: #17171a; --tag: #151513; --tagtext: #fff; }}
.l-dark {{ background: #151517; color: #ecebe6; --tag: #fff; --tagtext: #151513; }}
.l-blue {{ background: var(--brandsw); color: #fff; --tag: #151513; --tagtext: #fff; --disc: #fff; --dl: var(--lt); }}
.l-kraft {{ background: #c9a77c; color: #3d2c17; --tag: #151513; --tagtext: #fff; }}
.big {{ width: 100%; max-width: 460px; height: auto; }}
.stk {{ width: 100%; max-width: 330px; height: auto; }}
.ico {{ width: 112px; height: 112px; }}
.sizes {{ display: flex; align-items: flex-end; gap: 22px; flex-wrap: wrap; }}
.sizes figure {{ margin: 0; display: grid; gap: 8px; justify-items: center; }}
.sizes figcaption {{ font: 500 11px var(--mono); opacity: .6; }}

.cwg {{ display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }}
.cwt {{ border-radius: 16px; padding: 26px 18px 40px; position: relative; min-width: 0; color: #17171a; --tag: #151513; --tagtext: #fff; }}
.cw__svg {{ width: 100%; height: auto; }}

/* mockups */
.phone {{ width: 132px; aspect-ratio: 71/146; border-radius: 22px; background: var(--brandsw); position: relative; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 30px; box-shadow: 0 14px 26px -14px rgba(0,0,0,.55), inset 0 0 0 1.5px rgba(0,0,0,.14); --disc: #fff; --dl: var(--lt); }}
.cam {{ position: absolute; top: 10px; left: 10px; width: 50px; height: 50px; border-radius: 14px; background: rgba(0,0,0,.2); display: grid; grid-template-columns: 1fr 1fr; place-items: center; padding: 5px; }}
.cam i {{ width: 16px; height: 16px; border-radius: 50%; background: #0e0f14; box-shadow: inset 0 0 0 2px #3b3d46; }}
.phone .ico {{ width: 46px; height: 46px; }}
.box {{ width: min(100%, 380px); aspect-ratio: 1.5; border-radius: 6px; background: linear-gradient(160deg, #d3b48b, #bf9b6d); position: relative; box-shadow: 0 16px 30px -18px rgba(60,35,10,.7); display: flex; align-items: center; justify-content: center; overflow: hidden; }}
.box::before {{ content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 22%; background: rgba(255,255,255,.18); border-right: 1px dashed rgba(60,35,10,.25); }}
.box .big {{ width: 72%; transform: rotate(-6deg); position: relative; }}
.post {{ width: min(100%, 300px); aspect-ratio: 1; background: var(--brandsw); border-radius: 10px; display: grid; align-content: center; justify-items: center; gap: 18px; padding: 24px; color: #fff; box-shadow: 0 16px 30px -18px rgba(0,0,0,.6); --tag: #151513; --tagtext: #fff; }}
.post .stk {{ width: 88%; }}
.post p {{ font: 500 14px var(--sans); text-align: center; }}
.sheet {{ width: min(100%, 520px); aspect-ratio: 1.42; background: #fdfcf8; border-radius: 8px; box-shadow: 0 16px 30px -18px rgba(0,0,0,.5); position: relative; overflow: hidden; --tag: #151513; --tagtext: #fff; }}
.sheet > * {{ position: absolute; }}
.sheet .a {{ left: 6%; top: 10%; width: 62%; }}
.sheet .b {{ right: 7%; top: 9%; width: 22%; }}
.sheet .c {{ left: 8%; bottom: 8%; width: 22%; }}
.sheet .d {{ left: 36%; bottom: 12%; width: 28%; transform: rotate(-4deg); }}
.sheet .e {{ right: 6%; bottom: 7%; width: 26%; }}
.shop {{ width: 100%; display: grid; gap: 14px; }}
.bar {{ background: #f4f1ea; border-radius: 12px; padding: 12px 16px; display: flex; align-items: center; gap: 16px; box-shadow: 0 1px 0 rgba(0,0,0,.12); color: #33333a; --tag: #151513; --tagtext: #fff; }}
.bar .hdr {{ height: 40px; width: auto; }}
.bar nav {{ margin-left: auto; display: flex; gap: 14px; font: 500 13px var(--sans); }}
.row {{ display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }}
.tab {{ display: inline-flex; gap: 8px; align-items: center; background: #fbfaf6; color: #3c3c40; font: 400 12.5px var(--sans); padding: 9px 14px; border-radius: 10px 10px 0 0; }}
.tab svg {{ width: 16px; height: 16px; }}
.av {{ width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }}
.av svg {{ width: 40px; height: 40px; }}

/* svg classes */
svg .lt {{ fill: var(--lt); }} svg .pp {{ fill: #fff; }} svg .sh {{ fill: #000; opacity: .13; }}
svg .ghost {{ fill: none; stroke: currentColor; stroke-opacity: .28; stroke-width: 1; stroke-dasharray: 2 3; }}
svg .fsh {{ fill: #000; opacity: .32; }} svg .tg {{ fill: var(--tag); }} svg .tgt {{ fill: var(--tagtext); }}
svg .disc {{ fill: var(--disc, var(--lt)); }} svg .dl {{ fill: var(--dl, #fff); }}

.next {{ background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 24px; display: grid; gap: 10px; max-width: 80ch; }}
.next ul {{ margin: 0; padding-left: 1.1em; display: grid; gap: 4px; }}

@media (max-width: 860px) {{
  .intro {{ grid-template-columns: 1fr; }}
  .grid {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
  .grid > .tile {{ grid-column: span 2; }}
  .grid > .tile.half {{ grid-column: span 1; }}
  .cwg {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
  .changes li {{ grid-template-columns: 1fr; gap: 2px; }}
  .bar nav span:nth-child(n+2) {{ display: none; }}
}}
@media (prefers-reduced-motion: reduce) {{ .play {{ display: none; }} }}
</style>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
<linearGradient id="holo" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#ff7fc0"/><stop offset=".22" stop-color="#f7b84a"/><stop offset=".42" stop-color="#3fd99a"/><stop offset=".62" stop-color="#3aa8f0"/><stop offset=".82" stop-color="#9a6cf5"/><stop offset="1" stop-color="#ff7fc0"/></linearGradient>
</defs></svg>

<main class="wrap">
  <section class="hero" aria-label="The logo, animated">
    {anim}
    <div class="hero__row"><span class="cap">lamina skins &middot; Peel-back, developed</span><button type="button" class="play" id="play" aria-pressed="true">Pause</button></div>
  </section>

  <section class="intro">
    <div class="intro__l">
      <span class="eyebrow">Round 4 &middot; one direction, worked up</span>
      <h1>The sticker that&rsquo;s halfway off</h1>
      <p>Everyone knows the moment of peeling a sticker. The logo freezes it: the name is a die-cut sticker and its last corner is lifting. On the website it can peel as the page loads or on hover, like the animation above.</p>
    </div>
    <ul class="changes">
      <li><b>Real curl</b><span>The lifted corner now has a crease, light along the fold and a soft shadow underneath, so it reads as paper rather than a flat shape.</span></li>
      <li><b>Readable</b><span>The peel is smaller. All six letters stay readable, even at header size.</span></li>
      <li><b>SKINS tag</b><span>&ldquo;Skins&rdquo; is now its own little black sticker stuck on top, slightly crooked.</span></li>
      <li><b>Icons</b><span>A peeling l, and a round &ldquo;la&rdquo; sticker for favicons, profile pictures and the back of a skin.</span></li>
      <li><b>Colours</b><span>Five colourways, including a holographic foil for gloss and special editions.</span></li>
    </ul>
  </section>

  <section class="sec" aria-labelledby="h-set">
    <div class="sec__head"><h2 id="h-set">The set</h2><p>Every version you'd need, on light, dark and the brand blue. Pick a colour and the whole page follows.</p></div>
    <div class="cw" role="group" aria-label="Logo colour">{cw_btns}</div>
    <div class="grid">
      <div class="tile l-light s4">{svg('primary', 'big')}<span class="cap">Main logo</span></div>
      <div class="tile l-light s2">{svg('stacked', 'stk')}<span class="cap">Stacked</span></div>
      <div class="tile l-dark s3">{svg('primary', 'big')}<span class="cap">On dark</span></div>
      <div class="tile l-blue s3">{svg('primary', 'big')}<span class="cap">On brand blue</span></div>
      <div class="tile l-light s2 half">{svg('icon_disc', 'ico', 'lamina round icon')}<span class="cap">Round icon</span></div>
      <div class="tile l-light s2 half">{svg('icon_l', 'ico', 'lamina l icon')}<span class="cap">l icon</span></div>
      <div class="tile l-light s2">
        <div class="sizes">
          <figure>{svg('icon_disc', '', 'icon at 16 pixels').replace('<svg class=""', '<svg width="16" height="16"')}<figcaption>16</figcaption></figure>
          <figure>{svg('icon_disc', '', 'icon at 32 pixels').replace('<svg class=""', '<svg width="32" height="32"')}<figcaption>32</figcaption></figure>
          <figure>{svg('icon_disc', '', 'icon at 64 pixels').replace('<svg class=""', '<svg width="64" height="64"')}<figcaption>64</figcaption></figure>
          <figure>{svg('word', '', 'wordmark small').replace('<svg class=""', '<svg height="28" style="width:auto"')}<figcaption>28 high</figcaption></figure>
        </div>
        <span class="cap">Small sizes</span>
      </div>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-cw">
    <div class="sec__head"><h2 id="h-cw">Colourways</h2><p>Blue is the main colour. The others can mark a new Series or a special edition, or match a product range.</p></div>
    <div class="cwg">{cw_tiles}</div>
  </section>

  <section class="sec" aria-labelledby="h-use">
    <div class="sec__head"><h2 id="h-use">In use</h2><p>On a skin, a parcel, a post, a sticker sheet and the shop.</p></div>
    <div class="grid">
      <div class="tile l-light s2"><div class="phone" aria-hidden="true"><span class="cam"><i></i><i></i><i></i></span>{svg('icon_disc', 'ico')}</div><span class="cap">Back of a skin</span></div>
      <div class="tile l-light s4"><div class="box" aria-hidden="true">{svg('primary', 'big')}</div><span class="cap">Parcel</span></div>
      <div class="tile l-light s2"><div class="post" aria-hidden="true">{svg('stacked', 'stk')}<p>Cut for your exact model.</p></div><span class="cap">Social post</span></div>
      <div class="tile l-light s4"><div class="sheet" aria-hidden="true">{svg('word', 'a')}{svg('icon_disc', 'b')}{svg('icon_l', 'c')}{svg('stacked', 'd')}{svg('icon_disc', 'e')}</div><span class="cap">Sticker sheet in every order</span></div>
      <div class="tile l-light s6"><div class="shop">
        <div class="bar">{svg('primary', 'hdr')}<nav><span>Phones</span><span>Tablets</span><span>Laptops</span><span>Your photo</span></nav></div>
        <div class="row"><span class="tab">{svg('icon_disc')}<span>lamina skins</span></span><span class="av l-blue">{svg('icon_disc')}</span><span class="av l-dark">{svg('icon_disc')}</span></div>
      </div><span class="cap">Shop header, browser tab, profile pictures</span></div>
    </div>
  </section>

  <aside class="next" aria-labelledby="h-next">
    <h2 id="h-next">Next</h2>
    <p>If you're happy with this, tell me the colour (blue unless you say otherwise) and I'll:</p>
    <ul>
      <li>make the final files: SVG and PNG for every version above, plus the favicon,</li>
      <li>put it in the header of the unpublished theme, with the peel playing once when the page loads,</li>
      <li>update the brand guide to match.</li>
    </ul>
    <p>Anything you'd change (letters, how much it peels, the tag, the colour), just say.</p>
  </aside>
</main>

<script>
(() => {{
  const root = document.documentElement;
  const btns = document.querySelectorAll('.cw button');
  const apply = (b) => {{
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    root.style.setProperty('--lt', b.dataset.lt);
    root.style.setProperty('--brandsw', b.dataset.sw);
  }};
  btns.forEach((b) => b.addEventListener('click', () => apply(b)));

  const frames = [...document.querySelectorAll('.anim__svg .fr')];
  const rest = frames.length - 2;
  const show = (i) => frames.forEach((f, k) => f.classList.toggle('on', k === i));
  const play = document.getElementById('play');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = !still, timer = null;
  const seq = [];
  for (let i = 0; i <= frames.length - 1; i++) seq.push([i, 45]);
  seq.push([rest, 60]); seq[seq.length - 2][1] = 70;
  seq.push([rest, 1800]);
  for (let i = rest; i >= 0; i--) seq.push([i, 40]);
  seq.push([0, 1100]);
  let p = 0;
  const tick = () => {{
    if (!on) return;
    const [i, wait] = seq[p];
    show(i); p = (p + 1) % seq.length;
    timer = setTimeout(tick, wait);
  }};
  play.addEventListener('click', () => {{
    on = !on; play.textContent = on ? 'Pause' : 'Play'; play.setAttribute('aria-pressed', String(on));
    clearTimeout(timer); if (on) tick(); else show(rest);
  }});
  if (on) setTimeout(tick, 400); else {{ show(rest); play.textContent = 'Play'; play.setAttribute('aria-pressed', 'false'); }}
}})();
</script>
'''
open('peel-logo.html', 'w').write(page)
print(len(page))
