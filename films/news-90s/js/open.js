// Opening sting, rundown, recap (the rundown with ticks) and end card.
import { ctx, W, H, C, F, clamp, seg, lerp, eo, eio, back, text, tw } from './core.js';
import { studioBg } from './frame.js';

const ROWS = ['THE DROP', 'THE DRUG SUPPLY', 'THE FORECAST'];
const VERDICTS = ['-43% IN TWO QUARTERS', 'TRANQUILIZERS UP, FENTANYL DOWN', '389 A QUARTER, 87 TO 691'];

function plate(label, w, h) {
  ctx.fillStyle = C.ink3;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 30, -h / 2); ctx.lineTo(w / 2 + 30, -h / 2); ctx.lineTo(w / 2 - 30, h / 2); ctx.lineTo(-w / 2 - 30, h / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.amber;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 30, -h / 2); ctx.lineTo(-w / 2 + 80, -h / 2); ctx.lineTo(-w / 2 + 20, h / 2); ctx.lineTo(-w / 2 - 30, h / 2); ctx.closePath(); ctx.fill();
  text(label, 30, h * .2, F.b8(Math.round(h * .55)), C.paper, 'center', 8);
}

// 0 to 1.5 s: the channel plate flies in, holds, then shrinks toward the bug.
export function sting(t) {
  studioBg(t);
  const fly = eo(seg(t, 0, .45)), out = eio(seg(t, 1.05, 1.5));
  ctx.save();
  ctx.translate(lerp(lerp(-900, W / 2, fly), W - 270, out), lerp(H / 2, 96, out));
  const s = lerp(1, .32, out); ctx.scale(s, s);
  plate('FORECAST DESK', 1100, 170);
  ctx.restore();
  // Two thin amber rules sweep across with the plate.
  ctx.fillStyle = C.amber; ctx.globalAlpha = 1 - out;
  ctx.fillRect(0, H / 2 - 130, W * fly, 4); ctx.fillRect(W * (1 - fly), H / 2 + 126, W * fly, 4);
  ctx.globalAlpha = 1;
}

function dateBlock(t, t0) {
  const k = eo(seg(t, t0, t0 + .5)); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, lerp(30, 0, k));
  ctx.fillStyle = C.amber; ctx.fillRect(448, 150, 8, 120);
  text('DEC 2026', 480, 205, F.b8(56), C.amber, 'left', 6, 'date');
  text('ONTARIO OPIOID DEATHS: THREE STORIES', 480, 258, F.b6(36), C.grey, 'left', 2, 'rundown-sub');
  ctx.restore();
}

// One rundown row. arrive: slide-in time. tick: time the verdict and tick show (or null).
function row(t, i, arrive, tick) {
  const k = eo(seg(t, arrive, arrive + .4)); if (k <= 0) return;
  const y = 330 + i * 170, x = lerp(W + 40, 448, k);
  ctx.save();
  ctx.fillStyle = 'rgba(30,40,53,.92)'; ctx.fillRect(x, y, 1024, 140);
  ctx.fillStyle = C.amber; ctx.fillRect(x, y, 120, 140);
  text(String(i + 1), x + 60, y + 102, F.b8(96), C.ink, 'center');
  const tk = tick == null ? 0 : seg(t, tick, tick + .3);
  text(ROWS[i], x + 160, y + (tk > 0 ? 66 : 92), F.b8(tk > 0 ? 48 : 64), C.paper, 'left', 3, 'row' + i);
  if (tk > 0) {
    ctx.globalAlpha *= tk;
    text(VERDICTS[i], x + 160, y + 116, F.b6(38), C.amberL, 'left', 1, 'verdict' + i);
    ctx.globalAlpha = 1;
    // Tick mark drawn as a stroke that grows.
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 12; ctx.lineCap = 'round';
    const a = [x + 940, y + 72], b = [x + 968, y + 100], c = [x + 1010, y + 42];
    ctx.beginPath(); ctx.moveTo(...a);
    const p = eo(tk);
    if (p < .4) ctx.lineTo(lerp(a[0], b[0], p / .4), lerp(a[1], b[1], p / .4));
    else { ctx.lineTo(...b); ctx.lineTo(lerp(b[0], c[0], (p - .4) / .6), lerp(b[1], c[1], (p - .4) / .6)); }
    ctx.stroke();
  }
  ctx.restore();
}

export function rundown(t) {
  studioBg(t);
  dateBlock(t, 1.6);
  [4.95, 5.95, 7.25].forEach((a, i) => row(t, i, a, null));
}

export function recap(t) {
  studioBg(t);
  dateBlock(t, 96.4);
  [97.0, 98.0, 99.0].forEach((tk, i) => row(t, i, 96.5 + i * .12, tk));
  const k = back(seg(t, 99.8, 100.15));
  if (k > 0) {
    ctx.save(); ctx.translate(960, 900); ctx.scale(k, k);
    const s = 'WHY: AN OPEN QUESTION', w = tw(s, F.b8(60), 5) + 80;
    ctx.fillStyle = C.paper; ctx.fillRect(-w / 2, -50, w, 96);
    text(s, 0, 22, F.b8(60), C.ink, 'center', 5, 'why');
    ctx.restore();
  }
}

const SOURCES = [
  'Deaths: PHAC Health Infobase',
  'Events: news.ontario.ca, CBC News',
  'Drug checking: Toronto Drug Checking Service',
  'Forecast: ARIMA(0,1,0), this project',
];

export function endCard(t, t0) {
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  const k = eo(seg(t, t0 + .1, t0 + .6));
  ctx.save(); ctx.globalAlpha *= k;
  ctx.translate(W / 2, 250); plate('FORECAST DESK', 760, 120); ctx.setTransform(1, 0, 0, 1, 0, 0);
  text('ONTARIO SUBSTANCE HARMS FORECAST', W / 2, 400, F.b6(40), C.amber, 'center', 4, 'end-title');
  ctx.restore();
  SOURCES.forEach((s, i) => {
    const a = seg(t, t0 + .5 + i * .12, t0 + .9 + i * .12); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    text(s, W / 2, 520 + i * 64, F.mono(30), C.grey, 'center', 0, 'src' + i);
    ctx.restore();
  });
  const g = seg(t, t0 + 1.2, t0 + 1.7); if (g <= 0) return;
  ctx.save(); ctx.globalAlpha *= g;
  text('github.com/mgoldenitz/ontario-substance-harms-forecast', W / 2, 880, F.mono(32), C.amber, 'center', 0, 'github');
  ctx.restore();
}

