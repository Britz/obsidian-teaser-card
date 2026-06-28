# Images & links

Both `image` and `link` accept a **vault reference** (a `[[wikilink]]` or a bare attachment
path/name) **or an external URL** — the resolver decides which (F3/F4, AB3).

## Image as a bare attachment path

```teaser
title: Bare attachment path
text: image as a plain file name from images/.
image: teaser-shop.png
link: "[[04 — Errors]]"
width: 100
```

## Image as a wikilink

```teaser
title: Wikilink image
text: image as a [[…]] embed reference.
image: "[[teaser-events.png]]"
link: "[[03 — Images & links#Internal link, default image]]"
```

## External image URL + external link

The image is loaded from the web; the click opens the URL externally.

```teaser
title: External source
text: image and link as an https URL.
image: https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/480px-Cat03.jpg
link: https://obsidian.md
alt: Sample image from the web
```

## Internal link, default image

A wikilink target opens like any other internal link (modifier-click semantics carry through, AD6).

```teaser
title: Internal link only
image: teaser-museum.png
link: "[[02 — Multiple cards (grid)#Per-card width]]"
```
