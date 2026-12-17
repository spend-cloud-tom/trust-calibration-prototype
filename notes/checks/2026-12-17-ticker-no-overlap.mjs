// Check for change 2026-12-17-ticker-no-overlap.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Real time, not a fake clock: the check samples CSS animations, which a fake clock does not drive. Takes about 12 s.
// Exits 1 on failure.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const check = (name, ok, info = '') => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };

await pg.goto(url);
// Scenario 1, path 1, Moment 2: the agent ticker
await pg.click('text=Scenario 1'); await pg.click('[data-act=step][data-arg="1"]');
await pg.waitForSelector('.tk-i.out', { timeout: 10000 });

const names = await pg.$$eval('.tk-i', els => els.map(e => getComputedStyle(e).animationName));
check('ticker items animate (tkout / tkin running)', names.join() === 'tkout,tkin', names.join());

let worst = 0, clipped = [], seen = new Set();
const t0 = Date.now();
while (Date.now() - t0 < 11000) {
  await pg.waitForTimeout(40);
  const r = await pg.evaluate(() => { const tk = document.querySelector('.tk'); if (!tk) return null; const box = tk.getBoundingClientRect().height;
    return [...tk.querySelectorAll('.tk-i')].map(i => ({ op: +getComputedStyle(i).opacity, h: i.getBoundingClientRect().height, box, t: i.querySelector('.t').textContent })); });
  if (!r) break;
  if (r.length === 2) worst = Math.max(worst, Math.min(r[0].op, r[1].op));
  for (const i of r) if (!seen.has(i.t)) { seen.add(i.t); if (i.h > i.box + 0.5) clipped.push(i.t); }
}
check('old and new step never both clearly visible (min opacity of the pair < 0.3)', worst < 0.3, worst.toFixed(2));
check('no step taller than the ticker box', clipped.length === 0, clipped.join(', '));
check('saw several steps', seen.size >= 4, String(seen.size));
check('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
process.exit(fail ? 1 : 0);
