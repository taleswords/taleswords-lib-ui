# Release Notes — @taleswords/lib-ui 2.13.0

**Type:** Minor

Proposal: `docs/proposals/2.13.0-required-accordion-tabs.md` (taleswords-web cards #475, #1599, #958).

---

## Summary

A required field says so to assistive technology; `AccordionBase.expandAll()` opens the accordion; the tab underline follows its tab.

One optional prop was added to two inputs. No prop, event, slot or token was removed or renamed. No consumer code has to change.

## Added

- **`isRequired?: boolean` on `TextboxBase` and `CheckboxBase`** (#475). The control writes `aria-required="true"` when the prop is true, or, when the prop is not set, when the `FormField` around it shows its required star (a `label`, not `isOptional`, not `display`). An explicit `:is-required="false"` wins over the field. The native `required` attribute is not written, so no browser validation is switched on. The star itself is unchanged.

  Not reached: `DropdownBase` (its trigger's role does not admit the attribute), `Radio`, `Switch`, `FileInputBase`, and a native control a consumer puts in the slot.

## Fixed

- **`AccordionBase.expandAll()` closed every section** (#1599): it had the body of `collapseAll()`. The accordion now keeps the ids its items register and opens every one of them, also when `allowMultiple` is false, as `defaultExpanded="all"` does. A section that is unmounted is forgotten by `expandAll()`; one that comes back is open or closed as it was.
- **The active tab's underline stayed at a stale place and width** (#958). It was measured after mount and again only when the tab list changed size. A tab that changed its own width inside an unchanged list was not measured again: with the icon font arriving after the first paint, a tab went from 112 px to 91 px and the underline stayed 112 px, also after the same tab was clicked again. The observer now watches every tab button too, and follows the `tabs` prop. No timer.

## What a person sees

- A screen reader announces "required" on a text field or a checkbox whose field shows the star.
- "Expand all" on an accordion opens it.
- The underline lies under the active tab after a reload that restores a tab.

## Tests

- `src/__tests__/forms/FormField.required.test.ts`: 10 new cases.
- `src/__tests__/wrappers/AccordionBase.expandAll.test.ts`: 5 new cases; the first two fail on 2.12.0.
- `src/__tests__/wrappers/TabsBase.observe.test.ts`: 4 new cases.
- `tests/contracts/tabs.spec.ts`: 2 new contracts in a real browser; the late icon font case fails on 2.12.0.
- `playground`: Forms ("Required, said to assistive technology"), Accordions ("Expand all, collapse all"), Tabs (two "The underline follows its tab" cases).

## Impact

- One optional prop on two inputs; an internal context between `FormField` and its control; no token changes
- Backward compatible; inputs inside a starred `FormField` gain one attribute
- Minor release
