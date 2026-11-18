import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { DetailsForm } from '@/features/onboarding';

/** Onboarding step: name, program, year. */
export default function AboutYouScreen() {
  return (
    <Screen>
      <DetailsForm onSaved={() => router.push('/your-classes')} />
    </Screen>
  );
}
