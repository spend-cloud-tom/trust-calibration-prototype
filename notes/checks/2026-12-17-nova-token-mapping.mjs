// Check for change 2026-12-17-nova-token-mapping.
// Run with the current folder set to one where `playwright` is installed:  node /abs/path/to/this/file.mjs
// Exits 1 on failure.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const file = new URL('../../index.html', import.meta.url);
const url = file.href;
const src = fs.readFileSync(file, 'utf8');
let fail = 0;
const check = (name, ok, info = '') => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };

// Source: Nova/Nuxt UI names only, no old local names, no off-palette colours outside the iOS notification
const old = src.match(/var\(--(ink|muted|dim|line2?|bgm|lilac2?|lsoft|l50|p5|p7|gsoft|gtext|osoft|otext|rsoft|rtext|r6|bsoft|btext|ease)\)/g);
check('no old local variable names', !old, old?.join(','));
const pal = new Set(`faf6ff f2e9ff e8d7ff ccb9ff ac8bf3 8a5fca 6d5398 4e3e67 2c2439 16111d f4f9ff e4eeff cde2ff 9ebdff 749df3 587cd2 355ebf 385eb3 284580 16284a 0a1425 fbfbd8 f4f3b2 fefa7c e3d400 cea700 b98a00 a27000 895700 643e06 3a230a 1e1004 fff5ed ffe6d5 ffd3b8 ffb187 ff7d36 f45800 d44000 af3000 7a2909 431b11 230c07 fff4f1 ffe4df ffd0ca ffaea6 ff7470 fc454e db2a3d b12534 7d222a 240a0d f1fcf0 def7de c0f0c2 46c865 00b33f 009733 007b2a 005923 043218 02190a f4f4f4 e7f0f8 c6d0e2 adb9cf 9cadbb 8a939c 767b80 606467 46484a 27292b 131415 000000 ffffff e6e6e6 d6d6d6 0a0a0a fafaf7 ededf0 3c3c43`.split(' '));
const off = [...src.matchAll(/#([0-9a-fA-F]{3,8})\b/g)].map(m => { let h = m[1].toLowerCase(); if (h.length === 3) h = [...h].map(c => c + c).join(''); return h.slice(0, 6); }).filter(h => !pal.has(h));
check('every colour is a Nova primitive (iOS notification excepted)', off.length === 0, [...new Set(off)].join(','));
check('Inter 500 not loaded', !src.includes('Inter:wght@400;500'));
const selfRef = src.match(/(--[\w-]+):var\(\1\)/);
check('no custom property refers to itself (that silently kills every animation using it)', !selfRef, selfRef?.[0]);

const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.clock.install();
await pg.goto(url);
const cs = (sel, prop) => pg.$eval(sel, (e, p) => getComputedStyle(e)[p], prop);

check('duration tokens resolve (animations and transitions run)', await pg.evaluate(() => ['--ui-duration-fast', '--ui-duration', '--ui-duration-slow'].every(v => /s$/.test(getComputedStyle(document.documentElement).getPropertyValue(v).trim()))));
check('Nuxt UI tokens resolve on :root', await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ui-text-muted').trim()) === '#606467');

await pg.click('text=Scenario 1'); await pg.click('[data-act=pause]');
// facilitator bar on one line (sm buttons are wider than before)
const tops = await pg.$$eval('.fac > *', els => [...new Set(els.map(e => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2)))]);
check('facilitator bar stays on one line at 1280px', tops.length === 1, JSON.stringify(tops));
check('facilitator buttons use Nova button sm height (30px)', await cs('.fac button', 'height') === '30px');

// Scenario 2 Path 1 suggested route: outline error button (Reject) = Nova error outline (red-300 border, red-700 text), product lg button
// (Scenario 1 Moment 3 lost its red button in the export of 2026-12-17)
await pg.click('[data-act=sessions]'); await pg.click('text=Scenario 2'); await pg.click('[data-act=pause]');
await pg.evaluate(() => go('m3r')); await pg.clock.runFor(1000);
const oe = pg.locator('.o-err').first();
if (await oe.count()) {
  const [bc, col, h, fs2] = await oe.evaluate(e => { const s = getComputedStyle(e); return [s.borderTopColor, s.color, s.height, s.fontSize]; });
  check('error outline button border is red-700 (border/error, raised for 3:1 by 2026-12-17-critique-fixes)', bc === 'rgb(177, 37, 52)', bc);
  check('error outline button text is red-700', col === 'rgb(177, 37, 52)', col);
  check('button height is product lg 44px, label 15.5px', h === '44px' && (fs2 === '15.5008px' || fs2 === '15.5px'), h + ' ' + fs2);
} else check('error outline button present on the route screen', false);

check('no page errors', errs.length === 0, errs.join(' | '));
await b.close();
process.exit(fail ? 1 : 0);
