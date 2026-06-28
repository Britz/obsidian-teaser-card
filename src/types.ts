// AB2 — Card model. Plain data shapes passed from parser to renderer; no logic.
// Imports nothing from `obsidian` so the pure layer stays framework-free (T7/AD8).

/**
 * One teaser card. `image` and `link` are kept as the **raw reference string**
 * (wikilink, bare attachment path/name, or external URL); resolution happens later
 * in the resolver (AB3), not at parse time, to keep the parser pure (AD2/AD8).
 */
export interface TeaserCard {
  title: string;
  text?: string;
  image?: string;
  link?: string;
  alt?: string;
  /**
   * Optional author styling hook (T5): space-separated CSS class names added to the
   * card element alongside the structural `teaser-card` classes. Author-supplied data,
   * not a plugin-generated name (T8); the renderer only attaches it (AD4).
   */
  class?: string;
  /**
   * Optional per-card width (D7). A bare number is read as `px`, any other value is
   * a CSS length (`%`, `rem`, …). Fed into the `--teaser-card-width` contract property
   * (AD4), never a direct `width:` value; absent, the shared default width applies.
   */
  width?: string;
}

/**
 * Result of parsing a block body. Discriminated on `ok`: on success a list of
 * cards (always N ≥ 1 — AD3 uniform path); on failure a human-readable message
 * the renderer shows in place (AD7/F8). `line` is the **body-relative** (0-based)
 * line of the fault when the parser knows it (a YAML syntax error); absent for
 * semantic errors (e.g. a missing title), where the renderer falls back to the
 * block start (F8).
 */
export type ParseResult =
  | { ok: true; cards: TeaserCard[] }
  | { ok: false; error: string; line?: number };

/**
 * Plugin-wide settings — preferences, never part of a card's definition (T3).
 * - `livePreviewClick` (F9): what clicking a card does in live preview — `'link'`
 *   opens it natively (default, AD6), `'edit'` jumps the cursor to the block's source.
 *   Reading view always opens the link.
 * - `defaultWidth` (D7): the default width each card uses, same notation as the per-card
 *   `width` (bare number → `px`, else a CSS length; empty → the stylesheet default). A
 *   per-card `width` still overrides it.
 */
export interface TeaserSettings {
  livePreviewClick: 'link' | 'edit';
  defaultWidth: string;
}
