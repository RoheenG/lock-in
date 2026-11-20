import { DevSettings, Platform } from 'react-native';

import { setAppearancePref, type AppearancePref } from '@/lib/preferences';

/**
 * Saves Light / Dark / System and reloads so every screen is styled again (the palette is picked
 * at startup: src/theme/tokens.ts). Returns false when this build can't reload itself — then the
 * user closes and reopens the app.
 */
export function applyAppearance(pref: AppearancePref): boolean {
  setAppearancePref(pref);
  if (Platform.OS === 'web') {
    globalThis.location?.reload();
    return true;
  }
  if (__DEV__) {
    DevSettings.reload();
    return true;
  }
  return false;
}
