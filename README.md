# Obsidian Teaser Card

Erste, einfache Implementierung eines Obsidian-Plugins, das aus einem fenced code block `teaser` eine klickbare Bild-Teaser-Karte rendert.

Beispiel-Nutzung im Markdown:

```teaser
image: https://example.com/image.jpg
link: https://example.com/page
title: Überschrift der Karte
text: Kurzer Beschreibungstext
```

oder minimal:

```teaser
Überschrift der Karte
Kurzer Beschreibungstext
```

Build:

```bash
npm install
npm run build
```

Hinweis: Dies ist eine initiale Implementierung; das Plugin unterstützt noch keine Auflösung von Obsidian-internen `![[Attachment.png]]`-Links.
