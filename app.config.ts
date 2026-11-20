/// <reference types="node" /> // app.config.ts runs in Node (Expo CLI / EAS), not in the app.
import { execSync } from 'node:child_process';

import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Which code is running: the git commit (+ "*" if there were uncommitted changes) and the date
 * the dev server started / the build ran. Shown on Me and About so a phone test can be matched
 * to a commit. EAS builds pass the commit in EAS_BUILD_GIT_COMMIT_HASH.
 */
function buildStamp(): { commit: string; date: string } {
  const date = new Date().toISOString().slice(0, 10);
  const fromEas = process.env.EAS_BUILD_GIT_COMMIT_HASH?.slice(0, 7);
  if (fromEas) return { commit: fromEas, date };
  try {
    const commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    const dirty =
      execSync('git status --porcelain', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim() !== '';
    return { commit: dirty ? `${commit}*` : commit, date };
  } catch {
    return { commit: 'unknown', date };
  }
}

/**
 * Dynamic config on top of app.json (which stays the main config).
 *
 * Sets the Google Maps key for **Android builds** (ISSUES R1).
 * - Expo Go needs no key; iOS uses Apple Maps (no key).
 * - The key comes from the env var GOOGLE_MAPS_ANDROID_API_KEY: local `.env` (gitignored) or an
 *   EAS environment variable. Never commit it. Restrict it in Google Cloud to this app's
 *   Android package + signing certificate (see README → "Android builds: Google Maps key").
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const androidGoogleMapsApiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY?.trim() || undefined;

  // Fail an Android cloud build (anything but a development client) that has no key, instead of
  // shipping an app whose map is blank.
  const isAndroidEasBuild = process.env.EAS_BUILD_PLATFORM === 'android';
  const isDevClient = process.env.EAS_BUILD_PROFILE === 'development';
  if (isAndroidEasBuild && !isDevClient && !androidGoogleMapsApiKey) {
    throw new Error(
      'GOOGLE_MAPS_ANDROID_API_KEY is not set for this Android build. Add it as an EAS environment ' +
        'variable (see README → "Android builds: Google Maps key").',
    );
  }

  return {
    ...config,
    name: config.name ?? 'Lock In',
    slug: config.slug ?? 'lock-in',
    extra: { ...config.extra, build: buildStamp() },
    android: {
      ...config.android,
      // Expo's built-in field: writes com.google.android.geo.API_KEY into AndroidManifest at
      // prebuild, and (unlike plugin props) is stripped from the public config embedded in
      // the app / updates.
      config: { ...config.android?.config, googleMaps: { apiKey: androidGoogleMapsApiKey } },
    },
  };
};
