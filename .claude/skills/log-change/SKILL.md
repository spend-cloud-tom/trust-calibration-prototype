---
name: log-change
description: Use after ANY change to the prototype's files (index.html or its assets) in this repo, before reporting the work as done. It records the change in notes/ (note, patch, check, CHANGELOG row) so it can be reapplied after the next export from Claude overwrites index.html. Also use when the user says "log this change" or "document this fix".
---

# Log a change

`index.html` is exported from Claude. Each new export overwrites local edits. Every local change must leave enough behind in `notes/` for the `reapply-changes` skill to restore it, even when the new export has moved code around.

Log one change per user-visible fix or feature. Several edits for one fix count as one change.

## Steps

1. **Pick an id:** `YYYY-MM-DD-short-slug` (today's date, 2 to 4 words). Example: `2026-12-17-moment3-hold-timer`.
2. **Save the patch:** `git diff -- index.html > notes/patches/<id>.patch` (include any other changed prototype files). If the change is already committed, use `git diff <before>..<after> -- index.html` instead. The patch must hold only this change.
3. **Save a check** at `notes/checks/<id>.mjs` when the behaviour can be tested in a browser. Copy the pattern in `notes/checks/2026-12-17-moment3-hold-timer.mjs`: Playwright resolved from the current folder, fake clock for timers, `PASS`/`FAIL` lines, exit 1 on failure. Run it and make sure it passes. If a browser check makes no sense (copy-only change), say how to verify by hand in the note instead.
4. **Write the note** at `notes/<id>.md` using the template below. The "How it's built" section matters most: describe each edit by **what to find** (function name, CSS selector, nearby text), not by line number, because line numbers change with every export.
5. **Add a row** at the bottom of the table in `notes/CHANGELOG.md`, with the next number and status `active`.
6. **Tell the user** the id and the note path in one line.

## Note template

```markdown
---
id: <id>
date: <YYYY-MM-DD>
reported_by: <who asked or reported it, or "Tom">
files: [index.html]
patch: patches/<id>.patch
check: checks/<id>.mjs        # or: none (manual, see Verify)
already_applied_if: <a short string or grep that is only present once the change is in, e.g. index.html contains `function syncHold()`>
---

# <one-line title: what the prototype now does>

## Problem
<What went wrong or what was asked, and the cause.>

## Intended behaviour after the fix
<Bullets in user terms. This is the spec to reapply against if the code has changed a lot.>

## How it's built (to reapply by hand if the patch no longer fits)
<Numbered edits. Each one: where (function / selector / anchor text) + what to change. Include short code for new functions or CSS.>

## Verify
<Command to run the check, or manual steps with the expected result.>
```

## Rules

- `already_applied_if` must be specific enough that it is false on a fresh export without the change. Avoid strings the export may already contain.
- If a new change edits code from an earlier change, say so in both notes ("builds on <id>") so they are reapplied in order.
- If a change gets built into the Claude source, set its CHANGELOG status to `upstreamed`. Don't delete the note.
