#!/usr/bin/env python3
"""Cut the VARCO takes for "One More Layer" (Verse8 × VARCO jam edition only).

VARCO Sound audio may not be used commercially: this script and everything it writes stay in
christmas-jam-only/. It reads the untouched takes in ../VARCO/ and ../VARCO/v2/ and writes
tower/sfx/*.mp3 (mono, 48 kHz). Every sample in the output comes from a VARCO take; nothing is
synthesised. Needs Python 3, NumPy and ffmpeg.
"""
import hashlib, subprocess, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
VARCO = HERE.parent / 'VARCO'
OUT = HERE / 'sfx'
SR = 48000

# id: list of layers (source id, take, start s, length s, fade-out s, level dB, delay s)
CUTS = {
    'S01': [('S01', 1, .05, 1.30, .50, 0, 0)],                    # start: shop bell
    'S02': 'game', 'S03': 'game', 'S04': 'game', 'S05': 'game', 'S06': 'game', 'S07': 'game', 'S08': 'game', 'S10': 'game',
    'S11': 'game', 'S12': 'game', 'S13': 'game', 'S14': 'game', 'S15': 'game',      # paws on snow and stone
    'S16': 'game', 'S17': 'game',                                 # the kitten
    'S18': [('S18', 2, .05, .30, .12, 0, 0)],                     # milk loaf
    'S19': [('S19', 2, .05, .50, .15, 0, 0)],                     # cheese loaf
    'S20': [('S20', 2, 2.98, .30, .10, 0, 0)],                    # berry loaf
    'S21': [('S21', 2, 4.56, .32, .14, 0, 0)],                    # honey loaf
    'S22': [('S22', 2, .05, .34, .14, 0, 0)],                     # apple loaf
    'S23': [('S36', 1, .285, .62, .42, 0, 0), ('S23', 2, 2.68, .32, .12, -9, .02)],   # perfect: one celesta note and a crystal; the game climbs the scale
    'S24': [('S24', 1, 1.49, 1.05, .45, 0, 0)],                   # combo and ice: glass chimes
    'S25': [('S25', 2, .05, .75, .30, 0, 0)],                     # one more: the oven opens
    'S26': [('S26', 2, .05, .24, .12, 0, 0)],                     # the soft weight under every landing
    'S29': [('S29', 2, 2.66, .60, .25, 0, 0)],                    # danger: iron door
    'S31': [('S31', 1, .19, 1.50, .90, 0, 0)],                    # a customer rings
    'S32': [('S32', 2, .55, 1.75, .60, 0, 0)],                    # fever
    'S33': [('S33', 2, .04, .36, .15, 0, 0), ('S31', 1, .19, .90, .60, -4, .09)],     # save: a bounce, then a bell
    'S34': [('S34', 1, 1.645, .25, .06, 0, 0)],                    # cookie
    'S35': [('S35', 1, .04, 1.55, .50, 0, 0)],                    # snow cake: three falling notes
    'S36': [('S36', 1, .02, 2.30, 1.20, 0, 0)],                   # tree loaf and sky milestones
    'S37': [('S37', 1, .15, 1.00, .30, 0, 0)],                    # santa cake
    'S38': [('S38', 1, 3.32, .80, .30, 0, 0)],                    # yule log
    'S39': [('S39', 1, .05, 1.20, .40, 0, 0)],                    # wreath
    'S40': [('S40', 1, .50, .80, .30, 0, 0)],
    'S41': [('S41', 1, .04, .42, .15, 0, 0)],
    'S42': [('S42', 1, 6.67, .26, .06, 0, 0)],
    'S43': [('S43', 1, .04, .95, .40, 0, 0)],
    'S44': [('S44', 1, 3.66, .33, .06, 0, 0)],
    'S45': [('S45', 2, .96, .30, .15, 0, 0), ('S32', 2, 1.19, .90, .55, -5, .06)],    # tutorial step: a stamp and a ding
    'S46': [('S46', 1, .10, .95, .30, 0, 0)],                     # at the door
    'S47': [('S47', 2, 1.34, .16, .06, -3, 0), ('S01', 1, .055, .55, .40, 0, .01)],   # one bulb lights
    'S48': [('S48', 1, .04, 4.25, .80, 0, 0)],                    # delivered
    'S49': [('S36', 1, .02, 2.40, 1.20, 0, 0), ('S48', 1, 3.05, 1.30, .60, -2, 1.35)],  # the day is done
    'S50G': [('S50', 1, .15, 2.50, .90, 0, 0)],                   # a gust: the one swell in the winter take
}
# Beds: 16 s textures laid from overlapping pieces of the steady part of one take, closed into a circle.
BEDS = {'S50': ('S50', 1, 2.6, 6.45, 140), 'S30': ('S30', 1, .1, 5.9, 180)}
DENOISE = {'S20': 1.2, 'S24': 1.2, 'S33': 1.4, 'S40': 1.0, 'S44': 1.4, 'S46': 1.4, 'S21': 1.0, 'S18': 1.2, 'S45': 1.0}
TARGET, PEAK = -19.0, -1.0


def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def take(sid, n):
    return next((VARCO / 'v2' if n == 2 else VARCO).glob(sid + '_*.ogg'))


def spectral(x, fn, n=1024, h=256):
    win = np.hanning(n); pad = np.concatenate([np.zeros(n), x, np.zeros(n)]); out = np.zeros(len(pad)); norm = np.zeros(len(pad))
    for i in range(0, len(pad) - n, h):
        out[i:i + n] += np.fft.irfft(fn(np.fft.rfft(pad[i:i + n] * win)), n) * win; norm[i:i + n] += win ** 2
    return (out / np.maximum(norm, 1e-6))[n:n + len(x)]


def denoise(x, whole, strength):
    n, h = 1024, 512; win = np.hanning(n)
    F = np.abs([np.fft.rfft(whole[i:i + n] * win) for i in range(0, len(whole) - n, h)]); p = (F ** 2).sum(1)
    floor = F[p <= np.percentile(p, 12)].mean(0)
    return spectral(x, lambda f: f * np.clip(1 - strength * floor / (np.abs(f) + 1e-12), .06, 1))


def highpass(x, hz):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / np.sqrt(1 + (hz / np.maximum(fr, 1)) ** 6), len(x))


def active(x):
    w = SR // 50; fr = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)); loud = fr[fr > fr.max() * 10 ** (-16 / 20)]; return np.sqrt((loud ** 2).mean())


def level(x, target=TARGET):
    x = x * 10 ** (target / 20) / active(x); top = 10 ** (PEAK / 20); knee = top * .6; a = np.abs(x)
    return np.where(a > knee, np.sign(x) * (knee + (top - knee) * np.tanh((a - knee) / (top - knee))), x)      # rounds a stray peak instead of clipping it


def layer(src, n, start, length, fade, _db, _d):
    whole = decode(take(src, n)); x = whole[int(start * SR):int((start + length) * SR)].copy()
    if src in DENOISE: x = denoise(x, whole, DENOISE[src])
    x -= x.mean(); a = int(.003 * SR); x[:a] *= np.linspace(0, 1, a); f = min(int(fade * SR), len(x)); x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return x / active(x)


def bed(src, n, a, b, hz, seconds=16):
    x = highpass(decode(take(src, n)), hz)[int(a * SR):int(b * SR)]; size = seconds * SR; out = np.zeros(size); rng = np.random.default_rng(26); g = int(2.4 * SR); hop = g // 2; win = np.sin(np.linspace(0, np.pi, g))
    for k in range(int(np.ceil(size / hop))):
        i = int(rng.integers(0, len(x) - g)); p = x[i:i + g]; p = p[::-1] if k % 2 else p
        p = p / np.sqrt((p ** 2).mean()) * win; out[(k * hop + np.arange(g)) % size] += p
    return level(out, -23)


def save(sid, x):
    p = OUT / (sid + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', '-fflags', '+bitexact', str(p)],
                   input=x.astype(np.float32).tobytes(), check=True)
    return p


OUT.mkdir(exist_ok=True); rows = ['id\tlayers\tseconds\tmp3_sha256']
for sid, cut in CUTS.items():
    if cut == 'game': x = decode(next((VARCO / 'game').glob(sid + '_*.mp3'))); x = level(x); note = 'VARCO/game'
    else:
        parts = [(layer(*l) * 10 ** (l[5] / 20), int(l[6] * SR)) for l in cut]; x = np.zeros(max(len(p) + d for p, d in parts))
        for p, d in parts: x[d:d + len(p)] += p
        x = level(x); note = ' + '.join(f'{l[0]} v{l[1]} {l[2]}s' for l in cut)
    p = save(sid, x); rows.append(f'{sid}\t{note}\t{len(x) / SR:.2f}\t{hashlib.sha256(p.read_bytes()).hexdigest()}')
for sid, b in BEDS.items():
    x = bed(*b); p = save(sid, x); rows.append(f'{sid}\t{b[0]} v{b[1]} {b[2]}-{b[3]}s bed\t{len(x) / SR:.2f}\t{hashlib.sha256(p.read_bytes()).hexdigest()}')
(HERE / 'sfx.tsv').write_text('\n'.join(rows) + '\n')
print(len(rows) - 1, 'sounds')
