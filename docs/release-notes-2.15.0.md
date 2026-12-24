# Release Notes — @taleswords/lib-ui 2.15.0

**Type:** Minor

Proposal: `docs/proposals/2.15.0-kind-word-shades.md` (taleswords-web card #1846; the design of card #1806).

---

## Summary

Three palette shades for a node kind's name as small text: a light rose, a deep rose and a dark gold.

Three palette steps were added. No prop, event, slot or token was changed, removed or renamed, and neither token file was edited. No consumer code has to change.

## Added

| Palette step          | Value     | What it is for                          |
| --------------------- | --------- | --------------------------------------- |
| `--color-rose-300`    | `#DDA5B0` | a rose as small text on a dark ground   |
| `--color-rose-600`    | `#8F4556` | a rose as small text on a light ground  |
| `--color-primary-700` | `#7A5A12` | the gold as small text on a light ground |

| Shade     | Page | Card | A row under the pointer |
| --------- | ---- | ---- | ----------------------- |
| `#DDA5B0` | 6.42 on `#2B2F3A` | 5.53 on `#343947` | 4.66 on `#3E4455` |
| `#8F4556` | 6.38 on `#FAFAFA` | 6.11 on `#F5F5F5` | 5.84 on `#F0F0F0` |
| `#7A5A12` | 6.10 on `#FAFAFA` | 5.84 on `#F5F5F5` | 5.59 on `#F0F0F0` |

Before, the palette held no rose, and its darkest gold, `--color-primary-500`, measured 2.23:1 on the light page.

## What a person sees

Nothing changes in the library's own components: no token points at the shades. A consumer takes them for its own categorical colour, as the dashboard takes `--color-success-550` for a node kind's name.

## Tests

- `src/__tests__/styles/contrast.test.ts`: fourteen new cases that read the real palette file: each shade's declared value, its ratio on three grounds, that no token of either theme points at the shades, and a case showing the test can fail.
- `src/__tests__/tokens/contrast.test.ts`: the three shades join the palette list.
- `playground` Cards page: a "Kind words" case in the "Composition" section.

## Impact

- Three palette steps added; no API changes
- Backward compatible
- Minor release
