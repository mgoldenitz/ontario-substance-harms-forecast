// Where the camera looks, and how data values map to paper (the "data window"), at time t.
import { track, lerp, eio, seg } from '/core/lib.js';
import { A, DUR } from './timeline.js';

// Data windows: X(i) = (i - i0) * k, Y(v) = yb - v * ky (world units = pixels at zoom 1).
export const WIN = {
  base: { i0: 20, k: 40, yb: 280, ky: 0.78 },           // quarters, 2016 to 2026
  months: { i0: 33.85, k: 200, yb: -133, ky: 0.358 },   // S7 to S8: the line moves up, months get room
  end: { i0: 30, k: 46, yb: 280, ky: 0.78 },            // S10: 2023 to 2027, with the forecast
};
export const STRIP = { tranq: 60, tranqH: 2.6, fent: 290, fentH: 30 };   // strip baselines (world y) and px per %

export function windowAt(t) {
  if (t >= A.morph + 1) return WIN.end;                 // switched while the line is hidden
  const u = eio(seg(t, A.rescale, A.rescale + 1.6));
  if (u <= 0) return WIN.base;
  const a = WIN.base, b = WIN.months, w = {};
  for (const k in a) w[k] = lerp(a[k], b[k], u);
  return w;
}
export const X = (w, i) => (i - w.i0) * w.k;
export const Y = (w, v) => w.yb - v * w.ky;

let cam = null;
function keys() {
  const b = WIN.base, e = WIN.end, H = (x, y, z) => [x, y, z];
  const k = [
    [0, H(X(b, 0), Y(b, 214), 3.0)],
    [A.dots, H(X(b, 0), Y(b, 214), 3.2)],
    [A.axis + 2.5, H(0, -40, 1)],
    [A.train - 0.6, H(0, -40, 1)],
    [A.train + 2.2, H(400, -120, 1.25)],
    [A.punch, H(400, -120, 1.25)],
    [A.punch + 0.6, H(700, -94, 1.9)],
    [A.pull, H(700, -94, 1.9)],
    [A.pull + 1.6, H(560, -90, 1.7)],
    [A.pin3 + 1.2, H(680, -90, 1.7)],
    [A.rescale, H(680, -90, 1.7)],
    [A.rescale + 1.6, H(0, 0, 1)],
    [A.push, H(0, 0, 1)],
    [A.push + 2, H(190, 80, 1.4)],
    [A.caveat, H(190, 80, 1.4)],
    [A.caveat + 1.5, H(163, -10, 2.2)],
    [A.morph, H(163, -10, 2.2)],
    [A.morph + 1.2, H(0, -60, 1)],
    [A.back, H(0, -60, 1)],
    [A.back + 1.5, H(0, -40, 1)],
    [A.fc, H(160, -40, 1.05)],
    [A.cell, H(160, -40, 1.05)],
    [A.cell + 2.6, H(X(e, 41), Y(e, 389) + 40, 3)],
    [DUR + 1, H(X(e, 41), Y(e, 389) + 40, 3.05)],
  ];
  return track(k.filter((q, n) => n === 0 || q[0] > k[n - 1][0]));   // times must rise
}

// Camera {x, y, zoom, sx, sy}; sx, sy = a short shake after each holdout dot lands.
export function camAt(t) {
  cam ??= keys();
  const [x, y, zoom] = cam(t);
  let sx = 0, sy = 0;
  for (const t0 of [A.land436, A.land330]) {
    const d = t - t0;
    if (d > 0 && d < 0.4) { const a = 9 * (1 - d / 0.4); sx += a * Math.sin(d * 70); sy += a * Math.cos(d * 55); }
  }
  return { x, y, zoom, roll: 0, sx, sy };
}
