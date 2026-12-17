---
id: 2026-12-17-distill-repeats
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-distill-repeats.patch
check: checks/2026-12-17-distill-repeats.mjs
already_applied_if: index.html contains `<p>Route changed to ${D.s2.routes.B.supplier}. The last safety check`
---

# Each fact appears once per screen

Builds on 2026-12-17-clarify-ux-copy (it removes the `['Order', …]` row that change introduced) and 2026-12-17-layout-pass. Reapply after both.

## Problem
A distill pass found seven places where a screen said the same thing twice, or carried a label that added nothing. Repeats make screens longer and give participants more to read before they decide, which can blur what the test measures. Checks, sources, timelines, the audit trail, agent attribution and every action were deliberately left in.

## Intended behaviour after the fix
- Scenario 1, Start: no "You’re about to submit" label above the problem heading.
- Scenario 1 Path 1, Moment 5 (linked): the "Open case" card has no "In progress" badge and, when expanded, no Status row. Status stays in the top card.
- Scenario 1 Path 2, Moment 5 (new case): the "Approved route" list has no Visit row. The heading already says "Engineer arrives today 14:00".
- Scenario 2 Path 1, proposal sheet: no "Proposal" label next to the agent chip; the "5 checks passed" toggle has no "Details" text (the chevron remains).
- Scenario 2 Path 2, safety flag: the sentence "I can’t confirm that the earlier safety check … still applies" is gone (the heading and the flagged step say it). One paragraph remains: "Route changed to Techwas Service. The last safety check (02-10-2026) was signed off for repairs by Hollander Techniek. It doesn’t say whether it covers a repair by Techwas Service." in normal (not muted) text.
- Scenario 2 Path 2, Moment 5 (waiting): the Safety sign-off card has no Order row (the top card's "Next step" and the timeline already say it).

## How it's built (to reapply by hand if the patch no longer fits)
1. `s1Start`: replace `<div class="col" style="gap:4px"><p class="lab2">You’re about to submit</p><h2 class="h2">${r.prob}</h2></div>` with `<h2 class="h2">${r.prob}</h2>`.
2. `caseCard`: remove `['Status', \`${c.status} · ${c.sNote}\`]` from `more`, and replace the header `<div class="row between"><span class="h4">Open case ${c.id}</span><span class="badge b-info">${c.status}</span></div>` with `<span class="h4">Open case ${c.id}</span>`.
3. `s1NewCase`: in the `dl([...])` after "Approved route", remove `['Visit', d.route.visit], `.
4. `s2Proposal`: replace `<div class="row between">${agent()}<span class="sm muted">Proposal</span></div>` with `${agent()}`; in `tog('chk', …)` remove the third argument (the `<span …>Details</span>`).
5. `s2Safety`: replace the two paragraphs `<p>Route changed to … I can’t confirm …</p>` and `<p class="muted">The last safety check …</p>` with one `<p>Route changed to ${D.s2.routes.B.supplier}. The last safety check (${S.last}) was signed off for repairs by ${D.s2.routes.A.supplier}. It doesn’t say whether it covers a repair by ${D.s2.routes.B.supplier}.</p>`.
6. `s2Waiting`: in the `dl([...])` with Reminder and Escalation, remove `, ['Order', \`To ${B.supplier} after sign-off\`]`.

## Verify
From a folder with `playwright` installed (e.g. `~/projects/mvp-workshop`): `node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-distill-repeats.mjs` — all lines PASS.

## Reapplied on the export of 2026-12-17

Partly reapplied by hand. Applied: start-screen eyebrow, "Details" text on the checks toggle (`s2Proposal`), one safety paragraph (`s2Safety`), no Fulfilment row in `s2Waiting` (that row replaced the Order row). Skipped: `caseCard` and both Scenario 1 Moment 5 screens (`caseCard` only renders in functions that are no longer on a path), and the "Proposal" label (the export removed it). The check was rewritten.
