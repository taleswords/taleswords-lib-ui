# Release Notes — @taleswords/lib-ui 2.9.1

**Type:** Patch

Proposal: `docs/proposals/2.9.1-modal-scroll-lock-focus-trap.md` (taleswords-web cards #1329 and #7).

---

## Summary

`ModalBase` now does what a modal dialog promises: the page behind it does not scroll, and the keyboard stays inside it. A modal that is mounted already open is set up like one opened later.

No prop, slot or token changed. No consumer code has to change.

## Fixed

**A modal mounted already open is set up.** `<ModalBase :model-value="true">` under a `v-if` used to skip everything a modal does on opening. It now locks the page's scroll, emits `open` once, and takes focus into the dialog. A field the consumer has focused itself keeps focus.

**One scroll lock for all modals.** `body.modal-open` stays set while any `ModalBase` is open and is removed when the last one closes or unmounts. Closing an inner modal no longer unlocks the page under the outer one, and a modal gives back only the share it took.

**Tab stays in the dialog.** Tab on the last focusable element moves to the first, Shift+Tab on the first to the last, and from the dialog element itself to the first or the last. Disabled, hidden, `inert` and `tabindex="-1"` elements are not stops. The stops are read at each key press.

## For consumers that handle Tab themselves

The trap listens on `window`, after every listener on the dialog and on `document`, and does nothing for a Tab whose default is already prevented. A dialog that routes Tab into a popup panel it owns (rendered outside the dialog) keeps doing so.

## Not changed

**Returning focus.** A modal opened through `modelValue` gives focus back to the element that had it, as before. A modal mounted already open still does not: where focus goes after it is gone stays with the consumer. Returning it to the opener is left to a later release, together with the tooltip's rule for opening on focus.

## What a person sees

With a dialog open, the page behind no longer scrolls, and Tab no longer walks into it.

## Tests

- `src/__tests__/wrappers/ModalBase.test.ts`: 18 new cases (the lock across instances, mounting open, focus, the Tab wrap, a Tab the consumer handled). 13 of them fail on 2.9.0.
- `tests/contracts/modal.spec.ts`: 4 new cases in a real browser (Tab and Shift+Tab round a form mounted open; the lock; nested modals; focus back to the opener of a `v-model` modal).
- Playground, Modals page: "A form in a modal mounted already open".

## Impact

- No API changes
- The package gains one file, `dist/wrappers/modals/scrollLock.d.ts`: the declaration of the internal module that holds the shared count. It is not exported from the package's entry
- Backward compatible; `open` now also fires for a modal mounted open
- Patch release
