// Story 3, THE FORECAST: 13 actual quarters, the rise to 389, then the flat forecast and its wide 95% range.
import { ctx, W, C, F, seg, lerp, eo, eio, back, text, polyline } from './core.js';
import { studioBg, strap, source, kicker, cam } from './frame.js';
import { QUARTERS, FC } from './data.js';

const X = i => 200 + i * (1520 / 17), Y = v => 800 - v * .75;
const ACT = QUARTERS.map(([, v], i) => [X(i), Y(v)]);
const LAST = ACT[12];
const MID = [LAST, ...FC.map(([, v], i) => [X(13 + i), Y(v)])];

function grid() {
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
  [200, 400, 600].forEach(v => {
    ctx.beginPath(); ctx.moveTo(180, Y(v)); ctx.lineTo(1740, Y(v)); ctx.stroke();
    text(String(v), 165, Y(v) + 8, F.mono(22), C.grey2, 'right');
  });
  ctx.fillStyle = C.line; ctx.fillRect(180, 800, 1560, 3);
  [0, 4, 8, 12, 16].forEach((i, k) => {
    ctx.fillRect(X(i) - 1, 800, 2, 14);
    text(String(2023 + k), X(i), 840, F.mono(22), C.grey, 'center');
  });
}

function actual(t) {
  ctx.lineJoin = 'round';
  ctx.strokeStyle = C.grey; ctx.lineWidth = 6;
  polyline(ACT, seg(t, 77.2, 79.5) * 12);
  const r = eo(seg(t, 80.8, 81.6));
  if (r > 0) { ctx.strokeStyle = C.amber; ctx.lineWidth = 9; polyline(ACT.slice(9), r * 3); }
  if (t >= 79.5) {
    ctx.beginPath(); ctx.arc(LAST[0], LAST[1], 12, 0, Math.PI * 2);
    ctx.fillStyle = r > 0 ? C.amberL : C.grey; ctx.fill();
  }
  const L = back(seg(t, 82.1, 82.45)); if (L <= 0) return;
  ctx.save(); ctx.translate(LAST[0], LAST[1] - 34); ctx.scale(L, L);
  text('389', 0, 0, F.b8(64), C.amberL, 'center', 2, 'v389');
  ctx.restore();
}

function label(t, t0, s, x, y, font, color, align, id) {
  const a = seg(t, t0, t0 + .35); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  text(s, x, y, font, color, align, 2, id);
  ctx.restore();
}

function forecast(t) {
  const b = eo(seg(t, 89.4, 91.0));
  if (b > 0) {
    ctx.fillStyle = 'rgba(85,199,219,.18)';
    ctx.beginPath(); ctx.moveTo(...LAST);
    FC.forEach(([, v, , hi], i) => ctx.lineTo(X(13 + i), lerp(Y(v), Y(hi), b)));
    for (let i = FC.length - 1; i >= 0; i--) ctx.lineTo(X(13 + i), lerp(Y(FC[i][1]), Y(FC[i][2]), b));
    ctx.closePath(); ctx.fill();
  }
  ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6;
  polyline(MID, seg(t, 87.0, 88.0) * 5);
  ctx.restore();
  label(t, 87.6, 'FORECAST', 1500, 552, F.b8(34), C.cyan, 'center', 'fc');
  label(t, 90.5, '95% RANGE', 1500, 410, F.b8(34), C.paper, 'center', 'band');
  label(t, 92.2, '87', 1745, 745, F.b8(48), C.cyan, 'left', 'lo');
  label(t, 92.7, '691', 1745, 300, F.b8(48), C.cyan, 'left', 'hi');
}

// 76.625 to 96.375 s.
export function s3(t) {
  studioBg(t);
  ctx.save(); cam(1150, 540, lerp(1.25, 1, eio(seg(t, 86.0, 90.0))));
  grid();
  forecast(t);
  actual(t);
  ctx.restore();
  const a = seg(t, 77.0, 77.4);
  if (a > 0) { ctx.save(); ctx.globalAlpha *= a; text('OPIOID DEATHS PER QUARTER, ONTARIO', W / 2, 220, F.b6(36), C.grey, 'center', 3, 'title3'); ctx.restore(); }
  kicker(t, 76.9, 'STORY 3 · THE FORECAST', 'Q1 2026 TO Q2 2027', 'k3');
  strap(t, 77.6, 'FORECAST: 389 A QUARTER, WIDE RANGE', 'strap3');
  source(t, 77.3, 'MODEL: ARIMA(0,1,0), THIS PROJECT', 'src3');
}
