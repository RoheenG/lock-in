import { Redirect } from 'expo-router';

import { HOME_FOR_STAGE, useAuth } from '@/features/auth';

/**
 * Entry route ("/"). Always available, so app launch and deep links to "/"
 * never fall through to an unrelated screen; sends each stage to its home.
 */
export default function Index() {
  const { stage } = useAuth();
  if (stage === 'loading') return null;
  return <Redirect href={HOME_FOR_STAGE[stage]} />;
}
