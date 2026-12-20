# Release Notes — @taleswords/lib-ui 2.11.0

**Type:** Minor

Proposal: `docs/proposals/2.11.0-text-colours.md` (taleswords-web cards #1821, #1413, #1417, #1100; the designer's D35; the red item of a dropdown menu).

---

## Summary

Text colours that pass WCAG AA: a field's error text and required star, the disabled gold button's label, the hovered danger button's label, a link on the info ground, the red item of a dropdown menu, and a darker teal in the palette.

One palette shade and three semantic tokens were added. Seven existing tokens were re-pointed to other palette shades. No prop, event, slot or token was removed or renamed. No consumer code has to change.

## Added

| Token | Light | Dark | What it is for |
| ----- | ----- | ---- | -------------- |
| `--color-success-550` | `#20776D` | (palette, one value) | the teal as small text on a light ground: 5.13 on `#FAFAFA`, 4.70 on `#F0F0F0` |
| `--alert-info-link-text` | `--color-accent-600` `#2C5282`, 7.22 | `--color-nord-frost` `#88C0D0`, 5.72 | a link on `--alert-info-bg`, always underlined |
| `--alert-info-link-text-hover` | `--color-info-500` `#004085`, 9.19 | `--color-accent-300` `#A8DADC`, 7.48 | that link, hovered |
| `--dropdown-item-danger-color-hover` | `--color-danger-500` `#B71C1C`, 5.77 | `--color-danger-100` `#FFEBEE`, 7.55 | a red menu item on a hovered or highlighted row |

## Changed values

| Token | Light: was → is | Dark: was → is |
| ----- | --------------- | -------------- |
| `--form-field-error-color`, `--form-field-required-star`, `--general-error-color` | `#E63946` → `--color-danger-350` `#D32F2F` (page 3.99 → 4.77, card 3.82 → 4.57) | `#E06C75` → `--color-danger-200` `#EF9A9A` (page 4.18 → 6.21, card 3.61 → 5.36) |
| `--button-primary-text-disabled` | `#657B83` → `--color-neutral-1100` `#4A5568` (4.03 → 6.80) | `#A3ACC2` → `--color-nord-sub-text` `#D8DEE9` |
| `--button-primary-bg-disabled` | unchanged | 25% gold in `--color-nord-muted` `#74716F` → 25% gold in `--color-nord-surface` `#625E58` (the pair 2.13 → 4.77) |
| `--button-danger-bg-hover` | `#E63946` → `--color-danger-500` `#B71C1C` (white on it 4.17 → 6.57) | `#E06C75` → `--color-danger-500` `#B71C1C` (3.20 → 6.57) |
| `--dropdown-item-danger-color` | `#E63946` → `--color-danger-350` `#D32F2F` (3.99 → 4.77 on the panel) | `#BF616A` → `--color-danger-200` `#EF9A9A` (2.46 → 4.68) |

## The colour doctrine

- §13 gains one rule: on an alert ground a link takes that ground's link token and is always underlined.

## What a person sees

- A field's error text and its star, and the page's error words, are a deeper red in the light theme and a paler red in the dark one.
- The disabled gold button's label can be read: a darker label in the light theme; a darker ground with a lighter label in the dark theme.
- A danger button darkens on hover in both themes.
- Nothing else changes in the library's own components: none uses the teal, the link tokens or the red menu item's tokens.

## Tests

- `src/__tests__/styles/contrast.test.ts`: 36 new cases that read the real token files, one of them showing that every value in use before 2.11.0 fails its measure.
- `src/__tests__/tokens/contrast.test.ts`: six shades join the palette list.
- `playground`: Forms ("Error text and required star contrast"), Buttons ("Disabled primary contrast", "Danger hover contrast"), Notifications ("A link on the info ground"), Dropdowns ("A red item").

## Impact

- One palette shade and three tokens added; seven tokens' values changed; no API changes
- Backward compatible
- Minor release
