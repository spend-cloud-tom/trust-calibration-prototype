---
id: 2026-12-17-moment3-hold-timer
date: 2026-12-17
reported_by: Diana Almeida (Slack)
files: [index.html]
patch: patches/2026-12-17-moment3-hold-timer.patch
check: checks/2026-12-17-moment3-hold-timer.mjs
already_applied_if: index.html contains `function syncHold()`
---

# Moment 3 auto-close pauses while "See details of my case" is open

## Problem

Diana was clicking through Scenario 1 and the prototype jumped to "Test complete" without warning.

Cause: Moment 3 (Scenario 1, both paths) has a 30-second auto-accept timer (`CF = 30000`, `startConfirm()` → `A.finish()` → `go('end')`). This part is intended. Two things made it feel like a bug:

1. **Clicking didn't stop the timer.** Opening "See details of my case" (`st.ui.mine`) left the 30 s running.
2. **The countdown was hidden.** The sheet's scrim (`.scrim`, z-index 5) covered the snackbar and its progress bar (`.snack`, z-index 4).

## Intended behaviour after the fix

- While the "Your request" sheet is open on Moment 3, the auto-close timer is **on hold**. The time left is kept, not reset.
- The snackbar moves to the bottom of the screen, above the sheet (z-index 6). It reads "Paused while you view your request. The timer continues when you close it." (text updated by 2026-12-17-clarify-ux-copy, reapply that after this one) Its progress bar is frozen.
- When the sheet closes, the timer resumes with the time that was left (example: opened at 10 s → closes 20 s after the sheet is closed).
- The facilitator **Pause** button and the sheet hold can overlap. Timers only resume when both are released.
- Navigating away (◀ ▶, Restart, Sessions, any `go()`) closes the sheet and releases the hold, so it can't leak to the next screen.

## How it's built (to reapply by hand if the patch no longer fits)

All in `index.html`, `<script>`:

1. **State:** add `hold:false, frozeAt:false` to the `st` object. `frozeAt` is the moment timers froze (from Pause or hold), or `false`.
2. **`later()`:** queue into `st.pend` when `st.frozeAt` is set (was `st.paused`).
3. **New helpers after `clear()`:**
   - `freeze()`: if not frozen, move running timers into `st.pend` with their remaining ms, cancel them, set `st.frozeAt = Date.now()`.
   - `thaw()`: only if frozen and neither `st.paused` nor `st.hold`. Shift `st.ui.dl`, `cfStart` and `ujStart` forward by the frozen gap, then replay `st.pend` through `later()`.
   - `syncHold()`: hold is wanted when `st.view === 'proto' && st.id === 'm3' && st.ui.mine && !st.ui.snackOut`. Turn the hold on (`freeze()`, `st.hold = Date.now()`) or off (`st.hold = false; thaw()`) to match.
4. **`clear()`:** also release a hold (`st.hold = false`, and `st.frozeAt = false` unless paused).
5. **`A.pause`:** becomes `freeze(); st.paused = Date.now();` / `st.paused = false; thaw();`.
6. **Time readouts:** every `(st.paused || Date.now())` becomes `(st.frozeAt || Date.now())` (cfText, snack, ujText, the UJ dialog bar, cdText). Both `animation-play-state:paused` conditions use `st.frozeAt`.
7. **`render()`:** call `syncHold()` first, before `const s = scr()`.
8. **`go()`:** add `st.ui.mine = false;` next to `st.ui.lb = null;`.
9. **`snack()`:** add the class `held` when `st.ui.mine` is true, and show the paused text in that case.
10. **CSS:** add the rules below, before `.snack.in`:
    ```css
    .snack.held{z-index:6;top:auto;bottom:28px;left:12px;right:12px;border-radius:12px}
    .view:has(.snack.held) .sheet{padding-bottom:128px}
    ```

The facilitator Pause button label still follows `st.paused` only. A participant hold doesn't show as "Paused" to the facilitator.

## Verify

From a folder where `playwright` is installed, run `node <repo>/notes/checks/2026-12-17-moment3-hold-timer.mjs`. It must print `All checks passed`.

## Reapplied on the export of 2026-12-17

Not reapplied. The export removed what this change fixed: Scenario 1 Moment 3 is now a success screen (`s1Success`) with no auto-close timer (`m3` has no `in: startConfirm`) and no "See details of my case" row. `freeze()`/`thaw()`/`syncHold()` and `st.frozeAt` are not in the prototype any more; Pause uses `st.paused` only. The "See details of my case" sheet still opens during Moment 2, but nothing auto-closes there. Suggested status: `dropped`.
