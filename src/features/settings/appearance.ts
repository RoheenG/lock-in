import { reloadAppAsync } from 'expo';
import { Platform } from 'react-native';

import { config } from '@/lib/config';
import { setAppearancePref, type AppearancePref } from '@/lib/preferences';

let pendingReload: ReturnType<typeof setTimeout> | null = null;

/**
 * Saves Light / Dark / System and reloads so every screen is styled again (the palette is picked
 * at startup: src/theme/tokens.ts).
 *
 * The reload is deferred: reloading synchronously inside the tap handler (while React is still
 * committing that tap's state update) crashed the app on the switch (ISSUES P2). Rapid taps
 * collapse into one reload with the last choice. `reloadAppAsync` works in Expo Go, dev builds
 * and store builds; if it ever fails, `onReloadFailed` lets the screen ask for a manual restart.
 */
export function applyAppearance(pref: AppearancePref, onReloadFailed?: () => void): void {
  setAppearancePref(pref);
  if (pendingReload) clearTimeout(pendingReload);
  pendingReload = setTimeout(() => {
    pendingReload = null;
    if (Platform.OS === 'web') {
      globalThis.location?.reload();
      return;
    }
    reloadAppAsync('Appearance changed').catch(() => onReloadFailed?.());
  }, config.appearanceReloadDelayMs);
}
