# Release Notes — @taleswords/lib-ui 2.10.0

**Type:** Minor

Proposal: `docs/proposals/2.10.0-floating-chrome.md` (taleswords-web card #1750; design D-H, card #1550).

---

## Summary

A border and a shadow for chrome that floats over content, and a line at which content is cut.

Three semantic tokens were added in each theme. No prop, event, slot or existing token was changed, removed or renamed. No consumer code has to change.

## Added

| Token                       | Light                           | Dark                                    | What it is for                                         |
| --------------------------- | ------------------------------- | --------------------------------------- | ------------------------------------------------------ |
| `--general-floating-border` | `--color-neutral-950` `#8C8C8C` | `--color-nord-control-border` `#7D869E` | the edge of a toolbar or a group of tools over content |
| `--general-floating-shadow` | `0px 4px 12px` black 10%        | `0px 6px 20px` black 45%                | worn with that border                                  |
| `--general-cut-border`      | `--color-neutral-950` `#8C8C8C` | `--color-nord-control-border` `#7D869E` | the line where a surface is cut by a row above it      |

| Theme | Border    | On the page | On a card |
| ----- | --------- | ----------- | --------- |
| Light | `#8C8C8C` | 3.22        | 3.08      |
| Dark  | `#7D869E` | 3.68        | 3.17      |

Before, a bar that floated over content wore the card's border, which measured 1.39:1 and 1.33:1 (light) and 1.54:1 and 1.33:1 (dark) on those grounds.

## The colour doctrine

- §7 names the layer "Floating chrome" beside the floating surface, and states it as the exception to "Borders must support surface definition, not compensate for missing contrast": its boundary is carried by its border, with its shadow, and it is never drawn as a card.
- §8 gains two rules: the boundary of floating chrome ≥ 3:1 against the page and against a card; a line at which content is cut ≥ 3:1 against the surface it bounds.

## What a person sees

Nothing changes in the library's own components: none uses the tokens yet. A page that floats a bar over content takes its border and shadow from the two tokens; a page that cuts a surface under a row takes the line from the third.

## Tests

- `src/__tests__/styles/contrast.test.ts`: eleven new cases that read the real token files; the ten measuring and declaring cases cannot pass on 2.9.2, where the tokens are not declared.
- `playground` Cards page: a "Composition" section with a "Floating chrome" case and a "A line at which content is cut" case.

## Impact

- Three tokens added; no API changes
- Backward compatible
- Minor release
