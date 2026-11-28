# NEVER86 Bar Inventory App - v104 Improvements

**Date:** 2026-11-28
**Previous Version:** v103
**File changed:** `streamlit_app/index.html` (no database, auth or business-logic changes)

## What's new

### 1. Keyboard shortcuts ⌨️
| Key | Where | Action |
|-----|-------|--------|
| `C` | Home screen | Start Count |
| `I` | Home screen | Upload Invoice |
| `R` | Home screen | Reports |
| `P` | Home screen | Products |
| `/` | Count session | Search products |
| `?` | Anywhere (signed in) | Show shortcut help |
| `Esc` | Help overlay | Close it |

- Single keys (Gmail-style) instead of the `Ctrl+R / Ctrl+P / Ctrl+N` proposed in the v103 notes, because the browser already uses those for reload, print and new window.
- A shortcut only runs when its screen is actually on top: nothing happens behind an open modal, while typing in a field, with Ctrl/Cmd/Alt held, or while the help overlay is open.
- Desktop users see small key badges on the Quick Action buttons. Touch devices don't.

### 2. Mobile and tablet Quick Actions 📱
- Inline styles moved to `.qa-*` CSS classes.
- 2×2 on phones, one row of four from 640px wide, tighter padding below 340px.
- Minimum button height is 84px, and the label and subtitle text is slightly larger.
- **Bug fix:** the Reports button's border was `solid#BFDBFE` (missing space), which is invalid CSS, so the border never showed. It now does.
- `touch-action: manipulation` on all buttons and links removes the tap delay and stops accidental double-tap zoom.

### 3. Accessibility
- Honors the OS "reduce motion" setting (`prefers-reduced-motion`).
- Quick Action buttons have `type="button"`, `aria-keyshortcuts` and tooltips. Their emoji are hidden from screen readers.
- The help overlay is a proper dialog: it takes focus and gives it back when closed.

### 4. Quieter console 🧹
- `console.log`, `console.debug` and `console.info` are silenced by default. `console.warn` and `console.error` always show.
- Turn verbose logs on with `?debug=1` in the URL (remembered on that device) and off with `?debug=0`, or run `n86Debug(true)` / `n86Debug(false)` in the console.

## Tested (headless Chromium)
- All four home shortcuts and `/` in the count session call the right functions.
- Shortcuts are blocked when a modal is open, while typing in an input, with Ctrl held, and under the help overlay.
- `?` opens the help and `Esc` closes it.
- Screenshots checked at iPhone 13 size and at desktop size.
- The page throws no new errors. The only error, `supabase is not defined`, also happens on v103 and is caused by the sandbox blocking the Supabase CDN.

## Still open
- Export improvements: Excel column widths and formatting, print layouts.
- A generic `Esc`-to-close for every modal. Not done yet: each modal has its own close logic and state cleanup, so this needs per-modal wiring.
- Removing duplicate functions in the 42k-line file.
