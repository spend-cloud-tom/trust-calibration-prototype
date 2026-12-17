---
id: 2026-12-17-critique-fixes
date: 2026-12-17
reported_by: Tom (impeccable critique --fix)
files: [index.html]
patch: patches/2026-12-17-critique-fixes.patch
check: checks/2026-12-17-critique-fixes.mjs
already_applied_if: index.html contains `Route chosen and approved`
---

# Safe fixes from the 2026-12-17 design critique

## Problem
A design critique of the prototype found bugs that distort the session without being part of the agent's behaviour. Finding numbers are from `.impeccable/critique/` for this date.

## Intended behaviour after the fix
- **F1:** during Moment 2, "See details of my case" shows Status "Being checked by the agent", not the link result.
- **F3:** ArrowLeft/Right step screens only when focus is not on a control inside the phone. An arrow on Approve no longer skips the confirm dialog.
- **F4:** Scenario 2 Path 2 timeline: Reported (yesterday 20:05) → Routes compared (Agent, 14:02) → Route chosen and approved (You, 14:03, with the participant's reason) → Ordered / Done / Booked for the chosen supplier.
- **F6/F7:** the agent's rationale on the choose screen and the "Approved, now being ordered" text are never clamped behind Read more.
- **F11:** facilitator Prev/Next on extra screens: Next goes to Test complete; Prev goes to the logical previous screen (reason → proposal or choose, new route → reason, S1 separate case → case page, accept details → proposal).
- **F16:** the queue after a reject shows "Finding route", and the status-bar clock keeps the time of the screen you came from.
- **F17:** "Finding a new route" has a sticky Done button (to Test complete).
- **F20:** navigating from inside the phone moves focus to the new screen's title.
- **F27/F28:** text field borders `#767b80`; the Reject outline uses `--ui-border-error`; the notification header text is `#3c3c43cc`.
- **F30:** Escape closes the "Reported problem" sheet.
- **F33:** the side-by-side header cells wrap cleanly.
- **F35:** the case page title reads "Similar case".
- **F38:** the unlink dialog says "in 15 seconds" instead of "when the line is full".
- **F44:** the scenario buttons read "Scenario 1 · Requester" and "Scenario 2 · Location manager".

## How it's built (to reapply by hand if the patch no longer fits)
1. CSS `.scr .o-err`: `border-color:var(--ui-border-error)`. In `.scr textarea` and `.scr input[type=text]`, set the border to `1px solid #767b80`. After the `.scr :focus-visible` rule, add `.scr [tabindex="-1"]:focus{outline:none}`.
2. CSS `.notif .nh`: color `#3c3c43cc`. `.rvw-h>div`: add `flex-wrap:wrap`.
3. `myCase()`: the Status value is `st.id === 'm2' && !(st.ui.k >= 1) ? 'Being checked by the agent' : \`Linked to similar case ${match().id}\``.
4. `s1CaseView()`: `bar('Similar case', …)`. Unlink copy: `… ${c.id} in 15 seconds. Tap Undo …`.
5. `s2Rejected()`: `.body` gets `has-foot`. Append `<div class="foot"><button class="btn solid full" data-act="finish">Done</button></div>` inside the body.
6. `clampLong()`: skip `p` when `p.closest('.noclamp')` or `p.classList.contains('noclamp')`. Add `noclamp` to the intro `.col` in `s2Compare()` ("The agent couldn’t choose one best route") and to the "Your approval moves the request on" `<p>` in `s2Done()`.
7. `s2Done()`: replace the `tlx = two ? JSON.parse(…split…)` line with an explicit 6-item list (see the patch). Use the reason from `st.ui.why2`, wrapped in `esc()`.
8. `s2Queue()` badge: before the "Needs you" branch, add `st.ui.back === 'rjx' ? '<span class="badge b-info">Finding route</span>' : …`.
9. `render()` status bar time: `st.id === 'm1' && st.ui.back ? (path().find(x => x.id === st.ui.back) || s).time : s.time`. Select screen button text: `Scenario ${i + 1} · ${i ? 'Location manager' : 'Requester'}`.
10. Path table: add `prev:` to extra screens: 1-1 m5→`m4`; 2-1 acd→`m3r`, rjd→`m3r`, rjx→`rjd`; 2-2 rjd→`m3c`, rjx→`rjd`. `A.step` starts with `const cur = scr(); if (cur.extra && (+a > 0 ? cur.id !== 'end' : cur.prev)) { go(+a > 0 ? 'end' : cur.prev); return; }`.
11. `go()`: record `fromPhone` (activeElement inside `.scr`) before `clear()`. At the end, if `fromPhone` and no `.scr [aria-modal=true]`, focus `.scr .bar h1, .scr .end h2` with `tabIndex=-1` when it has text.
12. keydown: `const ctl = e.target.closest && e.target.closest('.scr') && e.target.matches('button,a,label,input,select,textarea,[role=radio]')`. The arrow keys call `A.step` only when `!ctl`. Escape: after the `cmpx` branch, add `if (st.ui.rq) { A.tog('rq'); return; }`.

## Verify
`cd <folder with playwright> && node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-critique-fixes.mjs`. Uses a fake clock and takes a few seconds. All lines should PASS.
