"""Narration lines -> out/cues.json -> ../news-90s.srt (external subtitles; nothing is burned into the picture).
Times: VO_AT start in main.js + word times in vo/words.json. A line longer than 62 characters is split,
and each part gets a share of the line's time in proportion to its length."""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ['LIB']
MAX = 62

src = open(os.path.join(HERE, 'main.js'), encoding='utf-8').read()
at = {k: float(v) for k, v in re.findall(r'(n\d\d): ([\d.]+)', src[src.index('const VO_AT'):])}
lines = json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))
words = json.load(open(os.path.join(HERE, 'vo', 'words.json'), encoding='utf-8'))

def split(text):
    parts = [p for p in re.split(r'(?<=[.?!,])\s+', text)]  # break at sentence or comma ends first
    out = []
    for p in parts:
        if out and len(out[-1]) + 1 + len(p) <= MAX: out[-1] += ' ' + p
        elif len(p) <= MAX: out.append(p)
        else:  # still too long: break at spaces
            cur = ''
            for w in p.split():
                if cur and len(cur) + 1 + len(w) > MAX: out.append(cur); cur = w
                else: cur = (cur + ' ' + w).strip()
            out.append(cur)
    return out

cues = []
for ln in lines:
    w = words[ln['id']]
    t0 = at[ln['id']] + max(0, w[0][1]); t1 = at[ln['id']] + w[-1][2]
    parts = split(ln['text']); total = sum(len(p) for p in parts); t = t0
    for p in parts:
        d = (t1 - t0) * len(p) / total
        cues.append({'t0': round(t, 3), 't1': round(t + d, 3), 'text': p}); t += d
assert all(len(c['text']) <= MAX for c in cues), 'cue too long'
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
p = os.path.join(HERE, 'out', 'cues.json'); json.dump(cues, open(p, 'w', encoding='utf-8'), indent=1)
subprocess.run([sys.executable, os.path.join(LIB, 'core/render/srt.py'), p, os.path.join(HERE, '..', 'news-90s.srt')], check=True)
