# Release Notes — @taleswords/lib-ui 2.9.0

**Type:** Minor

Proposal: `docs/proposals/2.9.0-toast-area-place.md` (taleswords-web cards #1559 and #1001).

---

## Summary

A page can place the toast area and bound the width of its toasts, by six component tokens.

Each token defaults to the value that was written into the component before, so a page that sets nothing sees the same toasts in the same place. No prop, event or slot changed. No consumer code has to change.

## Added

| Token                 | Default | What it sets                 |
| --------------------- | ------- | ---------------------------- |
| `--toast-area-top`    | `1rem`  | the area's distance from the top |
| `--toast-area-right`  | `1rem`  | from the right               |
| `--toast-area-bottom` | `auto`  | from the bottom              |
| `--toast-area-left`   | `auto`  | from the left                |
| `--toast-min-width`   | `280px` | the least width of the stack |
| `--toast-max-width`   | `420px` | a toast's greatest width     |

A page sets them on `body`, where the teleported area inherits them, under any condition it has:

```css
body:has(.right-panel) {
    --toast-area-top: 4rem;
    --toast-area-right: 21rem;
    --toast-max-width: 360px;
}
```

## Changed

- **A toast narrows to the room it is given.** Where the area is anchored on both sides, or the screen is narrower than a toast's least width, the toast takes the room there is and its message wraps. Before, a toast kept 280px and ran past the edge.
- **A long unbroken word wraps** inside the toast (`overflow-wrap: anywhere` on the message). Before, it widened the toast past its bound.
- The area never reaches past the viewport (`max-width: calc(100vw - 2rem)`).

## What a person sees

On a page that sets no token: nothing, except that a toast holding one very long word (a file name) now wraps, and on a screen narrower than 312px a toast stays on screen.

## Compatibility

A consumer that already moves the toasts by overriding lib-ui's `.toast-area` and `.toast` classes keeps working: such rules out-rank the component's own as before. They can move to the tokens at any time.

`ToastBase` used outside a `ToastArea` keeps its least width (`--toast-min-width`).

## Tests

- `tests/contracts/toast-area-place.spec.ts` (new, 13 cases in a real browser): the default place and widths at 1440 and 375; an offset place; both sides anchored at 375 and at 320; a 300px screen; a bottom anchor; an unbroken word; the playground's own switch.
- `src/__tests__/notifications/ToastArea.test.ts`: 13 new cases that read the token file and the two components' styles.
- Playground, Notifications page: "The area placed by the page".

## Impact

- Six tokens added; no API changes
- Backward compatible
- Minor release
