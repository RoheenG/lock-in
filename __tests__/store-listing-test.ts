import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * docs/STORE_LISTING.md: every ```text block under a "#### … (max N)" heading must fit the store's
 * limit (App Store / Play reject longer text). Character count = what the stores count.
 */
const doc = readFileSync(join(__dirname, '..', 'docs', 'STORE_LISTING.md'), 'utf8');
const fields = [...doc.matchAll(/^#### (.+?) \(max (\d+)\)\s*\n(?:[\s\S]*?)```text\n([\s\S]*?)\n```/gm)].map((m) => ({
  name: m[1]!,
  max: Number(m[2]),
  text: m[3]!,
}));

describe('store listing limits', () => {
  it('finds every limited field (EN + FR)', () => {
    expect(fields.length).toBe(14); // 7 per language
  });
  it.each(fields.map((f) => [f.name, f.max, f.text] as const))('%s fits in %i characters', (_name, max, text) => {
    expect([...text].length).toBeLessThanOrEqual(max);
    expect(text.trim().length).toBeGreaterThan(0);
  });
  it('keywords: commas without spaces, no trademarked school names', () => {
    for (const f of fields.filter((x) => /keywords|mots-clés/i.test(x.name))) {
      expect(f.text).not.toMatch(/, /);
      expect(f.text.toLowerCase()).not.toMatch(/uottawa|ottawa/);
    }
  });
});
