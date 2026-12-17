// Check for change 2026-12-17-real-photos.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (name, cond, extra = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ': ' + extra : ''}`); };

await pg.goto(url);
const r = await pg.evaluate(async () => {
  const out = {};
  for (const [k, t] of [['display', 'DL-WM-02'], ['drum', 'DB-WM-01']]) {
    const src = phSrc(k, t), svg = decodeURIComponent(src.split(',')[1]);
    const img = new Image(); img.src = src; await img.decode().catch(() => {});
    out[k] = { jpeg: svg.includes('data:image/jpeg;base64,'), tag: svg.includes(`>${t}<`), f24: svg.includes('>F24<'), w: img.naturalWidth };
  }
  return out;
});
ok('display uses an embedded JPEG photo', r.display.jpeg);
ok('display shows the F24 readout', r.display.f24);
ok('display carries the asset sticker', r.display.tag);
ok('drum uses an embedded JPEG photo', r.drum.jpeg);
ok('drum carries the asset sticker', r.drum.tag);
ok('drum has no F24 readout', !r.drum.f24);
ok('both images decode', r.display.w > 0 && r.drum.w > 0, `${r.display.w} / ${r.drum.w}`);

if (errs.length) { fail++; console.log('FAIL page errors:', errs); }
await b.close();
console.log(fail ? `${fail} check(s) failed` : 'All checks passed');
process.exit(fail ? 1 : 0);
