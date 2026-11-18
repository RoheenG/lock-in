import type { Href } from 'expo-router';

import type { AuthStage } from './AuthProvider';

/** The one screen each stage may land on. `/` and every failing guard redirect here. */
export const HOME_FOR_STAGE: Record<Exclude<AuthStage, 'loading'>, Href> = {
  signedOut: '/sign-in',
  ageBlocked: '/age-blocked',
  needsDob: '/date-of-birth',
  needsProfile: '/about-you',
  ready: '/map',
};
