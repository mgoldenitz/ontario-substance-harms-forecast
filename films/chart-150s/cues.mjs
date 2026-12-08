// Write out/cues.json from the page's own caption timing (window.CUES), so the .srt matches the screen.
// Run from the library folder: node <film>/cues.mjs <film>
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const LIB = process.env.LIB || `${process.env.HOME || process.env.USERPROFILE}/lemo-opuscar`;
const { openDemo, closeServer, requireDemo } = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const dir = process.argv[2]; requireDemo(dir);
const { browser, page } = await openDemo(dir, { w: 1920, h: 1080, q: '', gl: false });
const cues = await page.evaluate(() => window.CUES.map(c => ({ t0: c.t0, t1: c.t1, text: c.text })));
const out = path.join(dir, 'out', 'cues.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(cues, null, 1));
console.log('cues', cues.length, '->', out);
await browser.close(); closeServer();
