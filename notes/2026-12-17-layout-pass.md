---
id: 2026-12-17-layout-pass
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-layout-pass.patch
check: checks/2026-12-17-layout-pass.mjs
already_applied_if: index.html contains `function keepCodes(root)`
---

# Codes stay on one line, status cards lead with the heading, secondary info is grouped

## Problem
A layout review of all screens found:
- Codes and dates broke across lines at a hyphen ("DL-" / "WM-02", "SR-" / "4468", "RC-" / "2024-087") in the narrow label/value tables and paragraphs.
- Status cards had a small "Status" label above the main heading (an eyebrow), which weakened the heading.
- Path 2, Moment 5 of Scenario 1 stacked five equal cards; the two secondary disclosures (Request details, Audit trail) each had a full card.
- In the Scenario 2 request list, badges were centred against two-line titles, and the gap between the greeting and the list was the same as between list items.

## Intended behaviour after the fix
- Codes (DL-WM-02, SR-4471, RC-2024-087, AT-26-04817) and dates (02-10-2026) never split across lines anywhere in the phone. Text the participant types is never changed.
- Status cards (Scenario 1 Path 2 Moment 5, Scenario 2 Path 1 Moment 5, Scenario 2 Path 2 Moment 5) show icon + heading, without the "Status" label.
- "Request details" and "Audit trail" share one card, split by a hairline.
- The request list: rows 12px apart, list set 8px further from the greeting; badges align to the top of a wrapping title.

## How it's built (to reapply by hand if the patch no longer fits)
1. CSS, after `.sr-l{position:absolute;left:-9999px}` add:
   ```css
   .grp{padding:4px 16px;gap:0}.grp .pane{padding-bottom:12px}
   .ql{display:flex;flex-direction:column;gap:12px;margin-top:8px}.qi>.row{align-items:flex-start}
   ```
2. Remove `<p class="lab2">Status</p>` in all 3 places it appears as `<div><p class="lab2">Status</p><p class="h3">` (in `s1NewCase`, `s2Done`, `s2Waiting`).
3. In `s1NewCase`: the "Request details" card becomes `<div class="card grp">`, its `dl(...)` content is wrapped in `<div class="pane">…</div>`, the closing `</div><div class="card">` before `tog('aud', …)` is replaced by `<div class="sep"></div>`, and the audit `<ul class="log">` becomes `<ul class="log pane">`.
4. In `s2Queue`: the subtitle `margin-top:-8px` becomes `-12px`; wrap the first `<button class="qi"` and the `D.s2.queue.map(...)` buttons in `<div class="ql">…</div>`.
5. In helper `tog`: wrap `${label}` in `<span>…</span>` (otherwise a code span inside the label becomes its own flex item and is pushed apart by `justify-content:space-between`).
6. Before `function fit()` add:
   ```js
   const CODE = /\b(?:[A-Z]{2}-[A-Z]{2}-\d{2}|[A-Z]{2}-\d{2}-\d{5}|[A-Z]{2}-\d{4}(?:-\d{3})?|\d{2}-\d{2}-\d{4})\b/g;
   function keepCodes(root) {
     const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest('textarea,script,style,.nw,.lcd,svg') || !(CODE.lastIndex = 0, CODE.test(n.nodeValue)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT}), L = [];
     while (w.nextNode()) L.push(w.currentNode);
     L.forEach(n => { const t = document.createElement('span'); t.innerHTML = esc(n.nodeValue).replace(CODE, m => `<span class="nw">${m}</span>`); n.replaceWith(...t.childNodes); });
   }
   ```
   and in `render()` call `keepCodes(app.querySelector('.scr'));` right before `fit();`.

## Verify
From a folder with `playwright` installed (e.g. `~/projects/mvp-workshop`): `node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-layout-pass.mjs` — all lines PASS.

## Reapplied on the export of 2026-12-17

Reapplied with a 3-way merge. Scenario 1 Moment 5 (separate case) is a new screen without Request details / Audit trail, so `.grp` is in the CSS but unused. The `.ql` list wrapper and `keepCodes()` are in. The check was updated to match.
