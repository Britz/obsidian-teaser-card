# Multiple cards (grid)

When the block body is a YAML **sequence**, each entry is one card and they render as a responsive
grid — `repeat(auto-fit, minmax(min(100%, 15rem), 1fr))`, collapsing to a single column on narrow
viewports (D7). The single-vs-many distinction (F5) is just mapping-vs-list — no extra syntax.

```teaser
- title: Single card
  text: One card from a YAML mapping.
  image: teaser-about.png
  link: "[[01 — Single card]]"
- title: Per-card width
  text: Override the width on a single card.
  image: teaser-museum.png
  link: "[[02 — Multiple cards (grid)#Per-card width]]"
- title: Images & links
  text: Images and links from several sources.
  image: teaser-events.png
  link: "[[03 — Images & links]]"
- title: Malformed YAML
  text: See the parser error in place.
  image: teaser-shop.png
  link: "[[04 — Errors#Malformed YAML]]"
```

## Mixed cards in one grid

Cards in a grid need not be uniform — some with text, some without, some without a link.

```teaser
- title: With text & link
  text: A complete card.
  image: teaser-about.png
  link: "[[01 — Single card]]"
- title: Without text
  image: teaser-museum.png
  link: "[[02 — Multiple cards (grid)#Mixed cards in one grid]]"
- title: Without link
  text: Not clickable.
  image: teaser-events.png
```

## Per-card width

The optional `width` field overrides the shared card width — a **bare number** is read as
pixels, any other value is a **CSS length** (`rem`, `%`, …). It feeds the `--teaser-card-width`
contract property, so it controls how wide the card is and thus how many fit per row.

Three width notations side by side — a bare number (px), a `rem` length and a percentage:

```teaser
- title: Narrow — 200
  text: width as a bare number → 200px.
  image: teaser-about.png
  width: 200
- title: Medium — 24rem
  text: width as a CSS length.
  image: teaser-museum.png
  width: 24rem
- title: Half row — 50%
  text: width relative to the available space.
  image: teaser-events.png
  width: 50%
```

A single card can be widened past the default too:

```teaser
title: Wide single card
text: width overrides the default width for one card too.
image: teaser-shop.png
width: 32rem
```
