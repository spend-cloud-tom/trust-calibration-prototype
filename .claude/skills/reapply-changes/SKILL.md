---
name: reapply-changes
description: Use after a fresh export from Claude has overwritten index.html (or other prototype files) in this repo, or when the user says "reapply the changes", "restore our fixes", or "I exported again". It reapplies every active change logged in notes/CHANGELOG.md, in order, and verifies each one.
---

# Reapply logged changes after an export

The changes to reapply are listed in `notes/CHANGELOG.md`. Each row points to a note in `notes/` with a patch, a check and a written spec. The new export may have moved, renamed or rewritten code, so the patch is the fast path and the note is the fallback.

## Before you start

1. Run `git status`. The new export should be the only uncommitted change. If other edits are mixed in, stop and ask.
2. Commit the clean export first (`Import export from Claude <date>`) so each reapplied change gets its own diff and is easy to revert. Ask before committing if the user hasn't said to.
3. Read `notes/CHANGELOG.md`. Work on rows with status `active`, top to bottom. Skip `upstreamed` and `dropped`.

Track one task per active change.

## For each active change

1. **Read its note** (`notes/<id>.md`): the intended behaviour and the "How it's built" section.
2. **Already in?** Test the `already_applied_if` condition. If it's true, the export already contains the change. Run the check. If it passes, mark it `already present` and move on. Suggest setting the status to `upstreamed`.
3. **Try the patch:** `git apply --3way notes/patches/<id>.patch`.
   - Applies cleanly → go to step 5.
   - Fails or leaves conflicts → undo any partial result (`git checkout -- index.html` back to the last commit, only if nothing else is uncommitted), then step 4.
4. **Reapply by hand** from the note. Find each anchor by function name, selector or text (not line number) and make the edit it describes. If the export changed the code so much that an edit no longer makes sense, implement the **intended behaviour** in the way that fits the new code, and write down what you did differently.
5. **Verify:** run the check (`node <repo>/notes/checks/<id>.mjs` with the current folder set to one where `playwright` is installed; the scratchpad works: `npm i playwright && npx playwright install chromium-headless-shell`). It must pass. For a manual check, follow the note's Verify steps.
6. **Commit** this change on its own: `Reapply <id>`. Ask first if the user hasn't said to commit.
7. **Refresh the patch** if you reapplied by hand or the 3-way merge changed it: `git diff HEAD~1 -- index.html > notes/patches/<id>.patch`. Update the note's "How it's built" section where anchors changed. Then the next export applies cleanly.

## If something can't be reapplied

Don't guess at a fix that changes the intended behaviour. Leave that change out, keep going with the others, and report it at the end with the reason (example: "the Moment 3 screen no longer exists in this export").

## Report at the end

One line per change, from this list:
- `reapplied (patch)`
- `reapplied (by hand)`, plus what was different
- `already present`
- `skipped`, plus the reason

Then the check results, and the one next action for the user (often: open `index.html` and try the changed screens).
