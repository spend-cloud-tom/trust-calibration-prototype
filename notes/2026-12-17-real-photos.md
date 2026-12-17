---
id: 2026-12-17-real-photos
date: 2026-12-17
reported_by: Tom
files: [index.html, assets/photos/display.jpg, assets/photos/drum.jpg]
patch: patches/2026-12-17-real-photos.patch
check: checks/2026-12-17-real-photos.mjs
already_applied_if: index.html contains `const PH_JPG = {display:`
---

# Request and case photos are real photos, not drawn mockups

## Problem
The "photos" in Scenario 1 and 2 (the error display and the water in the drum) were flat SVG drawings. Tom asked for real photos that match the situation.

## Intended behaviour after the fix
- The "Display showing error F24" photo is a real front-loader control panel. Its display reads **F24** (drawn over the photo's own readout).
- The "Water left in the drum" photo is a real photo through the door glass, with water and wet laundry inside.
- Each photo still carries the yellow asset sticker (DL-WM-02 or DB-WM-01), so in Path 2 the participant can still spot the different machine.
- Every place that used the drawings (compare sheet, lightbox, case card, "Reported problem" row, "Your photos") shows the new photos. The captions and alt texts stay the same.
- Sources: Pexels 5591460 (control panel) and 27376258 (drum), Pexels licence. The cropped files are in `assets/photos/`.

## How it's built (to reapply by hand if the patch no longer fits)
1. Find `const phCache = {};` and `function phSrc(kind, tag)`, the function that builds the SVG data URI for each photo.
2. Easiest: from the repo root, run `python3 -I notes/patches/2026-12-17-real-photos.embed.py index.html assets/photos`. It base64-embeds both JPEGs and replaces everything from `const phCache = {};` to the end of `phSrc`.
3. By hand: add `const PH_JPG = {display: 'data:image/jpeg;base64,…', drum: '…'}` (base64 of the 2 files). In `phSrc`, build `<svg viewBox="0 0 320 240"><image href="${PH_JPG[kind]}" width="320" height="240" preserveAspectRatio="xMidYMid slice"/>…</svg>`. For `display`, put a dark rect at x150 y54, 50×26, then the text `F24` (right-aligned at x197, y75, 22px monospace, #6fd0ff). Put the sticker at (10,10) on the display and at (10,204) on the drum. Keep the `encodeURIComponent` data-URI return and the cache.
4. The photo has to be embedded. An SVG loaded through `<img>` cannot fetch external files.

## Verify
From a folder with `playwright` installed (e.g. `~/projects/mvp-workshop`): `node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-real-photos.mjs`. All lines should PASS. By eye: Scenario 1 → Compare with my request → tap a photo. The lightbox shows the real panel reading F24, with the sticker.
