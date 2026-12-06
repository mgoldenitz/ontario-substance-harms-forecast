// FORECAST DESK: three stories on Ontario opioid deaths. Scene list, wipes, sound events and the page contract.
import { ctx, W, H, F, C, seg, lerp, eo, resetTX, TX } from './js/core.js';
import { bug, wipeBand } from './js/frame.js';
import { sting, rundown, recap, endCard } from './js/open.js';
import { s1a, s1c } from './js/story1.js';
import { s2a, s2b, s2c, s2d } from './js/story2.js';
import { s3 } from './js/story3.js';

const DUR = 109.0;   // the GitHub line needs 5.1 s on screen to read
// [end time, draw function]. Each scene runs until its end time.
const SCENES = [
  [1.5, sting], [8.625, rundown], [22.75, s1a], [31.625, s1c],
  [44.25, s2a], [52.75, s2b], [60.75, s2c], [76.625, s2d],
  [96.375, s3], [102.625, recap], [DUR + 1, t => endCard(t, 102.5)],
];
const WIPES = [8.5, 31.5, 76.5, 96.25, 102.5]; // band wipes, 0.25 s each
const sceneAt = t => SCENES.find(s => t < s[0])[1];

function render(t) {
  resetTX();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  const w = WIPES.find(w => t >= w && t < w + .25);
  if (w == null) sceneAt(t)(t);
  else {
    // Incoming scene everywhere, then the outgoing scene right of the band.
    const k = (t - w) / .25, x = lerp(-900, W + 900, eo(k));
    sceneAt(w + .26)(t);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x + 189, 0); ctx.lineTo(W + 400, 0); ctx.lineTo(W + 400, H); ctx.lineTo(x - 189, H); ctx.closePath(); ctx.clip();
    sceneAt(w - .01)(t);
    ctx.restore();
    wipeBand(k);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (t < 102.625) bug(t, seg(t, 1.3, 1.6));
  const f = seg(t, 108.25, DUR);
  if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}

// Sound events for mix.py (events.mjs writes them to events.json).
const EV = [
  { t: 0, type: 'sting' },
  ...[4.5, 5.45, 6.4].map(t => ({ t, type: 'row' })),
  ...WIPES.map(t => ({ t, type: 'wipe' })),
  ...[22.75, 44.25, 52.75, 60.75].map(t => ({ t, type: 'cut' })),
  { t: 13.4, type: 'flap' }, { t: 18.3, type: 'flap' },
  { t: 20.9, type: 'stamp' }, { t: 74.3, type: 'stamp' },
  { t: 26.9, type: 'pct' }, { t: 29.8, type: 'pct' },
  ...[37.4, 61.1, 67.0].map(t => ({ t, type: 'pin' })),
  { t: 50.0, type: 'burst' },
  ...[97, 98, 99].map(t => ({ t, type: 'tick' })),
  { t: 99.8, type: 'why' }, { t: 102.5, type: 'end' },
];
const VO_AT = { n01: 1.75, n02: 9.0, n03: 17.0, n04: 23.0, n05: 32.0, n06: 37.25, n07: 44.5, n08: 52.85, n09: 61.25, n10: 70.45, n11: 77.35, n12: 86.05, n13: 96.75 };
for (const id in VO_AT) EV.push({ t: VO_AT[id], type: 'vo', id });

window.DUR = DUR; window.EV = EV; window.render = render; window.TEXTS = t => { render(t); return TX; };
(async () => {
  await Promise.all([F.b8(40), F.b6(40), F.mono(40)].map(f => document.fonts.load(f, 'Aa0·')));
  render(0); window.READY = true;
})();
