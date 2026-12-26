#!/usr/bin/env python3
"""Packs the jam rework's art from the main game (../../../index.html) into assets/.

The main game carries its art as data: URLs (<img data-name="...">). This script takes
the pieces One More Layer uses, trims the empty border, scales them down and writes WEBP.
Nothing is drawn or generated here. Usage: python3 asset-tools/pack-art.py   (needs Pillow)
"""
import base64, io, os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', '..', 'index.html')
OUT = os.path.join(HERE, '..', 'assets')
html = open(SRC, encoding='utf8').read()
art = {}
for m in re.finditer(r'<img\b([^>]*?)src="data:image/webp;base64,([^"]+)"', html):
    n = re.search(r'data-name="([^"]+)"', m.group(1))
    if n and n.group(1) not in art:
        art[n.group(1)] = m.group(2)

def load(name):
    return Image.open(io.BytesIO(base64.b64decode(art[name]))).convert('RGBA')

def save(im, path, h, q=86):
    if im.height > h:
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    p = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, 'WEBP', quality=q, method=6)
    print(f'{path:34} {im.width}x{im.height} {os.path.getsize(p)}')

def trimmed(name):
    im = load(name)
    return im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())

# the village (existing four in more pixels, the rest new)
for name, path, h in [('tree', 'scene/tree', 520), ('kiosk', 'scene/kiosk', 440), ('house', 'scene/house', 400), ('lamp', 'scene/lamp', 280),
                      ('flat_cheeseshop', 'scene/cheeseshop', 250), ('flat_jam', 'scene/jam', 350), ('flat_mill', 'scene/mill', 315),
                      ('flat_station', 'scene/station', 310), ('flat_wind', 'scene/windmill', 308), ('flat_halo', 'scene/ferris', 301),
                      ('flat_fountain', 'scene/cakefountain', 334), ('flat_honeyhouse', 'scene/honeyhouse', 222),
                      ('flat_strawhouse', 'scene/berryhouse', 270), ('flat_pines', 'scene/pines', 227),
                      ('snowcat', 'scene/snowcat', 300)]:
    save(trimmed(name), path + '.webp', h)
# extra layers: the six Christmas treats, and the hidden cat bread
for name, path in [('H01', 'cookie'), ('H02', 'snowcake'), ('H03', 'treeloaf'), ('H04', 'santacake'), ('H05', 'yulelog'), ('H06', 'wreath'), ('B02', 'catbread')]:
    save(trimmed(name), f'treats/{path}.webp', 250)
for name in ['star', 'gift', 'cheese', 'B11', 'B15']:
    save(trimmed(name), f'sky/{name.lower()}.webp', 260)
# title and cards
save(trimmed('hello2'), 'cat/hello.webp', 600)
save(load('U09'), 'ui/U09.webp', 800)
# buttons from the UI sheet: sound on, sound off, pause, close
sheet = load('sketch')
for box, name in [((48, 408, 260, 644), 'sound-on'), ((296, 412, 508, 648), 'sound-off'), ((544, 412, 760, 648), 'pause'), ((788, 440, 996, 640), 'close')]:
    save(sheet.crop(box), f'ui/{name}.webp', 150)
