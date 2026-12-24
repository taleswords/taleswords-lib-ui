# Release Notes — @taleswords/lib-ui 2.18.0

**Type:** Minor

Proposal: `docs/proposals/2.18.0-italic-face-system-voice.md` (taleswords-web card #1890).

---

## Summary

The system's own words get an italic face, and a name for when it is used.

The stylesheet gains the italic face of Source Sans Pro at weight 400, and two semantic tokens. No prop, event, slot or token was changed, removed or renamed. Nothing that was upright is italic now. No consumer code has to change.

## Added

| Token | Value | What it is for |
| ----- | ----- | -------------- |
| `--system-voice-font-family` | `var(--font-ui)` | the family of text that is the system's voice standing where a person's words would stand |
| `--system-voice-font-style` | `italic` | its style |

Both are set together on such text ("No text yet."). Size and colour stay the consumer's. No component of the library uses them in this release.

| Family | Weight | Style | Faces | Before |
| ------ | ------ | ----- | ----- | ------ |
| `Source Sans Pro` | 400 | italic | 7 (one per script subset, woff2 alone) | none: a browser slanted the upright face |
| `Source Sans Pro` | 400 | normal | 7 | 7 |
| `Source Sans Pro` | 600 | normal | 7 | 7 |
| `Lora` | 400 to 700 | normal | 7 | 7 |
| `Source Code Pro` | 400 | normal | 7 | 7 |

| File | Before | After |
| ---- | ------ | ----- |
| `dist/styles.css` | 1,478,964 bytes | 1,538,944 bytes (+59,980) |

## Changed

- **The typography doctrine** gains 3.4 Font Style, 4.3 System Voice Tokens and two constraints (8.7, 8.8): italic is used only through the system-voice tokens, never for emphasis, a label, a hint under a field or narrative text, never above regular weight, and kept to short phrases.

## What a person sees

Nothing changes until a consumer uses the tokens. Text set with them is drawn in a true italic: its own letter shapes and widths, not the upright letters slanted.

A consumer that already asked the UI font for italic in its own css now gets the true face: such a line may wrap at another place.

## Tests

- `src/__tests__/styles/fonts.test.ts`: three new cases. The seven italic rules name the same files, ranges and display as the package's `400-italic.css`, woff2 alone; no other italic face is declared; the two tokens are the UI font and italic. One existing case now selects the upright faces by their style, since the family has two styles.
- `tests/contracts/fonts.spec.ts`: one new case in a real browser: the italic face is loaded, the specimen's system-voice line is drawn from it, and the same words in italic and upright have different widths.
- `playground` Display fields page, the type specimen: a person's own words upright, and "No text yet." in the system's voice.

## Impact

- Two tokens and one face added; no API changes
- Backward compatible; the stylesheet grows by 59,980 bytes
- Minor release
