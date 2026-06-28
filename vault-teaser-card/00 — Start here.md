# Teaser Card — Example vault

A self-contained Obsidian vault that demonstrates **every** Teaser Card feature on synthetic,
committable images (no third-party content). Open this folder as a vault with the plugin enabled,
then open any page below in **Live Preview** or **Reading view** — the fenced ` ```teaser ` blocks
render as image-filled, clickable cards.

A teaser card is authored as a fenced **`teaser`** code block whose body is **YAML** (the same
format you already know from frontmatter). A single mapping renders **one** card; a YAML
**sequence** renders a responsive **grid** of cards — the only difference is mapping-vs-list.

```teaser
title: Single card
text: See every field on one card.
image: teaser-about.png
link: "[[01 — Single card#Full card — every field]]"
alt: Blue gradient placeholder tile
```

## The pages

- [[01 — Single card]] — one card from a YAML mapping; the required `title` and the optional fields.
- [[02 — Multiple cards (grid)]] — a YAML sequence becomes a responsive card grid (F5).
- [[03 — Images & links]] — `image` / `link` as wikilink, bare attachment path, or external URL (F3/F4).
- [[04 — Errors]] — what an invalid block shows in place (F8/AD7).
- [[05 — Width]] — the per-card `width` field and full-width cards (`width: 100%`), plus the *Default card width* setting (D7).

## Fields (per card)

| Field   | Required | Meaning |
| ------- | -------- | ------- |
| `title` | **yes**  | The card heading (also the alt-text fallback, F7). |
| `text`  | no       | A short line under the title. |
| `image` | no       | Background image — wikilink, attachment path/name, or external URL. |
| `link`  | no       | Click target — internal `[[wikilink]]` or external URL. With no link the card is non-interactive (F3). |
| `alt`   | no       | Image alt text; falls back to `title`. |

## What's in this vault

- `images/` — synthetic 4:5 gradient tiles (`teaser-about.png`, `teaser-museum.png`,
  `teaser-events.png`, `teaser-shop.png`). Regenerate the richer ImageMagick versions with
  `scripts/generate-samples.sh`.
- The `link:` wikilinks point to this vault's own pages ([[01 — Single card]],
  [[02 — Multiple cards (grid)]], [[03 — Images & links]], [[04 — Errors]]), so every card
  resolves to an existing note.

> The plugin follows Obsidian's central **Use [[Wikilinks]]** setting and its locale — it adds no
> language or link-format setting of its own. This vault has wikilinks enabled (`useMarkdownLinks: false`).

> **Note:** the plugin shipped in this vault is currently a **dev-bridge stub** (it only runs the
> CDP relay for debugging — see `scripts/obsidian-dev.command`). The ` ```teaser ` blocks below
> therefore render as plain code until you build the real plugin with `npm run dev`, which replaces
> the stub. The blocks already show the final authoring syntax.
