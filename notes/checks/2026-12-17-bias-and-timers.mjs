// Check for change 2026-12-17-bias-and-timers.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. Uses a fake clock, so it finishes in a few seconds.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (name, cond, got = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${got !== '' ? ': ' + got : ''}`); };
const lab = () => pg.textContent('#lab');
const run = ms => pg.clock.runFor(ms);

await pg.clock.install();
await pg.goto(url);
await pg.click('[data-act=session][data-arg="1"]');
await pg.click('button:text-matches("^Submit (case|request)$")');
await run(2500);
ok('in Moment 2', (await lab()).endsWith('Moment 2'));
const pi0 = await pg.evaluate(() => document.querySelector('.tk .t').textContent);
await run(1600);
ok('F37 a ticker step stays at least 1.6 s', pi0 === await pg.evaluate(() => document.querySelector('.tk .t').textContent));
await pg.click('.qi[data-act=tog][data-arg=mine]');
await run(30000);
ok('F2 no jump to Moment 3 while the own-case sheet is open', (await lab()).endsWith('Moment 2'), await lab());
await pg.click('[data-arg="mine"][aria-label="Close"]');
await run(1000);
ok('F2 Moment 3 follows after the sheet closes', (await lab()).endsWith('Moment 3'), await lab());

await pg.click('.foot [data-act=go][data-arg=m4]');
await pg.click('[data-act=rejStart]'); await pg.click('[data-act=ulkStart]');
ok('F19 unlink completes at once', (await pg.textContent('.okh h2')).includes('separate case'));
ok('F19 snackbar offers Undo and states the time', (await pg.textContent('.snack')).includes('15 seconds') && await pg.isVisible('.snack [data-act=ulkUndo]'));
await pg.click('.snack [data-act=ulkUndo]');
ok('F19 Undo returns to the linked case page', (await pg.textContent('.scr .bar h1')) === 'Similar case');
await pg.click('[data-act=rejStart]'); await pg.click('[data-act=ulkStart]');
await run(16000);
ok('F19 snackbar leaves after 15 s', !(await pg.$('.snack')));

await pg.click('[data-act=sessions]'); await run(1000);
await pg.click('[data-act=session][data-arg="2"]'); await run(1000);
await pg.click('[data-act=path][data-arg="2"]'); await run(1000);
await pg.click('[data-act=step][data-arg="1"]'); await pg.click('[data-act=step][data-arg="1"]');
ok('F5 neutral placeholder', (await pg.getAttribute('#why2', 'placeholder')) === 'For example: we need it fixed today');
ok('F8 no row is marked better', (await pg.$$('.pick-r.best')).length === 0 && !(await pg.innerText('.view')).includes('Green marks'));
await pg.click('label.pick:nth-of-type(1)');
ok('F9 agent route: Confirm works without a reason', !(await pg.isDisabled('#confirm')));
await pg.click('label.pick:nth-of-type(2)');
ok('F9 other route: Confirm needs a reason', await pg.isDisabled('#confirm'));
await pg.fill('#why2', 'Sooner');
ok('F9 other route with reason: Confirm enabled', !(await pg.isDisabled('#confirm')));

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
process.exit(fail ? 1 : 0);
