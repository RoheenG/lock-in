import Storage from 'expo-sqlite/kv-store';

/*
 * Device preferences that must be readable SYNCHRONOUSLY at startup (before the first screen
 * is styled): appearance and language. Per device, not per account. Web: preferences.web.ts.
 */
export type AppearancePref = 'system' | 'light' | 'dark';
export type LanguagePref = 'en' | 'fr';

const KEYS = { appearance: 'pref.appearance', language: 'pref.language' } as const;

function read(key: string): string | null {
  try {
    return Storage.getItemSync(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    Storage.setItemSync(key, value);
  } catch {
    // Preferences are a convenience; the app works with defaults.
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
