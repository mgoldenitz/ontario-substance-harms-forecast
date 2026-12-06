"""FORECAST DESK: quiet score + sound effects + narration -> out/mix.wav (48 kHz stereo; mux.sh sets loudness to -14 LUFS).
Score: A minor, 120 BPM, beat 0 = 1.5 s (the sting comes before the grid). Sparse: pizzicato bass, soft horn pads,
light spiccato. Silences at 69.2 to 69.75 (before "none of these events...") and 102.0 to 102.5 (before the end card).
The end card at 102.5 is an A-major chord (Picardy third).
Run: $LIB/.venv/Scripts/python.exe mix.py (build.sh sets LIB)."""
import json, os, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx as X
import sampler as S

SR = X.SR
EVD = json.load(open(os.path.join(HERE, 'events.json')))
DUR, EV = EVD['dur'], EVD['ev']
N = int(DUR * SR) + SR
music = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32); vo = np.zeros((N, 2), np.float32)
tt = np.arange(N) / SR

BPM, T0 = 120, 1.5
B = 60 / BPM
END = 102.0
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}

# Chord for a bar (2 s each), by section.
def chord(t):
    if t < 8.5: prog = ['Am', 'F', 'C', 'E']        # rundown
    elif t < 31.5: prog = ['Am', 'F', 'C', 'G']     # story 1, the drop
    elif t < 76.5: prog = ['Am', 'Dm', 'F', 'E']    # story 2, the supply
    elif t < 96.25: prog = ['Am', 'F', 'Dm', 'E']   # story 3, the forecast
    else: prog = ['F', 'E']                         # recap
    return prog[int((t - T0) // 2) % len(prog)]

def triad(ch, octv):
    root = ch.rstrip('m'); r = 12 * (octv + 1) + NOTE[root]
    return [r, r + (3 if ch.endswith('m') else 4), r + 7]

SIL = [(69.2, 69.75), (102.0, 102.5)]
def state(t):
    if any(a <= t < b for a, b in SIL) or t >= END: return 'off'
    if t < 8.5: return 'light'
    if t < 31.5: return 'calm'
    if t < 76.5: return 'tense'
    if t < 96.25: return 'sparse'
    return 'calm'

M = []
def ev(t, inst, pitch, dur, vel, pan=0, gain=1.0, **kw): M.append(dict(t=t, inst=inst, pitch=pitch, dur=dur, vel=vel, pan=pan, gain=gain, **kw))
def stab(t, notes, v=.8, d=.35):
    for ins, o, pan, g in [('trumpet_stac', 12, .15, .7), ('horn_stac', 0, -.2, .9), ('trombone_stac', -12, .05, .9)]:
        for n in notes: ev(t, ins, n + o, d, v, pan, g)

# Sting: tremolo rise, brass stab, timpani, glockenspiel.
for i, p in enumerate([57, 60, 64, 69]): ev(i * .02, 'violins_trem', p, .42, .25 + i * .05, (i - 1.5) * .2, .45, attack=.35)
stab(.4, [57, 60, 64], .85, .5)
ev(.4, 'timpani', 'A2', 1, .9, 0, 1.2); ev(.4, 'bass_drum', None, None, .8, 0, 1.0); ev(.4, 'crash', None, None, .6, .1, .6)
for i, p in enumerate([81, 88, 84, 93]): ev(.82 + i * .1, 'glockenspiel', p, .6, .5, .3 - i * .2, .6)

# The bed, bar by bar.
nbars = int((END - T0) / 2) + 1
for bar in range(nbars):
    tb = T0 + bar * 2
    ch = chord(tb); tri = triad(ch, 3)
    for k in range(4):  # pizzicato bass on beats 1 and 3
        t = tb + k * B; st = state(t)
        if st == 'off' or k % 2: continue
        ev(t, 'contrabass_pizz', tri[0] - 12, .4, .6 if k == 0 else .45, -.1, .8)
        if st == 'sparse' and k == 2: ev(t, 'cellos_pizz', tri[1], .4, .4, .2, .45)
    st0 = state(tb + .6)
    if st0 in ('calm', 'light', 'sparse'):  # soft horn pad
        ev(tb, 'horn', tri[1], 2.0, .24, -.25, .4, attack=.35); ev(tb, 'horn', tri[2], 2.0, .22, .25, .35, attack=.35)
    if st0 == 'tense':  # low tremolo strings instead of horns
        ev(tb, 'violins_trem', tri[0] + 12, 2.0, .22, -.2, .35, attack=.3); ev(tb, 'violins_trem', tri[2], 2.0, .2, .2, .3, attack=.3)
    if st0 in ('light', 'sparse'):  # light spiccato quarters
        pat = [tri[0] + 12, tri[2] + 12, tri[1] + 12, tri[2] + 12]
        for k in range(4):
            t = tb + k * B
            if state(t) != 'off': ev(t, 'violins_spic', pat[k], .2, .3, .25, .45)
    if st0 == 'tense' and bar % 2 == 0: ev(tb, 'bass_drum', None, None, .3, 0, .5)

# Hold under the "cause not shown" stamp: cellos and contrabass on A.
ev(74.5, 'cellos', 45, 2.0, .35, -.1, .5, attack=.3, release=.5); ev(74.5, 'contrabass', 33, 2.0, .35, .1, .45, attack=.3, release=.5)
# End card: timpani roll, then A-major tutti.
for i in range(10): ev(102.0 + i * .05, 'timpani', 'E2', .3, .3 + i * .05, 0, .55)
for ins, ns, g in [('trumpet', [69, 73, 76], .6), ('horn', [57, 61, 64], .7), ('trombone', [45, 52], .7), ('violins', [69, 73, 76, 81], .45), ('cellos', [33, 45], .6)]:
    for n in ns: ev(102.5, ins, n, 2.8, .7, 0, g, attack=.02, release=1.2)
ev(102.5, 'timpani', 'A2', 1, .9, 0, 1.1); ev(102.5, 'tubular_bells', 'A4', 3, .6, .2, .5); ev(102.5, 'bass_drum', None, None, .8, 0, .9)

# Sound events from main.js.
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'row':
        X.add(fx, X.click(.8, .9), t, .35, .3); X.add(fx, X.thump(.5, 110), t, .3)
        ev(t, 'glockenspiel', {4.95: 81, 5.95: 84, 7.25: 88}.get(t, 84), .5, .45, .2, .5)
    elif ty == 'wipe': X.add(fx, X.whoosh(.32, .7), t - .05, .5, -.3)
    elif ty == 'cut': ev(t, 'timpani', 'A2', 1, .55, 0, .7)
    elif ty == 'flap':
        for i in range(3): X.add(fx, X.click(1.1 + i * .15, .7), t + i * .05, .3, .2)
    elif ty == 'stamp': X.add(fx, X.thump(.9, 90), t, .55); X.add(fx, X.clack(.7, .8), t, .35)
    elif ty in ('pct', 'pin'): X.add(fx, X.pop(.7), t, .3, .3)
    elif ty == 'burst': X.add(fx, X.pop(.7), t, .35); X.add(fx, X.ding(.9), t + .05, .3, .3)
    elif ty == 'tick': X.add(fx, X.click(1.5, .5), t, .2, .2); ev(t, 'glockenspiel', 84 + 3 * int(t - 97), .5, .4, -.2, .45)
    elif ty == 'why': X.add(fx, X.ding(.9), t, .35, .3)
fx = S.room(fx, .2, .08)
music += S.render(M, DUR + 1, master=False)[:N]
music = S.room(music, .35, .14)

# Narration: resample to 48 kHz, high-pass, compress.
spans = []
for e in EV:
    if e['type'] != 'vo': continue
    sr, x = wavfile.read(os.path.join(HERE, 'vo', e['id'] + '.wav'))
    x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, sr).astype(np.float32)
    x = X.hp(x, 90).astype(np.float32); x = X.compress(x / (np.abs(x).max() + 1e-9) * .8, .3, 3)
    X.add(vo, x.astype(np.float32), e['t'], 1.0, 0)
    spans.append((e['t'], e['t'] + len(x) / SR))
assert spans, 'no vo events in events.json'

# Duck the music under speech, and cut its 1.2 to 5 kHz band so the voice stays clear.
duck = np.ones(N, np.float32)
for a, b in spans:
    k = np.clip(np.minimum((tt - (a - .08)) / .08, ((b + .15) - tt) / .15), 0, 1)
    duck = np.minimum(duck, 1 - .55 * k)
music *= duck[:, None]
band = np.stack([X.bp(music[:, c], 1200, 5000) for c in range(2)], 1).astype(np.float32)
music -= band * ((1 - duck) / .55 * .6)[:, None]

mix = music * .9 + fx * .8 + vo * 1.3
mix *= np.clip((DUR - tt) / 1.0, 0, 1)[:, None]
mix = mix[:int(DUR * SR)]
mix = np.stack([X.limit(mix[:, 0], .95), X.limit(mix[:, 1], .95)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('mix', mix.shape, 'peak', float(np.abs(mix).max()))
print('\n'.join(S.credits(sorted({e['inst'] for e in M}))))
