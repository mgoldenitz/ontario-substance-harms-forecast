// Small drawing helpers shared by the scenes: screen-space labels (with their boxes for readcheck) and the pencil.
import * as E from '/styles/dataviz/demo/engine.js';
import { clamp, seg } from '/core/lib.js';

export { E };
export const P = E.P;
export const TX = [];      // text boxes on screen this frame: {id, text, x0, y0, x1, y1, pass?}
export const PEN = [];     // pencil jobs this frame: {t0, t1, tip: [world x, y]} or {..., screen: [x, y]}

export function resetFrame() { TX.length = 0; PEN.length = 0; }

// A label at a world point, drawn at a fixed screen size. kind 'hand' = Caveat pencil, 'type' = set type.
export function lab(g, cam, text, wx, wy, o = {}) {
  const { kind = 'hand', size = 30, color, align = 'left', progress = 1, alpha = 1, id = text, pass = false,
    weight, font, dx = 0, dy = 0 } = o;
  if (alpha <= 0.01 || progress <= 0) return null;
  const [px, py] = E.w2s(cam, wx, wy), sx = px + dx, sy = py + dy;
  return labS(g, text, sx, sy, { kind, size, color, align, progress, alpha, id, pass, weight, font });
}

// The same, at a screen point.
export function labS(g, text, sx, sy, o = {}) {
  const { kind = 'hand', size = 30, color, align = 'left', progress = 1, alpha = 1, id = text, pass = false, weight, font } = o;
  if (alpha <= 0.01 || progress <= 0) return null;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  let left, w;
  if (kind === 'hand') {
    const r = E.handText(g, text, sx, sy, { size, color: color || P.blue, progress, align, alpha, weight: weight || 500 });
    left = r.left; w = r.w;
  } else {
    w = E.setType(g, text, sx, sy, { size, color: color || P.inkSoft, align, progress, alpha, weight: weight || 400, font: font || 'IBM Plex Mono' });
    left = align === 'right' ? sx - w : align === 'center' ? sx - w / 2 : sx;
  }
  g.restore();
  const box = { id, text, x0: left, y0: sy - size * 0.85, x1: left + w, y1: sy + size * 0.3 };
  const onScreen = box.x1 > 0 && box.x0 < E.W && box.y1 > 0 && box.y0 < E.H;
  if (alpha > 0.5 && onScreen) TX.push(pass ? { ...box, pass: true } : box);
  return box;
}

// Fade in over fi seconds from a, fade out over fo seconds before b.
export const vis = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));

// A pencil stroke in world space that the pencil follows while it draws.
export function stroke(g, t, pts, t0, dur, o = {}) {
  const pr = clamp((t - t0) / dur);
  if (pr <= 0) return;
  const tip = E.pencilStroke(g, pts, { ...o, progress: pr });
  if (tip) PEN.push({ t0, t1: t0 + dur, tip });
}

// Draw the pencil for the latest job that is active (it lifts away for 0.5 s after the job ends).
export function drawPen(g, t, cam) {
  let job = null;
  for (const j of PEN) if (t >= j.t0 && t <= j.t1 + 0.5 && (!job || j.t0 >= job.t0)) job = j;
  if (!job) return;
  const lift = seg(t, job.t1, job.t1 + 0.5);
  const tip = job.screen || E.w2s(cam, job.tip[0], job.tip[1]);
  E.drawPencil(g, { tip, s: 0.72 * Math.pow(cam.zoom, 0.6), lift, alpha: 1 - lift });
}
