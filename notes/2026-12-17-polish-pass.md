---
id: 2026-12-17-polish-pass
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-polish-pass.patch
check: checks/2026-12-17-polish-pass.mjs
already_applied_if: index.html contains `grid-template-rows:subgrid`
---

# Polish: supplier rows line up, report time stays whole, facilitator icons and hover, themed selection

## Problem
A polish pass over every moment of both scenarios found four small defects:
- Scenario 2, Path 2, Moment 3 ("Choose a supplier"): "Tomorrow 09:00" wraps in the Hollander card, so its history row sits lower than the Techwas row. The CSS comment promises aligned rows.
- Scenario 1, Moments 2–3: under "See details of my request", "08:47" drops onto a line of its own.
- The facilitator bar uses the text glyphs ◀ ▶ as icons, and its buttons have no hover state although the facilitator uses a mouse.
- Text selection and the input caret use browser-default blue instead of the palette.

## Intended behaviour after the fix
- The two supplier cards share row tracks: badge row, name, rating, price, visit and history line up across both cards even when one value wraps.
- "today 08:47" always stays on one line.
- Facilitator Previous/Next show Material chevron icons; facilitator buttons get a light lilac hover (pressed buttons stay dark on hover).
- Selected text is lilac with ink text; the caret in inputs and textareas is purple (`--p5`).

## How it's built (to reapply by hand if the patch no longer fits)
1. CSS, after the `.pick-n{...}` rule, add:
   ```css
   .rc-g:has(.pick){grid-template-rows:repeat(6,auto);row-gap:8px}.rc-g .pick{display:grid;grid-row:span 6;grid-template-rows:subgrid;align-content:start}.rc-g .pick .pick-n{min-height:0;margin-bottom:0}
   ```
   (6 rows = badge/radio row, name, rating, 3 `.pick-r` rows from `s2Compare()`. Change the count if those rows change.)
2. In `s1Checking()`, the `.qi[data-arg=mine]` button: wrap the date in the sub-line, `reported <span class="nw">${D.s1.req.when.toLowerCase()}</span>`.
3. In `render()`, facilitator step buttons: replace the `◀` / `▶` text with `${ic('chevron_left')}` / `${ic('chevron_right')}` (keep the aria-labels).
4. CSS, before `.fac button[aria-pressed=true]`, add
   `.fac button{display:inline-flex;align-items:center;gap:2px}.fac button:hover{background:var(--l50)}.fac button .ms{font-size:18px;margin:0 -4px}`
   and extend the pressed selector to `.fac button[aria-pressed=true],.fac button[aria-pressed=true]:hover`.
5. CSS, after the `:focus-visible` rule: `::selection{background:var(--lilac);color:var(--ink)}` and `input,textarea{caret-color:var(--p5)}`.

## Verify
`node notes/checks/2026-12-17-polish-pass.mjs` from a folder where `playwright` is installed. Selection colour: select any text by hand, it should be lilac.

## Reapplied on the export of 2026-12-17

Partly reapplied by hand. Applied: facilitator chevron icons + hover, `::selection`, caret. Skipped: the supplier subgrid (cards are now stacked with `.rc-v`) and the `today 08:47` nowrap (that line is gone). The check was rewritten.
