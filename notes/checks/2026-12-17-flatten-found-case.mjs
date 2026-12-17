// Check for change 2026-12-17-flatten-found-case.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure. No timers involved: auto-advance is paused right away.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (name, cond, info = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };

await pg.goto(url);
await pg.click('text=Scenario 1'); await pg.click('[data-act=pause]');
for (let i = 0; i < 3; i++) await pg.click('[data-act=step][data-arg="1"]');
await pg.waitForTimeout(600);
ok('on Moment 3', (await pg.textContent('#lab')).endsWith('Moment 3'));
const cs = await pg.$eval('.found', e => { const s = getComputedStyle(e); return { bg: s.backgroundColor, l: s.borderLeftWidth, r: s.borderRightWidth, t: s.borderTopWidth, b: s.borderBottomWidth, rad: s.borderTopLeftRadius, pl: s.paddingLeft }; });
ok('open case is not a box: no background', cs.bg === 'rgba(0, 0, 0, 0)', cs.bg);
ok('no side borders or rounding', cs.l === '0px' && cs.r === '0px' && cs.rad === '0px', JSON.stringify(cs));
ok('hairlines above and below', cs.t === '1px' && cs.b === '1px');
ok('aligned with card text (no side padding)', cs.pl === '0px', cs.pl);
await pg.click('[data-act=tog][data-arg=fc]'); await pg.waitForTimeout(400);
ok('expands with Compare link', await pg.locator('.found [data-act=go][data-arg=m4]').count() === 1);
ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close(); process.exit(fail ? 1 : 0);
