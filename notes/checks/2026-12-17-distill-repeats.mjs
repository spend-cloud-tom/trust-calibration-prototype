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
await open(1, 1);
ok('S1 start: no "You’re about to submit" eyebrow', !(await txt()).includes('about to submit'));
ok('S1 start: problem heading still shown', (await txt()).includes('Stops mid-cycle with error F24'));
await step(5);
ok('S1P1 Moment 5: status badge shown once', await pg.locator('.scr .badge', { hasText: 'In progress' }).count() === 1);
await pg.click('[data-act=tog][data-arg=full]'); await pg.waitForTimeout(300);
ok('S1P1 Moment 5: full case has no second Status row', await pg.locator('.scr dt', { hasText: 'Status' }).count() === 1);
ok('S1P1 Moment 5: full case still shows Problem and Reported', (await txt()).includes('Doesn’t finish the cycle') && (await txt()).includes('by Joris Hendriks'));

await open(1, 2); await step(5);
ok('S1P2 Moment 5: no Visit row under the engineer heading', await pg.locator('.scr dt', { hasText: /^Visit$/ }).count() === 0);
const dts = await pg.locator('.scr dt').allTextContents();
ok('S1P2 Moment 5: Supplier, Repair, Approved by kept', ['Supplier', 'Repair', 'Approved by'].every(x => dts.includes(x)));

await open(2, 1); await step(2);
const sheet = await pg.textContent('.sheet');
ok('S2P1 proposal: no "Proposal" label', !/Proposal(?! sheet)/.test(sheet.replace(/(Accept|Edit|Reject) proposal/g, '')));
ok('S2P1 proposal: checks toggle has no "Details" text', !(await pg.textContent('.sheet [data-arg=chk]')).includes('Details'));
ok('S2P1 proposal: four actions kept', ['Accept proposal', 'Edit proposal', 'Ask a question', 'Reject proposal'].every(t => sheet.includes(t)));

await open(2, 2); await step(4);
let t = await txt();
ok('S2P2 safety: repeated "I can’t confirm" sentence gone', !t.includes('I can’t confirm'));
ok('S2P2 safety: reason paragraph kept', t.includes('Route changed to Techwas Service. The last safety check'));
await step(2);
ok('S2P2 Moment 5: no Order row', await pg.locator('.scr dt', { hasText: 'Order' }).count() === 0);
ok('S2P2 Moment 5: Reminder and Escalation kept', await pg.locator('.scr dt', { hasText: /Reminder|Escalation/ }).count() === 2);

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close(); process.exit(fail ? 1 : 0);
