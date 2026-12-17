// Check for change 2026-12-17-moment3-hold-timer.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. Uses a fake clock, so it finishes in a few seconds.
import { createRequire } from 'node:module';
// resolve playwright from the current folder, not from this file's folder
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const expect = async (name, want) => { const got = await pg.textContent('#lab'); const ok = got.endsWith(want); if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${got}`); };
const toMoment3 = async () => { await pg.click('button:text-matches("^Submit (case|request)$")'); await pg.clock.runFor(2500 + 1400 * 6 + 1200); };
const closeSheet = () => pg.click('[data-arg="mine"][aria-label="Close"]');

await pg.clock.install();
await pg.goto(url);
await pg.click('text=Scenario 1');
await toMoment3();
await expect('reaches Moment 3', 'Moment 3');

// 10 s pass, then the sheet holds the 30 s timer
await pg.clock.runFor(10000);
await pg.click('.qi[data-act=tog][data-arg=mine]');
const held = await pg.isVisible('.snack.held'); if (!held) fail++;
console.log(`${held ? 'PASS' : 'FAIL'} paused snackbar visible above the sheet`);
await pg.clock.runFor(60000);
await expect('no auto-close while the sheet is open', 'Moment 3');

// 20 s remain after closing
await closeSheet();
await pg.clock.runFor(15000);
await expect('still open 15 s after closing', 'Moment 3');
await pg.clock.runFor(6000);
await expect('auto-closes once the remaining 20 s run out', 'Test complete');

// facilitator Pause overlapping the sheet hold
await pg.click('text=Restart');
await toMoment3();
await pg.click('[data-act=pause]'); await pg.click('.qi[data-act=tog][data-arg=mine]');
await pg.clock.runFor(40000); await pg.click('[data-act=pause]'); await pg.clock.runFor(40000);
await expect('unpausing with the sheet open keeps the hold', 'Moment 3');
await closeSheet(); await pg.clock.runFor(29000);
await expect('full 30 s remain after closing', 'Moment 3');
await pg.clock.runFor(2000);
await expect('then auto-closes', 'Test complete');

if (errs.length) { fail++; console.log('FAIL page errors:', errs); }
await b.close();
console.log(fail ? `${fail} check(s) failed` : 'All checks passed');
process.exit(fail ? 1 : 0);
