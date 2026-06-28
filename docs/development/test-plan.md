# Test Plan — Teaser Card

**How the work is verified**, at every altitude — that it meets the [requirements](requirements.md)
(behaviour/acceptance), that the [architecture](architecture.md) decisions hold (integration),
and that the parts are correct (units). Produced **in parallel** with the architecture and
implementation plan, not after. Status: **draft** (no code yet — these are the specifications
the implementation must satisfy).

---

## Levels & tooling

- **Unit** — the pure layer (`parse.ts`, `types.ts`) with Vitest, no Obsidian (enabled by
  T7/AD8). The bulk of automated coverage lives here.
- **Integration** — the glue (`resolve.ts`, `render.ts`, processor registration) against a
  stubbed/minimal Obsidian surface, or in a real vault.
- **Acceptance / behaviour** — manual checks in a real Obsidian vault against the F/D
  requirements (the `vault-teaser-card/`), both reading view and live preview.

Every fixed bug gets a **regression unit test** at the lowest level that can reproduce it.

---

## Unit tests — parser (AB1, pure)

| # | Verifies | Input → expected |
| --- | --- | --- |
| U1 | Single mapping → one card (AD3, F1/F2) | `title: A` → `ok`, one card `{title:"A"}`. |
| U2 | Sequence → N cards (F5) | two-item list → `ok`, two cards in order. |
| U3 | Mandatory title (F2) | mapping without `title` → `ok:false`, error names the card. |
| U4 | Optional fields pass through verbatim (AD2) | all fields set → model carries `image`/`link`/`text`/`alt` as raw strings (no resolution). |
| U5 | Invalid YAML (AD7/F8) | malformed body → `ok:false` with a readable message, no throw. |
| U6 | Empty / blank body (F8) | `""` / whitespace → `ok:false`. |
| U7 | Single-vs-many uniform shape (AD3) | one card and many cards both yield `cards: TeaserCard[]` (N≥1) — no separate shape. |
| U8 | No DOM/app import (T7) | `parse.ts` runs with `obsidian` resolved to a `parseYaml`-only stub. |

## Integration tests — resolver & renderer (AB3/AB4)

| # | Verifies | Check |
| --- | --- | --- |
| I1 | External URL image passes through (F4/AD5) | `image: https://…` → that URL is used as-is. |
| I2 | Vault image resolved via Obsidian (F4/T6) | attachment name/path → app resolution called; resulting resource URL set on the contract property (AD4). |
| I3 | Internal link opens natively, modifier-aware (F3/AD6) | activating a linked card calls `openLinkText` with the modifier state; new pane on mod-click. |
| I4 | External link opens externally (F3) | URL card opens via the external path, not `openLinkText`. |
| I5 | No-link card is non-interactive (F3) | card without `link` renders without an anchor / pointer affordance. |
| I6 | Alt fallback to title (F7) | no `alt` → image alt equals the title. |
| I7 | Error result renders in place (F8/AD7) | `ok:false` → one `.teaser-card-error` element with the message; note not broken. |
| I8 | Uniform render (AD3) | one card and three cards both produce a `.teaser-card-grid` with the right child count. |
| I9 | Contract, not inline styles (AD4) | renderer sets custom properties/attributes; emits no inline visual style values. |
| I10 | F9 click action in live preview (F9/AD6) | with `livePreviewClick: 'edit'`, activating a linked card **in an editor** jumps the cursor to the block source (no `openLinkText`); with `'link'` (default) it opens natively. Reading view always opens the link regardless of the setting. |
| I11 | Author class attached (`class`, T5) | `class: foo bar` → the `.teaser-card` element carries `foo` and `bar` **alongside** the structural class; absent → only the structural class. No visual values set (AD4). |
| I12 | Per-card width via contract property (`width`, D7/AD4) | `width: 200` → `--teaser-card-width: 200px` on the card; `width: 12rem` → `--teaser-card-width: 12rem`; no inline `width:` value emitted. Absent → property unset, the shared default applies. |

## Architecture-decision checks

| Decision | How it is verified |
| --- | --- |
| AD1/T4 one render path | The same processor output appears in **reading view and live preview** (A-tests below); only one registration exists. |
| AD4/T5 theme-driven contract | Toggling light/dark theme restyles cards with **no code change**; a snippet overriding a documented custom property changes the look. |
| AD8/T7 pure isolation | Unit suite runs green **without** loading Obsidian. |
| AD9/D8 motion opt-out | With `prefers-reduced-motion: reduce`, parallax/zoom/lift are absent. |

## Acceptance / behaviour (manual, real vault)

| # | Requirement | Expected |
| --- | --- | --- |
| A1 | F1/F6 | A `teaser` block renders as a card in **both** reading view and live preview; editing updates it. |
| A2 | F5/D7 | A multi-card block forms a **wrapping** layout (cards keep their width and wrap to the next row); resizing collapses to one column when narrower than a card. |
| A3 | D1–D4 | Portrait tile, image full-bleed behind a dark gradient, centred title + text legible over a busy photo. |
| A4 | D5/D6 | Hover/focus lifts the card and zooms the image; scrolling shows parallax; keyboard focus reaches a linked card. |
| A5 | F3 | Clicking a card opens its note / URL; mod-click opens a new pane for an internal link. |
| A6 | F8 | A block with a missing title or broken YAML shows the in-place error, the rest of the note intact. |
| A7 | D8 | Cards look correct in light and dark themes; reduced-motion disables animation. |
| A8 | F9 | With the setting on (*open block for editing*), clicking a card in live preview jumps to the block source; reading view still opens the link. With it off (default), clicking opens the link in both. |
| A9 | D7/T5 | A card with `class:` can be targeted by a CSS snippet; changing `width:` changes how many cards fit per row, and a viewport narrower than a card shows a single column. |

---

## Release compliance (parallel concern)

Before any community-directory submission, the plugin is audited against Obsidian's Developer
policies / Plugin guidelines / Submission requirements and must pass the shipped lint gate
(T9) with no added/relaxed rules. Recorded as a `[Release-Requirement]` task set in
[issues.md](issues.md) when submission approaches.
