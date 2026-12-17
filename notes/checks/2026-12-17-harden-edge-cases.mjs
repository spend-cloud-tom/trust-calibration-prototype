// Check for change 2026-12-17-harden-edge-cases.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. Uses a fake clock, so it finishes in a few seconds.
// Rewritten for the export of 2026-12-17 (Scenario 1 Moment 3 is a success screen, Moment 4 the case page with Unlink).
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch();
let fail = 0; const errs = [];
const ok = (name, cond, extra = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ': ' + extra : ''}`); };
const page = async (opts = {}) => { const ctx = await b.newContext(opts); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); await pg.clock.install(); return pg; };
const lab = pg => pg.textContent('#lab');
const s1 = async pg => { await pg.click('text=Scenario 1'); await pg.waitForSelector('.scr'); };
const toCasePage = async pg => { await s1(pg); await pg.evaluate(() => go('m4')); };

// 1. Countdown never shows NaN: Scenario 2 Path 2, paused, safety hand-off screen
{ const pg = await page(); await pg.goto(url);
  await pg.click('text=Scenario 2'); await pg.click('[data-act=path][data-arg="2"]');
  await pg.click('[data-act=pause]');
  await pg.evaluate(() => go('m4'));
  const t = await pg.textContent('[data-cd]');
  ok('countdown readable while paused', /^\d\d:\d\d:\d\d$/.test(t), t);
  await pg.close(); }

// 2. Double-click on the start button does not also click the next screen
{ const pg = await page(); await pg.goto(url); await s1(pg);
  await pg.dblclick('button:text-matches("^Submit (case|request)$")');
  ok('double-click advances one screen only', (await lab(pg)).endsWith('Moment 1'), await lab(pg));
  await pg.close(); }

// 3. Sheet: focus moves in, background is inert, Escape closes, focus returns
{ const pg = await page(); await pg.goto(url); await toCasePage(pg);
  await pg.focus('[data-act=tog][data-arg=cmpx]'); await pg.keyboard.press('Enter');
  ok('focus moves into the side-by-side sheet', await pg.evaluate(() => !!document.activeElement.closest('[role=dialog]')));
  ok('screen behind the sheet is inert', await pg.evaluate(() => document.querySelector('.view > .body').inert));
  await pg.keyboard.press('Escape');
  ok('Escape closes the sheet', !(await pg.isVisible('#cxt')));
  const back = await pg.evaluate(() => document.activeElement.dataset.arg);
  ok('focus returns to "Compare side by side"', back === 'cmpx', back);
  await pg.close(); }

// 4. Unlink dialog: reason capped, Escape closes, focus returns to the opener
{ const pg = await page(); await pg.goto(url); await toCasePage(pg);
  await pg.focus('[data-act=rejStart]'); await pg.keyboard.press('Enter');
  ok('focus moves into the unlink dialog', await pg.evaluate(() => !!document.activeElement.closest('[role=alertdialog]')));
  await pg.fill('#why', 'x'.repeat(600));
  const len = await pg.evaluate(() => document.getElementById('why').value.length);
  ok('reason is capped at 500 characters', len === 500, String(len));
  await pg.evaluate(() => document.querySelector('.body [data-act=rejStart]').dispatchEvent(new MouseEvent('click', {bubbles: true})));
  ok('second rejStart keeps the typed reason', (await pg.inputValue('#why')).length === 500);
  await pg.keyboard.press('Escape');
  ok('Escape closes the dialog', !(await pg.isVisible('#rjt')));
  ok('focus returns to "Unlink my case"', await pg.evaluate(() => document.activeElement.dataset.act === 'rejStart'));
  await pg.close(); }

// 5. Hidden tab pauses timers, visible again resumes them (Moment 1 auto-advances after 2.4 s)
{ const pg = await page(); await pg.goto(url); await s1(pg);
  await pg.click('button:text-matches("^Submit (case|request)$")');
  const vis = v => pg.evaluate(v => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => v}); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await vis(true); await pg.clock.runFor(60000);
  ok('no auto-advance while the tab is hidden', (await lab(pg)).endsWith('Moment 1'), await lab(pg));
  await vis(false); await pg.clock.runFor(3000);
  ok('auto-advance resumes once visible', (await lab(pg)).endsWith('Moment 2'), await lab(pg));
  await pg.close(); }

// 6. Reduced motion still fills the unlink progress line
{ const pg = await page({ reducedMotion: 'reduce' }); await pg.goto(url); await toCasePage(pg);
  await pg.click('[data-act=rejStart]'); await pg.click('[data-act=ulkStart]');
  const name = await pg.evaluate(() => getComputedStyle(document.querySelector('.sbar span')).animationName);
  ok('progress line animates with reduced motion', name !== 'none', name);
  await pg.close(); }

// 7. Icon font blocked: icon names are not spelled out
{ const pg = await page(); await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await pg.goto(url);
  await s1(pg); await pg.waitForSelector('.scr .ms');
  const w = await pg.evaluate(() => { const e = document.querySelector('.scr .ms'); return [getComputedStyle(e).color, e.getBoundingClientRect().width]; });
  ok('icons are blank 1em slots without the font', w[0] === 'rgba(0, 0, 0, 0)' && w[1] <= 24, JSON.stringify(w));
  await pg.close(); }

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
console.log(fail ? `${fail} check(s) failed` : 'All checks passed');
process.exit(fail ? 1 : 0);
