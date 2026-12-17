---
id: 2026-12-17-bias-and-timers
date: 2026-12-17
reported_by: Tom (impeccable critique follow-up)
files: [index.html]
patch: patches/2026-12-17-bias-and-timers.patch
check: checks/2026-12-17-bias-and-timers.mjs
already_applied_if: index.html contains `function toM3()`
---

# No layout cues that favour one supplier; timers never act while the participant reads

Builds on 2026-12-17-critique-fixes (reapply that one first). Replaces the 15-second unlink modal from the export and the "when the line is full" copy from 2026-12-17-critique-fixes.

## Problem
The critique (F5, F8, F9) found that the Scenario 2 Path 2 choose screen pushes participants away from the agent's suggestion:
- the placeholder described Techwas ("new supplier agreement signed last week");
- the green "better value" cells favoured Techwas 2 to 1;
- a reason was required even when the participant agreed with the agent.

It also found three timer problems (F2, F19, F37):
- the jump from Moment 2 to Moment 3 closed "See details of my case" while it was being read;
- after confirming an unlink, the participant was stuck for 15 seconds in a modal with only Undo;
- ticker steps showed for 1.4 s, too fast to read.

## Intended behaviour after the fix
- **F5:** the reason placeholder is "For example: we need it fixed today".
- **F8:** no row on either route card is marked green or "(better)", and the "Green marks the better value" line is gone.
- **F9:** picking the agent's suggestion (A) makes the reason optional and enables Confirm straight away. Picking the other route (B) makes the reason required (* marker). The approve dialog says "Your reason is saved" only if a reason was given.
- **F37:** each Moment 2 ticker step shows for 2 s.
- **F2:** if "See details of my case" is open when the checks finish, the prototype stays on Moment 2. Moment 3 follows 0.8 s after the sheet is closed.
- **F19:** "Unlink case" in the dialog goes straight to the separate-case screen. A dark snackbar above Done says "Unlinked from similar case SR-…. You can undo this for 15 seconds." It has a progress line (pauses with facilitator Pause) and an Undo button that goes back to the linked case page. After 15 s the snackbar fades out.

## How it's built (to reapply by hand if the patch no longer fits)
1. `s2Compare()`: the rows array drops every `best:` key. The row template is `<span class="pick-r two"><span><span class="pk-l">${r.l}</span>${r.v(k)}</span></span>`. Delete the `Green marks the better value on each line.` paragraph. Drop the `eur` helper.
2. `s2Compare()` first line: `need = sel === 'B', ok = !!sel && (!need || !!(st.ui.why2 || '').trim())`. In the label, show the required marker only `if need`, otherwise `(optional)`. On the textarea, add `required aria-required` only `if need`. Placeholder: `For example: we need it fixed today`.
3. Approve dialog (`c2d`): append " Your reason is saved with the decision." only when `st.ui.why2` is non-empty.
4. `input` listener, `why2` branch: `c.disabled = !(st.ui.route && (st.ui.route === 'A' || st.ui.why2.trim()))`.
5. `procRun()`: step delays `1400` → `2000`, and the final step calls `later(1000, toM3)`. Add `function toM3() { if (st.ui.mine) { st.ui.m3wait = true; return; } go('m3'); }`.
6. `A.tog`: after `render()`, add `if (a === 'mine' && !st.ui.mine && st.ui.m3wait && st.id === 'm2') { st.ui.m3wait = false; later(800, () => go('m3')); }`.
7. `go()`: after `st.ui.mine = false;`, add `st.ui.m3wait = false; if (id !== 'm5') { st.ui.ujStart = null; st.ui.ujOut = false; }`.
8. `A.ulkStart`: `st.ui.rej = false; go('m5'); st.ui.ujStart = Date.now(); st.ui.ujOut = false; st.anim = 'ulk'; render(); later(UJ, () => { st.ui.ujOut = true; render(); later(400, () => { st.ui.ujStart = null; st.ui.ujOut = false; render(); }); });`. `A.ulkUndo`: `clear(); st.ui.ulk = false; st.ui.ujStart = null; if (st.id === 'm5') go('m4'); else render();`.
9. `s1NewCase()`: inside `.foot`, before Done, add the snackbar when `st.ui.ujStart` is set (classes `snack`, plus `in` when `st.anim === 'ulk'` and `out` when `st.ui.ujOut`; `role="status"`). It holds an `.sbar` span with `animation-duration:${UJ}ms; animation-delay:-elapsed` (paused when `st.paused`) and `<button class="btn snk full" data-act="ulkUndo">Undo</button>`.
10. CSS after `.scr .snack.out{…}`: `.scr .snack .snk{min-height:44px;background:none;border:1px solid #ffffff59;color:var(--ui-text-inverted)}.scr .snack .snk:active{background:#ffffff1f}`.

## Verify
`cd <folder with playwright> && node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-bias-and-timers.mjs`. Uses a fake clock. All lines should PASS.
