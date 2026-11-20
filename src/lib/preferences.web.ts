/* Web version of preferences.ts: localStorage (synchronous). Same API. */
export type AppearancePref = 'system' | 'light' | 'dark';
export type LanguagePref = 'en' | 'fr';

const KEYS = { appearance: 'pref.appearance', language: 'pref.language' } as const;

function read(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Private mode / blocked storage: defaults still work.
  }
}

export function getAppearancePref(): AppearancePref {
  const v = read(KEYS.appearance);
  return v === 'light' || v === 'dark' ? v : 'system';
}
export function setAppearancePref(value: AppearancePref): void {
  write(KEYS.appearance, value);
}

export function getLanguagePref(): LanguagePref | null {
  const v = read(KEYS.language);
  return v === 'en' || v === 'fr' ? v : null;
}
export function setLanguagePref(value: LanguagePref): void {
  write(KEYS.language, value);
}
