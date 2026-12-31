#!/usr/bin/env python3
"""Makes the four van pictures of the proofs (57) from the Magnific mockup PSDs listed in assets/STOCK.md.

  pip install psd-tools
  python3 -I tools/proof_vans.py <folder>     # with offside/, rear/, nearside/ and front/, one PSD in each

Uses the PSDs' own shading on white paint, without their example design, background and aerials.
Writes assets/stock/van-<view>.jpg (git-ignored). One picture is `size` cm on the van; `mm` = mm on the van per pixel:
the van in the pictures is 598 cm long, measured from its wheels, and 206 cm wide."""
import glob, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageFilter

W, H = 6000, 4000
TINT = np.array([0xE7, 0xEC, 0xF5], np.float32) / 255       # --ve-tint, so the picture has no edge on the page
VIEWS = {  # size in cm, mm per pixel, left and bottom edge of the crop in the PSD
    'offside': dict(size=(626, 280), mm=1.2645, x=522, bottom=3085),
    'nearside': dict(size=(626, 280), mm=1.2645, x=507, bottom=3071),
    'rear': dict(size=(244, 280), mm=.858, x=1575, bottom=3650),
    'front': dict(size=(270, 280), mm=.813, x=1340, bottom=3711),
}

def full(img, bbox, channels):
    out = np.zeros((H, W, channels), np.float32)
    a = np.asarray(img, np.float32).reshape(img.height, img.width, -1)[..., :channels] / 255
    x0, y0, x1, y1 = bbox; X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
    out[Y0:Y1, X0:X1] = a[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
    return out

def make(job):
    src, name = job; v = VIEWS[name]
    from psd_tools import PSDImage
    layers = list(PSDImage.open(glob.glob(f'{src}/{name}/*.psd')[0]).descendants())
    named = lambda s: next(l for l in layers if l.name.strip().startswith(s) and l.parent.name != 'Background')
    pix = lambda s: full(named(s).topil().convert('RGBA'), named(s).bbox, 4)
    msk = lambda l: full(l.mask.topil(), l.mask.bbox, 1)
    van = msk(named('Display Appearance'))
    # aerials: anything thinner than 21 px above the windows
    top = 1500 if name in ('offside', 'nearside') else 900
    m = Image.fromarray((van[:top, :, 0] * 255).astype(np.uint8)); keep = m.filter(ImageFilter.MinFilter(21)).filter(ImageFilter.MaxFilter(25))
    van[:top, :, 0] = np.minimum(van[:top, :, 0], np.asarray(keep, np.float32) / 255)
    x = np.ones((H, W, 3), np.float32)
    for l in layers:
        if l.name.startswith('Customize Window'): x *= 1 - msk(l)
    s = pix('Shadows'); s = 1 - (1 - s[..., :3]) * s[..., 3:]; x = np.clip(x + s - 1, 0, 1)
    b = pix('Brightness'); x += (np.maximum(x, b[..., :3]) - x) * b[..., 3:] * .3
    x = np.clip((x ** .86 - .5) * 1.03 + .5, 0, 1)                               # their Brightness 20, Contrast 5
    h = pix('Highlights'); x = 1 - (1 - x) * (1 - h[..., :3] * h[..., 3:])
    blue = (x[..., 2] - x[..., 0] > .25)[..., None]; x = np.where(blue, x.mean(2, keepdims=True) * .55, x)   # the maker's blue badge
    ground = np.clip(1 - s.mean(2, keepdims=True), 0, 1)
    ground[:2300] = 0                                                            # only under the van, not the aerials
    shade = TINT * (1 - ground * .6) + np.array([0, .125, .36], np.float32) * ground * .12
    out = x * van + shade * (1 - van)
    w, hh = (round(c * 10 / v['mm']) for c in v['size'])
    out = out[v['bottom'] - hh:v['bottom'], v['x']:v['x'] + w]
    # fade to the flat tint at the edges of the picture
    ease = lambda n, d: (lambda t: t * t * (3 - 2 * t))(np.clip(d / n, 0, 1))
    fx = (ease(280, np.minimum(np.arange(w), np.arange(w)[::-1]))[None, :] * ease(80, np.arange(hh)[::-1])[:, None])[..., None]; va = van[v['bottom'] - hh:v['bottom'], v['x']:v['x'] + w]
    f = np.maximum(fx, va); out = out * f + TINT * (1 - f)
    os.makedirs('assets/stock', exist_ok=True)
    Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).save(f'assets/stock/van-{name}.jpg', quality=88, subsampling=0)
    return f'van-{name}.jpg {w}x{hh}'

if __name__ == '__main__':
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    src = os.path.abspath(sys.argv[1]) if os.path.isabs(sys.argv[1]) else os.path.join(os.environ.get('PWD', '.'), sys.argv[1])
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(make, [(src, n) for n in VIEWS]): print(r)
