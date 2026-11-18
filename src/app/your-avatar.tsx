import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { AvatarStep } from '@/features/onboarding';

/** Onboarding step: avatar builder, then finish. */
export default function YourAvatarScreen() {
  return (
    <Screen centered={false}>
      <AvatarStep onBack={() => (router.canGoBack() ? router.back() : router.replace('/your-classes'))} />
    </Screen>
  );
}
