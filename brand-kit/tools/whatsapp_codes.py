"""QR codes for print that open WhatsApp with a message that names the piece.

  python3 tools/whatsapp_codes.py
      the list below -> assets/qr/whatsapp-<name>.svg; then node build.js for the pieces that use it
Keep the messages short: a longer one makes smaller squares. Reviews, fitting guides and policies keep their own codes.
Needs: segno (pip install segno). With zxing-cpp and Pillow installed every code is read back as a check.
"""
import os, re
from urllib.parse import quote
import segno

QR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'assets/qr'))
LINK = 'https://wa.me/447348580359?text='
SAY = {
    'flyer': "Hi, I have your flyer. I'd like a price.",
    'van-leaflet': "Hi, I have your van leaflet. I'd like a price for my van.",
    'window-leaflet': "Hi, I have your window leaflet. I'd like a price for my window.",
    'business-card': "Hi, I have your business card. I'd like a price.",
    'price-list': "Hi, I have your price list. I'd like a price.",
    'review-card': "Hi, you did a job for me. I'd like a price for another.",
    'aftercare': "Hi, I have your aftercare leaflet. I have a question.",
    'swatches': "Hi, I have your colour card. I'd like a mockup.",
    'poster': "Hi, I saw your poster. I'd like a price.",
    'banner': "Hi, I saw your banner. I'd like a price.",
    'a-board': "Hi, I saw your A-board. I'd like a price.",
    'a-board-vans': "Hi, I saw your A-board. I'd like a price for my van.",
    'a-board-windows': "Hi, I saw your A-board. I'd like a price for my window.",
    'notice': "Hi, I saw you at work on a window. I'd like a price for mine.",
}


def svg(link):
    q = segno.make(link, error='l', micro=False)         # big squares first; segno raises the error level when there is room
    rows = [''.join('1' if v else '0' for v in r) for r in q.matrix]; n = len(rows)
    d = ''.join(f'M{m.start()} {y}h{len(m[0])}v1h-{len(m[0])}z' for y, r in enumerate(rows) for m in re.finditer('1+', r))
    return n, rows, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><path fill="#00205C" d="{d}"/></svg>\n'


def read(rows):
    try: import zxingcpp; from PIL import Image
    except ImportError: return None
    n = len(rows); im = Image.new('L', (n + 8, n + 8), 255)
    im.putdata([0 if 4 <= x < n + 4 and 4 <= y < n + 4 and rows[y - 4][x - 4] == '1' else 255 for y in range(n + 8) for x in range(n + 8)])
    return zxingcpp.read_barcodes(im.resize(((n + 8) * 8,) * 2, 0))[0].text


for name, words in SAY.items():
    link = LINK + quote(words, safe=",.'"); n, rows, out = svg(link)
    with open(os.path.join(QR, f'whatsapp-{name}.svg'), 'w') as f: f.write(out)
    back = read(rows); assert back in (None, link), name
    print(f'{name}: {n} squares, {"read back" if back else "not checked"}')
