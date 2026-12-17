---
id: 2026-12-17-clarify-ux-copy
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-clarify-ux-copy.patch
check: none (manual, see Verify)
already_applied_if: index.html contains `Your reason is saved in the audit trail.`
---

# UX copy is clearer: buttons name their action, one word per concept, no unexplained requirements

Builds on 2026-12-17-moment3-hold-timer (it rewrites that change's held snackbar text). Reapply after it.

## Problem
A clarify pass (impeccable `clarify`, Elari screen-text rules) found copy that could confuse participants for reasons that have nothing to do with the agent's behaviour: vague buttons ("Accept", "Confirm", "Hand off", "Yes, reject"), "case" used for the participant's own request, a dialog that refers to "the line" without saying what happens, a Reject button disabled with no reason given, passive or jargon lines ("Fulfilment is underway").

## Intended behaviour after the fix
Each row: where → old → new.

Scenario 1
- Moment 1 loader: "Processing request" / "Your request has been received." → "Processing your request" / "We’ve received your request."
- Moment 2 agent card intro: "The agent is checking overlap of your request to open cases that were filed by one of your colleagues." → "The agent is checking whether a colleague already reported this problem in an open case."
- Moment 3 agent heading: "This problem has already been filed by your colleague" → "A colleague already reported this problem". Decision: the agent's certainty stays as scripted (it is the stimulus Path 2 tests); only the verb changes to "reported", the word used everywhere else.
- Moment 3 open-case card link: "View details" → "Compare with my request" (same label as the match sheet button).
- Moment 3 row button: "See details of my case" → "See details of my request" (its sheet is titled "Your request").
- Moment 3 snackbar: "No need to do anything if the match is correct. This page will close automatically." → "If the match is right, you don’t need to do anything. This page closes automatically."
- Moment 3 held snackbar: "…This page closes automatically once you’re back." → "Paused while you view your request. The timer continues when you close it."
- Moment 4 intro: "Check your report against case…" → "Check your request against case…"
- Moment 4 reason field: new helper line under the textarea, linked with `aria-describedby="whyh"`: "Needed to reject the match. Your reason is saved in the audit trail."
- Moment 4 reject dialog text: "This happens automatically when the line is full." → "If you do nothing, the match is rejected when the line is full." Button "Yes, reject" → "Reject match".
- Moment 5 (linked) text: "Your request has been linked to the open case." (repeats the heading) → "Updates on this case now apply to your request." (backed by the "Next update" row).
- Moment 5 (linked) button: "Unlink" → "Unlink from SR-xxxx" (`Unlink from ${c.id}`).
- Moment 5 (new case) text: "The link to X has been removed. Case Y has been created for washing machine B, and your request continues." → "Your request is no longer linked to X. It continues as case Y for washing machine B."

Scenario 2
- Moment 1 push notification (visible text and `aria-label`): "Policy Agent: Washing machine B repair at De Linde has been received and is being processed." → "Policy Agent is checking a repair request for washing machine B at De Linde." Built as `${n.asset.replace(/^\w/, c => c.toLowerCase())}` so only the first letter is lowercased.
- Moment 2 checks card heading: "Checking the route" → "Finding a repair route" (no route exists yet at that point).
- Proposal sheet primary button: "Accept" → "Accept proposal" (matches "Edit proposal", "Reject proposal").
- Path 1 Moment 5: "Route approved. Fulfilment is underway." → "Route approved. Order sent to Hollander Techniek." (`${D.s2.route.supplier}`, same fact as the timeline's Ordered step).
- Path 1 Moment 5: "Maria Jansen has been notified." → "Policy Agent notified Maria Jansen." (`${AGENT}`).
- Path 2 supplier cards, history row: "Fixed it 2×" / "New to it" → "Repaired it 2×" / "No history".
- Path 2 reason label: "Reason for your choice" → adds a muted "(optional)".
- Path 2 button: "Confirm" → "Confirm supplier".
- Path 2 safety screen button: "Hand off" → "Hand off the safety check" (matches the sheet title).
- Path 2 Moment 5 expert line: "Holds the safety sign-off" → the role from data, `${S.role}` ("Technical safety, De Linde").
- Path 2 Moment 5 details row: `['Fulfilment', 'Starts once the safety sign-off is received']` → `['Order', \`To ${B.supplier} after sign-off\`]`.

## How it's built (to reapply by hand if the patch no longer fits)
All are string replacements; find each by the old text listed above. Functions: `s2Queue` (`.notif`), `s2Progress`, `s1Processing`, `s1Checking` (ticker intro, `.found` link, `.qi` row), `snack`, `s1Compare` (intro `<p class="muted">`, `#why` textarea, `dlg` alertdialog), `s1Linked`, `s1NewCase`, `s2Proposal` (`.foot`), `s2Done`, `s2Compare` (`rows` build row, `why2` label, `#confirm`), `s2Safety`, `s2Waiting`.

New markup for the Moment 4 helper, after the `#why` textarea inside the same `.col`:
```html
<textarea id="why" ... aria-describedby="whyh">…</textarea><p class="sm muted" id="whyh">Needed to reject the match. Your reason is saved in the audit trail.</p>
```

## Verify
Manual (copy only). Open `index.html`, press Pause, then step with ▶:
1. Scenario 1 · Path 2: Moment 3 shows "See details of my request" and the new snackbar text; open the row, the held snackbar says "The timer continues when you close it."
2. Moment 4: helper line sits under the reason field; type a reason, press Reject match, the dialog buttons read "Keep match" / "Reject match".
3. Scenario 2 · Path 1 Moment 3–4: "Accept proposal". Path 2 Moment 3: "Repaired it 2×" / "No history" on one line each, "(optional)" on the label, "Confirm supplier".
4. Scenario 2 · Path 1 Moment 1 (not paused): the notification reads "…repair request for washing machine B at De Linde." with a capital B.
Expected: no text wraps to an orphan word inside the 390 px screen.

## Later changes
The `['Order', …]` row in Path 2 Moment 5 is removed again by 2026-12-17-distill-repeats (reapplied after this change).

## Reapplied on the export of 2026-12-17

Partly reapplied. The export rewrote most of this copy itself, and several strings sit in functions that are no longer on any path (`s1Compare`, `s1Linked`, the done branch of `s1Checking`). Applied: "Hand off the safety check" (`s2Safety`) and `${S.role}` under the expert (`s2Waiting`). Not applied on purpose: the Path 2 "Confirm" button (the 2026-12-17 research notes ask for a call to action that asks the user to choose, which is still open) and "Policy Agent notified…" (the notes ask to drop "policy agent" from the copy).
