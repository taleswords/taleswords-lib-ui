# Release Notes — @taleswords/lib-ui 2.9.2

**Type:** Patch

Proposal: `docs/proposals/2.9.2-focus-return-keyboard-tooltip.md` (taleswords-web card #1741).

---

## Summary

A modal gives focus back to the element that opened it, however it was opened, and a tooltip opens on keyboard focus only. The two belong together: without the second, the first brings back tooltips nobody asked for.

No prop, event, slot or token changed.

## Changed

**`TooltipBase` opens on focus only when the focus is a keyboard focus.** A `focusin` on the trigger opens the tooltip when the focused element matches the browser's `:focus-visible`: after Tab, after arrow keys, on a text field, and when a script moves focus after a keyboard action. A script's focus after a mouse or touch action (a dialog returning focus to its opener) no longer opens it. Hover, the touch toggle, Escape and the delays are unchanged. Where `:focus-visible` cannot be asked, the tooltip opens on focus as before.

**`ModalBase` returns focus for a modal mounted already open.** Every modal remembers the element that had focus when it opened and gives focus back when it closes by `modelValue` or is unmounted while open, if that element is still in the document. Focus is given back when it is nowhere or still inside the closing dialog; if the consumer has put it on another element of the page, that is kept.

**`CLAUDE.md` §6.** The tooltip's requirement reads "Hover + keyboard focus activation".

## For consumers' tests

A test that opens a tooltip by dispatching a bare `focusin` on the trigger no longer opens it: the element is not focused, so it is not `:focus-visible`. Focus the control for real, or open the tooltip by `pointerenter`. Note that jsdom calls every focused element `:focus-visible`; whether a tooltip stays away after a mouse action can only be shown in a real browser.

## What a person sees

Closing a dialog puts the keyboard back on the control that opened it. After a mouse or touch close, that control's tooltip does not appear.

## Tests

- `src/__tests__/info/TooltipBase.test.ts`: 3 new cases; the cases that open by focus fire a keyboard-visible focus.
- `src/__tests__/wrappers/ModalBase.test.ts`: 2 new cases, 1 reversed (focus is back on the opener of a modal mounted open).
- `tests/contracts/tooltip.spec.ts`: 3 new cases; `tests/contracts/modal.spec.ts`: 2 new cases, in a real browser.
- Playground: Tooltips "Focus given by a script"; the Modals form's opener carries a tooltip.

## Impact

- No API changes; the published file list is as 2.9.1's
- A stated accessibility requirement is narrowed on purpose (CLAUDE.md §6)
- Patch release
