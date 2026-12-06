# Release Notes — @taleswords/lib-ui 2.7.1

**Type:** Patch

Proposal: `docs/proposals/2.7.1-ghost-danger-aa.md` (taleswords-web card #1409).

---

## Summary

The quiet destructive button (`variant="ghost-danger"`: Unpublish, Leave, Freeze account) now draws its label at WCAG AA contrast, at rest and on hover, on the page and on a card, in both themes.

No prop, event, slot or token was added, removed or renamed. No consumer code has to change.

## Fixes

**ButtonBase, ghost-danger: the label passes 4.5:1.** Four component tokens point at other shades of the same red family, all of them already in the palette.

| Theme | State   | Text was  | Text is                        | On the page | On a card |
| ----- | ------- | --------- | ------------------------------ | ----------- | --------- |
| Light | resting | `#E63946` | `--color-danger-350` `#D32F2F` | 4.77        | 4.57      |
| Light | hover   | `#F67280` | `--color-danger-500` `#B71C1C` | 5.50        | 5.27      |
| Dark  | resting | `#E06C75` | `--color-danger-200` `#EF9A9A` | 6.21        | 5.36      |
| Dark  | hover   | `#F67280` | `--color-danger-100` `#FFEBEE` | 9.63        | 8.39      |

Before, every one of these cells was under 4.5:1. The hover rows are the hover text on the hover tint over the surface.

## What a person sees

- Light theme: the label is a deeper red, and it darkens on hover where it used to fade.
- Dark theme: the label is a paler red, and on hover it brightens to the palest red of the family while the tint behind it carries the colour.
- The hover background and the disabled label are unchanged. So are the solid danger button and every other variant.

## Tests

- `src/__tests__/styles/contrast.test.ts`: nine new cases that read the real token files, the hover tint included; eight fail on 2.7.0.
- `playground` Buttons page: a "Ghost danger contrast" case, on the page and on a card.

## Impact

- No API changes
- Backward compatible
- Patch release
