import { useEffect } from 'react';
import { AppState, Appearance, type AppStateStatus } from 'react-native';

import { config } from '@/lib/config';
import { getAppearancePref, type AppearancePref } from '@/lib/preferences';
import { colorScheme } from '@/theme';

import { applyAppearance } from './appearance';

type Scheme = 'light' | 'dark';

/**
 * Should the app reload because the phone's light/dark mode changed? Only when the user picked
 * "System", the app is in the foreground (iOS briefly reports the opposite scheme while taking
 * app-switcher snapshots in the background), and the new scheme differs from the running one.
 */
export function shouldFollowSystemChange(
  pref: AppearancePref,
  running: Scheme,
  next: string | null | undefined,
  appState: AppStateStatus | string | null | undefined,
): boolean {
  if (pref !== 'system' || appState !== 'active') return false;
  const scheme: Scheme = next === 'dark' ? 'dark' : 'light';
  return scheme !== running;
}

/**
 * Settings → Appearance → System: when the phone switches light/dark while the app is open,
 * restyle the app (the palette is picked at startup, so this reloads — safely, see
 * applyAppearance). The change must still hold after a short wait (ignores iOS's flicker).
 */
export function useFollowSystemAppearance(): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const sub = Appearance.addChangeListener(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        const pref = getAppearancePref();
        if (shouldFollowSystemChange(pref, colorScheme, Appearance.getColorScheme(), AppState.currentState)) {
          applyAppearance(pref);
        }
      }, config.systemAppearanceSettleMs);
    });
    return () => {
      if (timer) clearTimeout(timer);
      sub.remove();
    };
  }, []);
}
