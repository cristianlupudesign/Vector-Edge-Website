"""QR codes for the fitting guides.

  python3 tools/guide_codes.py
      the list in src/56-guide-labels.js -> assets/guide-codes.js (for the labels) and assets/qr/guide-*.svg (the codes alone)
  python3 tools/guide_codes.py own <link> "Bonnet logo=bonnet" "Driver door logo=driver-door" ...
      numbered labels for one customer's own guide, up to six on a page: private/print/56-own-guide-labels-*.pdf
      Each code opens <link>#<part>. Such a guide is only for people who have its link, so the link and the customer's name
      stay in assets/private/ and private/ (git-ignored): never in the kit, on the Brand Kit page or in the repository.
Needs: segno (pip install segno); node with Playwright for "own".
"""
import json, os, re, subprocess, sys
import segno

KIT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
A = os.path.join(KIT, 'assets')


def code(link):
    # version 4 for all of them, so every label looks the same; a bigger one only when the link needs it
    try: q = segno.make(link, version=4, error='m', micro=False)
    except segno.DataOverflowError: q = segno.make(link, error='m', micro=False)
    rows = [[bool(v) for v in r] for r in q.matrix]; d = []
    for y, r in enumerate(rows):                         # one path: runs of dark modules, a pixel high
        x = 0
        while x < len(r):
            if r[x]:
                n = x
                while n < len(r) and r[n]: n += 1
                d.append(f'M{x} {y}h{n - x}v1h{x - n}z'); x = n
            x += 1
    return len(rows), ''.join(d)


if sys.argv[1:2] == ['own']:
    link, parts = sys.argv[2], [p.split('=', 1) for p in sys.argv[3:]]
    assert parts, 'name the parts: "Bonnet logo=bonnet"'
    def lines(name):                                     # short lines, so the name can be big
        out = []
        for w in name.split():
            if out and len(out[-1] + ' ' + w) <= 9: out[-1] += ' ' + w
            else: out.append(w)
        return '|'.join(out)
    guides = [[str(i + 1), lines(n), str(i + 1), 'Scan for the fitting steps', f'{link}#{a}'] for i, (n, a) in enumerate(parts)]
    os.makedirs(os.path.join(A, 'private'), exist_ok=True); os.makedirs(os.path.join(KIT, 'private/print'), exist_ok=True)
    with open(os.path.join(A, 'private/guide-own.js'), 'w') as f:
        f.write(f'window.VE_GUIDES = {json.dumps(guides)};\nwindow.VE_CODES = {json.dumps({g[0]: code(g[4]) for g in guides})};\n')
    subprocess.run(['node', '-e', '''
      const { chromium } = require('playwright'), K = process.argv[1];
      (async () => { const b = await chromium.launch(), p = await b.newPage();
        for (const [n, w, h] of [['a6', '105mm', '148mm'], ['100x150', '100mm', '150mm']]) {
          await p.goto('file://' + K + '/src/56-instruction-qr-labels-' + n + '.html?own'); await p.evaluate(async () => { await document.fonts.ready; await window.VE_READY; });
          await p.addStyleTag({ content: `@page { size: ${w} ${h}; margin: 0; } html,body{padding:0!important;gap:0!important;display:block!important;background:none!important}` });
          await p.pdf({ path: K + '/private/print/56-own-guide-labels-' + n + '.pdf', width: w, height: h, printBackground: true, preferCSSPageSize: true }); console.log('pdf  private/print/56-own-guide-labels-' + n + '.pdf'); }
        await b.close(); })();''', KIT], check=True, cwd=KIT)
else:
    guides = json.loads(subprocess.run(['node', '-e', 'globalThis.window = {}; require(process.argv[1]); console.log(JSON.stringify(window.VE_GUIDES))',
                                        os.path.join(KIT, 'src/56-guide-labels.js')], capture_output=True, text=True, check=True).stdout)
    codes = {g[0]: code(g[4]) for g in guides}
    with open(os.path.join(A, 'guide-codes.js'), 'w') as f:
        f.write('/* QR codes for the fitting guides. Made by tools/guide_codes.py from the links in src/56-guide-labels.js. */\n')
        f.write('window.VE_CODES = {\n' + ''.join(f'  {json.dumps(k)}: {json.dumps(v)},\n' for k, v in codes.items()) + '};\n')
    for k, (n, d) in codes.items():
        if k in ('all', 'help'): continue                # those two are already in assets/qr: guides.svg and whatsapp.svg
        with open(os.path.join(A, 'qr', f'guide-{k}.svg'), 'w') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><path fill="#00205C" d="{d}"/></svg>\n')
    print(len(codes), 'codes,', {n for n, _ in codes.values()}, 'modules')
