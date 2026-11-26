/**
 * App-wide constants. Product rules that MUST hold are enforced on the server
 * (see supabase/migrations); these values only drive the UI.
 *
 * Allowed email domains are NOT listed here: the app reads them from the
 * `school_email_domains` table so adding a school is a database-only change.
 */
export const config = {
  minAge: 18,
  /** Session lengths the user can pick. The server caps every session at 4 h. */
  sessionLengthOptionsMinutes: [60, 120, 180, 240] as const,
  /** Custom length: 15 min to 4 h in 15-minute steps (the server checks the same rule). */
  customLengthStepMinutes: 15,
  customLengthMinMinutes: 15,
  maxSessionMinutes: 240,
  otpLength: 6,
  /** Settings → Appearance: wait for the tap's UI update to finish before reloading (ISSUES P2). */
  appearanceReloadDelayMs: 300,
  /** Phone switched light/dark (Appearance → System): wait this long to ignore iOS's background flicker. */
  systemAppearanceSettleMs: 800,
  /** Toasts ("Password updated"): how long they stay, and their fade in/out. */
  toastVisibleMs: 2500,
  toastFadeMs: 200,
  /** After a purchase, how often / how many times to ask the server if Plus is active yet. */
  plusPollMs: 1500,
  plusPollTries: 10,
} as const;

export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  /** Where "Report a bug" sends email (also shown in Terms + Privacy). studdleapp@gmail.com + alias. */
  supportEmail: process.env.EXPO_PUBLIC_SUPPORT_EMAIL || 'studdleapp+support@gmail.com',
  /** RevenueCat PUBLIC SDK keys (Studdle+, SP7). Public by design; empty = store off. */
  revenueCatIosKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
  revenueCatAndroidKey: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
};
