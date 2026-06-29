// AB1 — Block parser (pure). Text body → card model (or structured error).
// `parseYaml` is the one Obsidian import here, and it is a pure text→data utility:
// the parser stays effectively framework-free and is unit-tested by stubbing that
// single import (T7/U8). No app or DOM dependency is pulled in.
import { parseYaml } from 'obsidian';
import type { ParseResult, TeaserCard } from './types';

const OPTIONAL_FIELDS = ['text', 'image', 'link', 'alt', 'class', 'width'] as const;

/**
 * Turn a `teaser` block body into a {@link ParseResult} (AD2). A single YAML
 * mapping yields one card, a YAML sequence yields N cards — both collapse to the
 * same `cards: TeaserCard[]` shape (AD3). Never throws (AD7).
 */
export function parseTeaserBlock(body: string): ParseResult {
  if (body.trim() === '') {
    return { ok: false, error: 'Empty teaser block — a card needs at least a title.' };
  }

  let data: unknown;
  try {
    data = parseYaml(body);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    const error = `Could not parse the teaser block (YAML): ${message}`;
    // A YAML syntax error carries the fault's body line, so the renderer can jump
    // the cursor straight to it (F8); semantic errors below omit it (block start).
    const line = yamlErrorLine(e);
    return line === undefined ? { ok: false, error } : { ok: false, error, line };
  }

  if (data == null) {
    return { ok: false, error: 'Empty teaser block — a card needs at least a title.' };
  }

  // Normalize to a list: a sequence stays a list, a single mapping becomes one
  // entry. Many-vs-one falls out of the YAML shape — no extra syntax (AD3/F5).
  const entries: unknown[] = Array.isArray(data) ? data : [data];
  if (entries.length === 0) {
    return { ok: false, error: 'Empty teaser block — a card needs at least a title.' };
  }

  const cards: TeaserCard[] = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry == null || typeof entry !== 'object' || Array.isArray(entry)) {
      return { ok: false, error: `Card ${i + 1} is not a key/value mapping.` };
    }

    const record = entry as Record<string, unknown>;
    const title = asText(record.title);
    if (title.trim() === '') {
      return { ok: false, error: `Card ${i + 1} is missing a title (the title is required).` };
    }

    // Copy the optional fields through verbatim as raw strings — no resolution
    // here (AD2). An absent field stays absent so the card renders sensibly (F2).
    const card: TeaserCard = { title };
    for (const field of OPTIONAL_FIELDS) {
      const value = record[field];
      if (value != null) card[field] = asText(value);
    }
    cards.push(card);
  }

  return { ok: true, cards };
}

/** Coerce a scalar YAML value to its text; `null`/`undefined` become an empty string. */
function asText(value: unknown): string {
  return value == null ? '' : String(value);
}

/**
 * The body-relative (0-based) line of a YAML parse error, or `undefined`. Prefers
 * the exception's structured `mark.line` (js-yaml, already 0-based); falls back to
 * the `line N` in the message (1-based there, so adjusted).
 */
function yamlErrorLine(e: unknown): number | undefined {
  const mark = (e as { mark?: { line?: unknown } }).mark;
  if (mark && typeof mark.line === 'number') return mark.line;

  const message = e instanceof Error ? e.message : String(e);
  const match = message.match(/line (\d+)/i);
  if (match) {
    const n = Number(match[1]);
    if (Number.isFinite(n) && n > 0) return n - 1;
  }
  return undefined;
}
