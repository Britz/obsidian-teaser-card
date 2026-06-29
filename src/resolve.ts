// AB3 — Resource resolver (glue). Wraps the Obsidian API to turn an image
// reference into a display URL and a link reference into native navigation,
// honouring vault resolution and the central "Use [[Wikilinks]]" setting
// (AD5/AD6/T6). This is the only resource-side seam onto the framework.
import { App, Keymap } from 'obsidian';

/**
 * Resolve an image reference to a URL usable as a CSS background, or `null` when a
 * vault reference does not resolve (so the card can show the error affordance, F8).
 * External URLs pass through unchanged (F4/AD5).
 */
export function resolveImage(app: App, src: string, sourcePath: string): string | null {
  const ref = linkpath(src);
  if (isExternal(ref)) return ref;

  const file = app.metadataCache.getFirstLinkpathDest(ref, sourcePath);
  return file ? app.vault.getResourcePath(file) : null;
}

/**
 * Open a card's link the way Obsidian opens the same link elsewhere (AD6/F3):
 * an internal link via `openLinkText` (modifier-click → new pane/tab), an
 * external URL in the system browser.
 */
export function openLink(app: App, link: string, sourcePath: string, ev: MouseEvent): void {
  const ref = linkpath(link);
  if (isExternal(ref)) {
    window.open(ref, '_blank');
    return;
  }
  void app.workspace.openLinkText(ref, sourcePath, Keymap.isModEvent(ev));
}

/** A reference is external when it carries a scheme (`https://…`) or is a data URL. */
function isExternal(ref: string): boolean {
  return /:\/\//.test(ref) || /^data:/i.test(ref);
}

/**
 * Reduce a reference to the bare linkpath Obsidian resolves: unwrap a wikilink
 * (`[[Target|alias]]`, `![[Image.png]]`) or a Markdown link (`[label](target)`);
 * a plain path/URL is returned as-is.
 */
function linkpath(raw: string): string {
  const ref = raw.trim();

  const wiki = ref.match(/^!?\[\[([^\]]+)\]\]$/);
  if (wiki) return wiki[1].split('|')[0].trim();

  const md = ref.match(/^\[[^\]]*\]\(([^)]+)\)$/);
  if (md) return md[1].trim();

  return ref;
}
