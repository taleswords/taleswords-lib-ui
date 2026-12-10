# Release Notes — @taleswords/lib-ui 2.8.0

**Type:** Minor

Proposal: `docs/proposals/2.8.0-error-text-on-info.md` (taleswords-web card #1494).

---

## Summary

A semantic token for error text said on the info ground: `--alert-info-error-text`.

One token was added in each theme. No prop, event, slot or existing token was changed, removed or renamed. No consumer code has to change.

## Added

**`--alert-info-error-text`.** The colour for words (and an icon beside them) that say something failed, on `--alert-info-bg`, the ground of the info banner and the info toast. It points at reds already in the palette.

| Theme | Points at                      | On `--alert-info-bg` |
| ----- | ------------------------------ | -------------------- |
| Light | `--color-danger-500` `#B71C1C` | 5.96 on `#EBF5FF`    |
| Dark  | `--color-danger-200` `#EF9A9A` | 5.32 on `#2E3A4F`    |

Before, the error text tokens a consumer could reach (`--general-error-color`, `--form-field-error-color`) measured 3.78:1 (light) and 3.58:1 (dark) on that ground, under WCAG AA.

## What a person sees

Nothing changes in the library's own components: none uses the token yet. A page that draws an error line on the info surface takes its colour from this token.

## Tests

- `src/__tests__/styles/contrast.test.ts`: three new cases that read the real token files; the two measuring cases cannot pass on 2.7.2, where the token is not declared.
- `playground` Notifications page: an "Error text on the info ground" case.

## Impact

- One token added; no API changes
- Backward compatible
- Minor release
