# Width

The optional `width` field sets a card's width, which decides how many fit per row (D7). A
**bare number** is pixels; any other value is a CSS length (`rem`, `%`, …). Cards keep their
width and wrap to the next row.

The default width of a single card is set in the plugin settings (*Default width of a single
card*); a per-card `width` overrides it.

## Full width — `width: 100%`

A single card spans the whole row.

```teaser
title: Full width
text: "width: 100% — the card fills the whole row."
image: teaser-about.png
width: 100%
```

## Stacked full-width cards

Several cards at `width: 100%` each take their own row.

```teaser
- title: First row
  image: teaser-museum.png
  width: 100%
- title: Second row
  image: teaser-events.png
  width: 100%
```

## Narrow cards — many per row

A small width lets several cards share a row; the rest wrap to the next.

```teaser
- title: A
  image: teaser-about.png
  width: 10rem
- title: B
  image: teaser-museum.png
  width: 10rem
- title: C
  image: teaser-events.png
  width: 10rem
- title: D
  image: teaser-shop.png
  width: 10rem
```
