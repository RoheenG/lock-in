import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { ClassesStep } from '@/features/onboarding';

/** Onboarding step: course codes (optional). */
export default function YourClassesScreen() {
  return (
    <Screen>
      <ClassesStep
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/about-you'))}
        onContinue={() => router.push('/your-avatar')}
      />
    </Screen>
  );
}
