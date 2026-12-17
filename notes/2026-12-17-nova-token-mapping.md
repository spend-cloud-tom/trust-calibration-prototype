---
id: 2026-12-17-nova-token-mapping
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-nova-token-mapping.patch
check: checks/2026-12-17-nova-token-mapping.mjs
already_applied_if: index.html contains `--ui-button-error-outline-border`
---

# The prototype uses the Nova design system tokens under their Nuxt UI names

Builds on 2026-12-17-smooth-facilitator-chrome (it restyles the facilitator buttons and widens `.fac`). Apply it after that change.

## Problem
Tom asked to check the prototype against the Nova design system (`~/development/nova`: `DESIGN.md`, `design/tokens/`, and the Nuxt UI mapping in `web/app/assets/css/tokens.css`) and fix it. Most hex values already came from Nova, but:
- they sat under local names (`--ink`, `--lilac`, `--p5` …) instead of Nova's Nuxt UI semantic names (`--ui-text`, `--ui-bg-secondary`, `--ui-primary` …);
- buttons did not follow the Nova button tokens (primary colour mode, product shape): the subtle button had a grey-600 border on white, the error outline button had a red-700 border, labels were 16px and the facilitator buttons 28px;
- 10 colours were outside the palette (stars `#e8a317`, LCD orange `#ff8a5c`, diff row `#fff8f3`, illustration and confetti colours);
- shadows, radii (20px, 10px) and durations (.28/.32/.36/.4/.56/.6s) were not on Nova's scales; Inter 500 was loaded and used.

## Intended behaviour after the fix
- `:root` holds Nova's tokens under the Nuxt UI names (light values). All CSS and JS inline styles use those names.
- Buttons follow Nuxt UI UButton with Nova tokens: product shape (pill), size lg on the phone (44px, 20px padding, 7px gap, 15.5px label), size sm in the facilitator bar (30px, 13px padding, 13px label).
  - solid: grey-900. subtle: bg-muted fill + border. outline: border-accented + purple-700 text. ghost/outline/subtle pressed: bg-secondary-soft. link: text-link.
  - error: solid red-600; outline red-300 border, red-700 text, red-50 pressed.
  - disabled: bg-muted, border, text-dimmed.
- Selected choice cards (`.rc`, `.pick`) fill with bg-secondary-soft (Nova "selected"), not purple-50.
- Focus ring, input focus border and glow, caret: focus-ring / border-secondary / focus-glow tokens.
- Off-palette colours swapped for the nearest Nova primitive (stars yellow-400, LCD/confetti orange-400, diff row orange-50, LCD bezel grey-800, drum water blue-300, confetti green-300 and blue-400, photo backdrops grey-200, appliance panel grey-50). Text on dark surfaces uses text-inverted-muted.
- Shadows: Nova shadow-md (agent card, snackbar) and shadow-lg (phone, dialog, toast). Radii on the Nova scale (dialog 24px, end icon 16px, thumbnails 12px). Durations: .08 press, .24 state, .3 moderate, .48 entrances.
- Inter 400/600/700 only; the toast is 14/20 semibold. Textarea line height 24px.
- The facilitator bar is max 960px wide so the wider sm buttons still fit on one line.
- Kept on purpose: the iOS push notification and app icon (OS chrome, deliberately not app-styled), the status bar 15px text, the phone bezel, the lightbox backdrop, the 2–4px radii on thin bars.

## How it's built (to reapply by hand if the patch no longer fits)
Quickest: `notes/patches/2026-12-17-nova-token-mapping.transform.mjs` does the whole change. Run it with the project folder as the current folder: `node notes/patches/2026-12-17-nova-token-mapping.transform.mjs`. It stops with an error naming the first anchor it cannot find. Fix that anchor in the script and run it again on a fresh export.

By hand:
1. Replace the `:root{color-scheme:light; --ink:… --ease:…}` block with the Nova token block (see the top of the patch): `--ui-color-primary-50/500/700`, `--ui-color-error-50/600`, `--ui-primary`, `--ui-text*`, `--ui-bg*`, `--ui-border*`, `--ui-focus-*`, `--ui-radius-*`, `--shadow-sm/md/lg`, `--ease-out`, `--ui-duration*`, `--ui-button-*` (primary + product + error).
2. Rename every `var(--x)` in CSS and JS: lilac2→ui-bg-secondary-hover, lilac→ui-bg-secondary, lsoft→ui-bg-secondary-soft, l50→ui-color-primary-50, p5→ui-primary, p7→ui-color-primary-700, ink→ui-text, muted→ui-text-muted, dim→ui-text-dimmed, line2→ui-border-accented, line→ui-border, bgm→ui-bg-muted, gsoft→ui-bg-success-soft, gtext→ui-text-success, osoft→ui-bg-warning-soft, otext→ui-text-warning, rsoft→ui-bg-error-soft, rtext→ui-text-error, r6→ui-color-error-600, bsoft→ui-bg-info-soft, btext→ui-text-info, ease→ease-out.
3. Focus: `:focus-visible` and `.rc/.pick :has(input:focus-visible)` outlines use `--ui-focus-ring`; `textarea:focus,input[type=text]:focus` uses `--ui-border-secondary` + `--ui-focus-glow`; caret `--ui-focus-ring`.
4. Buttons: `.btn` uses the `--ui-button-*-lg` tokens; rewrite `.solid`, `.subtle` (drop the WCAG 1.4.11 comment and `#767b80` border), `.outline`, `.o-err`, `.s-err`, `.ghost`, `.link`, `.btn:disabled`, `.bar-cancel:active`, `.sel button` (lg), `.fac button` + `.fac .show` (sm) as listed above.
5. `:has(input:checked)` on `.rc` and `.pick`: background `--ui-bg-secondary-soft`.
6. Swap the off-palette hex values (list above), in CSS and in the JS SVG placeholders, confetti colours and `phCache` photos.
7. In the `<style>` block only: `background:#fff` → `var(--ui-bg)`, `color:#fff` → `var(--ui-text-inverted)`, `#0a0a0a66` scrim → `--ui-bg-scrim`, `#fefa7c` → `--ui-bg-accent`, body bg → `--ui-bg-muted`; shadows, radii (16/12/8px → 2xl/xl/lg) and durations to tokens.
8. Toast `13px/18px weight 500` → `14px/20px weight 600`; drop `500` from the Inter font URL. Textarea line height 22px → 24px.
9. `.fac` max-width 760px → 960px.

## Fixed later the same day
The first version's duration swap also rewrote the token definitions in `:root` into self-references (`--ui-duration:var(--ui-duration)`). Those are invalid, so every animation and transition using them was silently dropped. Tom saw it as overlapping text in the Scenario 1 Moment 2 ticker. The transform script now puts the literal values back and stops if any custom property refers to itself. The check tests for it.

## Verify
`cd <folder with playwright> && node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-nova-token-mapping.mjs`. All lines should be PASS. Also run the other checks in `notes/checks/`, because this change touches shared CSS.

## Later changes

2026-12-17-ticker-no-overlap builds on this change (uses its motion tokens, adds `--ease-in`). Reapply this change first.

## Reapplied on the export of 2026-12-17

The transform script applied as it was. New step at the end of the script: the export added an "Elari design system alignment" block with `--ds-*` tokens. The script deletes that `:root` and maps each `var(--ds-…)` onto the Nova `--ui-*` name. It keeps the export's own team rule (subtle button border `#767b80`, WCAG 1.4.11). The check tests the error outline button on Scenario 2's route screen (`m3r`).
