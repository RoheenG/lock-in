import type { Href } from 'expo-router';

import type { AccountStatus } from './api';
import type { AuthStage } from './AuthProvider';

/** The one screen each stage may land on. `/` and every failing guard redirect here. */
export const HOME_FOR_STAGE: Record<Exclude<AuthStage, 'loading'>, Href> = {
  signedOut: '/sign-in',
  ageBlocked: '/age-blocked',
  needsDob: '/date-of-birth',
  needsProfile: '/about-you',
  ready: '/map',
};

/**
 * Where a stage lands, taking the account into account: an incomplete profile resumes
 * onboarding at the FIRST missing step (details → classes → photo → avatar).
 */
export function homeFor(stage: Exclude<AuthStage, 'loading'>, status: AccountStatus | null): Href {
  if (stage === 'needsProfile' && status?.hasDetails) return '/your-classes';
  return HOME_FOR_STAGE[stage];
}
