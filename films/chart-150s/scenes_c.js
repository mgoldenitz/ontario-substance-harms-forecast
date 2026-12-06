// Scenes S9 and S10: the Ontario and Canada slope chart, then the forecast range and the empty next cell.
import { seg } from '/core/lib.js';
import { E, P, lab, labS, vis, stroke } from './draw.js';
import { A, DUR } from './timeline.js';
import { X, Y } from './camera.js';
import { RATES, FC, PI80, PI95 } from './data.js';

// S9. The line hides (it does not truly morph) and the slope chart draws in its place.
const SX = 260, SY = r => 200 - r * 28;
export function drawSlope(g, t, cam) {
  const a = vis(t, A.morph + 0.4, A.back + 0.6, 0.6, 0.6);
  if (a <= 0.01) return;
  lab(g, cam, 'opioid deaths per 100,000 people', 0, -380, { kind: 'type', size: 20, color: P.ink, align: 'center', alpha: a });
  lab(g, cam, '2024', -SX, -320, { kind: 'type', size: 18, align: 'center', alpha: a });
  lab(g, cam, '2025', SX, -320, { kind: 'type', size: 18, align: 'center', alpha: a });
  E.inkLine(g, [[-SX, -300], [-SX, 120]], { color: P.rule, width: 1, alpha: a });
  E.inkLine(g, [[SX, -300], [SX, 120]], { color: P.rule, width: 1, alpha: a });
  const rows = [
    { r: RATES.on, t0: A.slopeOn, color: P.red, text: 'Ontario: 14.0 to 8.7, down 38%', seed: 41 },
    { r: RATES.ca, t0: A.slopeCa, color: P.ink, text: 'Canada: 16.2 to 13.7, down 15%', seed: 43 },
  ];
  for (const s of rows) {
    if (t < s.t0) continue;
    const p0 = [-SX, SY(s.r[0])], p1 = [SX, SY(s.r[1])];
    E.dataDot(g, p0[0], p0[1], 7, s.color, { fresh: t - s.t0, alpha: a });
    stroke(g, t, [p0, p1], s.t0, 0.9, { color: s.color, width: 2.6, alpha: a, seed: s.seed });
    E.dataDot(g, p1[0], p1[1], 7, s.color, { fresh: t - s.t0 - 0.9, alpha: a });
    lab(g, cam, s.text, SX + 18, p1[1] + 8, { size: 32, color: s.color, progress: seg(t, s.t0 + 0.8, s.t0 + 1.8), alpha: a });
  }
  lab(g, cam, 'Canada includes Ontario', 0, 60, { kind: 'type', size: 16, align: 'center', alpha: a * seg(t, A.slopeCa + 0.6, A.slopeCa + 1.1) });
}

// S10. The point forecast, the 80% and 95% bands, and the empty cell for Q2 2026.
export function drawForecast(g, t, w, cam) {
  if (t < A.fc - 0.2) return;
  const xs = [40, 41, 42, 43, 44, 45].map(i => X(w, i)), y0 = Y(w, FC);
  // A band: from the last real quarter (i = 40, width 0) out to Q2 2027.
  const band = (pi, a, grow) => {
    const n = Math.max(1, Math.round(grow * pi.length)), top = [[xs[0], y0]], bot = [[xs[0], y0]];
    for (let k = 0; k < n; k++) { top.push([xs[k + 1], Y(w, pi[k][1])]); bot.push([xs[k + 1], Y(w, pi[k][0])]); }
    g.save(); g.globalAlpha = a; g.fillStyle = P.blue; g.beginPath();
    [...top, ...bot.reverse()].forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath(); g.fill(); g.restore();
    return { top, bot: bot.reverse() };
  };
  if (t > A.b95) {
    const e = band(PI95, 0.08, seg(t, A.b95, A.b95 + 1.5));
    if (t > A.b95 + 1.5) {
      stroke(g, t, e.top, A.b95 + 1.5, 1, { color: P.blue, width: 1.4, alpha: 0.7, seed: 51 });
      stroke(g, t, e.bot, A.b95 + 1.5, 1, { color: P.blue, width: 1.4, alpha: 0.7, seed: 52 });
    }
    lab(g, cam, '87 to 691 by mid-2027', xs[5], Y(w, 740), { size: 32, align: 'center', progress: seg(t, A.b95 + 0.6, A.b95 + 1.6),
      alpha: 1 - seg(t, A.cell, A.cell + 0.8) });
  }
  if (t > A.b80) band(PI80, 0.15, seg(t, A.b80, A.b80 + 1.2));
  stroke(g, t, [[xs[0], y0], [xs[5], y0]], A.fc, 1, { color: P.blue, width: 2.4, seed: 53 });
  lab(g, cam, 'model: 389 a quarter', xs[5] + 12, y0 + 8, { size: 30, progress: seg(t, A.fc + 0.8, A.fc + 1.6),
    alpha: 1 - seg(t, A.cell, A.cell + 0.8) });
  // The next dot: an empty dashed cell, and the title under it.
  if (t > A.cell) {
    const x = X(w, 41), r = 23;
    E.dashedCell(g, x - r, y0 - r, x + r, y0 + r, { progress: seg(t, A.cell, A.cell + 1.2), color: P.red, width: 2 });
  }
  labS(g, 'The next dot is still empty', 480, 170, { kind: 'type', font: 'Newsreader', weight: 'italic 400', size: 44, color: P.ink,
    align: 'center', progress: seg(t, A.title, A.title + 1.2), alpha: 1 - seg(t, DUR - 0.6, DUR) });
  labS(g, 'github.com/mgoldenitz/ontario-substance-harms-forecast', 480, 215, { kind: 'type', size: 18, color: P.graphite,
    align: 'center', alpha: seg(t, A.title + 1.5, A.title + 2) * (1 - seg(t, DUR - 0.6, DUR)) });
}
