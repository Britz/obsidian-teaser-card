# Architecture — Teaser Card

Mid-level: **how the [requirements](requirements.md) are realized as one coherent whole** —
the building blocks, their responsibilities, the data flow, and the key decisions. Derived
from the requirements; it does **not** restate them and does **not** descend into code
internals (those are the [implementation plan](implementation-plan.md)). Decisions are tagged
`ADn`, building blocks `ABn`.

---

## Architecture decisions (AD)

- **AD1 — Code-block processor as the single entry point.** The card is realized as a
  registered Markdown **code-block processor** keyed to one info string. This satisfies F1/F6
  in one mechanism: Obsidian runs the same processor for reading view *and* live preview, so a
  single registration yields both surfaces (→ T4, one render path). *Rationale:* a code-block
  processor is the platform's native "render this fenced block" hook; reaching for a custom
  CodeMirror widget or a post-processor over arbitrary HTML would add a second path for no
  gain. (This is the same mechanism Markdown Media Card uses.)
- **AD2 — Declarative card model, parsed once.** The block body is parsed into a **plain card
  model** (a list of cards, each with title / text / image / link / alt). Parsing is a pure
  function from text to model; rendering is a function from model to DOM. The two never
  interleave. *Rationale:* satisfies T7 (pure, testable parsing) and keeps the renderer free of
  syntax concerns — the elegance/KISS line of one responsibility per part.
- **AD3 — Uniform card render.** One card and many cards are the **same path**: the renderer
  always produces a grid container holding *N* card elements (N ≥ 1). A single card is just
  N = 1. *Rationale:* removes the special case F5 would otherwise invite (no "one card" branch
  vs. "grid" branch) — the handling needed for many is needed for one anyway.
- **AD4 — CSS-custom-property rendering contract.** The renderer emits a fixed, **declarative
  DOM + class structure** and a small set of **CSS custom properties** (e.g. the resolved image
  URL, aspect, accent); all appearance lives in `styles.css` keyed off the theme's variables.
  The renderer sets *data*, never visual values. *Rationale:* satisfies D8/T5 (theme-driven,
  override-friendly) and keeps look and logic on separate sides of one contract — change the
  look without touching code.
- **AD5 — Link & image resolution delegated to Obsidian.** Resolving an internal link target,
  honouring the *Use [[Wikilinks]]* setting, and turning a vault image reference into a usable
  resource URL are **delegated to the Obsidian API**, not reimplemented. External URLs pass
  through unchanged. *Rationale:* T6/F3/F4 — Obsidian already owns link semantics; duplicating
  them would violate DRY and drift from the app's behaviour.
- **AD6 — Activation mirrors native link behaviour.** A card behaves like the link it wraps:
  internal links open in Obsidian (respecting modifier-click for new pane/tab), external URLs
  open externally. *Rationale:* F3 — least surprise; reuse the platform's own open semantics
  rather than inventing navigation. **In live preview** this native open is the default, but
  the F9 setting may instead make a click open the block's source for editing (place the
  cursor in the source); reading view is unaffected.
- **AD7 — Errors are rendered, never thrown away.** A parse/resolution failure produces an
  **in-place error element** carrying a human-readable reason; it never throws past the
  processor or leaves an empty block. *Rationale:* F8 — the author needs to see and locate the
  problem at the block.
- **AD8 — Pure logic isolated from framework glue.** The pure layer (parsing, model, error
  shaping) is separated from the Obsidian-coupled layer (registration, resource resolution, DOM
  mounting). *Rationale:* T7 + testability; only the thin glue layer needs the app to run.
- **AD9 — Motion is presentation-only and opt-out.** Parallax, zoom and lift (D5/D6) live
  **entirely in CSS** (scroll-driven / hover), with a reduced-motion guard, so no JavaScript
  animation loop exists and motion can be disabled wholesale. *Rationale:* D8 + KISS — the
  website teaser already achieves this with CSS scroll timelines; no scripted animation is
  warranted.

---

## Building blocks (AB)

- **AB1 — Block parser (pure).** Text body → card model (list of cards). Validates the
  mandatory title (F2), normalizes optional fields, and yields a structured error for malformed
  input (AD2, AD7, T7).
- **AB2 — Card model.** The plain data shape passed from parser to renderer: per card a title,
  optional text, optional image reference, optional link target, optional alt (AD2).
- **AB3 — Resource resolver (glue).** Wraps the Obsidian API to turn an image reference into a
  display URL and a link reference into a navigable target, honouring vault resolution and the
  *Use [[Wikilinks]]* setting (AD5, T6).
- **AB4 — Card renderer.** Card model → DOM: the grid container plus one element per card, with
  the fixed class structure and the CSS-custom-property contract (AD3, AD4). Stateless given a
  model and the resolver.
- **AB5 — Stylesheet.** `styles.css`: the entire appearance — aspect, gradient, caption,
  hover/focus, parallax, responsive grid, reduced-motion — keyed off theme variables and the
  contract properties (AD4, AD9, D1–D8).
- **AB6 — Plugin entry / registration.** Registers the code-block processor on load, wires the
  parser → resolver → renderer pipeline, and mounts the result (AD1, AD8). Also loads the
  plugin settings and mounts the F9 setting tab (the single live-preview click-action toggle).

---

## Data flow

```
fenced block body
   │  (AB1 parser, pure)
   ▼
card model  ──────────────┐
   │                      │ on error: structured error
   │  (AB4 renderer)      ▼
   │                  AB7 error element (AD7)
   ▼
grid + card elements
   │  per card, image/link refs resolved via AB3 (Obsidian API, AD5/AD6)
   ▼
DOM mounted into the block (reading view & live preview, AD1)
   │  appearance applied by AB5 stylesheet via the CSS-property contract (AD4)
   ▼
rendered teaser card(s)
```

The processor (AB6) is the only Obsidian-facing seam on the input side; the resolver (AB3) on
the resource side. Everything between is pure (AB1, AB2, AB4-as-DOM-builder) and theme-driven
(AB5).
