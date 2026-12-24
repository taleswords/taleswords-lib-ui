# Release Notes — @taleswords/lib-ui 2.17.0

**Type:** Minor

Proposal: `docs/proposals/2.17.0-error-focus-close-button.md` (taleswords-web cards #1823, #1828).

---

## Summary

Focus that shows: a field in error, and a dialog's close button.

One semantic token was added in each theme. No prop, event, slot or token was changed, removed or renamed. No consumer code has to change.

## Added

| Token | Light | Dark | What it is for |
| ----- | ----- | ---- | -------------- |
| `--textbox-ring-error-focus` | `var(--general-focus-ring)` → `#457B9D` | `var(--general-focus-ring)` → `#7AA2C9` | the focus ring of a text field in error |

| Theme | The ring against the page | Against a card | Before |
| ----- | ------------------------- | -------------- | ------ |
| Light | 4.40 | 4.21 | a soft drop shadow, no ring |
| Dark  | 4.99 | 4.30 | a 35% ring at 1.81 and 1.73 |

## Changed

- **`TextboxBase` in error, with the focus** (single line and textarea): the edge stays the error's red and a solid 2 px ring in the focus colour stands outside it. The field at rest in error, and the field with the focus and no error, are unchanged.
- **The dropdown trigger in error, with keyboard focus**: the edge stays the error's red (it turned blue before); its ring is unchanged.
- **The dialog's close button, with keyboard focus**: a 1 px border in the focus colour beside the ring it had, as `ButtonBase` shows. Its size and place are unchanged at rest, under the pointer and with the focus; a pointer press shows neither.

## What a person sees

A text field or a textarea in error shows a blue ring while it holds the focus. A select in error keeps its red edge while it holds the keyboard focus. A dialog's close button shows a slightly heavier focus look.

## Tests

- `src/__tests__/styles/contrast.test.ts`: seven new cases that read the real token files.
- `tests/contracts/focus-look.spec.ts`: twelve cases in a real browser, six per theme: the field and the textarea in error, the field without error, the trigger in error reached by Tab, the close button reached by Tab with every box of the header held, and a pointer press.
- `playground` Textboxes page: "Error with the focus", the ring beside the option not taken and the look before.

## Impact

- One token added; no API changes
- Backward compatible; visible change to the focus look of three controls
- Minor release
