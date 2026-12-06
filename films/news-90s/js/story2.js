// Story 2, THE SUPPLY: news-search timeline, tranquilizer share, fentanyl amount, then all four events beside the deaths.
import { ctx, W, C, F, clamp, seg, lerp, eo, eio, back, text, polyline } from './core.js';
import { studioBg, strap, source, kicker, cornerTag, stamp, cam } from './frame.js';
import { TRANQ, FENT, EVENTS } from './data.js';

const MONTHS = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR'];
const AXY = 680, mx = m => 160 + m * 200; // m = months from 1 Aug 2024
const CARD_T = [37.4, 44.5, 61.1, 67.0];
const TDCS = 'SOURCE: TORONTO DRUG CHECKING SERVICE';

function frameS2(t, src, id) {
  kicker(t, 31.9, 'STORY 2 · THE SUPPLY', 'AUG 2024 TO MAR 2025', 'k2');
  strap(t, 33.0, 'A DRUG SUPPLY THAT CHANGED', 'strap2');
  source(t, 32.5, src, id);
}

function title(t, t0, s, y) {
  const a = seg(t, t0, t0 + .4); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  text(s, W / 2, y, F.b6(36), C.grey, 'center', 3, 'title');
  ctx.restore();
}

// Month axis for the timeline. It grows from t0.
function axis(t, t0) {
  const g = eo(seg(t, t0, t0 + 1.3));
  ctx.fillStyle = C.line; ctx.fillRect(mx(0), AXY - 2, (mx(8) - mx(0)) * g, 4);
  MONTHS.forEach((m, i) => {
    const a = seg(t, t0 + i * .1, t0 + i * .1 + .3); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = C.line; ctx.fillRect(mx(i) - 1, AXY - 10, 2, 20);
    text(m, mx(i + .5), AXY + 38, F.mono(24), C.grey, 'center', 1, 'm' + i);
    if (i === 0 || i === 5) text(i ? '2025' : '2024', mx(i + .5), AXY + 70, F.mono(20), C.grey2, 'center');
    ctx.restore();
  });
}

// One event: a pin on the axis (hollow until its card lands) and a card on a stem.
function card(t, i, dim) {
  const e = EVENTS[i], px = mx(e.m);
  const pin = back(seg(t, 34.3 + i * .12, 34.65 + i * .12));
  const k = eo(seg(t, CARD_T[i], CARD_T[i] + .45));
  if (pin > 0) {
    ctx.beginPath(); ctx.arc(px, AXY, 14 * pin, 0, Math.PI * 2);
    ctx.fillStyle = k > 0 ? C.amber : C.ink; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = C.amber; ctx.stroke();
  }
  if (k <= 0) return;
  const w = 440, h = 150, top = i % 2 ? 420 : 240, x = clamp(px - w / 2, 96, 1824 - w);
  const ids = dim < .5; // dimmed cards are not read, so they leave the reading check
  ctx.save(); ctx.globalAlpha *= k * (1 - .7 * dim);
  ctx.strokeStyle = C.amber; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(px, top + h); ctx.lineTo(px, lerp(top + h, AXY - 14, k)); ctx.stroke();
  ctx.translate(0, lerp(-30, 0, k));
  ctx.fillStyle = 'rgba(30,40,53,.95)'; ctx.fillRect(x, top, w, h);
  ctx.fillStyle = C.amber; ctx.fillRect(x, top, w, 8);
  text(e.date, x + 24, top + 46, F.mono(24), C.amber, 'left', 1, ids && 'cd' + i);
  text(e.head, x + 24, top + 94, F.b8(40), C.paper, 'left', 2, ids && 'ch' + i);
  text(e.sub, x + 24, top + 132, F.b6(28), C.grey, 'left', 1, ids && 'cs' + i);
  ctx.restore();
}

// 31.625 to 44.25 s: the axis grows, the pins drop, the first card lands.
export function s2a(t) {
  studioBg(t);
  const k = eio(seg(t, 31.75, 37));
  ctx.save(); cam(lerp(500, 960, k), 540, lerp(1.25, 1, k));
  axis(t, 32.2);
  for (let i = 0; i < 4; i++) card(t, i, 0);
  ctx.restore();
  title(t, 36.4, '4 DATED EVENTS FROM A NEWS SEARCH', 200);
  frameS2(t, 'SOURCES: ONTARIO NEWSROOM, CBC NEWS', 'src2');
}

// Share of expected-fentanyl samples with a tranquilizer, Aug 2024 to Mar 2025.
const TX0 = 260, TBASE = 780, tpx = i => TX0 + i * 200, tpy = p => TBASE - p * 5;
const TPTS = TRANQ.map(([, a, n], i) => [tpx(i), tpy(a / n * 100)]);
function tranqLine(t) {
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
  [25, 50].forEach(v => {
    ctx.beginPath(); ctx.moveTo(220, tpy(v)); ctx.lineTo(1700, tpy(v)); ctx.stroke();
    text(v + '%', 205, tpy(v) + 8, F.mono(22), C.grey2, 'right');
  });
  ctx.fillStyle = C.line; ctx.fillRect(220, TBASE, 1480, 3);
  TRANQ.forEach(([m], i) => text(m, tpx(i), TBASE + 40, F.mono(24), C.grey, 'center', 1, 'tm' + i));
  const g = seg(t, 44.6, 47.0) * (TPTS.length - 1);
  ctx.strokeStyle = C.amber; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  polyline(TPTS, g);
  TPTS.forEach(([x, y], i) => {
    if (g < i) return;
    ctx.beginPath(); ctx.arc(x, y, i === 2 ? 12 : 8, 0, Math.PI * 2);
    ctx.fillStyle = i === 2 ? C.amberL : C.amber; ctx.fill();
  });
}

// The October burst, drawn in screen space after the push.
function burst(t) {
  const b = seg(t, 50.0, 50.7);
  if (b > 0 && b < 1) {
    ctx.save(); ctx.globalAlpha = 1 - b; ctx.strokeStyle = C.amberL; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(960, 540, lerp(16, 150, eo(b)), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  const L = back(seg(t, 50.0, 50.35)); if (L <= 0) return;
  ctx.save(); ctx.translate(960, 400); ctx.scale(L, L);
  text('51%', 0, 0, F.b8(110), C.amber, 'center', 2, 'burst');
  text('120 OF 236 SAMPLES', 0, 50, F.mono(30), C.paper, 'center', 1, 'burst-n');
  ctx.restore();
}

// 44.25 to 52.75 s.
export function s2b(t) {
  studioBg(t);
  const k = eio(seg(t, 48.5, 50.0));
  ctx.save(); cam(660, 526, lerp(1, 1.35, k), 300 * k, 14 * k);
  tranqLine(t);
  ctx.restore();
  burst(t);
  title(t, 44.4, 'EXPECTED-FENTANYL SAMPLES WITH A VET TRANQUILIZER', 240);
  cornerTag(t, 45.0, 'TORONTO SAMPLES ONLY', 'tag2b');
  frameS2(t, TDCS, 'src2b');
}

// Median fentanyl amount, Jul to Dec 2024.
function fentBars(t) {
  const x0 = 460, slot = 180, bw = 120, base = 780, py = 90;
  ctx.fillStyle = C.line; ctx.fillRect(420, base, 1100, 3);
  FENT.forEach(([m, v], i) => {
    const g = eo(seg(t, 53.0 + i * .15, 53.5 + i * .15));
    const x = x0 + i * slot, h = v * py * g;
    const lit = (i === 4 && t >= 56.9) || (i === 1 && t >= 59.1);
    ctx.fillStyle = lit ? C.cyan : C.cyanD; ctx.fillRect(x, base - h, bw, h);
    text(m, x + bw / 2, base + 40, F.mono(24), C.grey, 'center', 1, 'fm' + i);
    const p = back(seg(t, i === 4 ? 56.9 : 59.1, (i === 4 ? 56.9 : 59.1) + .35));
    if ((i === 4 || i === 1) && p > 0) {
      ctx.save(); ctx.translate(x + bw / 2, i === 4 ? 650 : base - h - 18); ctx.scale(p, p);
      text(v.toFixed(1) + '%', 0, 0, F.b8(52), C.paper, 'center', 1, 'fv' + i);
      ctx.restore();
    }
  });
  text('2024', 420, base + 76, F.mono(20), C.grey2, 'left');
  const d = eo(seg(t, 56.9, 57.5)); if (d <= 0) return;
  ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = C.paper; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(420, base - py); ctx.lineTo(lerp(420, 1520, d), base - py); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= d;
  text('1%', 1540, base - py + 9, F.mono(26), C.paper, 'left', 0, 'one-pct');
  ctx.restore();
}

// 52.75 to 60.75 s.
export function s2c(t) {
  studioBg(t);
  ctx.save(); cam(960, 560, lerp(1, 1.04, seg(t, 52.75, 60.75)));
  fentBars(t);
  ctx.restore();
  title(t, 52.75, 'MEDIAN FENTANYL AMOUNT IN SAMPLES WITH FENTANYL', 240);
  cornerTag(t, 52.4, 'TORONTO SAMPLES ONLY', 'tag2c');
  frameS2(t, TDCS, 'src2c');
}

// Ontario deaths per quarter, under the months they cover.
const STRIP = [['Q3 2024', 581, 96, 560], ['Q4 2024', 436, 560, 1160], ['Q1 2025', 330, 1160, 1760]];
function deathsStrip(t, t0) {
  STRIP.forEach(([q, v, a, b], i) => {
    const k = eo(seg(t, t0 + i * .2, t0 + i * .2 + .4)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= k;
    ctx.fillStyle = i ? 'rgba(242,169,59,.16)' : 'rgba(185,193,203,.12)'; ctx.fillRect(a + 4, 775, b - a - 8, 70);
    text(q, a + 24, 820, F.mono(22), C.grey, 'left', 1, 'sq' + i);
    text(v + ' DEATHS', b - 24, 824, F.b8(36), i ? C.amberL : C.paper, 'right', 1, 'sv' + i);
    ctx.restore();
  });
}

// 60.75 to 76.625 s: all four cards, the deaths strip, then "cause not shown".
export function s2d(t) {
  studioBg(t);
  const dim = eo(seg(t, 74.1, 74.5));
  ctx.save(); cam(960, 520, lerp(1, 1.03, seg(t, 60.75, 76.625)));
  axis(t, 32.2);
  for (let i = 0; i < 4; i++) card(t, i, dim);
  deathsStrip(t, 69.9);
  ctx.restore();
  title(t, 60.75, '4 DATED EVENTS FROM A NEWS SEARCH', 200);
  cornerTag(t, 71.8, 'TORONTO SAMPLES ONLY', 'tag2d');
  if (dim > 0) { ctx.fillStyle = `rgba(14,20,28,${.85 * dim})`; ctx.fillRect(560, 390, 800, 160); }
  stamp(t, 74.4, 'CAUSE NOT SHOWN', 960, 470, C.amber, 90, 'stamp-cause');
  frameS2(t, 'SOURCES: NEWS SEARCH, TDCS, PHAC', 'src2d');
}
