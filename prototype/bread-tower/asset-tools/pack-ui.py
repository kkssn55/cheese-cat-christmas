#!/usr/bin/env python3
"""Cuts the hand-drawn buttons, panels, star, badges and round portraits out of the main game's UI art
("sketch" = UI sheet, "U03" = result card, both embedded in ../../../index.html) and writes them to ../assets/ui.
Usage: python3 asset-tools/pack-ui.py   (after pack-art.py and render-props.py; needs NumPy and Pillow)
"""
import base64, io, os, re
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); html = open(os.path.join(HERE, '..', '..', '..', 'index.html'), encoding='utf8').read(); A = os.path.join(HERE, '..', 'assets')
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def load(name):
    for m in re.finditer(r'<img\b([^>]*?)src="data:image/webp;base64,([^"]+)"', html):
        if f'data-name="{name}"' in m.group(1): return np.asarray(Image.open(io.BytesIO(base64.b64decode(m.group(2)))).convert('RGBA')).astype(float)
    raise SystemExit('no picture named ' + name)
def save(a, name, w=None, h=None):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    if w or h: k = (w / im.width) if w else h / im.height; im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    p = os.path.join(A, 'ui', name + '.webp'); im.save(p, 'WEBP', quality=92, method=6); print(name, im.size, os.path.getsize(p))
def trim(a): m = a[..., 3] > 24; ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]; return a[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
def biggest(a):      # drop loose scraps of the neighbouring drawings
    m = a[..., 3] > 24; H, W = m.shape; seen = np.zeros((H, W), bool); st = [(H // 2, W // 2)]
    while st:
        y, x = st.pop()
        if 0 <= y < H and 0 <= x < W and m[y, x] and not seen[y, x]: seen[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    a = a.copy(); a[..., 3] *= np.asarray(Image.fromarray((seen * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) / 255; return a
sheet, cardart = load('sketch'), load('U03')
if sheet[0, 0, 3] > 200:      # white backing
    raise SystemExit('the UI sheet should have a transparent background')

# the plain panel: the right end of the speech bubble, mirrored
R = sheet[738:938, 1105:1290]; R = R[:, :np.where((R[..., 3] > 24).any(0))[0][-1] + 1]; panel = trim(np.concatenate([R[:, ::-1], R], 1)); save(panel, 'panel', h=150)

# the card's two buttons; their red and green are darkened so cream words read at 4.5:1
def button(x0, x1, y0=975, y1=1112):
    b = cardart[y0:y1, x0:x1].copy(); H, W = b.shape[:2]; lum = b[..., :3].mean(-1); sat = b[..., :3].max(-1) - b[..., :3].min(-1); paper = (lum > 205) & (sat < 75)
    out = np.zeros((H, W), bool); st = [(y, x) for y in range(H) for x in (0, W - 1)] + [(y, x) for x in range(W) for y in (0, H - 1)]
    while st:
        y, x = st.pop()
        if 0 <= y < H and 0 <= x < W and not out[y, x] and paper[y, x]: out[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    m = Image.fromarray((~out * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); b[..., 3] = np.asarray(m); return trim(biggest(b))
red, green = button(128, 472), button(472, 815)
def lin(c): c = np.asarray(c, float) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def recolor(b, mean):      # keep the crayon grain and the outline, move the fill to a new colour
    f = b.copy(); core = b[30:-30, 60:-60, :3].reshape(-1, 3); m0 = core.mean(0); d = np.abs(b[..., :3] - m0).max(-1); k = np.clip((95 - d) / 45, 0, 1)[..., None]; grain = (b[..., :3].mean(-1, keepdims=True) - m0.mean()); f[..., :3] = b[..., :3] * (1 - k) + (rgb(mean) + grain * .7) * k; return f
for n, src, c in (('btn-red', red, '#c23a38'), ('btn-green', green, '#3f7434')): save(recolor(src, c), n, h=112)

# the big sheet: the ribbon plate made taller, with its own bottom edge turned upright for the new sides
P = sheet[650:985, 25:815]; cut, add = 243, 830; mir = lambda q, n, ax: np.take(np.concatenate([q, np.flip(q, ax)], ax), np.arange(n) % (2 * q.shape[ax]), ax)
mid = np.zeros((add, P.shape[1], 4)); L, Rr = 78 - 25, 772 - 25; paper = mir(mir(sheet[800:920, 300:560], add, 0), Rr - L - 20, 1); mid[:, L + 10:Rr - 10] = paper
edge = sheet[918:974, 262:600]; up = np.rot90(edge, -1); dn = np.rot90(edge, 1)      # outside edge first / last
u_, d_ = mir(up, add, 0), mir(dn, add, 0); mid[:, L:L + 22] = u_[:, :22]; mid[:, L + 22 + 9:L + 56 + 9] = u_[:, 22:56]; mid[:, Rr - 22:Rr] = d_[:, -22:]; mid[:, Rr - 56:Rr - 22] = d_[:, :34]
S = np.concatenate([P[:cut], mid, P[cut + 7:]], 0)
for y0 in (cut, cut + add):      # soften the two joins
    for q in range(-7, 8): w = (1 - abs(q) / 8) * .9; S[y0 + q, L + 24:Rr - 24, :3] = S[y0 + q, L + 24:Rr - 24, :3] * (1 - w) + (S[y0 - 9, L + 24:Rr - 24, :3] + S[y0 + 9, L + 24:Rr - 24, :3]) / 2 * w
save(S, 'sheet', w=640)

star = trim(sheet[440:635, 1290:1495]); save(star, 'star', w=128)
g = star.copy(); l = g[..., :3].mean(-1, keepdims=True); g[..., :3] = rgb('#d9c6a6') * (.35 + .65 * l / 200); save(g, 'star-off', w=128)
seal = trim(sheet[745:940, 1310:1510]); save(recolor(seal, '#c23a38'), 'seal', w=112); save(recolor(seal, '#3f7434'), 'seal-green', w=112); s2 = recolor(seal, '#cdb088'); save(s2, 'seal-off', w=112)
# a cookie with nothing drawn on it
c = trim(sheet[430:645, 780:1000]); H, W = c.shape[:2]; y, x = np.mgrid[:H, :W]; r = np.hypot(x - W / 2 + 2, y - H * .5); k = np.clip((66 - r) / 8, 0, 1)[..., None]; pt = sheet[790:790 + H, 900:900 + W, :3]; pt = np.asarray(Image.fromarray(pt.astype(np.uint8)).resize((W, H))).astype(float) if pt.shape[:2] != (H, W) else pt
fill = sheet[800:920, 880:1000, :3]; fill = np.tile(np.concatenate([np.concatenate([fill, fill[:, ::-1]], 1), np.concatenate([fill, fill[:, ::-1]], 1)[::-1]], 0), (1, 1, 1))[:H, :W]; ring = c[(r > 68) & (r < 74)][:, :3].mean(0); fill = fill + ring - fill.reshape(-1, 3).mean(0); c[..., :3] = c[..., :3] * (1 - k) + fill * k; save(c, 'cookie', w=128)

# round portraits on the card's scalloped seal
s = cardart[135:328, 695:898].copy(); H, W = s.shape[:2]; y, x = np.mgrid[:H, :W]; r = np.hypot(x - 101, y - 97); s[..., 3] = 255 * np.clip((97 - r) / 2, 0, 1)
for id_ in ('posul', 'kakao', 'yuki', 'pureum', 'meri', 'chorong'):
    im = Image.open(os.path.join(A, 'customers', id_ + '.webp')).convert('RGBA'); b = im.getbbox(); im = im.crop(b); w = 168; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    lay = Image.new('RGBA', (W, H)); oy = {'pureum': 2, 'chorong': 22}.get(id_, 14); ox = (W - w) // 2 - (26 if id_ == 'chorong' else 0); lay.paste(im, (ox, oy), im); l = np.asarray(lay).astype(float); m = np.clip((74 - r) / 1.6, 0, 1); a = (l[..., 3] / 255 * m)[..., None]; o = s.copy(); o[..., :3] = o[..., :3] * (1 - a) + l[..., :3] * a; ringm = np.clip(1 - np.abs(r - 75) / 3.2, 0, 1)[..., None]; o[..., :3] = o[..., :3] * (1 - ringm) + rgb('#b8433c') * ringm; save(trim(o), 'face-' + id_, w=132)

# a little night scene behind each picture on the "How to play" page: the game's own hills and snow, in the panel's outline
W, H = 360, 300; y = np.linspace(0, 1, H)[:, None]; sky = np.zeros((H, W, 3)); sky[:] = (rgb('#1c2a72') * (1 - y) + rgb('#7f74bd') * y)[:, None]; t = Image.fromarray(sky.astype(np.uint8)).convert('RGBA')
for k, w, x0, y0 in (('scene/mountains', 760, -330, 62), ('scene/snowfield', 900, -200, 214)): im = Image.open(os.path.join(A, k + '.webp')).convert('RGBA'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); t.alpha_composite(im.crop((-x0, 0, min(im.width, -x0 + W), min(im.height, H - y0))), (0, y0))
pn = np.asarray(Image.fromarray(panel.astype(np.uint8), 'RGBA')).astype(float); ph, pw = pn.shape[:2]; c = 84; big = np.zeros((H, W, 4)); q = pn
big[:c, :c], big[:c, -c:], big[-c:, :c], big[-c:, -c:] = q[:c, :c], q[:c, -c:], q[-c:, :c], q[-c:, -c:]; mirx = lambda s, n: np.take(np.concatenate([s, s[:, ::-1]], 1), np.arange(n) % (2 * s.shape[1]), 1)
big[:c, c:-c] = mirx(q[:c, c:-c], W - 2 * c); big[-c:, c:-c] = mirx(q[-c:, c:-c], W - 2 * c); side = q[c:-c if ph > 2 * c else c + 12]; big[c:-c, :c] = np.take(np.concatenate([side, side[::-1]]), np.arange(H - 2 * c) % (2 * len(side)), 0)[:, :c]; big[c:-c, -c:] = np.take(np.concatenate([side, side[::-1]]), np.arange(H - 2 * c) % (2 * len(side)), 0)[:, -c:]; big[c:-c, c:-c] = rgb('#fbe6c6').tolist() + [255]
line = np.clip((150 - big[..., 2]) / 40, 0, 1) * (big[..., 3] / 255); a = np.asarray(t).astype(float)[..., :3]; o = np.dstack([a * (1 - line[..., None]) + big[..., :3] * line[..., None], big[..., 3]]); save(o, 'tile', w=220)
