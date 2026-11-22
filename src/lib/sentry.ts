import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

/*
 * Crash + error reports (Sentry). Only ON in real builds that have EXPO_PUBLIC_SENTRY_DSN
 * (set as an EAS environment variable for `preview` / `production`). Local dev and Expo Go
 * have no DSN, so nothing is sent while we develop.
 *
 * Privacy (see Privacy Policy → "Services we use"): no screen recording (no Session Replay),
 * no performance tracing, no IP / personal data (sendDefaultPii: false), no user identity.
 * A report contains the error, the screen it happened on, device model + OS and app version.
 */
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
const build = (Constants.expoConfig?.extra as { build?: { commit?: string } } | undefined)?.build;

export const sentryEnabled = Boolean(dsn) && !__DEV__;

export function initSentry(): void {
  if (!sentryEnabled) return;
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    tracesSampleRate: 0,
    environment: process.env.EXPO_PUBLIC_APP_ENV ?? 'production',
    dist: build?.commit,
    // Keep only screen changes (with ids blanked). Taps can carry labels like "Open Ana's
    // profile"; console / network crumbs can carry ids, emails or URLs.
    beforeBreadcrumb(crumb) {
      if (crumb.category !== 'navigation') return null;
      const data = crumb.data ? JSON.parse(redactIds(JSON.stringify(crumb.data))) : undefined;
      return { ...crumb, message: crumb.message ? redactIds(crumb.message) : crumb.message, data };
    },
    // Belt and braces: drop anything that looks like an email from error messages.
    beforeSend(event) {
      if (event.message) event.message = redactEmails(event.message);
      event.exception?.values?.forEach((v) => {
        if (v.value) v.value = redactEmails(v.value);
      });
      return event;
    },
  });
}

/** User / session ids (UUIDs) in routes like /profile/<id> → /profile/[id]. Exported for tests. */
export function redactIds(text: string): string {
  return text.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '[id]');
}

export function redactEmails(text: string): string {
  return text.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]');
}

export { Sentry };
