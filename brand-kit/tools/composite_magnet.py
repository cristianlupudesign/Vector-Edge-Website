"""Place the flat door magnet artwork onto a side-on car photo for a mockup.

Usage (from brand-kit/):
  python3 tools/composite_magnet.py PHOTO OUT PX_PER_MM CX CY [WIDTH_MM]
    PHOTO      side-on photo of the car (driver's side, front to the right)
    PX_PER_MM  photo scale, e.g. measured from the wheelbase
    CX, CY     where the magnet centre goes, in photo pixels
    WIDTH_MM   magnet width (default 600)
The two mockups in the kit were made with (run tools/export_magnet_png.js first):
  python3 tools/composite_magnet.py artwork/mockups/source-photos/mazda3-saloon-2014-white.png artwork/mockups/magnet-flat-mazda3-saloon.jpg 0.59 1552 891
  python3 tools/composite_magnet.py artwork/mockups/source-photos/superb-estate-2023-grey.png artwork/mockups/magnet-flat-superb-estate.jpg 0.545 1641.5 890
The magnet keeps its real size, gets a soft contact shadow, and picks up a little of the
door's own light and reflections so it sits on the paint instead of floating over it.
"""
import sys
from PIL import Image, ImageFilter, ImageChops, ImageEnhance

def main(photo, out, ppm, cx, cy, width_mm=600):
    car = Image.open(photo).convert('RGBA')
    art = Image.open('artwork/shapes/magnet-flat-offside.png').convert('RGBA')
    art = art.crop(art.getbbox())
    w = round(width_mm * ppm); h = round(art.height * w / art.width)
    art = art.resize((w, h), Image.LANCZOS)
    x, y = round(cx - w / 2), round(cy - h / 2)
    alpha = art.getchannel('A')

    # soft contact shadow, slightly below and behind
    sh = Image.new('RGBA', car.size, (0, 0, 0, 0))
    shadow = Image.new('RGBA', (w, h), (0, 0, 0, 120)); shadow.putalpha(alpha.point(lambda a: a * 120 // 255))
    sh.paste(shadow, (x + 2, y + 4), shadow)
    sh = sh.filter(ImageFilter.GaussianBlur(4))
    out_im = Image.alpha_composite(car, sh)

    # pick up the panel's light: multiply by the door's smoothed brightness (normalised), lightly
    region = car.crop((x, y, x + w, y + h)).convert('L').filter(ImageFilter.GaussianBlur(18))
    mean = sum(region.histogram()[i] * i for i in range(256)) / (w * h)
    light = region.point(lambda v: max(0, min(255, int(255 * (0.82 + 0.18 * v / max(mean, 1))))))
    lit = ImageChops.multiply(art.convert('RGB'), Image.merge('RGB', [light] * 3))
    # and a faint sheen of the door's reflections (screen blend), as a gloss laminate would show
    refl = car.crop((x, y, x + w, y + h)).convert('RGB').filter(ImageFilter.GaussianBlur(1.5))
    refl = ImageEnhance.Brightness(refl).enhance(0.35)
    glossy = ImageChops.screen(lit, refl)
    glossy = Image.blend(lit, glossy, 0.5)
    piece = glossy.convert('RGBA'); piece.putalpha(alpha)
    out_im.alpha_composite(piece, (x, y))
    out_im.convert('RGB').save(out, quality=92)

if __name__ == '__main__':
    a = sys.argv[1:]
    main(a[0], a[1], float(a[2]), float(a[3]), float(a[4]), float(a[5]) if len(a) > 5 else 600)
