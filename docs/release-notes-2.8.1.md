# Release Notes — @taleswords/lib-ui 2.8.1

**Type:** Patch

Proposal: `docs/proposals/2.8.1-green-checks.md` (taleswords-web card #1706).

---

## Summary

lib-ui's own checks are green again: the browser contract suite, the type check and both lints.

No component, prop, event, slot or token changed. Nothing a consumer can observe changes, and no consumer code has to change.

## Fixed

**The contract suite: 37 of 37 pass (was 20 of 37).** Four specs had rotted against the playground and the components: `dropdown`, `modal`, `notifications` and `table`. They opened routes the playground no longer serves, waited for a page marker it no longer renders, and looked for class names the components no longer carry. They now open the pages under `/lib/…` and find their elements by role, accessible name or `data-testid`. No test was deleted and no assertion was removed. Every repaired test passed against the components as they stand: no component was found wrong.

**The type check: 0 errors (was 2).** Two unused imports in `src/__tests__/composables/useBufferedModel.test.ts`.

**The lints: 0 errors, 0 warnings (was 5 errors, 4 warnings).**

- `eslint.config.js` declares two more browser globals, `PointerEvent` and `requestAnimationFrame`, which `TooltipBase` uses.
- `src/utils/floatingPosition.ts`: `align` is declared `const`; it was never reassigned.
- `useBufferedModel.test.ts` builds its second host component through the file's own `createWrapper`, so one component stands in the file.

## What a person sees

Nothing.

## Tests

- `npm run test:contracts`: 37 passed.
- `npm run test:run`: 499 passed, as on 2.8.0.
- `npm run typecheck`, `npm run lint`, `npm run lint:boundaries`: exit 0.

## Impact

- No API changes; the published file list is unchanged
- Backward compatible
- Patch release
