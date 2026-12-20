# Release Notes — @taleswords/lib-ui 2.12.0

**Type:** Minor

Proposal: `docs/proposals/2.12.0-dropdown-enter-highlight-placement.md` (taleswords-web cards #1268, #1068, #1069).

---

## Summary

`DropdownBase`: the `placement` prop is honoured, a typed search makes its first match the active row, and the active row can be seen.

One semantic token was added. No prop, event, slot or token was removed or renamed. No consumer code has to change.

## Fixed

- **`placement` was declared and never read** (#1268). The positioning call passed the literal `'bottom-start'`; it now passes the prop. The default is unchanged. The panel's least width is set before the panel is measured, so an end alignment is computed from the width the panel keeps. A `bottom-end` panel that does not fit below opens as `top-end`.
- **Enter did nothing after a typed search** (#1068). While a query stands, the first enabled match is the active row, so Enter chooses it. With no match there is no active row and Enter does nothing. An emptied query and a freshly opened panel have no active row, as before.

## Added

| Token | Light | Dark | What it is for |
| ----- | ----- | ---- | -------------- |
| `--dropdown-item-active-ring` | `--color-accent-500` `#457B9D` | `--color-nord-frost` `#88C0D0` | the 2 px ring, inside the row, of the row the keyboard stands on (#1069) |

| Theme | On the panel | On the active band | On a selected row |
| ----- | ------------ | ------------------ | ----------------- |
| Light | 4.40         | 4.03               | 4.23              |
| Dark  | 5.03         | 4.31               | 3.90              |

Before, the active row was told by its band alone: 1.09:1 against the panel (light), 1.17:1 (dark).

## What a person sees

- A searchable dropdown highlights its first match as a query is typed; Enter chooses it.
- The row the keyboard stands on wears a blue ring. A hovered row keeps the band alone.
- A dropdown that asks for an end-aligned placement gets it. One that does not set `placement` is placed as before.

## For consumers

- `active-option-changed` is also emitted when a typed query changes the active row (`null` when the matches run out).
- The class `dropdown-menu__option--active` keeps its name.

## Tests

- `src/__tests__/inputs/DropdownBase.search-placement.test.ts`: 15 new cases (the prop reaches the placement routine; the typed search).
- `src/__tests__/styles/contrast.test.ts`: 9 new cases for the ring, on the three grounds, in both themes.
- `tests/contracts/dropdown.spec.ts`: 6 new contracts in a real browser (end alignment for a wide and a narrow panel, the flip, the default, type then Enter, the ring).
- `playground` Dropdowns page: "End-aligned placement", "Type, then Enter", "The active row".

## Impact

- One token added; one declared prop starts to act; one event is emitted in one more case
- Backward compatible
- Minor release
