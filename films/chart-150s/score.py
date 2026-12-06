"""Quiet sonification score: events.json -> out/music.wav (48 kHz stereo).
Each data value becomes a note. Deaths per quarter 214 to 745 map to a C major pentatonic over two octaves.
Run: python score.py   (needs events.json from core/render/events.mjs)
"""
import os, json, numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
EVJ = json.load(open(os.path.join(HERE, 'events.json'), encoding='utf-8'))
EV, DUR = EVJ['ev'], EVJ['dur']
N = int(round(DUR * SR))
music = np.zeros((N, 2), np.float32)

PENTA = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72]       # C3 to C5, two octaves


def pitch(v, lo=214, hi=745):
    """A value to a MIDI note on the pentatonic ladder (low value = low note)."""
    k = (min(max(v, lo), hi) - lo) / (hi - lo)
    return PENTA[int(round(k * (len(PENTA) - 1)))]


def hz(m): return 440 * 2 ** ((m - 69) / 12)


def bell(m, d=1.2, v=1.0):
    """A soft bell: a sine and a quiet octave, slow decay."""
    t = np.arange(int(d * SR)) / SR
    f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return (x * np.exp(-t / (d / 3)) * np.minimum(1, t / 0.005) * v).astype(np.float32)


def pad(ms, d, v=1.0):
    """A held soft chord with a slow fade in and out."""
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2 * np.pi * hz(m) * t) for m in ms) / len(ms)
    env = np.minimum(1, t / 1.5) * np.clip((d - t) / 1.5, 0, 1)
    return (x * env * v).astype(np.float32)


def put(x, at, gain, pan=0.0):
    i = int(round(at * SR))
    if i >= N: return
    n = min(len(x), N - i)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    music[i:i + n, 0] += x[:n] * gain * l
    music[i:i + n, 1] += x[:n] * gain * r


for e in EV:
    ty, t = e['type'], e['t']
    if ty == 'dot':
        put(bell(pitch(e['v']), 1.0), t, 0.10 if e.get('soft') else 0.16, -0.4 + 0.8 * e['i'] / 40)
    elif ty == 'ghost':                                    # the model guess: a long, very quiet note
        put(pad([pitch(e['v']) + 12], e['d'] + 1.5), t, 0.05, 0.3)
    elif ty == 'thump':                                    # the two real quarters that broke the guess
        put(bell(pitch(e['v']) - 12, 2.0), t, 0.22)
    elif ty == 'month':                                    # tranquilizer share, 0 to 80% on the same ladder
        put(bell(pitch(e['v'], 0, 80) + 12, 0.6), t, 0.10 if e['hi'] else 0.05, 0.2)
    elif ty == 'fent':                                     # fentanyl amount, 0 to 5% of a sample
        put(bell(pitch(e['v'], 0, 5) + 12, 0.6), t, 0.05, -0.2)
    elif ty == 'slope':
        put(bell(pitch(e['v']), 1.4), t, 0.12)
    elif ty == 'held':                                     # the forecast, 389 a quarter, held to the end
        put(pad([pitch(e['v']), pitch(e['v']) + 7], e['t1'] - t), t, 0.06)
    elif ty == 'chord':                                    # the 80% and 95% bands: the chord gets wider
        root = pitch(389)
        put(pad([root - 12, root + 12 * e['w']], 12.0), t, 0.04)
    elif ty == 'cell':                                     # the empty next dot: one high note, no answer
        put(bell(PENTA[-1] + 12, 3.0), t, 0.08, 0.3)

# A soft bed from the last fentanyl note to the held forecast, so the gaps around L14 to L17 are not silent.
# Chords C and Am take turns, 8 s each, and overlap by 1.5 s so the fades join.
b0 = max(e['t'] for e in EV if e['type'] == 'fent') + 0.5
b1 = next(e['t'] for e in EV if e['type'] == 'held') + 1.5
for j, at in enumerate(np.arange(b0, b1 - 1.5, 6.5)):
    put(pad([48, 55, 64] if j % 2 == 0 else [45, 57, 64], min(8.0, b1 - at)), at, 0.05)

# The hush and the caveat are quiet places: the score drops to 20% there.
gain = np.ones(N, np.float32)
for e in EV:
    if e['type'] in ('hush', 'quiet'):
        a, b = int(e['t'] * SR), int(e['t1'] * SR)
        gain[a:b] = 0.2
k = int(0.3 * SR)                                          # 0.3 s ramps, so the drops do not click
gain = uniform_filter1d(gain, k).astype(np.float32)
music *= gain[:, None]

pk = np.abs(music).max()
assert pk > 0, 'no notes: is events.json empty?'
music = music / pk * 10 ** (-12 / 20)                      # peak at -12 dBFS: the score stays under the voice
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'music.wav'), music, SR)
print('music.wav', round(DUR, 2), 's,', len(EV), 'events')
