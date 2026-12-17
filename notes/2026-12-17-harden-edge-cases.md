---
id: 2026-12-17-harden-edge-cases
date: 2026-12-17
reported_by: Tom (/impeccable harden)
files: [index.html]
patch: patches/2026-12-17-harden-edge-cases.patch
check: checks/2026-12-17-harden-edge-cases.mjs
already_applied_if: index.html contains `function trapModal(`
---

# Prototype holds up to keyboard use, double-clicks, hidden tabs, offline fonts and long input

Builds on 2026-12-17-moment3-hold-timer (uses `freeze()`/`thaw()`, `st.frozeAt` and `A.pause`). Reapply that one first.

## Problem

A hardening pass found these failures in moderated sessions:

1. **Countdown showed `NaN:NaN:NaN`** on Scenario 2 Path 2 Moment 4 when the facilitator stepped there while paused. `render()` runs before `startCd()` sets `st.ui.dl`.
2. **Keyboard focus was lost after every re-render.** Focus was only restored for elements with an `id`. Opening a sheet left focus behind it, Tab reached the screen behind, and closing dropped focus to `<body>`.
3. **Escape** closed only the photo viewer and the reject dialog, not the "Your request" sheet or the hand-off sheet.
4. **Hidden tab:** the 30 s and 15 s auto-confirm timers kept running while the tab was hidden, so they could fire unseen.
5. **Reduced motion** (`prefers-reduced-motion`) stopped every animation, including the progress line of the auto-close snackbar and the reject dialog. With no countdown, the screen then closed without any visible warning.
6. **Icon font offline or blocked** (lab without internet, blocked CDN): Material Symbols ligatures were spelled out as words ("check_circle", "arrow_back") and broke the layout.
7. **Long unbroken input** in "Why isn’t this a match?" or "Reason for your choice" overflowed the audit trail, timeline and hand-off list. There was no length limit.
8. Preventive: a double-click could land a second click on the next screen. Pressing "Reject match" twice restarted the 15 s timer. An unknown `data-act` threw an error. Lightbox navigation was hard-coded to 2 photos.

## Intended behaviour after the fix

- Countdowns always show a time. Before the timer starts, they show the full window (17:58:00).
- After a toggle or radio re-renders the screen, keyboard focus stays on the same control.
- Opening a sheet or dialog moves focus into it, and the screen behind it is inert (Tab stays inside). Closing it returns focus to the control that opened it. The auto-close snackbar stays announced.
- Escape closes the "Your request" sheet (Moment 3) and the hand-off sheet (same as its Cancel).
- When the tab is hidden, timers pause automatically and resume when the tab is visible again. A facilitator's own Pause is left as it is.
- With reduced motion, the snackbar and reject-dialog progress lines still fill. Everything else stays still.
- Without the icon font, icons are blank 1em slots. With the font loaded, nothing changes.
- Reasons are capped at 500 characters and wrap inside the phone.
- Inside the phone, the second click of a double-click is ignored. Keyboard presses are not affected.

## How it's built (to reapply by hand if the patch no longer fits)

All in `index.html`. CSS:

1. Before the `.ms{font-family:'Material Symbols Rounded';` rule, add:
   ```css
   html:not(.ms-ok) .ms{color:transparent!important;width:1em;overflow:hidden}
   ```
2. Replace the global reduced-motion rule `@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}` with the same rule on `*:not(.sbar>span)`.
3. After `.sr-l{position:absolute;left:-9999px}`, add `.body,.sheet,.dlg{overflow-wrap:break-word}`.

Markup:

4. Add `maxlength="500"` to `<textarea id="why"` (in `s1Compare`) and `<textarea id="why2"` (in `s2Compare`).

Script:

5. **Countdown:** above `cdText`, add `const CD = (17 * 3600 + 58 * 60) * 1000;`. In `cdText`, use `st.ui.dl ? Math.max(0, st.ui.dl - (st.frozeAt || Date.now())) : CD`. In `startCd`, set `st.ui.dl = (st.frozeAt || Date.now()) + CD`.
6. **`A.rejStart`:** after the `st.id !== 'm4'` guard, add `if (st.ui.rej) return;`.
7. **`A.lbNav`:** wrap with `n = photos()[st.ui.lb.s].length` instead of the literal `2`.
8. **Click listener:** bail out when `!A[t.dataset.act]`. Before calling the action, add `if (e.detail > 1 && t.closest('.scr')) return;`.
9. **Escape (keydown listener):** after the `st.ui.rej` branch, add `if (st.ui.mine) { A.tog('mine'); return; }` and `if (scr().r === s2Handover) { go('m3s'); return; }`.
10. **`render()`:** replace `const keepFocus = document.activeElement && document.activeElement.id;` with `const keepFocus = focusKey(document.activeElement), hadModal = !!document.querySelector('.scr [aria-modal=true]');`. Restore focus with `document.querySelector(keepFocus)`, then call `trapModal(hadModal)` at the end of `render()`.
11. Add after `render()`:
    ```js
    function focusKey(el) {
      if (!el || el === document.body) return null;
      if (el.id) return '#' + CSS.escape(el.id);
      if (el.dataset.act) return `[data-act="${el.dataset.act}"]` + (el.dataset.arg != null ? `[data-arg="${el.dataset.arg}"]` : '');
      if (el.name && el.value) return `input[name="${el.name}"][value="${el.value}"]`;
      return null;
    }
    function trapModal(hadModal) {
      const scr = document.querySelector('.scr'); if (!scr) return;
      const ms = scr.querySelectorAll('[aria-modal=true]'), m = ms[ms.length - 1];
      const root = m && m.closest('.scrim,.dlg-s,.lb'), a = document.activeElement, inPhone = !a || a === document.body || scr.contains(a);
      if (root) {
        [...root.parentElement.children].forEach(c => { if (c !== root && !c.classList.contains('snack')) c.inert = true; });
        if (!hadModal && inPhone) st.ret = focusKey(a);
        if (inPhone && !m.contains(a)) { const f = m.querySelector('button:not(:disabled),input,textarea,[tabindex]'); if (f) f.focus({preventScroll: true}); }
      } else if (hadModal && st.ret) {
        if (inPhone && (!a || a === document.body)) { const e = document.querySelector(st.ret); if (e) e.focus({preventScroll: true}); }
        st.ret = null;
      }
    }
    ```
12. Just before the final `render();` call at the end of the script, add:
    ```js
    document.addEventListener('visibilitychange', () => {
      if (st.view !== 'proto') return;
      if (document.hidden && !st.paused) { st.autoPaused = true; A.pause(); }
      else if (!document.hidden && st.autoPaused) { st.autoPaused = false; if (st.paused) A.pause(); }
    });
    document.fonts && document.fonts.load("300 20px 'Material Symbols Rounded'", 'check').then(f => { if (f.length) document.documentElement.classList.add('ms-ok'); }, () => {});
    ```

## Verify

From a folder where `playwright` is installed, run `node <repo>/notes/checks/2026-12-17-harden-edge-cases.mjs`. It must print `All checks passed`. Also run the moment3-hold-timer check, since this change builds on it.

## Reapplied on the export of 2026-12-17

Reapplied by hand. Differences: everything that read `st.frozeAt` reads `st.paused` (no hold timer any more). Escape also closes the reason sheet (`st.ui.rsn`) and the Scenario 1 "Compare side by side" sheet (`st.ui.cmpx`). `go()` resets `st.ui.mine`. The check was rewritten for the new Scenario 1 flow (case page `m4`, Unlink dialog, Moment 1 auto-advance).
