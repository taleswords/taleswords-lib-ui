# Release Notes — @taleswords/lib-ui 2.7.2

**Type:** Patch

Proposal: `docs/proposals/2.7.2-tooltip-open-timer.md` (taleswords-web card #1516).

---

## Summary

TooltipBase keeps one pending timer of each kind, so a tooltip that was dismissed, or whose trigger was left, cannot open by itself afterwards.

No prop, event, slot or token was added, removed or renamed. No consumer code has to change.

## Fixes

**TooltipBase: one pending open.** Two requests to open inside one open delay (the pointer enters a button and a click focuses it) used to start two timers, and a hide cancelled only the second. The first then opened the tooltip with nothing hovering it. A request to open now replaces the pending one, and a hide leaves none.

**TooltipBase: one pending close.** A shown tooltip left by pointer and by focus together used to start two close timers. Coming back inside the close delay cancelled one, and the other closed the tooltip while it was hovered. It now stays open.

**TooltipBase: the touch auto-close.** A touch open closes by itself after 1500 ms. That timer was not cleared when the tooltip closed another way, so it could close a later open early. It is now cleared on every close, and a touch open always lasts its full 1500 ms.

## One timing difference

Where two requests to open arrive inside one delay with no dismiss between them (a hover, then a focus 100 ms later), the tooltip opens `openDelayMs` after the second, not after the first: at most one delay later (150 ms by default). A single hover or a single focus opens exactly as before.

## Tests

- `src/__tests__/info/TooltipBase.test.ts`: ten new cases; seven fail on 2.7.0 and pass here.
- `tests/contracts/tooltip.spec.ts` (new): in a real browser, hover, click at once and leave, and the tooltip never shows.

## Impact

- No API changes
- Backward compatible
- Patch release
