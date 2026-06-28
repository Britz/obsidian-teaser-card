# Single card

A single teaser is a YAML **mapping**. Only `title` is required (F2); everything else is optional.

## Full card — every field

```teaser
title: Start here
text: Jump to the page overview.
image: teaser-about.png
link: "[[00 — Start here#The pages]]"
alt: Blue gradient placeholder tile
```

## Minimal card — title only

With no `image`, the tile falls back to a theme tint; with no `link`, it is non-interactive (F3).

```teaser
title: Title only
```

## Title + text, no link

```teaser
title: Title and text
text: A short line under the title, no link.
image: teaser-museum.png
```
