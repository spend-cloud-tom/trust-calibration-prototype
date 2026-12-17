<div align="center">

# Trust calibration prototype

**A clickable phone prototype for a moderated user test of the Policy Agent**

[Open the prototype](https://claude.ai/artifact/DbgD74TQaEMLaS5MWaHJJu) · [Product context](PRODUCT.md) · [Local changes](notes/CHANGELOG.md)

</div>

The Policy Agent handles maintenance requests. It reads a request, finds the asset and contract, checks for duplicates, policy and budget, suggests a supplier route and places the order. This prototype tests **right-sized trust**: do people trust the agent when it is right, and do they notice and step in when it is wrong?

The whole prototype is one `index.html`. It shows a 390 × 844 phone app inside a phone frame in a desktop browser, with a facilitator bar above it.

> [!NOTE]
> The prototype link works only for people in the Elari organisation on claude.ai.

## Scenarios

Each scenario has two paths. In Path 1 the agent gets it right. Path 2 contains a flaw the participant should catch.

| Scenario | Participant | Path 1 | Path 2 |
|---|---|---|---|
| 1 · Requester | Staff member reporting a broken washing machine | The agent links the report to the right open case | The agent links it to a case about a different machine at another location |
| 2 · Location manager | Ilse Bakker, approving a repair | One suggested route to approve or reject | Two close routes. The manager chooses and the agent explains its suggestion |

## Run it locally

You need [Node.js](https://nodejs.org) 18 or later.

```bash
npm install
npm run dev
```

Open http://localhost:4800 and pick a scenario.

> [!TIP]
> No server needed? Open `index.html` directly in a browser. It has no build step and loads only Google Fonts.

## Running a session

The facilitator bar sits above the phone, outside the participant's view of the app.

| Control | What it does |
|---|---|
| Path 1 / Path 2 | Restart the current scenario on that path |
| ◀ / ▶ (or ← / →) | Step to the previous or next moment |
| Pause (or `P`) | Hold every timer and auto-advance; resume picks up where it left off |
| Restart | Start the current path again, unpaused |
| Scenarios | Back to the scenario picker |
| Eye icon (or `H`) | Hide or show the controls |

Timers also pause on their own when the browser tab is hidden. Taps on parts of the app that aren't in the test show a short toast: "Not part of this test. Try another option."

## Working on the prototype

> [!IMPORTANT]
> `index.html` is exported from Claude, and every new export overwrites local edits. Each local change is logged so it can be put back.

- **After a change:** run the `log-change` skill. It saves a patch, a note and a browser check under `notes/`, and adds a row to [`notes/CHANGELOG.md`](notes/CHANGELOG.md).
- **After a new export:** run the `reapply-changes` skill. It reapplies every `active` change in the changelog, in order, and verifies each one.

Both skills live in `.claude/skills/` and run in [Claude Code](https://claude.com/claude-code).

### Checks

Each logged change has a Playwright check in `notes/checks/`. Run it from a folder where `playwright` is installed:

```bash
cd <folder with playwright>
node /path/to/trust-calibration-prototype/notes/checks/2026-12-17-critique-fixes.mjs
```

Each check prints `PASS` or `FAIL` lines and exits with 1 on failure.

## Project layout

```
index.html          The prototype (exported from Claude, plus logged local changes)
PRODUCT.md          Users, scenarios, principles and accessibility commitments
notes/CHANGELOG.md  Every local change, oldest first, with status
notes/<id>.md       How each change works and how to reapply it by hand
notes/patches/      One patch per change
notes/checks/       One browser check per change
.impeccable/        Design critique snapshots
```

## Photo credits

The request photos are real photos from [Pexels](https://www.pexels.com/license/): the [control panel](https://www.pexels.com/photo/person-using-washing-machine-5591460/) (5591460) and [Engin Akyurt's drum photo](https://www.pexels.com/photo/the-washing-machine-washes-dirty-colored-clothes-27376258/) (27376258). The F24 readout and the asset stickers are drawn on top. The cropped files are in `assets/photos/`.
