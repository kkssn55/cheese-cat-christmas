#!/usr/bin/env python3
"""Build the Christmas game jam edition with VARCO Sound.

VARCO Sound audio may not be used commercially. This script writes only
christmas-jam-only/index.html and christmas-jam-only/VARCO/game/. It reads the
default edition (../index.html) and never changes it or the ElevenLabs audio.

Each VARCO clip is cut to the length the game already plays for that S number
(after the old runtime trims), starts at its first audible sample, fades out,
and matches the loudness of the ElevenLabs take it replaces. The game's
per-clip ElevenLabs trims are then switched off in the jam edition only.

Needs Python 3, NumPy and ffmpeg. Run from anywhere:
    python3 christmas-jam-only/build.py
"""
import base64, hashlib, json, re, subprocess
from pathlib import Path
import numpy as np

JAM = Path(__file__).resolve().parent
ROOT = JAM.parent
VARCO = JAM / 'VARCO'
GAME = VARCO / 'game'
ELEVEN = JAM / 'ElevenLabs'
SR = 48000


def decode(path, sr=SR, channels=1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', str(channels), '-ar', str(sr), '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).copy()


def encode(samples, path, sr, bitrate):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', str(samples.shape[1]), '-ar', str(sr), '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', bitrate, str(path)], input=samples.astype(np.float32).tobytes(), check=True)


def active_rms(x):
    mono = np.abs(x).mean(axis=1)
    win = max(1, int(.01 * SR))
    frames = mono[:len(mono) // win * win].reshape(-1, win)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    loud = rms[rms > rms.max() * 10 ** (-30 / 20)] if rms.size and rms.max() > 0 else rms
    return float(np.sqrt((loud ** 2).mean())) if loud.size else 0.0


def parse_js_object(text):
    text = re.sub(r'(?<![\d])\.(\d)', r'0.\1', text)
    return json.loads(re.sub(r'([{,])(\w+):', r'\1"\2":', text))


def strongest(x, frames):
    """Start of the loudest stretch of the take, backed up to its attack."""
    hop = SR // 400
    level = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(axis=1))
    span = max(1, frames // hop)
    energy = np.convolve(level ** 2, np.ones(span), 'valid')
    best = int(np.argmax(energy))
    peak = best + int(np.argmax(level[best:best + span]))
    quiet = level[peak] * 10 ** (-30 / 20)
    start = peak
    while start > 0 and level[start - 1] > quiet and peak - start < 400:
        start -= 1
    return max(0, start * hop - int(.004 * SR))


def chroma(mono, sr):
    """Pitch-class profile every 0.1 s, for matching chords across the seam."""
    n, hop = 8192, sr // 10
    freqs = np.fft.rfftfreq(n, 1 / sr)
    ok = (freqs > 80) & (freqs < 4000)
    pc = (np.round(12 * np.log2(freqs[ok] / 440)) % 12).astype(int)
    win, out = np.hanning(n), []
    for i in range(0, len(mono) - n, hop):
        c = np.bincount(pc, np.abs(np.fft.rfft(mono[i:i + n] * win))[ok], 12)
        out.append(c / (np.linalg.norm(c) + 1e-9))
    return np.array(out)


def loop_length(x, sr, target, spread, limit):
    """Loop length near target whose seam matches the beat and the chords."""
    mono = x.mean(axis=1)
    hop = sr // 100
    env = np.sqrt((mono[:len(mono) // hop * hop].reshape(-1, hop) ** 2).mean(axis=1))
    env = np.diff(env, prepend=env[0]).clip(0)
    chords = chroma(mono, sr)
    a = env[20:1020] - env[20:1020].mean()
    best, best_lag = -9, int(target * 100)
    for lag in range(int((target - spread) * 100), int(min(target + spread, limit) * 100)):
        b = env[20 + lag:1020 + lag]
        k = lag // 10
        if len(b) < 1000 or k + 80 > len(chords):
            break
        b = b - b.mean()
        beat = float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
        harmony = float((chords[:80] * chords[k:k + 80]).sum(axis=1).mean())
        if beat + harmony > best:
            best, best_lag = beat + harmony, lag
    # Refine to the sample on the waveform itself.
    base = best_lag * hop
    ref = mono[int(.2 * sr):int(.2 * sr) + sr // 5]
    shifts = range(-hop, hop + 1)
    score = [float((ref * mono[int(.2 * sr) + base + d:int(.2 * sr) + base + d + len(ref)]).sum()) for d in shifts]
    return (base + shifts[int(np.argmax(score))]) / sr, best


source = (ROOT / 'index.html').read_text(encoding='utf-8')
take = [float(v) for v in re.search(r'const takeSeconds=\[([^\]]+)\]', source)[1].split(',')]
notes_text = re.search(r'const mixNotes=\{(.*?)\n\};', source, re.S)[1]
notes = {int(k): parse_js_object(v) for k, v in re.findall(r'(\d+):(\{[^}]*\})', notes_text)}
items = {i['id']: i for i in json.loads((JAM / 'sfx_items.json').read_text(encoding='utf-8'))}
GAME.mkdir(exist_ok=True)
played, log = {}, []
# Second takes (2026-12-18, prompts-v2.json) replace the first ones where present.
V2 = VARCO / 'v2'
# Second takes not used: S27's came back at -47 dB peak, mostly noise once raised.
KEEP_FIRST = {'S27_remove_mix'}
def take_path(stem):
    return (V2 if (V2 / (stem + '.ogg')).exists() and stem not in KEEP_FIRST else VARCO) / (stem + '.ogg')
# Volume changes after listening (dB, applied on top of the ElevenLabs match).
# 2026-12-18, 냥펭 on compare.html: S18 too loud, S11 too quiet (first takes).
EAR_DB = {'S18': -5, 'S11': 5}
STEPS = {11, 12, 13, 14, 15}           # walking contacts, every 0.26 s at full speed
CLICKS = {2, 3, 8, 10}                 # button, back, page, blocked
# Jam-only playing lengths. A click must stop before the next tap; every step
# lasts the same and ends well inside the shortest stride.
LENGTH = {2: .16, **{n: .16 for n in STEPS}}


def cleanest(x, frames):
    """Onset of the event that stands out most from the take's own background."""
    hop = SR // 400
    level = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(axis=1)) + 1e-9
    span = max(1, frames // hop)
    top = level.max()
    best, best_score = None, -1
    for i in range(16, len(level) - 2):
        if level[i] < top * 10 ** (-14 / 20) or level[i] < 4 * level[i - 16:i].min() or level[i - 1] >= level[i] * .5:
            continue
        before = np.median(level[max(0, i - 24):i - 2])
        after = level[i + span:i + span + 8].mean() if i + span + 8 < len(level) else before
        score = level[i:i + span].max() / max(before, after)
        if score > best_score:
            best, best_score = i, score
    if best is None:
        return strongest(x, frames)
    return max(0, best * hop - int(.006 * SR))


def denoise(clip, take, strength=1.6):
    """Spectral gate against the quietest tenth of the whole take."""
    n, h = 512, 128
    win = np.hanning(n)
    def frames(x):
        x = np.concatenate([np.zeros(n), x, np.zeros(n)])
        return np.array([np.fft.rfft(x[i:i + n] * win) for i in range(0, len(x) - n, h)]), len(x)
    T, _ = frames(take)
    power = (np.abs(T) ** 2).sum(axis=1)
    noise = np.abs(T[power <= np.percentile(power, 10)]).mean(axis=0)
    F, size = frames(clip)
    mag = np.abs(F)
    gain = np.clip(1 - strength * noise / (mag + 1e-12), .08, 1)
    out = np.zeros(size)
    norm = np.zeros(size)
    for k, i in enumerate(range(0, size - n, h)):
        out[i:i + n] += np.fft.irfft(F[k] * gain[k], n) * win
        norm[i:i + n] += win ** 2
    out = out / np.maximum(norm, 1e-6)
    return out[n:n + len(clip)].astype(np.float32)


def soften(clip):
    """Take the hiss off a paw: a gentle shelf above 6 kHz."""
    spec = np.fft.rfft(clip)
    f = np.fft.rfftfreq(len(clip), 1 / SR)
    spec *= 1 / np.sqrt(1 + (f / 7000) ** 4)
    return np.fft.irfft(spec, len(clip)).astype(np.float32)


targets = {}
for n in range(1, 50):
    sid = 'S%02d' % n
    stem = items[sid]['file'].rsplit('.', 1)[0]
    note = notes.get(n, {})
    start, end, speed = note.get('from', 0), note.get('to', take[n]), note.get('speed', 1)
    # Loudness of the ElevenLabs take as the game played it.
    el = decode(ELEVEN / (stem + '.mp3'))
    seg = el[int(start * SR):int(end * SR)]
    if speed != 1:
        idx = np.arange(0, len(seg) - 1, speed)
        seg = np.interp(idx, np.arange(len(seg)), seg[:, 0])[:, None]
    targets[n] = active_rms(seg) * 10 ** (note.get('db', 0) / 20)
# One level for every step, so a walk never limps.
step_level = float(np.exp(np.mean([np.log(targets[n]) for n in STEPS])))
sources = {}

for n in range(1, 50):
    sid = 'S%02d' % n
    stem = items[sid]['file'].rsplit('.', 1)[0]
    note = notes.get(n, {})
    start, end, speed = note.get('from', 0), note.get('to', take[n]), note.get('speed', 1)
    length = LENGTH.get(n, (end - start) / speed)
    src = take_path(stem)
    second = src.parent == V2
    sources[sid] = 'v2' if second else 'v1'
    target = step_level if n in STEPS else targets[n]
    va = decode(src)
    frames = int(round(length * SR))
    onset = cleanest(va[:, 0], frames) if (n in STEPS or n in CLICKS) else strongest(va[:, 0], frames)
    clip = va[onset:onset + frames]
    if len(clip) < frames:
        clip = np.vstack([clip, np.zeros((frames - len(clip), 1), np.float32)])
    if n in STEPS or n in CLICKS:
        clip = denoise(clip[:, 0], va[:, 0])[:, None]
    if n in STEPS:
        clip = soften(clip[:, 0])[:, None]
    ear = EAR_DB.get(sid, 0) if not second else 0
    gain = target / max(active_rms(clip), 1e-9) * 10 ** (ear / 20)
    clip = clip * gain
    peak = np.abs(clip).max()
    if peak > .89:
        clip *= .89 / peak
    fade_in = int((.005 if n in STEPS or n in CLICKS else .002) * SR)
    fade_out = int((length * .45 if n in STEPS or n in CLICKS else min(.15, length * .3)) * SR)
    clip[:fade_in, 0] *= np.linspace(0, 1, fade_in)
    clip[-fade_out:, 0] *= np.linspace(1, 0, fade_out) ** 1.5
    encode(clip, GAME / (stem + '.mp3'), SR, '96k')
    played[n] = round(length, 6)
    log.append((sid, round(onset / SR, 3), round(length, 3), round(20 * np.log10(gain), 1)))

# S50: a seamless outdoor loop. The game takes 0.2 s of lead-in, the loop
# body and a short continuation for its 0.09 s splice.
WIND = 6.0
el = decode(ELEVEN / 'S50_village_winter.mp3') * 10 ** (-24 / 20)
va = decode(take_path("S50_village_winter"), channels=2)
sources['S50'] = 'v2' if take_path("S50_village_winter").parent == V2 else 'v1'
body = va[int(.1 * SR):int((.1 + .2 + WIND + .2) * SR)]
body *= active_rms(el) / max(active_rms(body), 1e-9)
fade = int(.05 * SR)
body[:fade] *= np.linspace(0, 1, fade)[:, None]
encode(body, GAME / 'S50_village_winter.mp3', SR, '128k')
log.append(('S50', .1, WIND, None))

# Background music: long loops with a 3 s premixed crossfade, so the
# game's own 0.09 s splice lands inside matching music.
BSR = 44100
songs = {}
for name, stem, loop in (('main', 'BGM_main_christmas_bakery', 120.0), ('festival', 'BGM_festival_christmas_bakery', 100.0)):
    el = decode(ELEVEN / (stem + '.mp3'), BSR, 2)
    va = decode(VARCO / (stem + '.ogg'), BSR, 2)
    total = len(va) / BSR
    loop, match = loop_length(va, BSR, loop, 25, total - 8)
    head, cross = int(.2 * BSR), int(3 * BSR)
    frames = int(loop * BSR)
    start = 0
    out = va[start:start + head + frames + int(.2 * BSR)].copy()
    tail = va[start + head + frames:start + head + frames + cross]
    w = np.linspace(0, 1, len(tail))[:, None]
    out[head:head + len(tail)] = out[head:head + len(tail)] * w + tail * (1 - w)
    out *= active_rms(el) / max(active_rms(out[head:head + frames]), 1e-9)
    peak = np.abs(out).max()
    if peak > .95:
        out *= .95 / peak
    encode(out, GAME / (stem + '.mp3'), BSR, '128k')
    # What the game plays around the seam (its own 0.09 s splice included):
    # the last 6 s of the loop and then the first 6 s again.
    body = out[head:head + frames].copy()
    blend = int(.09 * BSR)
    w = (.5 - .5 * np.cos(np.pi * np.arange(blend) / blend))[:, None]
    body[:blend] = w * body[:blend] + (1 - w) * out[head + frames:head + frames + blend]
    encode(np.vstack([body[-6 * BSR:], body[:6 * BSR]]), GAME / ('seam_' + name + '.mp3'), BSR, '128k')
    songs[name] = round(loop, 3)
    log.append((stem, 0, round(loop, 4), round(match, 3)))

# Write the jam edition.
html = source
originals = {**{'S%02d' % n: items['S%02d' % n]['file'].rsplit('.', 1)[0] for n in range(1, 51)},
             'BGM_main': 'BGM_main_christmas_bakery', 'BGM_festival': 'BGM_festival_christmas_bakery'}
for sid, stem in originals.items():
    data = base64.b64encode((GAME / (stem + '.mp3')).read_bytes()).decode()
    pattern = re.compile(r'(<script type="audio/mpeg" id="%s") data-original="[^"]*">[\s\S]*?</script>' % sid)
    html, count = pattern.subn(lambda m: m[1] + ' data-original="VARCO/' + ('v2/' if sources.get(sid) == 'v2' else '') + stem + '.ogg" data-jam-only="VARCO Sound">' + data + '</script>', html)
    assert count == 1, sid
new_take = [0] + [played[n] for n in range(1, 50)] + [WIND]
html = re.sub(r'const takeSeconds=\[[^\]]+\];', 'const takeSeconds=[' + ','.join(str(v) for v in new_take) + '];', html, count=1)
html = re.sub(r'const mixNotes=\{.*?\n\};', 'const mixNotes={};', html, count=1, flags=re.S)
html = html.replace('const loop=seamless(ctx,raw,20,48000),gain=10**(-24/20);',
                    'const loop=seamless(ctx,raw,' + str(WIND) + ',48000),gain=1;', 1)
html = html.replace('const songs={main:60,festival:80*60/115};',
                    'const songs={main:' + str(songs['main']) + ',festival:' + str(songs['festival']) + '};', 1)
assert 'gain=1;' in html and 'main:' + str(songs['main']) in html
notice = ('<!-- 크리스마스 게임잼 출품본 · 효과음·환경음 50개와 배경음악 2곡은 VARCO Sound로 만들었습니다. '
          'VARCO Sound 음원은 상업적 이용 금지이며 본게임과 다른 상업 출시작에 재사용하지 않습니다. '
          '기본판은 저장소 루트의 index.html(ElevenLabs)입니다. -->\n')
assert html.count('<head>\n') == 1
html = html.replace('<head>\n', '<head>\n' + notice + '<meta name="audio-license" content="VARCO Sound · 게임잼 전용 · 상업적 이용·본게임 재사용 금지">\n', 1)
(JAM / 'index.html').write_text(html, encoding='utf-8')

with open(VARCO / 'game' / 'build.tsv', 'w', encoding='utf-8') as f:
    f.write('id\ttake\tvarco_start_s\tgame_length_s\tgain_db\tear_db\tmp3_sha256\n')
    for sid, onset, length, gain in log:
        stem = originals.get(sid, sid)
        digest = hashlib.sha256((GAME / (stem + '.mp3')).read_bytes()).hexdigest()
        f.write('%s\t%s\t%s\t%s\t%s\t%s\t%s\n' % (sid, sources.get(sid, 'v1'), onset, length, '' if gain is None else gain, EAR_DB.get(sid, '') if sources.get(sid) != 'v2' else '', digest))
print('jam edition written ·', len(originals), 'clips · loops', WIND, songs)
