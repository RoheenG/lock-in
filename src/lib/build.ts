import Constants from 'expo-constants';

/** The app version from app.json (e.g. "1.0.0"). */
export function appVersion(): string {
  return Constants.expoConfig?.version ?? '0.0.0';
}

/** The commit + date this app bundle came from (set in app.config.ts). */
export function buildInfo(): { commit: string; date: string } {
  const build = (Constants.expoConfig?.extra as { build?: { commit?: string; date?: string } } | undefined)?.build;
  return { commit: build?.commit ?? 'unknown', date: build?.date ?? '' };
}
