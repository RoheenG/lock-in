// English/French stay in sync, and crash reports never carry emails or ids.
import { describe, expect, it } from '@jest/globals';

import en from '@/i18n/locales/en.json';
import fr from '@/i18n/locales/fr.json';
import { redactEmails, redactIds } from '@/lib/sentry';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((out, [k, v]) => {
    if (typeof v === 'string') out[prefix + k] = v;
    else Object.assign(out, flatten(v, `${prefix}${k}.`));
    return out;
  }, {});
}

// French has extra plural forms (e.g. _many); compare keys without the plural suffix.
const base = (key: string) => key.replace(/_(zero|one|two|few|many|other)$/, '');
const vars = (text: string) => [...text.matchAll(/{{\s*(\w+)\s*}}/g)].map((m) => m[1]).sort();

describe('translations', () => {
  const enFlat = flatten(en as Tree);
  const frFlat = flatten(fr as Tree);
  const enKeys = new Set(Object.keys(enFlat).map(base));
  const frKeys = new Set(Object.keys(frFlat).map(base));

  it('every English text has a French version', () => {
    expect([...enKeys].filter((k) => !frKeys.has(k))).toEqual([]);
  });
  it('French has no leftover keys that English removed', () => {
    expect([...frKeys].filter((k) => !enKeys.has(k))).toEqual([]);
  });
  it('no text is empty', () => {
    const empty = [...Object.entries(enFlat), ...Object.entries(frFlat)].filter(([, v]) => v.trim() === '');
    expect(empty.map(([k]) => k)).toEqual([]);
  });
  it('French uses the same {{placeholders}} as English (no missing names/counts)', () => {
    const mismatched = Object.keys(enFlat)
      .filter((k) => k in frFlat)
      .filter((k) => vars(enFlat[k]!).join() !== vars(frFlat[k]!).join());
    expect(mismatched).toEqual([]);
  });
});

describe('privacy policy says the same thing in both languages', () => {
  // Every service named in the English "Services we use" must be named in French too
  // (French once missed Sentry while English had it).
  const services = ['Supabase', 'Resend', 'Sentry', 'Expo', 'Firebase', 'Google Maps'];
  it('names the same third-party services', () => {
    const enText = (en as { legalDocs: { privacy: { providers: { body: string } } } }).legalDocs.privacy.providers.body;
    const frText = (fr as { legalDocs: { privacy: { providers: { body: string } } } }).legalDocs.privacy.providers.body;
    const missing = services.filter((s) => enText.includes(s) && !frText.includes(s));
    expect(missing).toEqual([]);
    expect(services.filter((s) => !enText.includes(s))).toEqual([]);
  });
});

describe('crash report redaction', () => {
  it('replaces ids in screen paths', () => {
    expect(redactIds('/profile/d0000000-0000-4000-8000-00000000000a')).toBe('/profile/[id]');
    expect(redactIds('/lock-in')).toBe('/lock-in');
  });
  it('replaces emails in error messages', () => {
    expect(redactEmails('could not sign in ana.dev@uottawa.ca today')).toBe('could not sign in [email] today');
    expect(redactEmails('no email here')).toBe('no email here');
  });
});
