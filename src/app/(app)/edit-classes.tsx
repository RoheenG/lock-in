import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { ClassesStep } from '@/features/onboarding';

/** Edit course codes (reuses the onboarding step). Continue returns to the Me tab. */
export default function EditClassesScreen() {
  return (
    <Screen centered={false}>
      <ClassesStep onBack={() => router.back()} onContinue={() => router.navigate('/me')} />
    </Screen>
  );
}
