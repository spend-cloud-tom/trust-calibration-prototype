// Check for change 2026-12-17-distill-repeats.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. No timers involved: auto-advance is paused right away.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (name, cond, info = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };
const step = async k => { for (let i = 0; i < k; i++) await pg.click('[data-act=step][data-arg="1"]'); await pg.waitForTimeout(300); };
const txt = () => pg.textContent('.scr');
const open = async (s, p) => { await pg.click('[data-act=sessions]').catch(() => {}); await pg.click(`text=Scenario ${s}`); if (p === 2) await pg.click('[data-act=path][data-arg="2"]'); await pg.click('[data-act=pause]'); };

await pg.goto(url);
// Rewritten for the export of 2026-12-17: the S1 Moment 5 screens, the case card and the proposal sheet's "Proposal" label are gone upstream.
await open(1, 1);
ok('S1 start: no "You’re about to submit" eyebrow', !(await txt()).includes('about to submit'));
ok('S1 start: problem heading still shown', (await txt()).includes('Stops mid-cycle with error F24'));

await open(2, 1); await pg.evaluate(() => go('m3r')); await pg.waitForTimeout(300);
ok('S2P1 route: checks toggle has no "Details" text', !(await pg.textContent('.scr [data-arg=chk]')).includes('Details'));

await open(2, 2); await pg.evaluate(() => go('m3s')); await pg.waitForTimeout(300);
let t = await txt();
ok('S2P2 safety: repeated "I can’t confirm" sentence gone', !t.includes('I can’t confirm'));
ok('S2P2 safety: reason paragraph kept', t.includes('Route changed to Techwas Service. The last safety check'));
await pg.evaluate(() => go('m5')); await pg.waitForTimeout(300);
ok('S2P2 waiting: no Order / Fulfilment row', await pg.locator('.scr dt', { hasText: /Order|Fulfilment/ }).count() === 0);
ok('S2P2 waiting: Reminder and Escalation kept', await pg.locator('.scr dt', { hasText: /Reminder|Escalation/ }).count() === 2);

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close(); process.exit(fail ? 1 : 0);
