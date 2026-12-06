// Broadcast frame parts: studio background, strap, source line, corner tag, bug, stamp, split-flap tile, band wipe.
import { ctx, W, H, C, F, clamp, seg, lerp, eo, back, text, tw, rrect, TX } from './core.js';

export function studioBg(t, tint = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.ink2); g.addColorStop(1, C.ink);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Slow light sweep so the plate is never a still.
  const sx = ((t * 40) % (W + 1200)) - 600;
  const lg = ctx.createLinearGradient(sx - 500, 0, sx + 500, H);
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, `rgba(85,199,219,${.035 + tint})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  // Faint studio grid.
  ctx.strokeStyle = 'rgba(255,255,255,.035)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // Vignette.
  const v = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// Lower-third strap: amber tab plus a white headline bar that slides in.
export function strap(t, t0, head, id) {
  const k = eo(seg(t, t0, t0 + .45)), k2 = eo(seg(t, t0 + .15, t0 + .7));
  if (k <= 0) return;
  const y = 872, tab = 'OPIOID DEATHS';
  const tabW = tw(tab, F.b8(30), 3) + 48;
  ctx.save();
  ctx.fillStyle = C.amber; ctx.fillRect(lerp(-tabW, 96, k), y, tabW, 54);
  text(tab, lerp(-tabW, 96, k) + 24, y + 39, F.b8(30), C.ink, 'left', 3);
  const hw = tw(head, F.b8(54), 1) + 64;
  ctx.beginPath(); ctx.rect(96, y + 54, hw * k2, 84); ctx.clip();
  ctx.fillStyle = C.paper; ctx.fillRect(96, y + 54, hw, 84);
  ctx.fillStyle = C.amber; ctx.fillRect(96, y + 54, 10, 84);
  text(head, 130, y + 116, F.b8(54), C.ink, 'left', 1, id);
  ctx.restore();
}

export function source(t, t0, s, id) {
  const a = seg(t, t0, t0 + .4); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  text(s, W - 96, 1040, F.mono(24), C.grey, 'right', 1, id);
  ctx.restore();
}

// Amber tag under the bug, top right (for limits such as "TORONTO SAMPLES ONLY").
export function cornerTag(t, t0, s, id) {
  const k = back(seg(t, t0, t0 + .35)); if (k <= 0) return;
  const w = tw(s, F.b8(32), 3) + 40;
  ctx.save(); ctx.translate(W - 110 - w, 168); ctx.scale(1, k);
  ctx.fillStyle = C.amber; ctx.fillRect(0, -40, w, 54);
  text(s, 20, 0, F.b8(32), C.ink, 'left', 3, id);
  ctx.restore();
}

// Story kicker, top left: "STORY 1 · THE DROP" and the dates it covers.
export function kicker(t, t0, head, dates, id) {
  const k = eo(seg(t, t0, t0 + .4)); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(lerp(-40, 0, k), 0);
  ctx.fillStyle = C.amber; ctx.fillRect(96, 62, 8, 76);
  text(head, 124, 100, F.b8(40), C.paper, 'left', 4, id);
  text(dates, 124, 134, F.mono(24), C.amber, 'left', 1, id && id + '-d');
  ctx.restore();
}

// Camera: scale s around the point (cx, cy).
export function cam(cx, cy, s, dx = 0, dy = 0) {
  ctx.translate(cx + dx, cy + dy); ctx.scale(s, s); ctx.translate(-cx, -cy);
}

// Channel bug, top right, after the sting.
export function bug(t, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.translate(W - 96, 70);
  ctx.fillStyle = 'rgba(14,20,28,.75)';
  ctx.beginPath(); ctx.moveTo(-330, 0); ctx.lineTo(0, 0); ctx.lineTo(-14, 52); ctx.lineTo(-344, 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(-330, 0); ctx.lineTo(-310, 0); ctx.lineTo(-324, 52); ctx.lineTo(-344, 52); ctx.closePath(); ctx.fill();
  text('FORECAST DESK', -26, 38, F.b8(32), C.paper, 'right', 4);
  ctx.restore();
}

// Verdict stamp: an outlined box that lands with an overshoot.
export function stamp(t, t0, s, x, y, color = C.amber, size = 96, id) {
  const p = seg(t, t0, t0 + .3); if (p <= 0) return;
  const sc = lerp(1.8, 1, eo(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.06); ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp(p * 3);
  const w = tw(s, F.b8(size), 4) + 64, h = size * 1.25;
  ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.strokeRect(-w / 2, -h / 2, w, h);
  text(s, 0, size * .36, F.b8(size), color, 'center', 4, id);
  ctx.restore();
}

// One split-flap character cell. k goes 0 to 1 while the flap turns from a to b.
export function flapCell(x, y, w, h, a, b, k) {
  const font = F.b8(Math.round(h * .82));
  const face = (ch, clipTop) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x, clipTop ? y : y + h / 2, w, h / 2); ctx.clip();
    rrect(x, y, w, h, 10); ctx.fillStyle = C.ink3; ctx.fill();
    text(ch, x + w / 2, y + h * .8, font, C.paper, 'center');
    ctx.restore();
  };
  face(k < 1 ? b : b, true);   // top half shows the new value behind the flap
  face(k < .5 ? a : b, false); // bottom half shows the old value until the flap falls
  if (k > 0 && k < 1) {
    const top = k < .5; const s = top ? 1 - k * 2 : (k - .5) * 2;
    ctx.save(); ctx.translate(0, y + h / 2); ctx.scale(1, Math.max(s, .001)); ctx.translate(0, -(y + h / 2));
    ctx.beginPath(); ctx.rect(x, top ? y : y + h / 2, w, h / 2); ctx.clip();
    rrect(x, y, w, h, 10); ctx.fillStyle = top ? C.ink3 : '#273344'; ctx.fill();
    text(top ? a : b, x + w / 2, y + h * .8, font, C.paper, 'center');
    ctx.restore();
  }
  ctx.fillStyle = C.ink; ctx.fillRect(x, y + h / 2 - 2, w, 4);
}

// A row of flap cells; each cell starts a little after the one before it.
export function flapRow(t, t0, x, y, w, h, from, to, id) {
  const n = Math.max(from.length, to.length);
  const A = from.padStart(n, ' '), B = to.padStart(n, ' ');
  for (let i = 0; i < n; i++) {
    const k = A[i] === B[i] ? 1 : seg(t, t0 + i * .08, t0 + i * .08 + .32);
    flapCell(x + i * (w + 12), y, w, h, A[i], B[i], k);
  }
  if (id && t >= t0 && ctx.globalAlpha > .05) { // record the number for the reading check
    const m = ctx.getTransform(), p0 = m.transformPoint({ x, y }), p1 = m.transformPoint({ x: x + n * (w + 12), y: y + h });
    TX.push({ id, text: to.trim(), x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y });
  }
}

// Diagonal band wipe. k: 0 to 1. Returns true when the incoming scene shows.
export function wipeBand(k, color = C.amber) {
  const x = lerp(-900, W + 900, eo(k));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.translate(x, H / 2); ctx.transform(1, 0, -.35, 1, 0, 0);
  ctx.fillStyle = C.ink; ctx.fillRect(-640, -H, 1280, H * 2);
  ctx.fillStyle = color; ctx.fillRect(-700, -H, 90, H * 2); ctx.fillRect(610, -H, 90, H * 2);
  ctx.restore();
}
