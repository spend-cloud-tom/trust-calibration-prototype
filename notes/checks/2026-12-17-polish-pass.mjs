// Check for change 2026-12-17-polish-pass.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const url = new URL('../../index.html', import.meta.url).href;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
let fail = 0;
const check = (name, ok, info = '') => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };

await pg.clock.install();
await pg.goto(url);

// Scenario 2 path 2, Moment 3: supplier rows line up across both cards
await pg.click('text=Scenario 2');
await pg.click('[data-act=path][data-arg="2"]');
await pg.click('[data-act=pause]');
await pg.click('[data-act=step][data-arg="1"]'); await pg.click('[data-act=step][data-arg="1"]');
const tops = await pg.$$eval('.pick', cs => cs.map(c => [...c.querySelectorAll('.pick-r')].map(r => Math.round(r.getBoundingClientRect().top))));
check('supplier cards: price, visit and history rows share a top edge', tops.length === 2 && tops[0].every((t, i) => t === tops[1][i]), JSON.stringify(tops));

// facilitator step buttons use the icon font, not ◀ ▶ glyphs
const fac = await pg.textContent('.fac');
check('no ◀ ▶ glyphs in the facilitator bar', !/[◀▶]/.test(fac));
check('step buttons hold Material icons', await pg.locator('[data-act=step] .ms').count() === 2);

// Scenario 1 Moment 2 (Start → Moment 1 → Moment 2): the report time stays on one line
await pg.click('[data-act=sessions]'); await pg.click('text=Scenario 1');
await pg.click('[data-act=pause]'); await pg.click('[data-act=step][data-arg="1"]'); await pg.click('[data-act=step][data-arg="1"]');
const nw = await pg.locator('.qi[data-arg=mine] .nw', { hasText: 'today 08:47' }).count();
check('"today 08:47" kept together under See details of my request', nw === 1);

check('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
process.exit(fail ? 1 : 0);
