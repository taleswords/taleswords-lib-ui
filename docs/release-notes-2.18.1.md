# Release Notes — @taleswords/lib-ui 2.18.1

**Type:** Patch

Proposal: `docs/proposals/2.18.1-system-voice-size-colour.md` (the design of taleswords-web card #1806; follows #1890).

---

## Summary

One sentence of the typography doctrine is reworded. No source file, token, prop, event or slot changed. The built package is the same as 2.18.0's but for its version. No consumer code has to change.

## Changed

- **The typography doctrine, 4.3 System Voice Tokens, its last sentence.**
  - Before: "Size and colour are not part of the system's voice: they come from the tokens the surrounding text already uses."
  - After: "The two tokens carry a family and a style, and nothing else. Size and colour are the consumer's, taken from tokens lib-ui already has. The system's voice may be set smaller or quieter than the words beside it, as a further sign for the eye, where a design rules it; its colour meets the contrast the colour doctrine asks of text on every ground it stands on."

The old sentence read as a rule that the system's words must have the size and colour of the words around them. That was not meant: the two tokens carry no size and no colour, and a design may set the system's voice apart in both.

## What a person sees

Nothing.

## Tests

- No test changed. The suite and the build pass, and every file of the built `dist/` is identical to the published 2.18.0's.

## Impact

- Documentation only; no API changes
- Backward compatible
- Patch release
