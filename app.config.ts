import type { ConfigContext, ExpoConfig } from 'expo/config';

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
    android: {
      ...config.android,
      // Expo's built-in field: writes com.google.android.geo.API_KEY into AndroidManifest at
      // prebuild, and (unlike plugin props) is stripped from the public config embedded in
      // the app / updates.
      config: { ...config.android?.config, googleMaps: { apiKey: androidGoogleMapsApiKey } },
    },
  };
};
