import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { IconStep } from '@/features/onboarding';

/** Onboarding step: pick your public icon (required). */
export default function YourIconScreen() {
  return (
    <Screen centered={false}>
      <IconStep
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/your-classes'))}
        onContinue={() => router.push('/your-photo')}
      />
    </Screen>
  );
}
