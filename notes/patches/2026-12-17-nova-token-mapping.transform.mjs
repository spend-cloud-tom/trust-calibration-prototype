import fs from 'fs';
let s = fs.readFileSync('index.html','utf8');
const once = (a,b) => { const n = s.split(a).length-1; if (n!==1) throw new Error(`expected 1 of ${a}, got ${n}`); s = s.replace(a,b); };
const all = (a,b) => { if (!s.includes(a)) throw new Error(`missing ${a}`); s = s.split(a).join(b); };

// 1. Root: Nova tokens under their Nuxt UI names (values = light mode, from ~/development/nova/web/app/assets/css/tokens.css)
once(`:root{color-scheme:light;
--ink:#27292b;--muted:#606467;--dim:#8a939c;--line:#e6e6e6;--line2:#d6d6d6;--bgm:#f4f4f4;
--lilac:#ccb9ff;--lilac2:#ac8bf3;--lsoft:#f2e9ff;--l50:#faf6ff;--p5:#8a5fca;--p7:#4e3e67;
--gsoft:#def7de;--gtext:#005923;--osoft:#ffe6d5;--otext:#af3000;--rsoft:#ffe4df;--rtext:#b12534;--r6:#db2a3d;--bsoft:#e4eeff;--btext:#385eb3;
--ease:cubic-bezier(0.22,1,0.36,1)}`,
`/* Nova design system (~/development/nova, design/tokens → web/app/assets/css/tokens.css), light mode.
   Names are Nova's Nuxt UI names: --ui-* semantic colours, --ui-color-{role}-{shade} palettes, --ui-button-* (primary colour, product shape).
   Use the semantic names; the palette shades appear only where Nova's own token maps to them. */
:root{color-scheme:light;
/* palettes behind Nuxt UI colour props: primary = purple (focus ring), error = red */
--ui-color-primary-50:#faf6ff;--ui-color-primary-500:#8a5fca;--ui-color-primary-700:#4e3e67;--ui-color-error-50:#fff4f1;--ui-color-error-600:#db2a3d;
--ui-primary:var(--ui-color-primary-500);
/* text */
--ui-text:#27292b;--ui-text-highlighted:#27292b;--ui-text-muted:#606467;--ui-text-dimmed:#8a939c;--ui-text-inverted:#fff;--ui-text-inverted-muted:#fafaf7b3;
--ui-text-error:#b12534;--ui-text-success:#005923;--ui-text-warning:#af3000;--ui-text-info:#385eb3;--ui-text-link:#385eb3;
/* backgrounds */
--ui-bg:#fff;--ui-bg-surface:#fff;--ui-bg-muted:#f4f4f4;--ui-bg-inverted:#000;--ui-bg-scrim:#0a0a0a66;
--ui-bg-secondary:#ccb9ff;--ui-bg-secondary-hover:#ac8bf3;--ui-bg-secondary-soft:#f2e9ff;--ui-bg-accent:#fefa7c;
--ui-bg-success-soft:#def7de;--ui-bg-warning-soft:#ffe6d5;--ui-bg-error-soft:#ffe4df;--ui-bg-info-soft:#e4eeff;
/* borders and focus */
--ui-border:#e6e6e6;--ui-border-accented:#d6d6d6;--ui-border-secondary:#8a5fca;--ui-border-error:#b12534;--ui-border-on-inverted:#fafaf71a;
--ui-focus-ring:#8a5fca;--ui-focus-glow:#ac8bf340;--ui-focus-ring-width:2px;--ui-focus-ring-offset-width:2px;
/* radius (Nova radius scale; --ui-radius = radius/sm) */
--ui-radius:.25rem;--ui-radius-md:.375rem;--ui-radius-lg:.5rem;--ui-radius-xl:.75rem;--ui-radius-2xl:1rem;--ui-radius-3xl:1.5rem;--ui-radius-full:999px;
/* elevation */
--shadow-sm:0 1px 2px 0 #0a0a0a0f;--shadow-md:0 8px 24px -8px #0a0a0a1a;--shadow-lg:0 24px 48px -16px #0a0a0a29;
/* motion */
--ease-out:cubic-bezier(0.22,1,0.36,1);--ui-duration-fast:.08s;--ui-duration:.24s;--ui-duration-moderate:.3s;--ui-duration-slow:.48s;
/* buttons: data-button-colour=primary (default) + data-button-shape=product, size lg on the phone, sm in facilitator chrome */
--ui-button-radius:999px;--ui-button-height-lg:2.75rem;--ui-button-padding-lg:1.25rem;--ui-button-label-size-lg:.9688rem;--ui-button-height-sm:1.875rem;--ui-button-padding-sm:.8125rem;--ui-button-label-size-sm:.8125rem;--ui-button-gap:.4375rem;--ui-button-label-weight:600;
--ui-button-solid-bg:#27292b;--ui-button-solid-text:var(--ui-text-inverted);
--ui-button-outline-border:var(--ui-border-accented);--ui-button-outline-text:var(--ui-color-primary-700);--ui-button-outline-bg-hover:var(--ui-bg-secondary-soft);
--ui-button-subtle-bg:var(--ui-bg-muted);--ui-button-subtle-border:var(--ui-border);--ui-button-subtle-bg-hover:var(--ui-bg-secondary-soft);
--ui-button-ghost-bg-hover:var(--ui-bg-secondary-soft);--ui-button-link-text:var(--ui-text-link);
--ui-button-disabled-bg:var(--ui-bg-muted);--ui-button-disabled-border:var(--ui-border);--ui-button-disabled-text:var(--ui-text-dimmed);
/* error colour mode */
--ui-button-error-solid-bg:var(--ui-color-error-600);--ui-button-error-outline-border:#ffaea6;--ui-button-error-outline-text:var(--ui-text-error);--ui-button-error-bg-hover:var(--ui-color-error-50)}`);

// 2. Rename local variables to the Nova/Nuxt UI semantic names (CSS + JS inline styles)
const ren = [['--lilac2','--ui-bg-secondary-hover'],['--lilac','--ui-bg-secondary'],['--lsoft','--ui-bg-secondary-soft'],['--l50','--ui-color-primary-50'],
 ['--p5','--ui-primary'],['--p7','--ui-color-primary-700'],['--ink','--ui-text'],['--muted','--ui-text-muted'],['--dim','--ui-text-dimmed'],
 ['--line2','--ui-border-accented'],['--line','--ui-border'],['--bgm','--ui-bg-muted'],
 ['--gsoft','--ui-bg-success-soft'],['--gtext','--ui-text-success'],['--osoft','--ui-bg-warning-soft'],['--otext','--ui-text-warning'],
 ['--rsoft','--ui-bg-error-soft'],['--rtext','--ui-text-error'],['--r6','--ui-color-error-600'],['--bsoft','--ui-bg-info-soft'],['--btext','--ui-text-info'],['--ease','--ease-out']];
for (const [a,b] of ren) s = s.replace(new RegExp(`var\\(${a}\\)`,'g'), `var(${b})`);

// 3. Semantic roles where the rename alone picks the wrong token
all(':focus-visible{outline:2px solid var(--ui-primary);outline-offset:2px}', ':focus-visible{outline:var(--ui-focus-ring-width) solid var(--ui-focus-ring);outline-offset:var(--ui-focus-ring-offset-width)}');
all('outline:2px solid var(--ui-primary);outline-offset:2px', 'outline:var(--ui-focus-ring-width) solid var(--ui-focus-ring);outline-offset:var(--ui-focus-ring-offset-width)');
once('textarea:focus,input[type=text]:focus{border-color:var(--ui-primary);box-shadow:0 0 0 3px #ac8bf340;outline:none}', 'textarea:focus,input[type=text]:focus{border-color:var(--ui-border-secondary);box-shadow:0 0 0 3px var(--ui-focus-glow);outline:none}');
once('caret-color:var(--ui-primary)', 'caret-color:var(--ui-focus-ring)');
once('.link{background:none;border:0;height:auto;padding:4px 0;color:var(--ui-text-info);', '.link{background:none;border:0;height:auto;padding:4px 0;color:var(--ui-button-link-text);');
// selected choice cards: Nova selected fill = bg-secondary-soft (table-row-bg-selected), not purple-50
all(':has(input:checked){border-color:var(--ui-text);box-shadow:inset 0 0 0 1px var(--ui-text);background:var(--ui-color-primary-50)}', ':has(input:checked){border-color:var(--ui-text);box-shadow:inset 0 0 0 1px var(--ui-text);background:var(--ui-bg-secondary-soft)}');
// hover in facilitator chrome: Nova button hover = bg-secondary-soft
once('.sel button:hover{background:var(--ui-color-primary-50)}', '.sel button:hover{background:var(--ui-button-subtle-bg-hover)}');
once('.fac button:hover{background:var(--ui-color-primary-50)}', '.fac button:hover{background:var(--ui-button-subtle-bg-hover)}');

// 4. Buttons = Nuxt UI UButton with Nova product shape, size lg
once('.btn{height:44px;border-radius:999px;padding:0 20px;display:inline-flex;align-items:center;justify-content:center;gap:7px;font-weight:600;font-size:16px;border:1px solid transparent;transition:transform .08s var(--ease-out),background .24s var(--ease-out)}',
     '.btn{height:var(--ui-button-height-lg);border-radius:var(--ui-button-radius);padding:0 var(--ui-button-padding-lg);display:inline-flex;align-items:center;justify-content:center;gap:var(--ui-button-gap);font-weight:var(--ui-button-label-weight);font-size:var(--ui-button-label-size-lg);border:1px solid transparent;transition:transform var(--ui-duration-fast) var(--ease-out),background var(--ui-duration) var(--ease-out)}');
once('.solid{background:var(--ui-text);color:#fff}.solid:active{background:#000}', '.solid{background:var(--ui-button-solid-bg);color:var(--ui-button-solid-text)}');
once('/* button boundaries meet WCAG 1.4.11 (3:1) on white and on the lilac agent card */\n.subtle{background:#fff;border-color:#767b80}.subtle:active{background:var(--ui-bg-secondary-soft)}',
     '.subtle{background:var(--ui-button-subtle-bg);border-color:var(--ui-button-subtle-border)}.subtle:active{background:var(--ui-button-subtle-bg-hover)}');
once('.outline{background:#fff;border-color:var(--ui-border-accented);color:var(--ui-color-primary-700)}.outline:active{background:var(--ui-bg-secondary-soft)}',
     '.outline{background:var(--ui-bg);border-color:var(--ui-button-outline-border);color:var(--ui-button-outline-text)}.outline:active{background:var(--ui-button-outline-bg-hover)}');
once('.o-err{background:#fff;border-color:var(--ui-text-error);color:var(--ui-text-error)}.o-err:active{background:#fff4f1}',
     '.o-err{background:var(--ui-bg);border-color:var(--ui-button-error-outline-border);color:var(--ui-button-error-outline-text)}.o-err:active{background:var(--ui-button-error-bg-hover)}');
once('.s-err{background:var(--ui-color-error-600);color:#fff}', '.s-err{background:var(--ui-button-error-solid-bg);color:var(--ui-button-solid-text)}');
once('.ghost{background:none;color:var(--ui-text)}.ghost:active{background:var(--ui-bg-secondary-soft)}', '.ghost{background:none;color:var(--ui-text)}.ghost:active{background:var(--ui-button-ghost-bg-hover)}');
once('font-weight:600;font-size:16px}\n.btn:disabled{background:var(--ui-bg-muted);border-color:var(--ui-border);color:var(--ui-text-dimmed);',
     'font-weight:600;font-size:var(--ui-button-label-size-lg)}\n.btn:disabled{background:var(--ui-button-disabled-bg);border-color:var(--ui-button-disabled-border);color:var(--ui-button-disabled-text);');
once('.bar-cancel:active{background:#fff4f1}', '.bar-cancel:active{background:var(--ui-button-error-bg-hover)}');
once('.sel button{width:240px;height:44px;border-radius:999px;border:1px solid var(--ui-border-accented);background:#fff;font-weight:600;font-size:15px}',
     '.sel button{width:240px;height:var(--ui-button-height-lg);border-radius:var(--ui-button-radius);border:1px solid var(--ui-button-outline-border);background:var(--ui-bg);font-weight:var(--ui-button-label-weight);font-size:var(--ui-button-label-size-lg)}');
once('.fac button{height:28px;border-radius:999px;border:1px solid var(--ui-border);background:#fff;padding:0 10px;font-size:12px}',
     '.fac button{height:var(--ui-button-height-sm);border-radius:var(--ui-button-radius);border:1px solid var(--ui-button-subtle-border);background:var(--ui-bg);padding:0 var(--ui-button-padding-sm);font-size:var(--ui-button-label-size-sm)}');
once('.fac .show{width:28px;', '.fac .show{width:var(--ui-button-height-sm);');
once('.fac .lab{font:600 12px/16px Inter,sans-serif;color:var(--ui-text);background:#fff;border:1px solid var(--ui-border);border-radius:6px;padding:5px 8px}',
     '.fac .lab{font:600 12px/16px Inter,sans-serif;color:var(--ui-text);background:var(--ui-bg);border:1px solid var(--ui-border);border-radius:var(--ui-radius-md);padding:6px 8px}');

// 5. Off-palette colours → nearest Nova primitive
all('#e8a317','#cea700');   // stars: yellow-400
all('#fff8f3','#fff5ed');   // diff row: orange-50
all('#ff8a5c','#ff7d36');   // appliance LCD + confetti: orange-400
all('#3a3d40','#46484a');   // LCD bezel: grey-800
all('#a9c2f0','#9ebdff');   // drum water: blue-300
all('#7fd88f','#46c865');   // confetti: green-300
all('#6f9cf0','#749df3');   // confetti: blue-400
all('#d9dde2','#c6d0e2');   // photo backdrop: grey-200
all('#cfd5dc','#c6d0e2');   // photo backdrop: grey-200
all('#f7f7f5','#f4f4f4');   // appliance panel: grey-50
// text on dark surfaces: text-inverted-muted instead of an ad-hoc grey
all('.foot.timer .autoclose p{color:#e6e6e6}', '.foot.timer .autoclose p{color:var(--ui-text-inverted-muted)}');
all('.dlg.dk p{color:#e6e6e6;', '.dlg.dk p{color:var(--ui-text-inverted-muted);');

// 6. Remaining raw values in CSS → tokens (style block only)
let [head, rest] = [s.slice(0, s.indexOf('</style>')), s.slice(s.indexOf('</style>'))];
const css = (a,b) => { if (!head.includes(a)) throw new Error(`css missing ${a}`); head = head.split(a).join(b); };
css('background:#fff;', 'background:var(--ui-bg);'); css('background:#fff}', 'background:var(--ui-bg)}');
css('color:#fff;', 'color:var(--ui-text-inverted);'); css('color:#fff}', 'color:var(--ui-text-inverted)}');
css('background:#0a0a0a66', 'background:var(--ui-bg-scrim)');
css('background:#fefa7c', 'background:var(--ui-bg-accent)');
css('body{margin:0;background:#f4f4f4;', 'body{margin:0;background:var(--ui-bg-muted);');
// elevation → Nova shadow-md / shadow-lg
css('box-shadow:0 24px 48px -16px #0a0a0a29', 'box-shadow:var(--shadow-lg)');
css('box-shadow:0 24px 48px -16px #0a0a0a40', 'box-shadow:var(--shadow-lg)');
css('box-shadow:0 12px 28px -10px #0a0a0a66', 'box-shadow:var(--shadow-lg)');
css('box-shadow:0 12px 32px -16px #4e3e6740', 'box-shadow:var(--shadow-md)');
css('box-shadow:0 -12px 24px -12px #0a0a0a59', 'box-shadow:0 -8px 24px -8px #0a0a0a1a');
css('box-shadow:0 12px 24px -12px #0a0a0a59', 'box-shadow:var(--shadow-md)');
// radius → Nova scale
css('.dlg{background:var(--ui-bg);border-radius:20px', '.dlg{background:var(--ui-bg);border-radius:var(--ui-radius-3xl)');
css('.end .icn{width:64px;height:64px;border-radius:20px', '.end .icn{width:64px;height:64px;border-radius:var(--ui-radius-2xl)');
css('.thumb{width:64px;height:64px;border-radius:10px', '.thumb{width:64px;height:64px;border-radius:var(--ui-radius-xl)');
css('border-radius:16px', 'border-radius:var(--ui-radius-2xl)');
css('border-radius:12px', 'border-radius:var(--ui-radius-xl)');
css('border-radius:8px', 'border-radius:var(--ui-radius-lg)');
css('border-radius:24px 24px 0 0', 'border-radius:var(--ui-radius-3xl) var(--ui-radius-3xl) 0 0');
// type: Inter weights are 400/600/700/800; textarea line height on the base step
css('font-size:13px;line-height:18px;font-weight:500', 'font-size:14px;line-height:20px;font-weight:600');
css('font-size:16px;line-height:22px;resize:vertical', 'font-size:16px;line-height:24px;resize:vertical');
// motion → Nova durations (fast .08 press, .24 state, .3 moderate, .48 entrances)
for (const [a,b] of [['.32s','var(--ui-duration-moderate)'],['.28s','var(--ui-duration-moderate)'],['.36s','var(--ui-duration-moderate)'],['.4s','var(--ui-duration-slow)'],['.56s','var(--ui-duration-slow)'],['.6s','var(--ui-duration-slow)'],['.48s','var(--ui-duration-slow)'],['.12s','var(--ui-duration-fast)'],['.08s','var(--ui-duration-fast)'],['.24s','var(--ui-duration)']])
  head = head.replace(new RegExp(`(?<![\\d.])\\${a}(?![\\d])`,'g'), b);
// the loop above also hits the token definitions in :root; put their literal values back (a self-referencing var() kills every animation)
head = head.replace('--ui-duration-fast:var(--ui-duration-fast);--ui-duration:var(--ui-duration);', '--ui-duration-fast:.08s;--ui-duration:.24s;').replace('--ui-duration-slow:var(--ui-duration-slow)', '--ui-duration-slow:.48s');
if (/(--[\w-]+):var\(\1\)/.test(head)) throw new Error('self-referencing custom property');
s = head + rest;
// JS: sheet slide-in uses the same entrance duration
s = s.replace("'animation:up .56s var(--ease-out)'", "'animation:up var(--ui-duration-slow) var(--ease-out)'");
// fonts: drop unused Inter 500
s = s.replace('family=Inter:wght@400;500;600;700', 'family=Inter:wght@400;600;700');
s = s.replace("max-width:760px}", "max-width:960px}");
// Export of 2026-12-17 added its own "Elari design system alignment" block with --ds-* tokens: map them onto the Nova names
{
  const M = {text:'ui-text', muted:'ui-text-muted', dimmed:'ui-text-dimmed', border:'ui-border', 'border-acc':'ui-border-accented', 'bg-muted':'ui-bg-muted', sec:'ui-bg-secondary', 'sec-soft':'ui-bg-secondary-soft', focus:'ui-focus-ring', link:'ui-text-link', 'shadow-sm':'shadow-sm', 'shadow-md':'shadow-md', 'shadow-lg':'shadow-lg', ease:'ease-out', fast:'ui-duration-fast', base:'ui-duration', slow:'ui-duration-slow'};
  s = s.replace(/:root\{\n --ds-text:[\s\S]*?--ds-slow:[^}]*\}\n/, '');
  s = s.replace(/var\(--ds-([a-z-]+)\)/g, (m, k) => { if (!M[k]) throw new Error(`unmapped --ds-${k}`); return `var(--${M[k]})`; });
  s = s.replace('Tokens below come from the DS reference; this block', "Uses the Nova --ui-* tokens from :root (the export's --ds-* names were mapped onto them); this block");
  if (/var\(--ds-|--ds-[a-z-]+:/.test(s)) throw new Error('--ds- token left over');
}
fs.writeFileSync('index.html', s);
console.log('ok');
