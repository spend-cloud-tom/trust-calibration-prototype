# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

A single `index.html` that shows a mobile app inside a phone frame (390 × 844 screen) in a desktop browser. The app it depicts is a phone app.

## Users

Two participant roles at Dutch care or housing organisations, each with its own scenario:

- **Requester** (Scenario 1): a staff member who reports a broken asset (washing machine B at De Linde) and sees the agent check for duplicates and link or unlink the request to an open case.
- **Person with authority** (Scenario 2): a location manager (Ilse Bakker) who receives the agent's proposed repair route and accepts, edits, questions or rejects it.

A facilitator runs each session: picks the scenario and path, steps through moments, pauses timers and restarts. The facilitator bar sits outside the phone frame.

## Product Purpose

A clickable prototype for a moderated user test of an Elari agent concept, the **Policy Agent**, which handles maintenance requests: it reads the request, finds the asset and contract, checks for duplicates, policy and budget, proposes a supplier route and places the order.

The research question is **right-sized trust**: do people trust the agent when it is right, and do they notice and step in when it is wrong? Each scenario has two paths. Path 1 is the agent getting it right; Path 2 contains a flaw the participant should catch (a mismatched duplicate in Scenario 1; a route correction and a safety flag after a re-run in Scenario 2).

Success means the test produces clean evidence on calibration: the prototype itself must not cause confusion, surprise jumps or misreads that get mistaken for over- or under-trust.

## Positioning

The agent shows its work so people can judge it: the checks it ran and their sources, a timeline of who did what, an audit trail, and a track record ("29 of 30 routes accepted without changes"). Auto-confirm timers and the ability to reject, unlink or edit are deliberate parts of the test, not conveniences.

## Operating Context

- Sessions are moderated, one participant at a time, on a laptop or desktop browser.
- Screens are scripted per session as numbered **moments** (Moment 1 to 5) with fixed clock times; the facilitator can step, pause and restart.
- `index.html` is exported from Claude. A new export overwrites local edits, so every local change is logged in `notes/CHANGELOG.md` and reapplied with the `reapply-changes` skill.

## Capabilities and Constraints

- Two scenarios × two paths, defined in the `P` table in `index.html`. Screens outside a path do nothing ("Not part of this path in the table").
- Timed behaviour: processing tickers, a 30-second auto-confirm on Scenario 1 Moment 3 (paused while the case sheet is open), countdowns on Scenario 2 Moments 4 and 5.
- Phone UI rules already in the code: body 16/24, nothing below 14px inside the app, 44px buttons, no hover states (pressed states only), control boundaries meet WCAG 1.4.11 (3:1).
- Terminology in use: request, case, route, proposal, checks, mandate, audit trail, Policy Agent (agent name is a placeholder from the agent definition).
- Undecided: the Elari product the Policy Agent will ship in.

## Brand Commitments

- Elari product concept. Copy follows the Elari writing standard (`elari-writing-standard` skill).
- Prototype copy is in English.
- "Elari" appears as the sender of the push notification.

## Evidence on Hand

- All people, places, organisations, contract numbers and figures in the prototype are invented mock data. Do not present them as real customers or results.
- No real test results, quotes or participant data are in this repo. Do not fabricate findings.
- Change history and fixes: `notes/` (first report came from Diana Almeida via Slack).

## Product Principles

1. **The prototype must not distort the measurement.** Anything that surprises the participant for reasons outside the agent's behaviour is a bug.
2. **Show the agent's reasoning at the moment of decision.** Checks, sources and differences sit next to the action they inform.
3. **The human can always step in.** Reject, unlink, edit and cancel stay reachable, and timers never act while the participant is reading.
4. **Flaws in Path 2 must be findable, not obvious.** Don't over-signal the error; don't hide it either.
5. **Local changes survive exports.** Every change is logged and reapplicable.

## Accessibility & Inclusion

WCAG 2.2 AA as the working bar inside the phone UI: 14px minimum text, 44px targets, 3:1 control boundaries, visible focus. Timed actions must pause while the participant reads (WCAG 2.2.1).
