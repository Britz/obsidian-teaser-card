# Errors

An invalid block renders an in-place error notice (styled with the theme's error colour) instead
of a card (F8 / AD7) — it never throws or silently disappears.

## Missing required title

Every card needs a `title` (F2). This one has none:

```teaser
text: A card with no title at all.
image: teaser-about.png
```

## Missing title in one of several cards

The error names the offending card index, the rest of the block is still invalid as a whole:

```teaser
- title: Valid
  image: teaser-about.png
- text: This card has no title.
  image: teaser-museum.png
```

## Malformed YAML

A body that is not valid YAML reports the readable parser message:

```teaser
title: "unterminated
text: broken
```

## Empty block

A blank body is an error too:

```teaser
```
