---
id: 2026-12-17-flatten-found-case
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-flatten-found-case.patch
check: checks/2026-12-17-flatten-found-case.mjs
already_applied_if: index.html contains `.found{border-top:1px solid var(--lilac)`
---

# The matched case on Moment 3 sits inside the agent card as a section, not a second card

## Problem
On Scenario 1 Moment 3 (duplicate check result), the "Open case SR-…" toggle was a white rounded box with its own lilac border inside the lilac agent card: a card inside a card. That's an extra layer of nesting with no meaning.

## Intended behaviour after the fix
- The open case row has no background, no side borders and no rounding. A lilac hairline sits above and below it.
- Its text lines up with the rest of the agent card's text (no extra side padding).
- Expanding it still shows Asset, Location, Problem, Reported and the "Compare with my request" link.

## How it's built (to reapply by hand if the patch no longer fits)
1. CSS: replace the `.found{…}` rule with
   `.found{border-top:1px solid var(--lilac);border-bottom:1px solid var(--lilac);padding:2px 0;display:flex;flex-direction:column;gap:10px}`
2. `s1Checking`: on `<div class="found${fresh ? ' fade-in' : ''}" style="padding:2px 12px">`, remove the `style="padding:2px 12px"` attribute.

## Verify
From a folder with `playwright` installed (e.g. `~/projects/mvp-workshop`): `node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-flatten-found-case.mjs` — all lines PASS.

## Reapplied on the export of 2026-12-17

Not reapplied. `.found` only renders in the done branch of `s1Checking`, which the export replaced with `s1Success`. Suggested status: `dropped`.
