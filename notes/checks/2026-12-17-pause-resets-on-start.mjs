// Check for change 2026-12-17-pause-resets-on-start.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. Uses a fake clock, so it finishes in a few seconds.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (name, cond, info = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };
const pressed = () => pg.getAttribute('[data-act=pause]', 'aria-pressed');

await pg.clock.install();
await pg.goto(url);

// pause in Scenario 1, switch to Scenario 2 via Sessions
await pg.click('text=Scenario 1');
await pg.click('[data-act=pause]');
ok('pause is on in Scenario 1', await pressed() === 'true');
await pg.click('[data-act=sessions]');
await pg.click('text=Scenario 2');
ok('new session starts unpaused', await pressed() === 'false');
await pg.clock.runFor(1500);
ok('Scenario 2 notification appears', await pg.isVisible('.notif'));

// pause, then switch path: runs again
await pg.click('[data-act=pause]');
await pg.click('[data-act=path][data-arg="2"]');
ok('path switch starts unpaused', await pressed() === 'false');

// pause, then Restart: runs again and auto-advances
await pg.click('[data-act=pause]');
await pg.click('[data-act=restart]');
ok('restart starts unpaused', await pressed() === 'false');
await pg.clock.runFor(1500);
ok('notification appears after restart', await pg.isVisible('.notif'));

// pause inside a run still freezes timers (unchanged behaviour)
await pg.click('[data-act=restart]');
await pg.click('[data-act=pause]');
await pg.clock.runFor(5000);
ok('pause still holds timers within a run', !(await pg.isVisible('.notif')));

if (errs.length) { fail++; console.log('FAIL page errors:', errs); }
await b.close();
console.log(fail ? `${fail} check(s) failed` : 'All checks passed');
process.exit(fail ? 1 : 0);
