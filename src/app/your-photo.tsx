import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { completeOnboarding } from '@/features/onboarding';
import { PhotoStep } from '@/features/photo';

/** Last onboarding step: optional real photo (only friends see it), then finish. */
export default function YourPhotoScreen() {
  const { refresh } = useAuth();

  async function finish(): Promise<boolean> {
    try {
      await completeOnboarding();
      await refresh(); // stage → ready, the gate opens the map
      return true;
    } catch {
      return false;
    }
  }

  return (
    <Screen>
      <PhotoStep onBack={() => (router.canGoBack() ? router.back() : router.replace('/your-icon'))} onFinish={finish} />
    </Screen>
  );
}
