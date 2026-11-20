import type { Href } from 'expo-router';

import type { AccountStatus } from './api';
import type { AuthFlow, AuthStage } from './AuthProvider';

/** The one screen each stage may land on. `/` and every failing guard redirect here. */
export const HOME_FOR_STAGE: Record<Exclude<AuthStage, 'loading'>, Href> = {
  signedOut: '/sign-in',
  ageBlocked: '/age-blocked',
  needsDob: '/date-of-birth',
  needsProfile: '/about-you',
  ready: '/map',
};

/**
 * Where a stage lands, taking the account into account:
 * - "Forgot password?" → after the code, signed-in users go to "Set a new password" first;
 * - right after the 18+ step → the optional "Create a password" screen;
 * - an incomplete profile resumes onboarding at the FIRST missing step.
 */
export function homeFor(stage: Exclude<AuthStage, 'loading'>, status: AccountStatus | null, flow?: AuthFlow): Href {
  if (stage === 'ready' && flow?.passwordResetPending) return '/password';
  if (stage === 'needsProfile' && flow?.offerPassword) return '/create-password';
  if (stage === 'needsProfile' && status?.hasDetails) return '/your-classes';
  return HOME_FOR_STAGE[stage];
}
