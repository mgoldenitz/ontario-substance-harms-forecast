// The event list for the score and the foley (score.py and mix.py read it from events.json).
import { A, L, DUR, dotT } from './timeline.js';
import { DEATHS, TRAIN_END, GHOSTS, PINS, TRANQ, OCT, FENT, RATES, FC } from './data.js';

export function buildEvents() {
  const ev = [];
  const add = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  for (let i = 0; i <= TRAIN_END; i++) add(dotT(i), 'dot', { i, v: DEATHS[i] });
  add(A.train, 'whoosh');
  GHOSTS.forEach((gh, k) => add(A.ghosts + k * 0.5, 'ghost', { v: gh.v[0], k, d: 1.4 }));
  add(A.hush, 'hush', { t1: A.land436 });
  add(A.land436, 'thump', { v: DEATHS[35] });
  add(A.land330, 'thump', { v: DEATHS[36] });
  for (let i = 37; i < DEATHS.length; i++) add(dotT(i), 'dot', { i, v: DEATHS[i], soft: true });
  add(A.bracket, 'scratch');
  for (const p of PINS) add(A[p.id], 'pop');
  add(A.ring, 'scratch');
  add(A.rescale, 'clack');
  TRANQ.forEach((v, j) => add(A.tranq + j * 0.18, 'month', { v, hi: j === OCT }));
  add(A.oct, 'ding');
  FENT.forEach((v, j) => add(A.fent + j * 0.15, 'fent', { v }));
  add(A.caveat, 'quiet', { t1: A.morph });
  add(A.morph, 'whoosh');
  // Slope notes: rates are mapped to deaths per quarter scale (x 40) so the score uses one pitch map.
  add(A.slopeOn, 'slope', { v: RATES.on[0] * 40 }); add(A.slopeOn + 0.6, 'slope', { v: RATES.on[1] * 40 });
  add(A.slopeCa, 'slope', { v: RATES.ca[0] * 40 }); add(A.slopeCa + 0.6, 'slope', { v: RATES.ca[1] * 40 });
  add(A.fc, 'held', { v: FC, t1: DUR - 0.5 });
  add(A.b80, 'chord', { w: 1 });
  add(A.b95, 'chord', { w: 2 });
  add(A.cell, 'cell');
  for (const id in L) add(L[id].start, 'line', { id });
  return ev.sort((a, b) => a.t - b.t);
}
