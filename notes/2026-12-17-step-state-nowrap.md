---
id: 2026-12-17-step-state-nowrap
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-step-state-nowrap.patch
check: checks/2026-12-17-step-state-nowrap.mjs
already_applied_if: index.html contains `.steps .state{flex:none;white-space:nowrap}`
---

# Step states ("Waiting", "Working", "Can’t confirm") never split across lines

## Problem
Found in a polish pass. In Scenario 1, Moment 2, "View status" opened, the state next to a two-line step title broke mid-word: "Waitin" / "g". Cause: the global `*{min-width:0}` lets the `.state` span shrink below its word width inside `.row.between`.

## Intended behaviour after the fix
- The state label in every step list (`steps(...)` helper: Scenario 1 status list, Scenario 2 check lists) always stays on one line.
- The step title wraps instead.

## How it's built (to reapply by hand if the patch no longer fits)
1. CSS, directly after the rule `.state{font-size:14px;line-height:20px;color:var(--muted)}`, add:
   ```css
   .steps .state{flex:none;white-space:nowrap}
   ```

## Verify
From a folder with `playwright` installed (e.g. `~/projects/mvp-workshop`): `node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-step-state-nowrap.mjs` — all lines PASS.

## Reapplied on the export of 2026-12-17

Patch applied as it was. The check now opens the safety flag screen with `go('m3s')`, because that screen is facilitator-only in this export.
