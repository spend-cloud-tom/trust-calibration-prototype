# Local changes to the prototype

`index.html` is exported from Claude. A new export overwrites every change made here. This log lists every local change, oldest first, so the `reapply-changes` skill can put them back after an export.

- Add a row with the `log-change` skill after every change.
- After an export, run the `reapply-changes` skill. It works through this table top to bottom.

| # | id | date | summary | note | status |
|---|----|------|---------|------|--------|
| 1 | 2026-12-17-moment3-hold-timer | 2026-12-17 | Moment 3 auto-close pauses while "See details of my case" is open; snackbar stays visible | [note](2026-12-17-moment3-hold-timer.md) | dropped |
| 2 | 2026-12-17-harden-edge-cases | 2026-12-17 | Keyboard focus and Escape in sheets, auto-pause on hidden tab, no NaN countdown, reduced-motion progress line, offline icon fallback, long-input wrap, double-click guard | [note](2026-12-17-harden-edge-cases.md) | active |
| 3 | 2026-12-17-clarify-ux-copy | 2026-12-17 | Clearer UX copy: action-named buttons, "request" not "case" for the participant's own report, reason helper on Reject, optional marker, plainer status lines | [note](2026-12-17-clarify-ux-copy.md) | active |
| 4 | 2026-12-17-pause-resets-on-start | 2026-12-17 | Sessions, path switch and Restart start unpaused; a facilitator pause no longer carries over into the next run | [note](2026-12-17-pause-resets-on-start.md) | active |
| 5 | 2026-12-17-layout-pass | 2026-12-17 | Layout pass: codes and dates never split across lines, no "Status" eyebrow on status cards, Request details + Audit trail in one card, tighter request list with top-aligned badges | [note](2026-12-17-layout-pass.md) | active |
| 6 | 2026-12-17-step-state-nowrap | 2026-12-17 | Step states ("Waiting", "Working", "Can’t confirm") stay on one line; the step title wraps instead | [note](2026-12-17-step-state-nowrap.md) | active |
| 7 | 2026-12-17-distill-repeats | 2026-12-17 | Distill: each fact once per screen (no start eyebrow, no second case status, no Visit/Order repeats, no "Proposal"/"Details" labels, one safety-flag paragraph) | [note](2026-12-17-distill-repeats.md) | active |
| 8 | 2026-12-17-flatten-found-case | 2026-12-17 | Moment 3: the matched open case is a section between hairlines inside the agent card, not a nested card | [note](2026-12-17-flatten-found-case.md) | dropped |
| 9 | 2026-12-17-polish-pass | 2026-12-17 | Polish: supplier rows line up across both cards, "today 08:47" stays whole, facilitator chevron icons + hover, lilac text selection and purple caret | [note](2026-12-17-polish-pass.md) | active |
| 10 | 2026-12-17-smooth-facilitator-chrome | 2026-12-17 | Smooth facilitator chrome: off-path taps show a 2.8 s toast "Not part of this test. Try another option." over the facilitator bar (no bar wrap, no phone jump), Hide fades controls in place behind an eye-icon toggle, Sessions and scenario pick crossfade | [note](2026-12-17-smooth-facilitator-chrome.md) | active |
| 11 | 2026-12-17-nova-token-mapping | 2026-12-17 | Nova design system: Nuxt UI token names in :root and everywhere, Nova button tokens (product shape, lg/sm, error outline), palette-only colours, Nova shadows/radii/durations, no Inter 500 | [note](2026-12-17-nova-token-mapping.md) | active |
| 12 | 2026-12-17-ticker-no-overlap | 2026-12-17 | Agent ticker (Scenario 1 Moment 2): old step fades out before the new one rises in, no overlapping text; box grows instead of clipping a step that wraps further | [note](2026-12-17-ticker-no-overlap.md) | active |
| 13 | 2026-12-17-action-named-confirms | 2026-12-17 | Confirm buttons name their action ("Approve route" / "Reject route"); unlink dialog says what happens if you do nothing | [note](2026-12-17-action-named-confirms.md) | active |
| 14 | 2026-12-17-critique-fixes | 2026-12-17 | Critique fixes: no link spoiler in Moment 2, arrows never skip a confirm, Path 2 timeline credits the participant, decision text unclamped, sane Prev/Next on extra screens, "Finding route" badge, Done after reject, focus to screen title, 3:1 borders, Escape closes Reported problem, scenario role labels | [note](2026-12-17-critique-fixes.md) | active |
| 15 | 2026-12-17-bias-and-timers | 2026-12-17 | No supplier-favouring cues on the Path 2 choose screen (neutral placeholder, no green cells, reason required only when overriding the agent); Moment 3 waits while "See details of my case" is open; unlink completes at once with a 15 s Undo snackbar; 2 s ticker steps | [note](2026-12-17-bias-and-timers.md) | active |
| 16 | 2026-12-17-real-photos | 2026-12-17 | Real photos (Pexels) replace the drawn SVG mockups for the F24 display and the water in the drum; F24 readout and asset sticker drawn on top | [note](2026-12-17-real-photos.md) | active |

Status values: `active` (reapply after every export), `upstreamed` (now in the Claude source, skip it), `dropped` (no longer wanted, skip it).
