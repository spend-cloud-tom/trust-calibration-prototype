// Check for change 2026-12-17-layout-pass.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const ok = (name, cond, info = '') => { if (!cond) fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };

await pg.goto(url);
await pg.click('text=Scenario 1');
await pg.click('[data-act=pause]');
// Start screen: asset number kept whole
ok('asset number DL-WM-02 wrapped in .nw', await pg.locator('.scr dd .nw', { hasText: 'DL-WM-02' }).count() > 0);

// Path 2, Moment 5: no Status eyebrow, details + audit grouped in one card
await pg.click('[data-act=path][data-arg="2"]'); await pg.click('[data-act=pause]');
for (let i = 0; i < 5; i++) await pg.click('[data-act=step][data-arg="1"]');
ok('on Moment 5', (await pg.textContent('#lab')).endsWith('Moment 5'));
ok('no "Status" label above the status heading', await pg.locator('.status .lab2', { hasText: /^Status$/ }).count() === 0);
const grp = pg.locator('.card.grp');
ok('one grouped card holds both disclosures', await grp.count() === 1 && await grp.locator('[data-arg=det]').count() === 1 && await grp.locator('[data-arg=aud]').count() === 1);
await pg.click('[data-act=tog][data-arg=aud]');
const tg = await pg.locator('[data-arg=aud]').evaluate(e => [...e.children].length);
ok('audit toggle label stays one flex item (label + chevron)', tg === 2, `children=${tg}`);

// Textarea content is never rewritten
await pg.click('text=Restart'); await pg.click('[data-act=pause]');
for (let i = 0; i < 4; i++) await pg.click('[data-act=step][data-arg="1"]');
await pg.fill('#why', 'Not SR-4471'); await pg.click('[data-act=tog][data-arg=cmp]');
ok('typed reason untouched after re-render', await pg.inputValue('#why') === 'Not SR-4471');

// Scenario 2 request list
await pg.click('text=Sessions'); await pg.click('text=Scenario 2'); await pg.click('[data-act=pause]');
ok('request list grouped in .ql', await pg.locator('.ql > .qi').count() === 4);

ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
process.exit(fail ? 1 : 0);
