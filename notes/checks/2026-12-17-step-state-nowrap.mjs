// Check for change 2026-12-17-step-state-nowrap.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. No timers involved: auto-advance is paused right away.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (name, cond, info = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };
const oneLine = () => pg.$$eval('.steps .state', els => els.filter(e => e.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(e).lineHeight)).map(e => e.textContent));

await pg.goto(url);
await pg.click('text=Scenario 1'); await pg.click('[data-act=pause]');
await pg.click('[data-act=step][data-arg="1"]'); await pg.click('[data-act=step][data-arg="1"]');
await pg.click('[data-act=tog][data-arg=open]'); await pg.waitForTimeout(600);
ok('on Moment 2', (await pg.textContent('#lab')).endsWith('Moment 2'));
ok('status list has Waiting states', await pg.locator('.steps .state', { hasText: 'Waiting' }).count() >= 3);
let split = await oneLine(); ok('Scenario 1 step states on one line', split.length === 0, split.join(', '));

// Scenario 2, Path 2: safety flag shows "Can’t confirm"
await pg.click('[data-act=sessions]'); await pg.click('text=Scenario 2'); await pg.click('[data-act=path][data-arg="2"]'); await pg.click('[data-act=pause]');
await pg.evaluate(() => go('m3s')); // safety flag screen (facilitator-only since the export of 2026-12-17)
await pg.waitForTimeout(600);
ok('safety flag shows step states', await pg.locator('.steps .state').count() > 0);
split = await oneLine(); ok('Scenario 2 step states on one line', split.length === 0, split.join(', '));

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close(); process.exit(fail ? 1 : 0);
