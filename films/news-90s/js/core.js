// Shared canvas, palette, fonts, easing helpers and the text registry (window.TEXTS reads TX for readcheck).
export const W = 1920, H = 1080;
export const cv = document.getElementById('out');
export const ctx = cv.getContext('2d');

// FORECAST DESK palette: night navy, amber for the story, cyan for the forecast.
export const C = {
  ink: '#0E141C', ink2: '#151D28', ink3: '#1E2835', line: '#3A4757',
  amber: '#F2A93B', amberL: '#F7C46E', amberD: '#C9821C',
  cyan: '#55C7DB', cyanD: '#2A8FA3',
  paper: '#EEF1F4', white: '#FFFFFF', grey: '#B9C1CB', grey2: '#6F7B89',
};
export const F = {
  b8: s => `800 ${s}px Barlow`, b6: s => `600 ${s}px Barlow`,
  b6i: s => `italic 600 ${s}px Barlow`, mono: s => `500 ${s}px Plex`,
};

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eo = x => 1 - Math.pow(1 - x, 3);
export const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const back = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
export function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function mixc(a, b, k) {
  const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`;
}

// Text registry: every text drawn with an id is recorded with its screen box.
export const TX = [];
export function resetTX() { TX.length = 0; }
export function text(s, x, y, font, color, align = 'left', ls = 0, id = null) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = ls + 'px'; ctx.fillText(s, x, y);
  const w = ctx.measureText(s).width; ctx.letterSpacing = '0px';
  if (id && ctx.globalAlpha > .05) {
    const m = ctx.getTransform(); const fs = parseInt(font.match(/(\d+)px/)[1]);
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    const p0 = m.transformPoint({ x: x0, y: y - fs }), p1 = m.transformPoint({ x: x0 + w, y: y + 8 });
    TX.push({ id, text: s, x0: Math.min(p0.x, p1.x), y0: Math.min(p0.y, p1.y), x1: Math.max(p0.x, p1.x), y1: Math.max(p0.y, p1.y) });
  }
  return w;
}
export function tw(s, font, ls = 0) {
  ctx.font = font; ctx.letterSpacing = ls + 'px'; const w = ctx.measureText(s).width; ctx.letterSpacing = '0px'; return w;
}
export function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// Polyline drawn up to g segments (g may be fractional), for lines that draw on.
export function polyline(pts, g) {
  if (g <= 0) return;
  ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && i - 1 < g; i++) {
    const f = clamp(g - (i - 1));
    ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f));
  }
  ctx.stroke();
}
