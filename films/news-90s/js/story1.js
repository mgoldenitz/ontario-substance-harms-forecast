// Story 1, THE DROP: split-flap 581 to 330 beside the quarterly bars, then Ontario vs Canada rates.
import { ctx, W, C, F, seg, lerp, eo, back, text } from './core.js';
import { studioBg, strap, source, kicker, stamp, flapRow, cam } from './frame.js';
import { QUARTERS, DROP, RATES } from './data.js';

const HEAD = 'ONTARIO DEATHS FELL 43% IN TWO QUARTERS';
function frameS1(t) {
  kicker(t, 8.9, 'STORY 1 · THE DROP', 'Q3 2024 TO Q1 2025', 'k1');
  strap(t, 10.2, HEAD, 'strap1');
  source(t, 9.6, 'SOURCE: PHAC HEALTH INFOBASE', 'src1');
}

// Quarterly bars, right side. Bars grow one after another from 9.3 s.
function bars(t) {
  const x0 = 860, base = 780, slot = 74, bw = 50, py = .74; // px per death
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
  [200, 400, 600].forEach(v => {
    ctx.beginPath(); ctx.moveTo(x0 - 20, base - v * py); ctx.lineTo(x0 + slot * 13, base - v * py); ctx.stroke();
    text(String(v), x0 - 30, base - v * py + 8, F.mono(22), C.grey2, 'right');
  });
  text('OPIOID DEATHS PER QUARTER, ONTARIO', x0 - 20, 200, F.b6(32), C.grey, 'left', 2, 'bars-title');
  QUARTERS.forEach(([q, v], i) => {
    const g = eo(seg(t, 9.3 + i * .3, 9.3 + i * .3 + .5)); if (g <= 0) return;
    const x = x0 + i * slot, h = v * py * g;
    const lit = (i === 6 && t >= 13.7) || (DROP.includes(i) && t >= 18.5);
    const after = i > 8;
    ctx.fillStyle = lit ? C.amber : after ? '#4A5666' : C.grey2;
    ctx.fillRect(x, base - h, bw, h);
    text(q, x + bw / 2, base + 34, F.mono(18), C.grey2, 'center');
    if (lit) text(String(v), x + bw / 2, base - h - 14, F.b8(30), C.amberL, 'center', 0, 'bar' + i);
  });
  ctx.fillStyle = C.line; ctx.fillRect(x0 - 20, base, slot * 13 + 20, 3);
}

// 8.75 to 22.75 s.
export function s1a(t) {
  studioBg(t);
  ctx.save();
  cam(960, 520, lerp(1, 1.06, seg(t, 8.75, 22.75))); // slow push
  // Split-flap panel, left.
  ctx.fillStyle = 'rgba(30,40,53,.9)'; ctx.fillRect(96, 250, 640, 500);
  const second = t >= 18.3;
  text(second ? 'Q1 2025' : 'Q3 2024', 416, 330, F.b8(44), C.amber, 'center', 6, second ? 'flap-q2' : 'flap-q1');
  const val = second ? '330' : t >= 13.4 ? '581' : '   ';
  const from = second ? '581' : '   ';
  flapRow(t, second ? 18.3 : 13.4, 146, 380, 168, 230, from, val, 'flap');
  text('OPIOID DEATHS IN ONE QUARTER', 416, 690, F.b6(30), C.grey, 'center', 2, 'flap-sub');
  bars(t);
  ctx.restore();
  stamp(t, 20.9, '-43%', 416, 800, C.amber, 110, 'stamp43');
  frameS1(t);
}

// Paired bars: rate per 100,000 in 2024 and 2025. 22.75 to 31.5 s.
function pair(t, x, label, vals, color, tIn, tFall, pctLabel, tPct, id) {
  const base = 760, py = 24;
  const a = eo(seg(t, tIn, tIn + .5)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  text(label, x + 170, base + 92, F.b8(48), color === C.amber ? C.paper : C.grey, 'center', 6, id);
  const h0 = vals[0] * py * a;
  ctx.fillStyle = color === C.amber ? '#7A5A2A' : '#3E4855'; ctx.fillRect(x, base - h0, 150, h0);
  text('2024', x + 75, base + 32 + 0, F.mono(22), C.grey2, 'center');
  text(vals[0].toFixed(1), x + 75, base - h0 - 16, F.b8(40), C.grey, 'center', 0, id + '-24');
  const f = eo(seg(t, tFall, tFall + .6));
  if (f > 0) {
    const h1 = lerp(vals[0], vals[1], f) * py;
    ctx.fillStyle = color; ctx.fillRect(x + 190, base - h1, 150, h1);
    text(lerp(vals[0], vals[1], f).toFixed(1), x + 265, base - h1 - 16, F.b8(40), color === C.amber ? C.amberL : C.paper, 'center', 0, id + '-25');
    text('2025', x + 265, base + 32, F.mono(22), C.grey2, 'center');
  }
  const p = back(seg(t, tPct, tPct + .35));
  if (p > 0) {
    ctx.save(); ctx.translate(x + 170, 300); ctx.scale(p, p);
    text(pctLabel, 0, 0, F.b8(100), color === C.amber ? C.amber : C.paper, 'center', 2, id + '-pct');
    ctx.restore();
  }
  ctx.restore();
}

export function s1c(t) {
  studioBg(t);
  ctx.save();
  cam(960, 540, lerp(1.04, 1, eo(seg(t, 22.75, 24))));
  text('OPIOID DEATH RATE PER 100,000 PEOPLE', W / 2, 170, F.b6(36), C.grey, 'center', 3, 'rate-title');
  pair(t, 380, 'ONTARIO', RATES.on, C.amber, 23.1, 26.2, '-38%', 26.9, 'on');
  pair(t, 1160, 'CANADA', RATES.ca, C.grey, 28.4, 28.9, '-15%', 29.8, 'ca');
  ctx.fillStyle = C.line; ctx.fillRect(300, 760, 1320, 3);
  ctx.restore();
  frameS1(t);
}
