---
id: 2026-12-17-smooth-facilitator-chrome
date: 2026-12-17
reported_by: Tom
files: [index.html]
patch: patches/2026-12-17-smooth-facilitator-chrome.patch
check: checks/2026-12-17-smooth-facilitator-chrome.mjs
already_applied_if: index.html contains `id="toast"`
---

# Facilitator chrome moves smoothly: toast message in participant words, fading Hide, crossfading Sessions

## Problem
The facilitator bar felt janky. The "Not part of this path in the table: nothing happens." message was added inline to the wrapping flex bar, so the bar grew a line, `fit()` shrank the phone and the whole phone jumped. Hide used `display:none` on every control and swapped the label "Hide" for "Show controls", so the bar changed shape and the phone could rescale. Sessions and picking a scenario were hard cuts. Every one of these re-rendered the whole DOM, so no transition could run.

## Intended behaviour after the fix
- The message reads "Not part of this test. Try another option." It is written for the participant, who just tapped and is the one reading it. The old text used facilitator words ("path", "the table") and gave no next step.
- An action outside the path shows a dark pill toast with an info icon at the top, over the facilitator bar. It never covers the phone, clicks pass through it, and it fades out after 2.8 s. Clicking again nudges it and restarts the 2.8 s. Moving to another screen hides it.
- Hide (button or H key) fades the controls out but keeps their space, so the phone keeps its size and position. The toggle is an eye icon in a fixed spot: `visibility_off` labelled "Hide controls", then `visibility` labelled "Show controls", shown at 45 % opacity while hidden and full opacity on hover or focus.
- Sessions and picking a scenario crossfade over 0.32 s (View Transitions API). Browsers without it, and reduced motion, get the plain swap.

## How it's built (to reapply by hand if the patch no longer fits)
1. **CSS**, in the `/* facilitator */` block: delete `.fac .msg{…}` and `.fac.hidden>*:not(.show){display:none}`. Add:
   ```css
   .fac>*{transition:opacity .24s var(--ease),visibility .24s}
   .fac.hidden>*:not(.show){opacity:0;visibility:hidden;pointer-events:none}
   .fac .show{width:28px;padding:0;justify-content:center}.fac .show .ms{margin:0}
   .fac.hidden .show{opacity:.45}.fac.hidden .show:hover,.fac.hidden .show:focus-visible{opacity:1}
   .toast{position:fixed;left:50%;top:10px;z-index:20;display:flex;align-items:center;gap:8px;max-width:min(440px,calc(100vw - 32px));padding:10px 16px 10px 12px;border-radius:999px;background:var(--ink);color:#fff;font-size:13px;line-height:18px;font-weight:500;box-shadow:0 12px 28px -10px #0a0a0a66;transform:translate(-50%,-12px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .28s var(--ease),transform .4s var(--ease),visibility 0s .4s}
   .toast .ms{font-size:18px;color:var(--lilac)}
   .toast.on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .28s var(--ease),transform .4s var(--ease)}
   .toast.nudge{animation:nudge .32s var(--ease)}
   @keyframes nudge{40%{transform:translate(-50%,4px)}}
   ::view-transition-old(root),::view-transition-new(root){animation-duration:.32s;animation-timing-function:var(--ease)}
   ```
2. **HTML**: after `<div id="app"></div>` add `<div class="toast" id="toast" role="status" aria-live="polite"></div>`.
3. **`render()`**, facilitator bar: replace the `<button class="show" data-act="hide">…Show controls…Hide…</button>` and the `${st.msg ? …<span class="msg"…>…}` after it with
   `<button class="show" data-act="hide" aria-label="${st.hide ? 'Show controls' : 'Hide controls'}" title="… (H)">${ic(st.hide ? 'visibility' : 'visibility_off')}</button>`.
4. **Helpers**, just before `const later =`: add `vt(fn)` (calls `document.startViewTransition(fn)` when it exists and reduced motion is off, else `fn()`) and `toast(m)` (no `m`: remove `.on`; with `m`: set `ic('info') + <span>m</span>`, add `.on`, re-trigger `.nudge` if it was already on, hide after 2800 ms via one shared timeout).
5. **`go(id)`**: replace `st.msg = '';` with `toast();`.
6. **Actions `A`**: `session: a => vt(() => start(+a, 1))`; `sessions: () => vt(() => { clear(); toast(); st.view = 'select'; render(); })`; `off: () => toast('Not part of this test. Try another option.')`; `hide` toggles `st.hide` and then updates the existing `.fac` in place (class `hidden`, the button's aria-label, title and icon) with **no** `render()`, so the fade can run.
7. The check for `2026-12-17-harden-edge-cases` (section 8) now waits for `.scr .ms` after clicking Scenario 1, because the crossfade renders the phone a frame later.

## Verify
From a folder where `playwright` is installed: `node /home/tom/projects/trust-calibration-prototype/notes/checks/2026-12-17-smooth-facilitator-chrome.mjs`. You should see all PASS lines.

## Later changes

2026-12-17-nova-token-mapping builds on this change: it restyles `.fac button` and `.fac .show` with the Nova button sm tokens and widens `.fac` to 960px. Reapply this change first.

## Reapplied on the export of 2026-12-17

Reapplied with a 3-way merge. The export renamed the Sessions button "Scenarios" and the label stays. All checks now use `[data-act=sessions]`.
