---
id: 2026-12-17-pause-resets-on-start
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-pause-resets-on-start.patch
check: checks/2026-12-17-pause-resets-on-start.mjs
already_applied_if: index.html contains `st.paused = false; st.hold = false; st.frozeAt = false; st.autoPaused = false;`
---

# A new session, path switch or Restart always starts unpaused

## Problem
The facilitator's Pause lived in `st.paused` and `st.frozeAt`, which `start()` never reset. After pausing in one run and choosing Sessions → another scenario (or Path 1/2, or Restart), the new run began frozen: Scenario 2's push notification never appeared and processing tickers didn't advance until the facilitator noticed "Paused · resume".

## Intended behaviour after the fix
- Sessions → Scenario, Path 1 / Path 2 and Restart all begin with Pause off and timers running.
- Pause within a run works as before (freezes all timers, including Moment 3 hold logic).

## How it's built (to reapply by hand if the patch no longer fits)
1. In `function start(s, p)`, right after `clear();`, add:
   `st.paused = false; st.hold = false; st.frozeAt = false; st.autoPaused = false;`
   with the comment `/* a new session, path or restart always begins running: a facilitator pause from the previous run doesn't carry over */` above the function.

Also in this change (notes only, not the prototype): the checks for 2026-12-17-moment3-hold-timer and 2026-12-17-harden-edge-cases now open the request sheet with the selector `.qi[data-act=tog][data-arg=mine]` instead of the button text, which 2026-12-17-clarify-ux-copy renamed.

## Verify
From a folder with `playwright` installed: `node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-pause-resets-on-start.mjs`. Expect `All checks passed`. It fails on a build without the fix.

## Reapplied on the export of 2026-12-17

Reapplied by hand: `start()` resets `st.paused`, `st.pend` and `st.autoPaused` (no `hold`/`frozeAt` any more).
