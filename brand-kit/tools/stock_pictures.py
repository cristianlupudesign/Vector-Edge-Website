#!/usr/bin/env python3
"""Tidy the stock pictures of the round box stickers into one flat path each.

  python3 tools/stock_pictures.py <folder with the downloaded files, named by their number: 9639488.svg ...>

Writes assets/stock/pictures.js (git-ignored: the stock licence does not let us pass the files on). Titles and makers are
in assets/STOCK.md. Unlike icons.js each picture keeps its own width and height, so a long van stays long.
Needs: pip install picosvg
"""
import json, pathlib, re, sys
from picosvg import svg_pathops
from picosvg.svg import SVG
from picosvg.svg_types import SVGPath

NUMBERS = {
    'van-signwriting': 9639488, 'van-kits': 17803325, 'fleet-branding': 16133238, 'website-decals': 4904689, 'printed-logo': 544188,
    'windscreen-banner': 1672787, 'car-kits': 14183797, 'pickup': 6643512, 'luton': 3988396, 'truck-cab': 5442357, '4x4': 3581963,
    'racing-stripes': 4568000, 'sun-strips': 2163522, 'fleet-numbers': 16745627, 'driving-school': 310733,
    'moped': 16923375, 'hows-my-driving': 165622, 'vehicle-check': 1770427, 'fuel-labels': 4491298, 'tyre-pressure': 1723560,
}
# cut out of the picture, in its own numbers: a thin double stripe along the side of the car (the owner asked for a clear one)
CUT = {'racing-stripes': ['M58 194L520 194L520 216L58 216Z', 'M62 225L520 225L520 233L62 233Z']}


def fmt(v):
    r = f'{v:.2f}'.rstrip('0').rstrip('.'); return '0' if r in ('-0', '') else r


def tidy(name, number, folder, size=100):
    raw = re.sub(r'\sid="[^"]*"', '', (folder / f'{number}.svg').read_text('utf8'))
    parts = [s.as_path().arcs_to_cubics() for s in SVG.fromstring(raw).topicosvg(allow_text=False, drop_unsupported=True).shapes()]
    path = list(svg_pathops.union(parts, [s.fill_rule for s in parts]))
    for d in CUT.get(name, []):
        path = list(svg_pathops.difference([SVGPath.from_commands(path), SVGPath(d=d)], ['nonzero', 'nonzero']))
    b = SVGPath.from_commands(path).bounding_box(); k = size / max(b.w, b.h)
    d = ''.join(c + ' '.join(fmt((v - (b.x if i % 2 == 0 else b.y)) * k) for i, v in enumerate(a)) for c, a in path)
    return [round(b.w * k, 2), round(b.h * k, 2), d]


if __name__ == '__main__':
    folder = pathlib.Path(sys.argv[1])
    out = {n: tidy(n, i, folder) for n, i in NUMBERS.items()}
    dst = pathlib.Path(__file__).resolve().parent.parent / 'assets/stock/pictures.js'
    dst.write_text('window.VE_PICTURES = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()) + '\n};\n')
    print(len(out), 'pictures ->', dst.name, len(dst.read_text()) // 1024, 'KB')
