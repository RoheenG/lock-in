import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { PhotoStep } from '@/features/photo';

/** Onboarding step: optional real profile photo. */
export default function YourPhotoScreen() {
  return (
    <Screen>
      <PhotoStep
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/your-classes'))}
        onContinue={() => router.push('/your-avatar')}
      />
    </Screen>
  );
}
