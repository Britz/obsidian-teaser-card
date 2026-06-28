# Requirements — Teaser Card

The **highest-level** artifact: *what* the plugin does, *how it looks and feels*, and the
*guardrails* for building it — stated independently of how the code achieves them. Split into
**Functional (F)**, **Design (D)** and **Technical (T)** requirements (see
[methodology.md](methodology.md) for the altitude rules). Architecture, plans and code derive
**from** this document; they never overrule it.

> [!info] Origin
> The plugin provides an Obsidian rendering of the **teaser card** used on the Ratatöskr
> website's landing page (`.rt-teaser` — an image-filled, clickable card with a title and a
> line of text). Its authoring model follows the **Markdown Media Card** plugin
> (`zhouhua/obsidian-markdown-media-card`): a card is declared inside a fenced code block and
> rendered in place. These two are *input*, not the spec — every statement below stands on its
> own.

---

## Functional requirements (what it does)

- **F1 — Card from a fenced block.** A teaser card is authored inside a fenced code block
  whose info string identifies it as a teaser card. The block's body declares the card's
  content; the plugin replaces the block with the rendered card.
- **F2 — Card content.** A card carries: a **background image**, a **title**, and an optional
  line of **descriptive text**, **alt text** for the image, a **target url** for the link, and **class** to specify custom CSS classes that should be added to the resulting card. The title is the only mandatory content field; image and text
  are optional and the card renders sensibly when either is absent.
- **F3 — The card is a link.** The whole card is a single click target wrapping an
  **internal note** (an Obsidian link / wikilink) **or an external URL**. Activating the card
  opens that target the same way Obsidian opens the corresponding link elsewhere (native link
  behaviour). In live preview the click action is configurable (see F9); reading view always
  opens the link. A card without a target is still valid and renders as a non-interactive card.
- **F4 — Image source.** The background image may be a **vault resource** (an attachment in
  the vault) **or an external URL**. Vault images are resolved the same way Obsidian resolves
  an embedded image elsewhere.
- **F5 — Multiple cards, one grid.** One block may declare **several cards**; they render as a
  **responsive grid**. A block declaring a single card renders that one card.
- **F6 — Both render surfaces.** Cards render identically in **reading view** and in **live
  preview** (Editing view). Editing the source updates the rendered card.
- **F7 — Accessible image.** The image carries alternative text. When not given explicitly,
  the title serves as the accessible label of the card.
- **F8 — Graceful failure.** A malformed block (invalid body, missing mandatory title,
  unresolvable image) renders a **readable, in-place notice** instead of breaking the note or
  failing silently — enough for the author to locate and fix the problem. **Clicking the
  notice opens the note's source** so the offending block can be corrected directly, without
  reaching for the reading/editing toggle.
- **F9 — Configurable click action in live preview.** A global plugin setting selects what
  clicking a card does in **live preview (Editing view)**: *open the link* (native behaviour,
  the **default**) or *open the block for editing* (place the cursor in the block's source).
  The setting does not affect reading view (which always opens the link) and never changes a
  card's definition (T3) — it is a plugin-wide preference, not per-card state.

---

## Design requirements (how it looks and feels)

The visual target is the website `.rt-teaser`. Concrete metrics below are the **intended
appearance**; exact values are a rendering-contract concern (Architecture/Implementation), but
the *look* they produce is required here.

- **D1 — Portrait, framed card.** Each card is a **portrait tile** (≈ 4 / 5 aspect ratio) with
  **rounded corners**, clipping its content. Cards sit on the note like a block element with
  breathing room around the grid.
- **D2 — Image as full-bleed background.** The image **covers** the whole tile (cropped to
  fill, never distorted) and sits **behind** the text — it is the card's backdrop, not an
  inline image.
- **D3 — Legibility gradient.** A **dark radial gradient** overlays the image so the text
  stays readable over any photo; the text additionally carries a soft shadow. The overlay
  **deepens on hover/focus**.
- **D4 — Caption.** Title and text are **centred**, stacked, inset from the edges. The
  **title** uses a prominent display style; the **text** is smaller, lighter, constrained to a
  comfortable measure so it never runs edge to edge.
- **D5 — Hover / focus affordance.** On hover or keyboard focus the card **lifts** (subtle
  upward translate + shadow) and the background image **zooms slightly**. The whole card shows
  it is interactive (pointer cursor) when it has a link.
- **D6 — Parallax on scroll.** As a card scrolls through the viewport its background image
  drifts vertically (**parallax**), giving depth. This is decorative.
- **D7 — Wrapping layout.** Cards flow left-to-right and **wrap to the next row** when the
  current row is full. Each card has a **width** — a shared default, overridable **per card**
  via the `width` field — which determines how many fit per row; on a viewport narrower than a
  single card the layout collapses to **one column**. Consistent gaps throughout.
- **D8 — Reduced motion & theming.** All motion (parallax, zoom, lift) is **disabled** when
  the user prefers reduced motion. Colours derive from the **active Obsidian theme** so cards
  fit light and dark themes without per-card configuration.

---

## Technical requirements (how it must be built)

- **T1 — Obsidian community plugin.** A standard Obsidian plugin (`manifest.json`,
  `main.js`, `styles.css`), built to the community-plugin guidelines and submittable to the
  community directory.
- **T2 — No runtime dependencies.** The shipped bundle pulls in **no third-party runtime
  libraries**; it uses only the Obsidian API and platform (JS/HTML/CSS). Build-time dev
  dependencies are unrestricted.
- **T3 — Single source for a card: the fenced block.** A card's entire definition lives in
  the **body of its fenced code block** — there is no companion frontmatter, sidecar file or
  hidden state. The block is self-contained and portable with the note.
- **T4 — One render path.** Reading view and live preview are served by **one** rendering
  implementation, not two parallel ones (DRY; see methodology *elegance*). Any surface-specific
  glue is the documented exception, not a second renderer.
- **T5 — Styling via CSS, theme-driven.** Appearance is expressed in `styles.css` using the
  **theme's CSS custom properties** as the contract; no colours hard-coded against a single
  theme, and the stylesheet is the single source for the card's look. Snippet authors can
  override via documented custom properties / classes.
- **T6 — Obsidian conventions honoured.** Internal links and vault image resolution go through
  Obsidian's own mechanisms and follow its central **"Use [[Wikilinks]]"** setting and locale;
  the plugin adds **no** link-format or language setting of its own.
- **T7 — Pure parsing, testable in isolation.** The logic that turns a block body into the
  card model is **pure** (framework-free) so it can be unit-tested without Obsidian.
- **T8 — Naming / prefix convention.** A consistent plugin-specific prefix is used for CSS
  classes and DOM-facing identifiers to avoid collisions with the theme and other plugins.
- **T9 — Linters kept as shipped.** The ESLint / community-review configuration is kept
  **exactly as shipped**; the plugin must pass the community-plugin lint gate. No rules are
  added or relaxed to make code pass.
- **T10 — Containerized toolchain.** Build, test, lint and any scripts run **inside the
  devcontainer**, never on the host (see the project's `CLAUDE.md` / dev README).

---

## Out of scope (for now)

Recorded so they are deliberate omissions, not oversights — each is a candidate `Feature N`
in [issues.md](issues.md) if later wanted:

- A general settings tab / global configuration **beyond the live-preview click-action toggle
  (F9) and the default-card-width setting** — cards themselves stay self-contained (T3).
- A visual / WYSIWYG card editor or insertion command.
- Video or audio media (this is a *teaser* card — a still image backdrop; cf. Markdown Media
  Card's broader media scope).
- Per-card bespoke colour themes beyond the documented custom-property overrides (D8/T5).
