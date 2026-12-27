#!/usr/bin/env python3
"""Pack the stock icons into one file the design pages can use.

  python3 tools/stock_icons.py <folder with one .svg per picture, viewBox 0 0 64 64, fill currentColor>

Writes assets/stock/icons.js. That folder is git-ignored: the stock licence does not let us pass the original files on.
Which stock file each picture came from is listed in assets/STOCK.md.
"""
import json, pathlib, re, sys
out = {}
for f in sorted(pathlib.Path(sys.argv[1]).glob('*.svg')):
    s = f.read_text()
    out[f.stem] = re.search(r'<svg[^>]*>(.*)</svg>', s, re.S)[1].strip()
dst = pathlib.Path(__file__).resolve().parent.parent / 'assets/stock/icons.js'
dst.parent.mkdir(exist_ok=True)
dst.write_text('window.VE_ICONS = ' + json.dumps(out) + ';\nwindow.VE_ICON = function (n) { if (!VE_ICONS[n]) throw new Error("No stock icon called " + n); return \'<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">\' + VE_ICONS[n] + "</svg>"; };\n')
print(len(out), 'icons ->', dst)
