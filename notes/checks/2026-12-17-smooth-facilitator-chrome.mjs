// Check for change 2026-12-17-smooth-facilitator-chrome.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. Uses a fake clock, so it finishes in a few seconds.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 800 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (c, name) => { if (!c) fail++; console.log(`${c ? 'PASS' : 'FAIL'} ${name}`); };
const phone = () => pg.evaluate(() => { const r = document.querySelector('.phone').getBoundingClientRect(); return `${Math.round(r.top)},${Math.round(r.height)}`; });

await pg.clock.install();
await pg.goto(url);
await pg.click('text=Scenario 1');
await pg.clock.runFor(1000);
for (let i = 0; i < 10 && !(await pg.$('[data-act="off"]')); i++) { await pg.keyboard.press('ArrowRight'); await pg.clock.runFor(800); }
const p0 = await phone();

await pg.click('[data-act="off"]'); await pg.clock.runFor(500);
ok(await pg.evaluate(() => document.getElementById('toast').classList.contains('on')), 'off shows the toast');
ok(!(await pg.$('.fac .msg')), 'no inline message in the facilitator bar');
ok((await pg.textContent('#toast')).endsWith('Not part of this test. Try another option.'), 'toast copy is written for the participant');
ok(await phone() === p0, 'phone does not move when the toast shows');
const tb = await pg.evaluate(() => { const t = document.getElementById('toast').getBoundingClientRect(), p = document.querySelector('.phone .scr').getBoundingClientRect(); return t.bottom <= p.top + 2; });
ok(tb, 'toast does not cover the phone screen');
await pg.clock.runFor(3000);
ok(!(await pg.evaluate(() => document.getElementById('toast').classList.contains('on'))), 'toast hides after 2.8 s');

await pg.keyboard.press('h'); await pg.clock.runFor(400);
ok(await pg.evaluate(() => document.querySelector('.fac').classList.contains('hidden')), 'H hides the controls');
ok(await phone() === p0, 'phone keeps size and position when controls hide');
ok(await pg.getAttribute('.fac .show', 'aria-label') === 'Show controls', 'toggle labelled Show controls');
await pg.click('.fac .show'); await pg.clock.runFor(400);
ok(!(await pg.evaluate(() => document.querySelector('.fac').classList.contains('hidden'))), 'toggle shows the controls again');

await pg.click('[data-act="sessions"]'); await pg.clock.runFor(600);
// the crossfade runs on the browser's own frame, outside the fake clock
ok(!!(await pg.waitForSelector('.sel', { timeout: 3000 }).catch(() => null)), 'Sessions returns to scenario select');
ok(errs.length === 0, 'no page errors ' + errs.join('; '));
await b.close(); process.exit(fail ? 1 : 0);
