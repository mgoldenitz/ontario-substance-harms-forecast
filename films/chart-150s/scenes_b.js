// Scenes S7 and S8: the drug-checking strips under the line (months), and the caveat note.
import { seg, eo } from '/core/lib.js';
import { E, P, lab, stroke } from './draw.js';
import { A } from './timeline.js';
import { X, STRIP } from './camera.js';
import { TRANQ, TRANQ_START, OCT, FENT, FENT_START, monthI, addM } from './data.js';

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const BAR = 50;

// One bar that grows up from a baseline. hi = true draws it in red.
function bar(g, x, base, h, grow, a, hi) {
  if (grow <= 0) return;
  const top = base - h * eo(grow);
  g.save(); g.globalAlpha = a * (hi ? 0.9 : 0.55);
  g.fillStyle = hi ? P.red : P.graphite;
  g.fillRect(x - BAR / 2, top, BAR, base - top);
  g.restore();
}

// Everything here folds away while the slope chart comes in.
const stripVis = t => 1 - seg(t, A.morph, A.morph + 0.6);

export function drawStrips(g, t, w, cam) {
  if (t < A.tranq - 0.5 || t > A.morph + 0.6) return;
  const out = stripVis(t);
  const tb = STRIP.tranq, fb = STRIP.fent;
  // Tranquilizer share by month, Oct 2023 to Jun 2025.
  const xs = TRANQ.map((_, j) => X(w, monthI(...addM(TRANQ_START, j))));
  E.inkLine(g, [[xs[0] - 40, tb], [xs[xs.length - 1] + 40, tb]], { color: P.rule, width: 1.2, alpha: out });
  TRANQ.forEach((v, j) => bar(g, xs[j], tb, v * STRIP.tranqH, seg(t, A.tranq + j * 0.18, A.tranq + j * 0.18 + 0.4), out, j === OCT));
  const y50 = tb - 50 * STRIP.tranqH;
  stroke(g, t, [[xs[0] - 40, y50], [xs[xs.length - 1] + 40, y50]], A.oct - 0.3, 0.8, { color: P.red, width: 1, alpha: 0.7 * out, seed: 31, wobble: 0.2 });
  const aT = out * seg(t, A.tranq, A.tranq + 0.5);
  lab(g, cam, '50%', xs[0] - 50, y50 + 5, { kind: 'type', size: 16, align: 'right', alpha: out * seg(t, A.oct, A.oct + 0.4), pass: true });
  lab(g, cam, 'fentanyl samples with a tranquilizer, Toronto', xs[0] - 40, tb - 210, { kind: 'type', size: 18, color: P.ink, alpha: aT });
  lab(g, cam, '51%', xs[OCT], tb - 50.8 * STRIP.tranqH - 14, { color: P.red, size: 34, align: 'center',
    progress: seg(t, A.oct, A.oct + 0.6), alpha: out });
  for (const [j, pass] of [[0, true], [OCT, false], [TRANQ.length - 1, true]]) {
    const [y, m] = addM(TRANQ_START, j);
    lab(g, cam, `${NAMES[m - 1]} ${y}`, xs[j], tb + 24, { kind: 'type', size: 16, align: 'center', alpha: aT, pass, id: 'tm' + j });
  }

  // Median fentanyl amount where found, Jul 2024 to Jun 2025.
  if (t < A.fent - 0.3) return;
  // The push-in moves the fentanyl strip under the caption, so it leaves first.
  const fo = out * (1 - seg(t, A.push, A.push + 0.5));
  if (fo <= 0.01) return;
  const fx = FENT.map((_, j) => X(w, monthI(...addM(FENT_START, j))));
  const aF = fo * seg(t, A.fent, A.fent + 0.5);
  E.inkLine(g, [[fx[0] - 40, fb], [fx[fx.length - 1] + 40, fb]], { color: P.rule, width: 1.2, alpha: aF });
  FENT.forEach((v, j) => bar(g, fx[j], fb, v * STRIP.fentH, seg(t, A.fent + j * 0.15, A.fent + j * 0.15 + 0.4), fo, j === 1 || j === 4));
  lab(g, cam, 'median fentanyl amount, % of sample', fx[0] - 40, fb - 10, { kind: 'type', size: 18, color: P.ink, align: 'right', alpha: aF });
  lab(g, cam, 'Aug 5%', fx[1], fb - 5.0 * STRIP.fentH - 12, { kind: 'type', size: 17, color: P.red, align: 'center', alpha: aF });
  lab(g, cam, 'Nov 0.7%', fx[4], fb - 0.7 * STRIP.fentH - 12, { kind: 'type', size: 17, color: P.red, align: 'center',
    alpha: fo * seg(t, A.fentLow - 0.6, A.fentLow - 0.2) });  // 0.2 s earlier so it stays up long enough to read
}

// S8: the caveat in blue pencil, written next to the October bar.
export function drawCaveat(g, t, w, cam) {
  if (t < A.caveat || t > A.morph + 0.6) return;
  const x = X(w, monthI(2024, 10)) - 45, out = stripVis(t);
  ['Toronto only.', 'Self-selected.', 'Timing, not cause.'].forEach((s, k) => {
    const t0 = A.caveat + k * 1.1;
    lab(g, cam, s, x, -150 + k * 32, { size: 40, align: 'right', progress: seg(t, t0, t0 + 0.9), alpha: out, id: 'cav' + k });
  });
}

