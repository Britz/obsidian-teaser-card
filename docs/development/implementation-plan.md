# Implementation Plan — Teaser Card

Low-level: **how the [architecture](architecture.md) is built in code**, concretely — the
module map (file → responsibility → exports), the concrete card syntax and data shapes, and
the realization choices with their *why*. This is the first level at which code internals
appear; it derives from the architecture and never re-opens it. It describes the **target
state**, not a sequence of edits.

---

## Concrete card syntax (realizes F1–F5, T3)

Info string: **`teaser`**. The block body is **YAML**, parsed with Obsidian's exported
`parseYaml` (part of the API — no runtime dependency, T2).

**Single card** — body is a YAML mapping:

```teaser
title: Über uns
text: Wer wir sind, wie wir arbeiten und warum wir quellennah rekonstruieren.
image: site_photo_about_us.png
link: "[[Über uns]]"
alt: Drei Reenactor in Wikingertracht vor einem Leinenzelt
```

**Multiple cards** — body is a YAML **sequence** of those mappings:

```teaser
- title: Über uns
  image: site_photo_about_us.png
  link: "[[Über uns]]"
- title: Ausstellung
  image: site_photo_museum.png
  link: "[[Ausstellung]]"
```

Fields (per card): `title` (**required**), `text`, `image`, `link`, `alt`, `class`, `width` — all
others optional (F2). `image` and `link` each accept a **vault reference** (wikilink `[[…]]`, a
bare attachment path/name) **or an external URL** (F3/F4); the resolver decides (AB3).
`class` is an optional **author styling hook**: one or more space-separated CSS class names
added to the card element *alongside* the structural `teaser-card` classes, so snippet authors
can target specific cards (T5). It is author-supplied data, not a plugin-generated name (T8
governs the latter); the renderer only attaches it, applying no visual values of its own (AD4).
`width` is an optional **per-card width** (D7): a bare number is taken as `px`, any other value
passes through as a CSS length (`%`, `rem`, …). The renderer feeds it into the
`--teaser-card-width` contract property — not a direct `width:` value (AD4) — which `styles.css`
applies to the card's flex basis; absent, the shared default width applies.
**Why YAML, not a bespoke `key: value` grammar:** it is the format Obsidian already parses,
authors already know it from frontmatter, and it gives lists for free — the single-vs-many
distinction (F5) falls out of mapping-vs-sequence with no extra syntax.

---

## Module map

| File | Building block | Responsibility | Key exports |
| --- | --- | --- | --- |
| `src/types.ts` | AB2 | The card model data shapes — no logic. | `TeaserCard`, `ParseResult`, `TeaserSettings` |
| `src/parse.ts` | AB1 | **Pure** body → `ParseResult` (cards or error). | `parseTeaserBlock(body): ParseResult` |
| `src/resolve.ts` | AB3 | Obsidian glue: image ref → display URL, link ref → open behaviour. | `resolveImage(app, src, sourcePath)`, `openLink(app, link, sourcePath, ev)` |
| `src/render.ts` | AB4 / AB7 | Card model (or error) → DOM under a container. Stateless. | `renderTeasers(parent, result, ctx)` |
| `src/main.ts` | AB6 | Plugin entry; registers the `teaser` processor; loads settings + the F9 setting tab; wires parse → render. | `default class TeaserCardPlugin`, `TeaserCardSettingTab` |
| `src/i18n.ts` | AB6 | Settings-UI strings, locale-keyed (EN/DE) off Obsidian's UI language (T6). | `getStrings(): Strings`, `Strings` |
| `styles.css` | AB5 | Entire appearance via theme vars + the CSS-property contract. | — |

`parse.ts` and `types.ts` import **nothing from `obsidian`** (T7) — that is what keeps the
parser unit-testable without the app. Only `resolve.ts`, `render.ts` (DOM via `createEl`) and
`main.ts` touch the framework.

---

## Data shapes (`src/types.ts`)

- `TeaserCard` — `{ title: string; text?: string; image?: string; link?: string; alt?: string }`.
  `image`/`link` are kept as the **raw reference string**; resolution happens later in AB3,
  not at parse time (keeps the parser pure — AD2/AD8).
- `ParseResult` — discriminated union: `{ ok: true; cards: TeaserCard[] }` **or**
  `{ ok: false; error: string; line?: number }`. The renderer switches on `ok` (AD3 uniform
  path: `cards` is always a list, N ≥ 1; AD7: error carries a message). `line` is the
  **body-relative** (0-based) fault line when known (a YAML syntax error), so the error
  affordance can jump straight to it (F8); absent for semantic errors.
- `TeaserSettings` — `{ livePreviewClick: 'link' | 'edit'; defaultWidth: string }`; defaults
  `'link'` and `''`. `defaultWidth` is the default width of a single card (same notation as the
  per-card `width`: bare number → `px`, else a CSS length; empty → the stylesheet default).
  Applied globally as the `--teaser-card-width` custom property on `activeDocument.body`, so every
  card adapts live; a per-card `width` still overrides it. The only persisted plugin state
  (`loadData`/`saveData`), distinct from any card's definition (T3).

## Parser (`src/parse.ts`, pure — AB1)

`parseTeaserBlock(body)`:
1. `parseYaml(body)`; on throw → `{ ok: false, error: <readable YAML message>, line }`, where
   `line` is the fault's body-relative line read from the exception (`mark.line`, else parsed
   from the message) — omitted when unavailable.
2. Normalize to a list: a sequence stays a list; a single mapping becomes a one-element list
   (AD3). Empty/blank body → error.
3. For each entry validate the **mandatory title** (F2); a missing/empty title → error naming
   the offending card index.
4. Copy through the optional fields verbatim (no resolution).
   → `{ ok: true, cards }`.

**Why `parseYaml` is called here despite it being an Obsidian export:** it is a pure utility
(text → data), so the parser stays effectively framework-free and testable by stubbing that one
import. The line is "no *app/DOM* dependency", which it honours.

## Resolver (`src/resolve.ts`, glue — AB3)

- `resolveImage` — if the reference is an external URL, return it; else resolve the vault
  attachment via the app's metadata/vault resolution (honouring the active note's path and the
  *Use [[Wikilinks]]* setting, T6/AD5) to a resource URL. Unresolvable → signalled so the card
  can show the error affordance (F8).
- `openLink` — internal link → `workspace.openLinkText` (carries modifier-click semantics, AD6);
  external URL → open externally. No-op when the card has no link (F3). When the F9 setting is
  *open block for editing* **and** the click occurs in live preview, activation instead places
  the cursor in the block's source rather than opening the link (AD6); reading view always opens
  the link. *(Surface detection and cursor placement are Obsidian-API details settled during
  implementation.)*

## Renderer (`src/render.ts`, AB4/AB7)

`renderTeasers(parent, result, ctx)` — `ctx` carries `app`, `sourcePath` and the
`MarkdownPostProcessorContext` (`mdCtx`), the latter only for the error affordance below:
- `result.ok === false` → mount one error element with the message (AD7) and return. The same
  error element is also emitted in place of a single card whose `image` does not resolve (F8).
- **Error affordance (F8):** the error element is clickable (`cursor: pointer`, no keyboard
  target — a developer-facing affordance). On click it opens the block's source via the active
  `MarkdownView`: in **reading view** (`getMode() === 'preview'`) it switches the note to the
  editor (`setState({ …, mode: 'source' })`) — what the reading/editing toggle does; in **live
  preview** (already an editor) it instead places the cursor at the fault and scrolls it into
  view: the block's start line comes from `mdCtx.getSectionInfo(parent)` (with a CodeMirror
  fallback, `editor.cm.posAtDOM` → `doc.lineAt`, because `getSectionInfo` commonly returns
  `null` in live preview), and `ParseResult.line` — when present (YAML syntax error) — offsets
  from there (`start + 1 + line`, the fence line plus the body line); without it the cursor
  lands on the block start. One handler, branched only by the surface's edit state.
- else build the **grid container** (`teaser-card-grid`) and, per card, a card element
  (`<a>` when it has a link, else a non-interactive element — F3): an image layer, the dark
  gradient overlay, and the caption (title + optional text). Image src and per-card contract
  values are set as **CSS custom properties / attributes**, never inline visual styles (AD4).
  Alt text falls back to the title (F7). A linked card wires activation through AB3's
  `openLink` (AD6).

**Why the `<a>` vs. non-link split is not a renderer special-case in violation of AD3:** AD3
is about *one card vs. many* (always a grid of N); the element-tag choice is a single per-card
attribute of the uniform path, not a separate render branch.

## Entry (`src/main.ts`, AB6)

`onload` → `registerMarkdownCodeBlockProcessor("teaser", (src, el, ctx) => renderTeasers(el, parseTeaserBlock(src), { app: this.app, sourcePath: ctx.sourcePath, mdCtx: ctx }))`.
This single registration covers reading view and live preview (AD1/T4).

`onload` also loads the settings (`loadData`, with the defaults) and registers a
`TeaserCardSettingTab` with two controls: the F9 **click-action toggle** — *live-preview click
action: open link (default) / open block for editing* — and a **default-width** text field (the
default width of a single card; same notation as the per-card `width`). The toggle is passed
into the render `ctx` to drive the activation handler; the default width is applied **globally**
as `--teaser-card-width` on `activeDocument.body` (so every card adapts live, no re-render), a
per-card `width` still overriding it on its own card. Changes persist via `saveData`. Besides the
controls, the tab shows a **read-only syntax reference** for the `teaser` block — a header (a
community-plugins store link plus a book-iconed title via `setIcon`) over examples and the
per-card field list (authoring help, not configuration — T3). No other configuration exists
(requirements *Out of scope*). All settings-UI strings are **localized** (EN/DE) via `i18n.ts`,
keyed off Obsidian's UI language (T6).

---

## Styling (`styles.css`, AB5) — the contract

CSS class structure (prefix `teaser-card`, T8), all appearance theme-keyed (T5/D8):

- `.teaser-card-grid` — wrapping layout (D7): `display: flex; flex-wrap: wrap`, fluid gap;
  cards keep their width and wrap to the next row, collapsing to one column when narrower than a
  card. The card width is `var(--teaser-card-width, var(--teaser-card-min))` — the property is
  set globally by the default-width setting (on `activeDocument.body`) or per card, falling back to
  `--teaser-card-min` (15rem) when unset.
- `.teaser-card` — the tile (D1): `aspect-ratio: 4 / 5`, rounded, `overflow: hidden`,
  `isolation: isolate`, hover/focus lift + shadow (D5). Background falls back to a theme tint
  when no image.
- `.teaser-card__img` — the cover image behind the caption (D2), `object-fit: cover`; CSS
  scroll-driven **parallax** + hover zoom (D5/D6), all guarded by
  `@media (prefers-reduced-motion: reduce)` (D8/AD9). Image URL comes from the contract custom
  property set by the renderer (AD4).
- `.teaser-card::after` — the **dark radial gradient** overlay deepening on hover/focus (D3).
- `.teaser-card__cap` / `__title` / `__text` — centred caption (D4): display-styled title,
  smaller constrained text, soft text shadow.
- `.teaser-card-error` — the in-place error notice (F8/AD7), styled with the theme's error
  colour; `cursor: pointer` marks it as click-to-open-source (F8).
- `.teaser-card-help-header` / `-store` / `-title` / `-icon` — the settings-tab syntax-help
  header: a flex row with the store link and the book-iconed title (not card appearance, but
  kept here as the single stylesheet, prefixed per T8).

The class structure deliberately mirrors the website's `.rt-teaser` so the look transfers
1:1; the values live here as the single source (T5).

---

## Build & packaging (T1, T10)

- Standard Obsidian layout: `manifest.json`, bundled `main.js`, `styles.css`; esbuild for the
  bundle, `tsc -noEmit` for type-checking. All commands run **inside the devcontainer** (T10).
- `package.json` is the single version source; `manifest.json` / `versions.json` are generated
  from it (patch-only bumps — see methodology). No runtime deps in the bundle (T2).
