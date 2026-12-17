// Check for change 2026-12-17-critique-fixes.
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
const sel = await pg.$$eval('.sel button', b => b.map(x => x.textContent));
ok('F44 scenario buttons name the role', sel[0].includes('Requester') && sel[1].includes('Location manager'), sel.join(' / '));

// Scenario 1
await pg.click('[data-act=session][data-arg="1"]');
await pg.click('button:text-matches("^Submit (case|request)$")');
await run(3000);
await pg.click('.qi[data-act=tog][data-arg=mine]');
const status = await pg.$$eval('.sheet dd', d => d.map(x => x.textContent).pop());
ok('F1 own-case sheet does not give away the link during Moment 2', !/Linked/.test(status), status);
await pg.keyboard.press('Escape');
await run(12000);
ok('reaches Moment 3', (await lab()).endsWith('Moment 3'));
await pg.click('.foot [data-act=go][data-arg=m4]');
ok('F35 case page has a title', (await pg.textContent('.scr .bar h1')) === 'Similar case');
ok('F20 focus moves to the new screen title', await pg.evaluate(() => document.activeElement.matches('.scr .bar h1')));
await pg.click('[data-act=rejStart]');
ok('F27 text field border is #767b80', (await pg.$eval('#why', t => { t.blur(); return getComputedStyle(t).borderTopColor; })) === 'rgb(118, 123, 128)');
await pg.click('[data-act=ulkStart]');
ok('F38 unlink states the time in seconds (superseded by the snackbar from 2026-12-17-bias-and-timers)', (await pg.textContent('.snack')).includes('15 seconds'));

// Scenario 2 Path 1
await pg.click('[data-act=sessions]'); await run(1000);
await pg.click('[data-act=session][data-arg="2"]'); await run(1000);
await pg.click('[data-act=step][data-arg="1"]'); await pg.click('[data-act=step][data-arg="1"]');
ok('F27 Reject outline uses the error border', (await pg.$eval('.o-err', x => getComputedStyle(x).borderTopColor)) === 'rgb(177, 37, 52)');
await pg.focus('[data-act=decStart][data-arg=acc]'); await pg.keyboard.press('ArrowRight');
ok('F3 ArrowRight on Approve does not skip the confirm', (await lab()).includes('suggested route'), await lab());
await pg.click('[data-act=decStart][data-arg=rej]'); await pg.click('[data-act=decDone]');
await pg.click('input[name=rr][value="0"]'); await pg.click('[data-act=go][data-arg=rjx]');
ok('F17 Finding a new route has a Done button', (await pg.textContent('.foot button')) === 'Done');
await pg.click('[data-act=step][data-arg="-1"]');
ok('F11 Previous from the new-route screen goes to the reason screen', (await lab()).includes('reject: reason'), await lab());
await pg.click('[data-act=go][data-arg=rjx]');
await pg.click('.bar [data-act=home]');
ok('F16 queue badge after reject', (await pg.textContent('.qi .badge')) === 'Finding route');
ok('F16 clock does not jump back', (await pg.textContent('.sb span')) === '07:54');
await pg.click('[data-act=go][data-arg=rjx]'); await pg.click('[data-act=step][data-arg="1"]');
ok('F11 Next from the new-route screen ends the test', (await lab()).endsWith('Test complete'), await lab());

// Scenario 2 Path 2, choose the other route
await pg.click('[data-act=path][data-arg="2"]'); await run(1000);
await pg.click('[data-act=step][data-arg="1"]'); await pg.click('[data-act=step][data-arg="1"]');
ok('F6 agent rationale on the choose screen is not clamped', await pg.evaluate(() => !document.querySelector('.noclamp p.clamp2') && !!document.querySelector('.noclamp p')));
await pg.click('label.pick:nth-of-type(2)');
await pg.fill('#why2', 'We need it fixed today');
await pg.click('#confirm'); await pg.click('[data-act=confirm2go]');
await pg.click('[data-act=tog][data-arg=tl]').catch(() => {});
const txt = await pg.innerText('.view');
ok('F7 confirmation text is not clamped', await pg.evaluate(() => !document.querySelector('p.noclamp.clamp2')));
ok('F4 timeline credits the participant with the choice', /Route chosen and approved\s+14:03\s+You/.test(txt) && txt.includes('We need it fixed today') && !txt.includes('07:5'));

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
process.exit(fail ? 1 : 0);
