"""Mix: voice (out/voice/<id>.wav) + score (out/music.wav) + foley -> out/mix.wav (48 kHz stereo).
The music ducks by 11 dB under the voice. The voice of each line starts at its 'line' event.
Run with the library venv: python mix.py   (LIB must point to lemo-opuscar)
"""
import os, sys, json, numpy as np, soundfile as sf
from math import gcd
from scipy.signal import resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')))
from core.audio.sfx import SR, bp, noise, t_, compress, limit, add, whoosh, thump, ding, pop, clack

EVJ = json.load(open(os.path.join(HERE, 'events.json'), encoding='utf-8'))
EV, DUR = EVJ['ev'], EVJ['dur']
N = int(round(DUR * SR))
db = lambda x: 10 ** (x / 20)


def scratch(d=0.5, v=1.0):
    """Pencil on paper: band-passed noise in short strokes."""
    t = t_(d)
    return bp(noise(d), 1800, 6500) * np.abs(np.sin(2 * np.pi * 6 * t)) ** 1.5 * np.minimum(1, (d - t) / 0.05) * v


# ---------- voice ----------
vox = np.zeros((N, 2), np.float32)
vmask = np.zeros(N, np.float32)
for e in EV:
    if e['type'] != 'line': continue
    p = os.path.join(HERE, 'out', 'voice', e['id'] + '.wav')
    if not os.path.exists(p):
        print('missing voice', p); continue
    y, sr = sf.read(p, dtype='float32')
    if y.ndim > 1: y = y.mean(1)
    if sr != SR: g = gcd(sr, SR); y = resample_poly(y, SR // g, sr // g).astype(np.float32)
    y = compress(y / np.abs(y).max() * 0.8, thr=0.2, ratio=3.0)
    add(vox, y / np.abs(y).max() * 0.9, e['t'])
    a = int(e['t'] * SR); vmask[a:a + len(y)] = 1

# Smooth the voice mask (60 ms in, 250 ms out) so the duck does not pump.
k_in, k_out = int(0.06 * SR), int(0.25 * SR)
c = np.concatenate([[0.0], np.cumsum(vmask, dtype=np.float64)])            # running sums: fast box averages
i = np.arange(N)
duck = (c[i + 1] - c[np.maximum(i + 1 - k_out, 0)]) / k_out                 # slow release after the voice
duck = np.maximum(duck, (c[np.minimum(i + k_in, N)] - c[i]) / k_in)        # fast attack, starts just before the voice
duck = np.clip(duck, 0, 1)

# ---------- music ----------
music, sr = sf.read(os.path.join(HERE, 'out', 'music.wav'), dtype='float32')
assert sr == SR, 'music.wav must be 48 kHz'
music = music[:N] if len(music) >= N else np.pad(music, ((0, N - len(music)), (0, 0)))
music *= (1 - duck * (1 - db(-11)))[:, None]

# ---------- foley ----------
fol = np.zeros((N, 2), np.float32)
SOUND = {'whoosh': lambda: whoosh(0.5, 0.25), 'thump': lambda: thump(0.5), 'ding': lambda: ding(0.25),
         'pop': lambda: pop(0.3), 'clack': lambda: clack(1.0, 0.3), 'scratch': lambda: scratch(0.5, 0.08)}
for e in EV:
    if e['type'] in SOUND: add(fol, SOUND[e['type']](), e['t'], 1.0, 0.1)

# ---------- master ----------
mix = vox + music + fol * db(-4)
mix = np.stack([limit(mix[:, c], ceil=db(-1)) for c in range(2)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', round(DUR, 2), 's, peak', round(20 * np.log10(np.abs(mix).max() + 1e-12), 2), 'dBFS')
