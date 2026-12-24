# Taleswords Typography Doctrine

## 1. Purpose

Typography in Taleswords is not decorative. It encodes product identity and structural hierarchy.

Taleswords is a narrative authoring tool. The system must clearly separate:

* **Narrative content** (creative prose)
* **Structural UI** (editor controls, data management, navigation)

Typography is the primary mechanism for this separation.

This doctrine defines strict rules for font usage, token layering, and component mapping.

---

## 2. Font System

Taleswords uses a **three‑font architecture**: a UI font, a content font and a code font.

### 2.1 UI Font (Structural Layer)

Used for:

* Buttons
* Forms
* Labels
* Tables
* Navigation
* Side panels
* Modals
* Canvas node headers
* Metadata text

**Font:** Source Sans Pro
**Role:** Neutral, precise, invisible

Token:

```
--font-family-ui: 'Source Sans Pro', system-ui, -apple-system, sans-serif;
```

---

### 2.2 Content Font (Narrative Layer)

Used for:

* Line node dialogue text
* Player runtime dialogue body
* Scene descriptions
* Dialogue descriptions
* Long‑form story previews

**Font:** Lora
**Role:** Literary, expressive, immersive

Token:

```
--font-family-content: 'Lora', Georgia, serif;
```

---

### 2.3 Code Font (Code Layer)

Used for:

* Code samples
* Snippets
* Identifiers shown as code

**Font:** Source Code Pro
**Role:** Exact, monospaced, copyable

Token:

```
--font-family-code: 'Source Code Pro', ui-monospace, monospace;
```

Semantic token:

```
--code-font: var(--font-family-code);
```

The code font is never used for UI text or narrative text.

---

## 3. Global Typography Tokens

### 3.1 Base Scale

```
--font-size-xs
--font-size-sm
--font-size-md
--font-size-lg
--font-size-xl
--font-size-2xl
```

### 3.2 Font Weights

```
--font-weight-regular
--font-weight-medium
--font-weight-semibold
--font-weight-bold
```

### 3.3 Line Heights

```
--line-height-tight
--line-height-normal
--line-height-relaxed
```

### 3.4 Font Style

The system has two styles: upright and italic.

Italic exists in the UI font at regular weight alone. The content font and the code font have no italic.

Upright is the default everywhere. Italic has one use: the system's voice (4.3).

---

## 4. Semantic Typography Tokens

Components must NOT use raw font sizes or families.
All typography must go through semantic tokens.

### 4.1 UI Semantic Tokens

```
--button-font-family
--button-font-size
--button-font-weight

--input-font-family
--input-font-size

--form-label-font-family
--form-label-font-size
--form-label-font-weight

--table-header-font-family
--table-header-font-size
--table-header-font-weight

--table-cell-font-family
--table-cell-font-size

--modal-title-font-family
--modal-title-font-size
--modal-title-font-weight
```

All UI tokens reference:

```
var(--font-family-ui)
```

---

### 4.2 Narrative Semantic Tokens

```
--dialogue-text-font-family
--dialogue-text-font-size
--dialogue-text-line-height

--scene-description-font-family
--scene-description-font-size
--scene-description-line-height

--player-dialogue-font-family
--player-dialogue-font-size
--player-dialogue-line-height
```

All narrative tokens reference:

```
var(--font-family-content)
```

Narrative line-height must be:

```
var(--line-height-relaxed)
```

---

### 4.3 System Voice Tokens

```
--system-voice-font-family
--system-voice-font-style
```

The system's voice is text that stands where a person's words would stand and is not theirs: the words shown for a
node that has no text yet, for a field a person left empty.

Both tokens are set together on such text. The family is the UI font; the style is italic.

The words come first: they must read as the system's without the italic ("No text yet."). The italic is a second
sign for the eye. A font style is not announced by a screen reader and is not seen by everyone.

The two tokens carry a family and a style, and nothing else. Size and colour are the consumer's, taken from tokens
lib-ui already has. The system's voice may be set smaller or quieter than the words beside it, as a further sign for
the eye, where a design rules it; its colour meets the contrast the colour doctrine asks of text on every ground it
stands on.

---

## 5. Global Defaults

In base.css:

```
body {
  font-family: var(--font-family-ui);
  font-size: var(--font-size-md);
  line-height: var(--line-height-normal);
}
```

Narrative areas must explicitly switch to content font via semantic tokens.

---

## 6. Canvas Node Typography Rules

Canvas nodes contain two typographic zones:

### 6.1 Structural Zone

* Node type label
* Character name
* Metadata

Must use UI font.

### 6.2 Narrative Zone

* Line node text content

Must use content font.

This separation visually reinforces:

* System structure (UI font)
* Story content (Content font)

---

## 7. Runtime Player Typography

Runtime player must visually emphasize narrative immersion.

Rules:

* Character name → UI font, medium weight
* Dialogue body → Content font, relaxed line height
* Choice buttons → UI font

This ensures structural clarity while preserving emotional tone.

---

## 8. Hard Constraints

1. No component may define:

   * `font-family` directly
   * Raw `px` font-size values
   * Inline font styles
2. No font family beyond these three (UI, content, code) may be introduced.
3. Raleway is not part of the system.
4. All typography must reference semantic tokens.
5. Dark mode does NOT change font families.
6. Content font must never be used for structural UI elements.
7. Italic is used ONLY through the system-voice tokens, for text that is the system's voice standing where a
   person's words would stand. It is never used for emphasis, for a label, for a hint under a field or for
   narrative text.
8. Italic is never set above regular weight, and is kept to short phrases.

---

## 9. Identity Statement

Taleswords typography expresses:

* Structural precision (Source Sans Pro)
* Narrative immersion (Lora)

The system must always make clear:

**What is system.**
**What is story.**

Typography is the boundary.

---

End of Doctrine.
