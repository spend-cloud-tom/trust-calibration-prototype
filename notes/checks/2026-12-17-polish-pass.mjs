// Check for change 2026-12-17-polish-pass.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const check = (name, ok, info = '') => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };

await pg.clock.install();
await pg.goto(url);

// Rewritten for the export of 2026-12-17: supplier cards are stacked and the report time line is gone, so only the facilitator and selection parts remain.
await pg.click('text=Scenario 2');
await pg.waitForSelector('.fac');
const fac = await pg.textContent('.fac');
check('no ◀ ▶ glyphs in the facilitator bar', !/[◀▶]/.test(fac));
check('step buttons hold Material icons', await pg.locator('[data-act=step] .ms').count() === 2);
const sel = await pg.evaluate(() => getComputedStyle(document.body, '::selection').backgroundColor);
check('text selection is lilac, not browser blue', sel !== 'rgba(0, 0, 0, 0)' && !/0, 1[0-9]{2}, 255/.test(sel), sel);

check('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
process.exit(fail ? 1 : 0);
