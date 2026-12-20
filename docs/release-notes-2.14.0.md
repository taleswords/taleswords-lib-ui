# Release Notes — @taleswords/lib-ui 2.14.0

**Type:** Minor

Proposal: `docs/proposals/2.14.0-font-faces.md` (taleswords-web cards #1450, #1820).

**The family name `Lora Variable` is no longer declared.** The story font is declared under `Lora`, the name `--font-narrative` asks by. A consumer that asked for `Lora Variable` by name asks for `Lora` instead.

---

## Summary

The story font answers to the name it is asked by, and semibold text gets its own face.

No prop, event, slot or token was changed, removed or renamed.

## Fixed

- **The story font was loaded as "Lora Variable" and asked for as "Lora"** (#1450). `--font-narrative` is `'Lora', serif`, and no face bore that name, so text in the narrative font fell back to the system serif wherever Lora was not installed. The seven bundled Lora faces are now declared in `src/styles/fonts.css` under the family `Lora`, each with the file, the weight range (400 to 700), the `font-display` and the `unicode-range` of `@fontsource-variable/lora`. The package's own stylesheet is no longer imported; its files still are.

## Added

- **The 600 face of Source Sans Pro** (#1820): seven faces, the same subsets as the regular face, woff2 alone, pointing at the files of `@fontsource/source-sans-pro`. Text at weight 600 (h2, badges, table headers, the active tab, dropdown group labels, modal titles, the active page number, accordion titles, the progress label, a selected dropdown option) is drawn from a designed face instead of a thickened regular.
- Weight 700 (the first-level heading alone) is drawn from the 600 face and is not thickened: in Chromium its pixels equal those of weight 600. Weights 400 and 500 are drawn from the regular face, as before.

## The stylesheet

| | 2.13.0 | 2.14.0 |
| - | ------ | ------ |
| `dist/styles.css` | 1,387,510 bytes | 1,478,323 bytes (+90,813) |
| `Lora` | 0 faces | 7 faces, 214,778 bytes |
| `Lora Variable` | 7 faces, 214,841 bytes | 0 |
| `Source Sans Pro` 400 | 7 faces | 7 faces, unchanged |
| `Source Sans Pro` 600 | 0 | 7 faces, 90,791 bytes |
| `Source Code Pro` 400 | 7 faces | 7 faces, unchanged |

## What a person sees

- Story text set in `--font-narrative`, and canvas text that asks for `Lora`, is drawn in Lora. Lora's letters are not as wide as a system serif's: lines wrap at other places.
- Semibold labels and the first-level heading are drawn from a true semibold. A label that just fitted may wrap, and one that wrapped may fit: read a consumer's tables, badges, tabs and headings before raising.

## Tests

- `src/__tests__/styles/fonts.test.ts`: 5 new cases; the declared faces repeat their packages' own files, ranges, weights and display, so a package update cannot ship a face that silently differs.
- `tests/contracts/fonts.spec.ts`: 4 new contracts in Chromium (a face named Lora is loaded and none named Lora Variable; the narrative line is not the fallback serif; the 600 face has its own metrics, 500 the regular's, 700 the semibold's; weight 700 has the pixels of weight 600).
- `playground` Display Fields page: "Type specimen: the faces the library ships".

## Impact

- Fourteen `@font-face` rules declared by the library; one import removed from the entry; no token or API changes
- One family name removed from the stylesheet (`Lora Variable`)
- Minor release
