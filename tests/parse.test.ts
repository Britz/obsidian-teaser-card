// Unit tests for the pure parser (AB1). Mirrors the test-plan rows U1–U8; runs with
// `obsidian` aliased to a parseYaml-only stub (U8/T7), no app or DOM loaded.
import { describe, expect, it } from 'vitest';
import { parseTeaserBlock } from '../src/parse';

describe('parseTeaserBlock', () => {
  it('U1 — a single mapping yields one card', () => {
    const result = parseTeaserBlock('title: A');
    expect(result).toEqual({ ok: true, cards: [{ title: 'A' }] });
  });

  it('U2 — a sequence yields N cards, in order', () => {
    const result = parseTeaserBlock('- title: First\n- title: Second');
    expect(result).toEqual({
      ok: true,
      cards: [{ title: 'First' }, { title: 'Second' }],
    });
  });

  it('U3 — a missing title is an error naming the card', () => {
    const result = parseTeaserBlock('text: no title here');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/card 1/i);
  });

  it('U3 — the offending card index is named in a sequence', () => {
    const result = parseTeaserBlock('- title: ok\n- text: oops');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/card 2/i);
  });

  it('U4 — optional fields pass through verbatim as raw strings', () => {
    const body = [
      'title: Über uns',
      'text: Wer wir sind',
      'image: site_photo.png',
      'link: "[[Über uns]]"',
      'alt: Drei Reenactor',
    ].join('\n');
    expect(parseTeaserBlock(body)).toEqual({
      ok: true,
      cards: [
        {
          title: 'Über uns',
          text: 'Wer wir sind',
          image: 'site_photo.png',
          link: '[[Über uns]]',
          alt: 'Drei Reenactor',
        },
      ],
    });
  });

  it('U5 — invalid YAML is a readable error, not a throw', () => {
    const result = parseTeaserBlock('title: [unterminated');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/yaml/i);
  });

  it('U5 — a YAML syntax error reports a body-relative line', () => {
    const result = parseTeaserBlock('title: ok\n  bad: indentation');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/yaml/i);
      expect(typeof result.line).toBe('number');
    }
  });

  it('U5 — a semantic error (missing title) carries no line', () => {
    const result = parseTeaserBlock('text: no title here');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.line).toBeUndefined();
  });

  it('U6 — an empty or blank body is an error', () => {
    expect(parseTeaserBlock('').ok).toBe(false);
    expect(parseTeaserBlock('   \n  ').ok).toBe(false);
  });

  it('U7 — one card and many cards share the same shape', () => {
    const one = parseTeaserBlock('title: Solo');
    const many = parseTeaserBlock('- title: A\n- title: B');
    expect(one.ok && Array.isArray(one.cards)).toBe(true);
    expect(many.ok && Array.isArray(many.cards)).toBe(true);
    if (one.ok) expect(one.cards).toHaveLength(1);
    if (many.ok) expect(many.cards).toHaveLength(2);
  });
});
