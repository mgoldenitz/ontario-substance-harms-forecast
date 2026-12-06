// Page entry: load fonts and timing, then draw one frame at time t (the renderer calls window.render).
import { E, P, TX, resetFrame, drawPen } from './draw.js';
import { buildTimeline, cues, DUR } from './timeline.js';
import { windowAt, camAt } from './camera.js';
import { drawAxis, drawSeries, drawForecastWorld, drawPins } from './scenes_a.js';
import { drawStrips, drawCaveat } from './scenes_b.js';
import { drawSlope, drawForecast } from './scenes_c.js';
import { buildEvents } from './events.js';

const g = document.getElementById('c').getContext('2d');
await Promise.all(['400 40px Newsreader', 'italic 400 40px Newsreader', '500 40px Caveat', '400 20px "IBM Plex Mono"',
  '500 20px "IBM Plex Mono"'].map(f => document.fonts.load(f)));
const get = async u => { try { const r = await fetch(u); return r.ok ? await r.json() : null; } catch { return null; } };
buildTimeline(await get('lines.json'), await get('out/voice/words.json'));
const CUES = cues(), NOSUB = new URLSearchParams(location.search).has('nosub');

function render(t) {
  resetFrame();
  const cam = camAt(t), w = windowAt(t);
  E.drawPaper(g, cam);
  E.applyCam(g, cam);
  drawAxis(g, t, w, cam);
  drawStrips(g, t, w, cam);
  drawSeries(g, t, w);
  drawForecastWorld(g, t, w, cam);
  drawPins(g, t, w, cam);
  drawCaveat(g, t, w, cam);
  drawSlope(g, t, cam);
  drawForecast(g, t, w, cam);
  drawPen(g, t, cam);
  if (NOSUB) return;
  const c = CUES.find(q => t >= q.t0 && t <= q.t1 + 0.3);
  if (!c) return;
  // A paper fade behind the caption so chart marks never sit under the words.
  g.setTransform(1, 0, 0, 1, 0, 0);
  const grad = g.createLinearGradient(0, 820, 0, 900);
  grad.addColorStop(0, 'rgba(246,243,236,0)'); grad.addColorStop(1, 'rgba(246,243,236,0.94)');
  g.fillStyle = grad; g.fillRect(0, 820, E.W, E.H - 820);
  E.caption(g, c.words, t, { t0: c.t0, t1: c.t1, kicker: c.kicker, size: 40 });
}

window.DUR = DUR;
window.EV = buildEvents();
window.render = render;
// Chart text only: the captions are timed by cues() to the reading rule already.
window.TEXTS = t => { render(t); return TX.slice(); };
window.CUES = CUES;
window.READY = true;
export { P };
