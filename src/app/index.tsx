import { Redirect } from 'expo-router';

import { homeFor, useAuth } from '@/features/auth';

/**
 * Entry route ("/"). Always available, so app launch and deep links to "/"
 * never fall through to an unrelated screen; sends each stage to its home.
 */
export default function Index() {
  const { stage, status, flow } = useAuth();
  if (stage === 'loading') return null;
  return <Redirect href={homeFor(stage, status, flow)} />;
}
