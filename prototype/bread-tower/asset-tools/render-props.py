#!/usr/bin/env python3
"""Renders the pictures the jam version adds: clouds, the cheese moon, hearts, a gift parachute,
light bulbs, a string of lights, snowy hills and the northern lights.

Each solid is a 3D shape lit by one warm key light, a sky fill and soft shadowing in its folds, seen
through a straight-on camera; the hills are terrain. Written as WEBP into ../assets/. Nothing here
runs in the game. Usage: python3 asset-tools/render-props.py [name ...]   (needs NumPy and Pillow)
"""
import os, sys
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
only = set(sys.argv[1:])
want = lambda n: not only or n in only
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
smin = lambda a, b, k: (lambda h: b * (1 - h) + a * h - k * h * (1 - h))(np.clip(.5 + .5 * (b - a) / k, 0, 1))
norm = lambda v: v / np.sqrt((v ** 2).sum(-1, keepdims=True) + 1e-12)
KEY, FILL = norm(np.array([-.55, .75, .62])), norm(np.array([.6, .2, .5]))


def save(a, name, width=None, q=90):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    if width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    p = os.path.join(OUT, name); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, 'WEBP', quality=q, method=6); print(name, im.size, os.path.getsize(p))


def solid(f, color, box, px=640, depth=1.2, steps=90, gloss=.35, tilt=.18, soft=.0, folds=True):
    """f(x, y, z) < 0 is inside; color(x, y, z) -> (..., 3). box: (x0, x1, y0, y1)."""
    x0, x1, y0, y1 = box; w = px; h = int(px * (y1 - y0) / (x1 - x0)); X, Y = np.meshgrid(np.linspace(x0, x1, w), np.linspace(y1, y0, h))
    c, s = np.cos(tilt), np.sin(tilt); at = lambda t: (X, Y * c + t * s, t * c - Y * s)      # the camera looks down a little
    hit = np.full(X.shape, np.nan); prev = depth
    for t in np.linspace(depth, -depth, steps):
        new = np.isnan(hit) & (f(*at(np.full(X.shape, t))) < 0); hit[new] = t
    ok = ~np.isnan(hit); t = np.where(ok, hit, 0); step = 2 * depth / steps; lo, hi = t.copy(), t + step
    for _ in range(9): m = (lo + hi) / 2; i = f(*at(m)) < 0; lo = np.where(i, m, lo); hi = np.where(i, hi, m)
    p = np.stack(at(lo), -1); e = .012; F = lambda q: f(q[..., 0], q[..., 1], q[..., 2])
    n = norm(np.stack([F(p + e * v) - F(p - e * v) for v in np.eye(3)], -1))
    view = np.array([0, s, c]); wrap = lambda l, k: np.clip((n @ l + k) / (1 + k), 0, 1)[..., None]
    fold = np.ones(X.shape)
    for d in (.06, .14, .26) if folds else (): fold -= np.clip(d - F(p + n * d), 0, d) / d * .26      # darker where surfaces meet
    base = color(p[..., 0], p[..., 1], p[..., 2]) ** 2.2; key = np.array([1.0, .93, .82]) * 1.02; sky = np.array([.62, .72, 1.0]) * .42
    lit = base * (key * wrap(KEY, .35 + soft) + sky * (.55 + .45 * n[..., 1:2]) + np.array([1, .8, .75]) * .16 * wrap(FILL, .2)) * np.clip(fold, .35, 1)[..., None]
    half = norm(KEY + view); lit += gloss * np.clip(n @ half, 0, 1)[..., None] ** 42; lit += .10 * (1 - np.clip(n @ view, 0, 1))[..., None] ** 3 * np.array([.7, .8, 1])
    return np.dstack([np.clip(lit, 0, 1) ** (1 / 2.2), ok.astype(float)])


def shrink(a, k=2):      # average neighbouring samples with their coverage, so edges come out smooth
    h, w = a.shape[0] // k * k, a.shape[1] // k * k; a = a[:h, :w]; al = a[..., 3:]; pre = np.concatenate([a[..., :3] * al, al], -1).reshape(h // k, k, w // k, k, 4).mean((1, 3))
    return np.concatenate([pre[..., :3] / np.maximum(pre[..., 3:], 1e-6), pre[..., 3:]], -1)


def flat(c): c = rgb(c); return lambda x, y, z: np.broadcast_to(c, x.shape + (3,)).copy()


rng = np.random.default_rng(12)


def noise(n, m, fx, fy, seed):      # smooth noise that repeats from left to right
    r = np.random.default_rng(seed); g = r.random((fy + 2, fx)); u = np.linspace(0, fx, m, endpoint=False); v = np.linspace(0, fy, n); i = u.astype(int); j = v.astype(int); a = u - i; b = v - j
    a = a * a * (3 - 2 * a); b = (b * b * (3 - 2 * b))[:, None]; G = lambda jj, ii: g[jj][:, ii % fx]
    return (G(j, i) * (1 - a) + G(j, i + 1) * a) * (1 - b) + (G(j + 1, i) * (1 - a) + G(j + 1, i + 1) * a) * b


if want('cloud'):
    balls = [(-1.15, -.18, 0, .42), (-.62, .12, .05, .58), (.05, .30, -.05, .68), (.70, .10, .05, .56), (1.2, -.2, 0, .40), (.35, -.12, .3, .50), (-.3, -.15, .3, .50)]
    def f(x, y, z):
        d = None
        for bx, by, bz, r in balls: q = np.sqrt((x - bx) ** 2 + (y - by) ** 2 + (z - bz) ** 2) - r; d = q if d is None else smin(d, q, .16)
        return np.maximum(d, -.46 - y + .10 * np.cos(x * 3))
    a = shrink(solid(f, flat('#f4f6ff'), (-1.75, 1.75, -.65, 1.1), 900, 1.1, gloss=0, soft=.45)); y = np.linspace(0, 1, a.shape[0])[:, None]; a[..., 3] *= np.clip((1 - y) * 4.5, 0, 1) ** .8; save(a, 'sky/cloud.webp', 420)
if want('moon'):
    holes = [(-.34, .34, .19), (.30, .45, .13), (.42, -.18, .23), (-.22, -.38, .17), (-.62, -.06, .11), (.06, .06, .10), (.04, -.68, .11), (.70, .22, .09), (-.55, .60, .08)]
    H = [(np.array([hx, hy, np.sqrt(max(0, 1 - hx * hx - hy * hy))]), r) for hx, hy, r in holes]
    def f(x, y, z):
        d = np.sqrt(x * x + y * y + z * z) - 1
        for c, r in H: d = -smin(-d, np.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - r, .05)
        return d
    def col(x, y, z): k = np.clip((np.sqrt(x * x + y * y + z * z) - .86) / .13, 0, 1)[..., None]; return rgb('#f0a62e') * (1 - k) + rgb('#ffdf6e') * k
    save(shrink(solid(f, col, (-1.05, 1.05, -1.05, 1.05), 860, 1.15, 100, gloss=.25, tilt=0, soft=.25)), 'sky/moon.webp', 400)
if want('heart'):
    f = lambda x, y, z: (lambda X, Y, Z: (X * X + 2.25 * Z * Z + Y * Y - 1) ** 3 - X * X * Y ** 3 - .1125 * Z * Z * Y ** 3)(x, y, z * 1.05)
    for name, c, gl in (('heart', '#f0414c', .6), ('heart-empty', '#5d6699', .15)): save(shrink(solid(f, flat(c), (-1.25, 1.25, -1.1, 1.35), 520, .9, 110, gloss=gl, tilt=0, folds=False)), f'ui/{name}.webp', 128)
if want('parachute'):
    def f(x, y, z):
        a = np.arctan2(z, x) * 8; r = np.sqrt(x * x + z * z); dome = np.sqrt(r * r + ((y - .1) * 1.12) ** 2) - 1 - .025 * np.cos(a); shell = np.maximum(dome, -(dome + .07)); d = np.maximum(shell, .1 - .05 * np.cos(a) - y)
        for k in range(8):
            t = np.pi / 8 + k * np.pi / 4; A = np.array([.97 * np.cos(t), .12, .97 * np.sin(t)]); B = np.array([0, -1.25, 0]); v = B - A; px, py, pz = x - A[0], y - A[1], z - A[2]; h = np.clip((px * v[0] + py * v[1] + pz * v[2]) / (v @ v), 0, 1); d = np.minimum(d, np.sqrt((px - v[0] * h) ** 2 + (py - v[1] * h) ** 2 + (pz - v[2] * h) ** 2) - .018)
        return d
    def col(x, y, z): s = np.floor((np.arctan2(z, x) + np.pi) / (np.pi / 4)).astype(int) % 2; c = np.where(s[..., None] == 0, rgb('#e6463f'), rgb('#fff3e2')); return np.where((y < .03)[..., None], rgb('#f6e6c8'), c)
    save(shrink(solid(f, col, (-1.12, 1.12, -1.3, 1.12), 720, 1.15, 220, gloss=.15, tilt=.05)), 'sky/parachute.webp', 260)
BULBS = ['#ff5648', '#ffc83a', '#53d98a', '#52b0ff', '#ff7cc4']
if want('bulb'):
    def f(x, y, z): return smin(np.sqrt((x * 1.25) ** 2 + (y + .12) ** 2 + (z * 1.25) ** 2) - .72, np.maximum(np.sqrt(x * x + z * z) - .26, np.abs(y - .78) - .2), .06)
    for i, c in enumerate(BULBS): save(shrink(solid(f, lambda x, y, z, c=c: np.where((y > .56)[..., None], rgb('#4a6a52'), rgb(c)), (-.75, .75, -1, 1.05), 260, .9, 80, gloss=.8, tilt=0, soft=.5)), f'props/bulb{i}.webp', 56)
if want('wire'):      # one sagging length of string; bulbs hang from it in the game
    f = lambda x, y, z: np.sqrt((y - (x * x - 1) * .28) ** 2 / (1 + (x * .56) ** 2) + z * z) - .009
    save(shrink(solid(f, flat('#33406e'), (-1, 1, -.31, .03), 1200, .05, 24, gloss=.1, tilt=0)), 'props/wire.webp', 600)
if want('hills'):      # snowy mountains and the snow field, seen from the road; both repeat from left to right
    def terrain(name, W, H, rows, surface, width):      # front to back; each row fills what is still open above the one before
        im = np.zeros((H, W, 4)); yy = np.arange(H)[:, None]; top = np.full(W, float(H))
        for k in range(rows - 1, -1, -1):
            y, c = surface(k / (rows - 1)); lo = max(0, int(y.min())); hi = min(H, int(np.ceil(top.max())) + 1)
            if lo >= hi: continue
            q = yy[lo:hi]; m = (q >= y[None]) & (q < top[None]); im[lo:hi][m] = np.concatenate([np.broadcast_to(c[None], (hi - lo, W, 3))[m], np.ones((int(m.sum()), 1))], -1); top = np.minimum(top, y)
        save(shrink(im), name, width, 88)
    r = np.random.default_rng(4); L = 7.0      # toy mountains: rounded cones with snow caps, repeating every L
    peaks = [(L * (i + .30 * r.random()) / 8, -.75 - .5 * (i % 2) - .2 * r.random(), .95 + .75 * r.random() + .25 * (i % 2)) for i in range(8)] + [(L * (i + .5 * r.random()) / 9, .1 + .5 * r.random(), .34 + .3 * r.random()) for i in range(9)]
    def ground(x, z):
        h = None
        for px, pz, ph in peaks:
            dx = (x - px + L / 2) % L - L / 2; a = np.arctan2(z - pz, dx); q = np.sqrt(dx * dx + (z - pz) ** 2 + .006); c = ph - q * (1.55 + .10 * np.sin(a * 5 + px * 9) + .06 * np.sin(a * 11 + px)); h = c if h is None else -smin(-h, -c, .07)
        return h
    def col(x, y, z):
        near = None; top = np.zeros(x.shape)
        for px, pz, ph in peaks:
            dx = (x - px + L / 2) % L - L / 2; c = ph - np.sqrt(dx * dx + (z - pz) ** 2) * 1.55; top = np.where((near is None) | (c > (near if near is not None else -9)), ph, top); near = c if near is None else np.maximum(near, c)
        line = top * .56 + .07 * np.sin(x * 23) + .05 * np.sin(x * 41 + z * 17); k = np.clip((y - line) / .03 + .5, 0, 1)[..., None]; low = rgb('#5d6bb2') * (1 - np.clip(y / 1.2, 0, 1)[..., None]) + rgb('#7f8ccb') * np.clip(y / 1.2, 0, 1)[..., None]; return low * (1 - k) + rgb('#f6f7ff') * k
    W, H = 2400, 700; xs = np.linspace(0, L, W, endpoint=False)
    def surface(t):
        z = np.full(W, -2.0 + 2.9 * t); h = ground(xs, z); e = .02; n = norm(np.stack([-(ground(xs + e, z) - ground(xs - e, z)) / (2 * e), np.full(W, .8), -(ground(xs, z + e) - ground(xs, z - e)) / (2 * e)], -1))
        l = np.clip((n @ KEY + .35) / 1.35, 0, 1)[:, None]; sky = .5 + .5 * n[:, 1:2]; b = col(xs, h, z) ** 2.2 * (np.array([1, .93, .84]) * 1.0 * l + np.array([.55, .66, 1]) * .42 * sky); c = np.clip(b, 0, 1) ** (1 / 2.2)
        far = .10 + .34 * (1 - t) + .18 * np.clip(1 - h / .8, 0, 1)[:, None]; c = c * (1 - far) + rgb('#b9a0d0') * far; return H * (.86 + .14 * t) - h * 330, c
    terrain('scene/mountains.webp', W, H, 700, surface, 1200)
    for name, seed, amp in (('scene/snowfield.webp', 21, 26), ('scene/drift.webp', 33, 60)):
        W, H, R = 2400, 720, 700; field = noise(R, W, 5, 4, seed) * .66 + noise(R, W, 11, 8, seed + 1) * .30 + noise(R, W, 26, 20, seed + 2) * .04; f4 = noise(R, W, 1200, 350, seed + 3)
        def surface(t):
            z = int(t * (R - 1)); h = field[z] * amp * (1 + 1.6 * t); dx = (np.roll(h, -3) - np.roll(h, 3)) / 6; dz = field[min(R - 1, z + 6)] - field[max(0, z - 6)]; l = np.clip(.78 - dx * 2.4 + dz * 2.2 + (f4[z] - .5) * .05 - .34 * t, 0, 1)[:, None]
            return 30 + amp + (H - 30 - amp) * t ** 1.25 + amp - h, rgb('#a3b4e6') * (1 - l) + rgb('#fbfcff') * l
        terrain(name, W, H, R, surface, 1200)
if want('aurora'):
    W, H = 1200, 460; x = np.arange(W) / W; y = np.arange(H)[:, None] / H; im = np.zeros((H, W, 4)); acc = np.zeros((H, W, 3))
    for k, (c0, c1, s) in enumerate((('#43f0b4', '#7a5cff', 3), ('#7bffc9', '#c05cff', 4))):
        low = .80 - .16 * k + .10 * np.sin(2 * np.pi * (x * 2 + .3 * k)) + .04 * np.sin(2 * np.pi * (x * 5 + .7 * k)); rays = .35 + .65 * (noise(1, W, 150, 1, 40 + s)[0] * .6 + noise(1, W, 46, 1, 50 + s)[0] * .7) ** 1.5; patch = np.clip(noise(1, W, 6, 1, 60 + s)[0] * 1.7 - .35, 0, 1); up = (low[None] - y) / (.42 + .25 * rays[None])
        v = np.where(up > 0, np.exp(-up * 2.6) * np.clip(1 - up, 0, 1), np.exp(up * 34)) * rays * patch; m = np.clip(up, 0, 1)[..., None]; acc += v[..., None] * (rgb(c0) * (1 - m) + rgb(c1) * m) * (1 if k == 0 else .7)
    al = np.clip(acc.max(-1), 0, 1); edge = np.clip(np.minimum(y, 1 - y) * 8, 0, 1) * np.clip(np.minimum(x, 1 - x) * 7, 0, 1)[None]; im[..., :3] = acc / np.maximum(al, 1e-4)[..., None]; im[..., 3] = al * edge; save(im, 'sky/aurora.webp', 900, 84)
if want('light'):      # soft light, a soft shadow and a twinkle
    y, x = np.mgrid[-1:1:128j, -1:1:128j]; r = np.hypot(x, y); one = np.ones((128, 128, 1))
    a = np.clip(1 - r, 0, 1) ** 2.2 * .55 + np.exp(-(r / .26) ** 2) * .5; a *= np.clip((1 - r) * 6, 0, 1); save(np.dstack([one * rgb('#ffffff'), np.clip(a, 0, 1)]), 'props/halo.webp', q=95)
    a = np.clip(1 - r, 0, 1) ** .9 * .5; save(np.dstack([one * rgb('#32407f'), a])[::4], 'props/shadow.webp', q=95)
    a = np.exp(-(np.abs(x * y) * 90)) * np.clip(1 - r, 0, 1) ** 1.4 + np.exp(-(r / .13) ** 2); save(np.dstack([one * rgb('#fffdf2'), np.clip(a, 0, 1)]), 'props/twinkle.webp', 64, 95)
if want('bar'):      # a rounded rod: the drag guide, the loading bar and the "too far" line
    f = lambda x, y, z: np.sqrt(np.maximum(np.abs(x) - 1.25, 0) ** 2 + y * y + z * z) - .3
    for n, c in (('white', '#eef2ff'), ('red', '#e8343a'), ('gold', '#ffc83a')): save(shrink(solid(f, flat(c), (-1.6, 1.6, -.34, .34), 480, .4, 50, gloss=.35, tilt=0, soft=.35)), f'props/bar-{n}.webp', 160)
if want('print'):      # a paw print pressed into snow
    y, x = np.mgrid[-1:1:192j, -1:1:192j]; pads = [(0, .34, .46, .36), (-.58, -.16, .2, .24), (-.21, -.5, .2, .25), (.21, -.5, .2, .25), (.58, -.16, .2, .24)]; d = np.zeros(x.shape)
    for px, py, rx, ry in pads: q = np.sqrt(((x - px) / rx) ** 2 + ((y - py) / ry) ** 2); d = np.maximum(d, 1 / (1 + np.exp((q - .86) * 16)))
    gy, gx = np.gradient(d); l = np.clip(.42 + (gy * 7 + gx * 4), 0, 1)[..., None]; save(np.dstack([rgb('#6f85c6') * (1 - l) + rgb('#ffffff') * l, np.clip(d * .62 + (np.hypot(gx, gy) * 7) * .5, 0, .9)]), 'props/pawprint.webp', 96, 95)
