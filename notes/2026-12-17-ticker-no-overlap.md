---
id: 2026-12-17-ticker-no-overlap
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-ticker-no-overlap.patch
check: checks/2026-12-17-ticker-no-overlap.mjs
already_applied_if: index.html contains `@keyframes tkout{to{transform:translateY(-16px);opacity:0}}`
---

# The agent ticker hands over from one step to the next without overlapping text

Builds on 2026-12-17-nova-token-mapping (uses its `--ui-duration*`, `--ease-out` tokens and adds `--ease-in`). Apply it after that change.

## Problem
Scenario 1, path 1, Moment 2: the steps in the "Agent is working" ticker ("Looking for open cases" → "Comparing problem descriptions") were drawn on top of each other. Main cause: the first version of nova-token-mapping broke the duration tokens, so the ticker animation never ran and both items showed at once (fixed in that change). Even with working animation, the old and new step slid through each other at about half opacity. And the items were absolutely positioned in a fixed 84px box, so a step that wraps further would be clipped.

## Intended behaviour after the fix
- The old step fades out and up (16px, 0.24 s, ease-in).
- The new step starts once the old one is gone. It fades in and rises 24px over 0.48 s (ease-out).
- The two texts are never both visible.
- The ticker box stays 84px tall but grows for a step that wraps further, instead of clipping it.
- Reduced motion: unchanged (old step hidden, no animation).

## How it's built (to reapply by hand if the patch no longer fits)
1. `:root` motion tokens: add `--ease-in:cubic-bezier(0.55,0,0.74,0.18);` (Nova's ease-in) next to `--ease-out`.
2. `.tk`: replace `position:relative;height:84px;overflow:hidden` with `display:grid;min-height:84px;overflow:hidden`.
3. `.tk-i`: replace `position:absolute;inset:0;` with `grid-area:1/1;align-self:start;`.
4. Animations:
   ```css
   .tk-i.in{animation:tkin var(--ui-duration-slow) var(--ease-out) var(--ui-duration) both}
   .tk-i.out{animation:tkout var(--ui-duration) var(--ease-in) both}
   @keyframes tkin{from{transform:translateY(24px);opacity:0}}
   @keyframes tkout{to{transform:translateY(-16px);opacity:0}}
   ```

## Verify
`cd <folder with playwright> && node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-ticker-no-overlap.mjs` (about 12 s, real time). All lines PASS.

## Reapplied on the export of 2026-12-17

Reapplied with a 3-way merge. The export added `.scr .tk-i.in,.scr .tk-i.out{animation-duration:var(--ds-slow)}`, which made the old step leave in 0.48 s, so it overlapped the new one again. That rule now covers `.tk-i.in` only.
