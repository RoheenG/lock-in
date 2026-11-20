import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getLanguagePref, setLanguagePref, type LanguagePref } from '@/lib/preferences';

import en from './locales/en.json';
import frJson from './locales/fr.json';

/**
 * All user-facing text lives in ./locales/*.json — never hardcode strings in components.
 * fr.json must have exactly the same keys as en.json (this line fails to compile otherwise).
 */
const fr: typeof en = frJson;

export const resources = { en: { translation: en }, fr: { translation: fr } } as const;
export const LANGUAGES = ['en', 'fr'] as const satisfies readonly LanguagePref[];

const deviceLanguage = getLocales()[0]?.languageCode ?? 'en';
const startLanguage: LanguagePref = getLanguagePref() ?? (deviceLanguage === 'fr' ? 'fr' : 'en');

void i18n.use(initReactI18next).init({
  resources,
  lng: startLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
});

/** Settings → App → Language. Switches live and is remembered on this device. */
export function setAppLanguage(language: LanguagePref): void {
  setLanguagePref(language);
  void i18n.changeLanguage(language);
}

export default i18n;
