// Check for change 2026-12-17-harden-edge-cases.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. Uses a fake clock, so it finishes in a few seconds.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch();
let fail = 0; const errs = [];
const ok = (name, cond, extra = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ': ' + extra : ''}`); };
const page = async (opts = {}) => { const ctx = await b.newContext(opts); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); await pg.clock.install(); return pg; };
const lab = pg => pg.textContent('#lab');
const toMoment3 = async pg => { await pg.click('text=Submit request'); await pg.clock.runFor(2500 + 1400 * 6 + 1200); };

// 1. Countdown never shows NaN: Scenario 2 Path 2, paused, step to Moment 4
{ const pg = await page(); await pg.goto(url);
  await pg.click('text=Scenario 2'); await pg.click('[data-act=path][data-arg="2"]');
  await pg.click('[data-act=pause]');
  for (let i = 0; i < 5; i++) await pg.click('[data-act=step][data-arg="1"]');
  const t = await pg.textContent('[data-cd]');
  ok('countdown readable while paused on Moment 4', /^\d\d:\d\d:\d\d$/.test(t), t);
  await pg.close(); }

// 2. Double-click on "Submit request" does not also click the next screen
{ const pg = await page(); await pg.goto(url);
  await pg.click('text=Scenario 1'); await toMoment3(pg);
  await pg.dblclick('.qi[data-act=tog][data-arg=mine]');
  ok('double-click opens the sheet once (sheet stays open)', await pg.isVisible('#myt'));
  await pg.close(); }

// 3. Sheet: focus moves in, background is inert, Escape closes, focus returns
{ const pg = await page(); await pg.goto(url);
  await pg.click('text=Scenario 1'); await toMoment3(pg);
  await pg.focus('[data-act=tog][data-arg=mine]'); await pg.keyboard.press('Enter');
  const inSheet = await pg.evaluate(() => !!document.activeElement.closest('[role=dialog]'));
  ok('focus moves into the "Your request" sheet', inSheet);
  const inert = await pg.evaluate(() => document.querySelector('.view > .body').inert);
  ok('screen behind the sheet is inert', inert);
  await pg.keyboard.press('Escape');
  ok('Escape closes the sheet', !(await pg.isVisible('#myt')));
  const back = await pg.evaluate(() => document.activeElement.dataset.arg);
  ok('focus returns to "See details of my case"', back === 'mine', back);
  await pg.close(); }

// 4. Toggle keeps keyboard focus after re-render
{ const pg = await page(); await pg.goto(url);
  await pg.click('text=Scenario 1'); await toMoment3(pg);
  await pg.focus('[data-act=tog][data-arg=fc]'); await pg.keyboard.press('Enter');
  const f = await pg.evaluate(() => document.activeElement.dataset.arg);
  ok('focus stays on the toggle after it expands', f === 'fc', f);
  await pg.close(); }

// 5. Reject dialog: second start is ignored, long reason wraps
{ const pg = await page(); await pg.goto(url);
  await pg.click('text=Scenario 1'); await pg.click('[data-act=path][data-arg="2"]');
  for (let i = 0; i < 4; i++) await pg.click('[data-act=step][data-arg="1"]');
  await pg.fill('#why', 'x'.repeat(600));
  const len = await pg.evaluate(() => document.getElementById('why').value.length);
  ok('reason is capped at 500 characters', len === 500, String(len));
  await pg.click('#rejBtn');
  await pg.clock.runFor(5000);
  await pg.evaluate(() => { const b = document.getElementById('rejBtn'); b.inert = false; b.click(); });
  await pg.clock.runFor(11000);
  ok('second press at 5 s does not restart the 15 s reject timer', (await lab(pg)).endsWith('Moment 5'), await lab(pg));
  await pg.click('text=Audit trail');
  const over = await pg.evaluate(() => { const s = document.querySelector('.scr'); return [...s.querySelectorAll('.log span')].some(e => e.scrollWidth > e.clientWidth + 1); });
  ok('long reason wraps inside the audit trail', !over);
  await pg.close(); }

// 6. Hidden tab pauses timers, visible again resumes them
{ const pg = await page(); await pg.goto(url);
  await pg.click('text=Scenario 1'); await toMoment3(pg);
  const vis = v => pg.evaluate(v => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => v}); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await vis(true); await pg.clock.runFor(60000);
  ok('no auto-close while the tab is hidden', (await lab(pg)).endsWith('Moment 3'));
  await vis(false); await pg.clock.runFor(31000);
  ok('auto-close resumes once visible', (await lab(pg)).endsWith('Test complete'));
  await pg.close(); }

// 7. Reduced motion still fills the progress line
{ const pg = await page({ reducedMotion: 'reduce' }); await pg.goto(url);
  await pg.click('text=Scenario 1'); await toMoment3(pg);
  const name = await pg.evaluate(() => getComputedStyle(document.querySelector('.snack .sbar span')).animationName);
  ok('progress line animates with reduced motion', name === 'cfill', name);
  await pg.close(); }

// 8. Icon font blocked: icon names are not spelled out
{ const pg = await page(); await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await pg.goto(url);
  await pg.click('text=Scenario 1'); await pg.waitForSelector('.scr .ms'); // scenario pick crossfades (2026-12-17-smooth-facilitator-chrome), so the phone renders a frame later
  const w = await pg.evaluate(() => { const e = document.querySelector('.scr .ms'); return [getComputedStyle(e).color, e.getBoundingClientRect().width]; });
  ok('icons are blank 1em slots without the font', w[0] === 'rgba(0, 0, 0, 0)' && w[1] <= 24, JSON.stringify(w));
  await pg.close(); }

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
console.log(fail ? `${fail} check(s) failed` : 'All checks passed');
process.exit(fail ? 1 : 0);
