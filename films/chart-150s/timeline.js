// When things happen: line starts from lines.json gaps and out/voice/words.json (word times), and the scene anchors.
// Without words.json (before the voice exists) a line lasts words / 2.7 seconds and words are spread evenly.
export const L = {};          // id -> { start, end, text, words: [{w, t}] }
export const A = {};          // named anchor times (seconds)
export let DUR = 0;
export const STEP = 60 / 144; // one eighth note at 72 BPM

const norm = s => s.toLowerCase().replace(/[^a-z0-9.%']/g, '');

export function buildTimeline(lines, asr) {
  let t = 0;
  for (const ln of lines) {
    t += ln.gap;
    const script = ln.text.split(/\s+/), heard = asr?.[ln.id];
    const dur = heard?.length ? heard[heard.length - 1][2] + 0.3 : script.length / 2.7;
    const start = t, end = t + dur;
    // Caption words are the script words. Use the ASR time when the counts match, else spread by characters.
    const words = script.length === heard?.length
      ? script.map((w, k) => ({ w, t: start + Math.max(0, heard[k][1]) }))
      : spread(script, start, end);
    const said = heard?.length ? heard.map(h => ({ w: h[0], t: start + Math.max(0, h[1]) })) : words;
    L[ln.id] = { start, end, text: ln.text, words, said };
    t = end;
  }
  DUR = t + 6.0;   // 6 s tail: the GitHub line needs 5.1 s on screen to read
  anchors();
}

function spread(words, start, end) {
  const total = words.reduce((a, w) => a + w.length + 1, 0); let acc = 0;
  return words.map(w => { const tt = start + (end - start - 0.2) * acc / total; acc += w.length + 1; return { w, t: tt }; });
}

// Time the first spoken word that contains needle (falls back to the line start).
export function wordT(id, needle) {
  const n = norm(needle), hit = L[id].said.find(x => norm(x.w).includes(n)) || L[id].words.find(x => norm(x.w).includes(n));
  return hit ? hit.t : L[id].start;
}
// When dot i (quarter index) lands.
export function dotT(i) {
  if (i === 0) return A.dot0;
  if (i <= 34) return A.dots + (i - 1) * A.dotStep;
  if (i === 35) return A.land436;
  if (i === 36) return A.land330;
  return A.rest + (i - 37) * 0.25;
}
const s = id => L[id].start, e = id => L[id].end;

function anchors() {
  A.dot0 = 0.8;                                         // the first dot, during L01
  A.dots = s('L02') + 0.4;                              // dots 1..34 draw on the eighth grid
  A.dotStep = Math.min(STEP, (s('L04') - 0.4 - A.dots) / 34);
  A.axis = wordT('L03', 'quarter');
  A.train = s('L04') + 0.4;                             // red "training ends" line
  A.ghosts = s('L05') + 0.2;                            // the three model lines
  A.hush = e('L05') + 0.15;                             // true silence until L06
  A.punch = s('L06') - 0.4;
  A.land436 = wordT('L06', '436');
  A.land330 = wordT('L06', '330');
  A.rest = s('L07') + 0.1;                              // the other four holdout dots
  A.bracket = wordT('L07', '207');
  A.pull = s('L08') + 0.2;
  A.pin1 = s('L09') + 0.1;
  A.pin2 = wordT('L10', 'nine');
  A.pin3 = wordT('L10', 'march');
  A.ring = wordT('L10', '330');
  A.rescale = s('L11') + 0.2;
  A.tranq = s('L11') + 2.2;
  A.oct = wordT('L12', 'half');
  A.fent = s('L13') + 0.3;
  A.fentLow = wordT('L13', 'november');
  A.push = s('L14') + 0.1;
  A.caveat = s('L15') + 0.3;
  A.morph = e('L15') - 0.9;                             // L-cut: the slope chart starts under the end of L15
  A.slopeOn = wordT('L16', "ontario's");
  A.slopeCa = wordT('L16', "canada's");
  A.back = s('L17') - 0.6;                              // the line returns
  A.fc = wordT('L17', '389');
  A.b80 = s('L18') + 0.2;
  A.b95 = wordT('L18', '87');
  A.cell = s('L20') - 0.4;
  A.title = s('L20') + 0.3;
}

// Section kicker for each line (shown above the caption).
const KICK = { L01: 'THE DATA', L02: 'THE DATA', L03: 'THE DATA', L04: 'THE FORECAST', L05: 'THE FORECAST',
  L06: 'THE MISS', L07: 'THE MISS', L08: 'THE NEWS', L09: 'THE NEWS', L10: 'THE NEWS', L11: 'THE DRUG SUPPLY',
  L12: 'THE DRUG SUPPLY', L13: 'THE DRUG SUPPLY', L14: 'THE DRUG SUPPLY', L15: 'A LIMIT', L16: 'ONTARIO AND CANADA',
  L17: 'WHAT COMES NEXT', L18: 'WHAT COMES NEXT', L19: 'WHAT COMES NEXT', L20: 'WHAT COMES NEXT' };

// Caption cues: each holds max(1.8 s, speech + 0.6 s, letters / 15 + 1.5 s), cut at the next line start.
export function cues() {
  const ids = Object.keys(L);
  return ids.map((id, k) => {
    const c = L[id], next = k + 1 < ids.length ? L[ids[k + 1]].start - 0.05 : DUR - 0.3;
    const letters = c.text.replace(/\s/g, '').length;
    const want = c.start + Math.max(1.8, c.end - c.start + 0.6, letters / 15 + 1.5);
    return { id, t0: c.start, t1: Math.min(next, want), text: c.text, kicker: KICK[id], words: c.words };
  });
}
