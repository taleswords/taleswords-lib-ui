# Release Notes — @taleswords/lib-ui 2.16.0

**Type:** Minor

Proposal: `docs/proposals/2.16.0-button-border-toast-edge.md` (taleswords-web cards #1822, #1824; the designer's D36).

---

## Summary

Edges that reach 3:1: the default button's resting border, and a toast's boundary.

One semantic token was added in each theme and two were re-pointed in each theme. No prop, event, slot or token was removed or renamed. No consumer code has to change.

## Changed

| Token | Light: was → is | Dark: was → is |
| ----- | --------------- | -------------- |
| `--button-default-border` | `--color-neutral-600` `#C4C4C4` → `--color-neutral-950` `#8C8C8C` | `--color-nord-border` `#454B5E` → `--color-nord-control-border` `#7D869E` |
| `--button-default-border-hover` | `--color-neutral-800` `#B0B0B0` → `--color-neutral-1000` `#657B83` | `--color-nord-elevated` `#5B6380` → `--color-nord-text-muted` `#A3ACC2` |

| Theme | State | On the page | On a card | Before |
| ----- | ----- | ----------- | --------- | ------ |
| Light | rest  | 3.22 | 3.08 | 1.67, 1.60 |
| Light | hover | 4.27 | 4.09 | 2.08, 1.99 |
| Dark  | rest  | 3.68 | 3.17 | 1.54, 1.33 |
| Dark  | hover | 5.88 | 5.07 | 2.25, 1.94 |

On an alert ground the resting border measures 3.05 (info), 2.99 (success), 3.17 (warning) and 2.94 (error) in the light theme, and 3.15, 3.12, 3.25 and 3.97 in the dark one.

## Added

| Token | Light | Dark | What it is for |
| ----- | ----- | ---- | -------------- |
| `--toast-border` | `--color-neutral-950` `#8C8C8C` | `--color-nord-control-border` `#7D869E` | a toast's boundary, on all four sides |

`ToastBase` wears it as a 1 px border. The variant's 4 px line at the left stays in its `--alert-*-border`, drawn inside the border. The toast's box, the place of its words and the place of its dismiss button are unchanged.

| Theme | On the page | On a card | Before (the left line alone) |
| ----- | ----------- | --------- | ---------------------------- |
| Light | 3.22 | 3.08 | 1.19 to 2.06 |
| Dark  | 3.68 | 3.17 | info 2.86 and error 2.82 on a card |

## The colour doctrine

- §7 names the toast as floating chrome, in the table's row and in one rule: its boundary is `--toast-border`; its ground and its left line stay its variant's.

## What a person sees

Every default button has a clearly darker edge in the light theme and a clearly lighter one in the dark theme, at rest and under the pointer. Every toast has a thin grey frame.

## Tests

- `src/__tests__/styles/contrast.test.ts`: thirty-one new cases that read the real token files.
- `tests/contracts/toast-edge.spec.ts`: five cases in a real browser: the border on four sides, the box and the words where they were, the variant's line inside the border.
- `playground` Buttons page: "Default button's border" and "Default button on an alert ground"; Notifications page: "A toast's edge".

## Impact

- One token added, two re-pointed per theme; no API changes
- Backward compatible; visible change to the default button and to toasts
- Minor release
