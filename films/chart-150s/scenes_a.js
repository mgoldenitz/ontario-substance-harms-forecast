// Scenes S1 to S6: the series, the axis, "training ends", the model guesses, the miss, the news pins and the 330 ring.
import { clamp, seg } from '/core/lib.js';
import { E, P, PEN, lab, labS, vis, stroke } from './draw.js';
import { A } from './timeline.js';
import { dotT } from './timeline.js';
import { X, Y, WIN } from './camera.js';
import { DEATHS, TRAIN_END, GHOSTS, PINS } from './data.js';

// How visible the line is: it hides for the slope chart (S9) and returns for the forecast (S10).
export const lineVis = t => clamp(1 - seg(t, A.morph, A.morph + 0.6) + seg(t, A.back, A.back + 1));
// The axis, grid and year labels hide while the x axis is in months (S7 to S9).
const axisVis = t => clamp(seg(t, A.axis, A.axis + 1) * (1 - seg(t, A.rescale, A.rescale + 0.6)) + seg(t, A.back, A.back + 1));

export function drawAxis(g, t, w, cam) {
  const a = axisVis(t);
  if (a <= 0.01) return;
  const grow = seg(t, A.axis, A.axis + 1), last = t > A.back ? 45 : 40;
  const x0 = X(w, 0) - 20, x1 = x0 + (X(w, last) + 20 - x0) * (t > A.back ? 1 : grow);
  for (const v of [200, 400, 600]) {
    E.inkLine(g, [[x0, Y(w, v)], [x1, Y(w, v)]], { color: P.rule, width: 1.2, alpha: a });
    const [sx, sy] = E.w2s(cam, X(w, 0) - 28, Y(w, v));
    labS(g, String(v), Math.max(60, sx), sy + 6, { kind: 'type', size: 16, align: 'right', alpha: a, pass: true, id: 'grid' + v });
  }
  for (let y = 2016; y <= (t > A.back ? 2027 : 2026); y++)
    lab(g, cam, String(y), X(w, (y - 2016) * 4 + 1.5), Y(w, 150), { kind: 'type', size: 16, align: 'center', alpha: a, pass: true, id: 'yr' + y });
  lab(g, cam, 'Ontario opioid deaths, per quarter', X(w, 0), Y(w, 800), { kind: 'type', size: 20, color: P.ink, alpha: a * (t < A.back ? 1 : 0) });
}

export function drawSeries(g, t, w) {
  const a = lineVis(t);
  if (a <= 0.01) return;
  const pt = i => [X(w, i), Y(w, DEATHS[i])];
  for (let i = 1; i < DEATHS.length; i++) {          // segments grow toward each dot as it lands
    const k = clamp((t - dotT(i) + 0.15) / 0.15);
    if (k <= 0) continue;
    const [ax, ay] = pt(i - 1), [bx, by] = pt(i);
    E.inkLine(g, [[ax, ay], [ax + (bx - ax) * k, ay + (by - ay) * k]], { color: i > TRAIN_END ? P.red : P.ink, width: 2.5, alpha: a });
  }
  for (let i = 0; i < DEATHS.length; i++) {
    const hold = i > TRAIN_END, [x, y] = pt(i);
    E.dataDot(g, x, y, hold ? 8 : 6, hold ? P.red : P.ink, { fresh: t - dotT(i), alpha: a });
  }
  // The pencil puts down the first dot, then follows the dots to Q3 2024.
  PEN.push({ t0: 0, t1: A.dot0, tip: pt(0) });
  const last = Math.max(1, Math.min(TRAIN_END, Math.floor((t - A.dots) / A.dotStep) + 1));
  PEN.push({ t0: A.dots, t1: dotT(TRAIN_END), tip: pt(last) });
}

export function drawForecastWorld(g, t, w, cam) {
  if (t > A.rescale + 0.6) return;
  const out = 1 - seg(t, A.rescale, A.rescale + 0.6);
  // Red "training ends" line.
  const xt = X(w, TRAIN_END + 0.5);
  stroke(g, t, [[xt, Y(w, 180)], [xt, Y(w, 780)]], A.train, 0.8, { color: P.red, width: 2, alpha: 0.9 * out, seed: 3 });
  lab(g, cam, 'training ends', xt + 8, Y(w, 760), { color: P.red, size: 32, progress: seg(t, A.train + 0.5, A.train + 1.3),
    alpha: vis(t, A.train + 0.5, A.pull, 0.1) });
  // The three model guesses, in blue pencil, from the last training quarter.
  GHOSTS.forEach((gh, k) => {
    const pts = [[X(w, TRAIN_END), Y(w, DEATHS[TRAIN_END])], ...gh.v.map((v, j) => [X(w, 35 + j), Y(w, v)])];
    stroke(g, t, pts, A.ghosts + k * 0.5, 1.4, { color: P.blue, width: 2, alpha: 0.85 * out, seed: 7 + k });
  });
  lab(g, cam, 'what the models expected', X(w, 37.5), Y(w, 700), { size: 34, align: 'center',
    progress: seg(t, A.ghosts + 1, A.ghosts + 2), alpha: vis(t, A.ghosts + 1, A.pull, 0.1) });
  // The miss: a red bracket from the ARIMA guess (581) down by the mean error (207).
  const xb = X(w, 40.6), y1 = Y(w, 581), y2 = Y(w, 581 - 207.3);
  stroke(g, t, [[xb - 8, y1], [xb, y1], [xb, y2], [xb - 8, y2]], A.bracket, 0.7, { color: P.red, width: 2.2, alpha: out, seed: 11 });
  const mA = vis(t, A.bracket + 0.3, A.rescale, 0.3);
  const ym = (y1 + y2) / 2;
  lab(g, cam, 'missed by 207 a quarter', xb + 14, ym, { color: P.red, size: 32, progress: seg(t, A.bracket + 0.3, A.bracket + 1.1), alpha: mA });
  lab(g, cam, 'Holt 229', xb + 16, ym, { kind: 'type', size: 17, dy: 34, alpha: mA });
  lab(g, cam, 'seasonal naive 242', xb + 16, ym, { kind: 'type', size: 17, dy: 60, alpha: mA });
}

// News pins: a pencil line down from a screen row to the time axis, at the real date.
const ROW = [100, 190, 280];
export function drawPins(g, t, w, cam) {
  if (t > A.rescale + 0.6 || t < A.pin1) return;
  const out = 1 - seg(t, A.rescale, A.rescale + 0.6);
  PINS.forEach((p, k) => {
    const t0 = A[p.id];
    if (t < t0) return;
    const x = X(w, p.i), top = E.s2w(cam, 0, ROW[k] + 50)[1], bot = E.s2w(cam, 0, 860)[1];
    stroke(g, t, [[x, top], [x, bot]], t0, 0.5, { color: P.graphite, width: 1.4, alpha: 0.8 * out, seed: 20 + k, wobble: 0.3 });
    const a = vis(t, t0 + 0.2, A.rescale, 0.3);
    lab(g, cam, `${p.date} · ${p.src}`, x, 0, { kind: 'type', size: 18, color: P.ink, alpha: a, id: p.id + 'src',
      dy: ROW[k] - E.w2s(cam, x, 0)[1] });
    lab(g, cam, p.what, x, 0, { size: 30, color: P.blue, progress: seg(t, t0 + 0.3, t0 + 1.2), alpha: a, id: p.id + 'what',
      dy: ROW[k] + 36 - E.w2s(cam, x, 0)[1] });
  });
  // The 330 quarter (Jan to Mar 2025) rings in red: it had already fallen when the sites closed.
  const [rx, ry] = [X(w, 36), Y(w, DEATHS[36])];
  stroke(g, t, E.ringPath(rx, ry, 20, 5), A.ring, 0.6, { color: P.red, width: 2.2, alpha: out, seed: 5 });
  lab(g, cam, '330', rx + 24, ry + 30, { color: P.red, size: 32, alpha: vis(t, A.ring + 0.3, A.rescale + 0.5, 0.2), id: 'ring330' });
}

export { WIN };
