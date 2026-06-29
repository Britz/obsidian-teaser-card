// AB4 — Card renderer. Card model (or error) → DOM under a container. Stateless.
// Emits a fixed DOM + class structure and the CSS-custom-property contract (AD4):
// it sets *data* (the resolved image URL, the link target, alt), never visual
// style values — appearance lives entirely in styles.css (AB5/T5).
import { App, MarkdownPostProcessorContext, MarkdownView } from 'obsidian';
import type { ParseResult, TeaserCard, TeaserSettings } from './types';
import { openLink, resolveImage } from './resolve';

export interface RenderContext {
  app: App;
  sourcePath: string;
  // The post-processor context, used by the error affordance (F8) and the F9 edit
  // action — its `getSectionInfo` locates the block's source line in live preview.
  mdCtx: MarkdownPostProcessorContext;
  // Plugin settings; the live-preview click action (F9) is read at click time.
  settings: TeaserSettings;
}

/**
 * Render a parse result into `parent`. On error, one in-place notice (AD7/F8);
 * otherwise the grid container holding one element per card (AD3) — a single card
 * is just N = 1.
 */
export function renderTeasers(parent: HTMLElement, result: ParseResult, ctx: RenderContext): void {
  parent.empty();

  // Clicking any error notice opens the block's source so it can be fixed (F8).
  // `parent` is the block element `getSectionInfo` needs, so capture it once here;
  // a body-relative line (YAML syntax errors) jumps straight to the fault.
  const openSource = (bodyLine?: number) => activateSource(ctx, parent, bodyLine);

  if (!result.ok) {
    renderError(parent, result.error, () => openSource(result.line));
    return;
  }

  const grid = parent.createDiv({ cls: 'teaser-card-grid' });
  // The default width (D7) is applied globally by the plugin as `--teaser-card-width`
  // on document.body, so every card adapts; only a per-card `width` is set here, below.
  for (const card of result.cards) {
    renderCard(grid, card, ctx, openSource);
  }
}

// A width value as CSS (D7): a bare number is taken as pixels, any other value passes
// through as a CSS length (`rem`, `%`, …). Shared by the per-card `width` (renderer) and
// the global default width (plugin entry).
export function cssWidth(value: string): string {
  const v = value.trim();
  return /^\d+(\.\d+)?$/.test(v) ? `${v}px` : v;
}

function renderError(container: HTMLElement, message: string, onActivate: () => void): void {
  // Click-only affordance (a developer-facing notice, no keyboard target).
  container.createDiv({ cls: 'teaser-card-error', text: message }).addEventListener('click', onActivate);
}

// CodeMirror's editor exposes a DOM→document-position map; used as a fallback when
// the post-processor section info is unavailable (live preview). Minimal structural
// type so no `@codemirror/*` import (kept external, T2) or `any` is needed.
interface CmView {
  posAtDOM(node: Node): number;
  state: { doc: { lineAt(pos: number): { number: number } } };
}

// Open the source of the teaser block for editing (F8). In reading view there is
// no editor, so switch the note into the editor (what the reading/editing toggle
// does); in live preview, already an editor, jump the cursor to the block instead.
function activateSource(ctx: RenderContext, blockEl: HTMLElement, bodyLine?: number): void {
  const view = ctx.app.workspace.getActiveViewOfType(MarkdownView);
  if (!view) return;

  if (view.getMode() === 'preview') {
    void view.setState({ ...view.getState(), mode: 'source' }, { history: false });
    return;
  }

  const start = blockLine(ctx, view, blockEl);
  if (start === null) return;
  // `start` is the fence line; the body begins on the next line, so a body-relative
  // fault line offsets from there. No line → land on the block start (F8).
  const line = bodyLine === undefined ? start : start + 1 + bodyLine;
  const pos = { line, ch: 0 };
  view.editor.setCursor(pos);
  view.editor.scrollIntoView({ from: pos, to: pos }, true);
  view.editor.focus();
}

// The block's first source line. `getSectionInfo` is reliable in reading view but
// commonly returns null in live preview, so fall back to mapping the rendered
// widget's DOM node back to a document line via CodeMirror.
function blockLine(ctx: RenderContext, view: MarkdownView, blockEl: HTMLElement): number | null {
  const info = ctx.mdCtx.getSectionInfo(blockEl);
  if (info) return info.lineStart;

  const cm = (view.editor as unknown as { cm?: CmView }).cm;
  if (!cm) return null;
  try {
    // CodeMirror lines are 1-based; the editor API is 0-based.
    return cm.state.doc.lineAt(cm.posAtDOM(blockEl)).number - 1;
  } catch {
    return null;
  }
}

// True when the active note is in an editor (live preview / source mode), where the
// F9 setting may divert a card click to the block source; reading view ('preview')
// always opens the link.
function inLivePreview(ctx: RenderContext): boolean {
  return ctx.app.workspace.getActiveViewOfType(MarkdownView)?.getMode() === 'source';
}

function renderCard(grid: HTMLElement, card: TeaserCard, ctx: RenderContext, openSource: () => void): void {
  // A specified-but-unresolvable image is a fixable mistake, not a silent blank:
  // surface it in place so the author can locate it (F8). An absent image is fine.
  let imageUrl: string | null = null;
  if (card.image) {
    imageUrl = resolveImage(ctx.app, card.image, ctx.sourcePath);
    if (imageUrl === null) {
      renderError(grid, `Teaser image not found: ${card.image}`, openSource);
      return;
    }
  }

  // The element tag is the only per-card variation of the uniform path (AD3):
  // an <a> when the card links somewhere, an inert <div> otherwise (F3/I5).
  const link = card.link;
  const el = grid.createEl(link ? 'a' : 'div', { cls: 'teaser-card' });
  // Optional author styling hook (T5): attach the author's class(es) next to the
  // structural ones, so snippets can target this card. Author-supplied data, not a
  // plugin name (T8); we only attach it, applying no visual values (AD4).
  if (card.class) {
    for (const cls of card.class.split(/\s+/)) {
      if (cls) el.classList.add(cls);
    }
  }
  // Optional per-card width (D7): fed into the contract property styles.css applies to
  // the flex basis, not a direct width value (AD4). Overrides the block default.
  if (card.width) {
    el.style.setProperty('--teaser-card-width', cssWidth(card.width));
  }
  // Alt text is the image's accessible label; it falls back to the title (F7/I6).
  el.setAttribute('aria-label', card.alt ?? card.title);

  if (imageUrl) {
    const img = el.createDiv({ cls: 'teaser-card__img' });
    img.setAttribute('aria-hidden', 'true');
    // The resolved URL is passed as the contract custom property, not as an
    // inline background — styles.css consumes it (AD4/I9).
    img.style.setProperty('--teaser-card-image', `url("${imageUrl}")`);
  }

  const caption = el.createDiv({ cls: 'teaser-card__cap' });
  caption.createDiv({ cls: 'teaser-card__title', text: card.title });
  if (card.text) {
    caption.createDiv({ cls: 'teaser-card__text', text: card.text });
  }

  if (link) {
    const anchor = el as HTMLAnchorElement;
    // A real href gives the native link affordances (hover preview, status bar);
    // navigation is routed through Obsidian to honour modifier-clicks (AD6).
    anchor.setAttribute('href', link);
    anchor.addEventListener('click', (ev) => {
      ev.preventDefault();
      // F9: in live preview the configured action may open the block source for
      // editing instead of the link; otherwise (and always in reading view) open
      // the link natively (AD6).
      if (ctx.settings.livePreviewClick === 'edit' && inLivePreview(ctx)) {
        openSource();
      } else {
        openLink(ctx.app, link, ctx.sourcePath, ev);
      }
    });
  }
}
