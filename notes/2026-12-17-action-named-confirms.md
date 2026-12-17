---
id: 2026-12-17-action-named-confirms
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-action-named-confirms.patch
check: none (manual, see Verify)
already_applied_if: index.html contains `${acc ? 'Approve route' : 'Reject route'}`
---

# Confirm buttons name their action; the unlink dialog says what happens if you do nothing

Follows up on 2026-12-17-clarify-ux-copy. It moves that change's intent onto screens that are new in the export of 2026-12-17.

## Problem
The new export brought back "Yes, approve" / "Yes, reject" in the Scenario 2 approval dialogs, and its new Scenario 1 unlink dialog said "…will be separated … when the line is full" without saying that the participant doesn't need to do anything.

## Intended behaviour after the fix
- Scenario 2 Path 1, approve/reject dialog: buttons read "Approve route" / "Reject route".
- Scenario 2 Path 2, "Approve this route?" dialog: button reads "Approve route".
- Scenario 1 Moment 4, "Unlinking your case" dialog: "If you do nothing, your case is separated from similar case SR-… when the line is full. Tap Undo if this was a mistake."

## How it's built (to reapply by hand if the patch no longer fits)
1. `decDlg()`: `${acc ? 'Yes, approve' : 'Yes, reject'}` → `${acc ? 'Approve route' : 'Reject route'}`.
2. `s2Compare()`, the `cf2` alertdialog: button `data-act="confirm2go">Yes, approve` → `Approve route`.
3. `s1CaseView()`, `<p id="uld">`: start the sentence with "If you do nothing, your case is separated from similar case ${c.id} when the line is full."

## Verify
Manual (copy only). Open `index.html`, press Pause, then:
1. Scenario 2 · Path 1, Moment 4: tap Approve, then Reject. The dialog buttons read "Approve route" / "Reject route".
2. Scenario 2 · Path 2, Moment 3: pick a route, type a reason, press Confirm. The dialog button reads "Approve route".
3. Scenario 1 · Moment 4: Unlink my case → Unlink case. The text starts with "If you do nothing".
