import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { DetailsForm } from '@/features/onboarding';

/** Edit name, program, year (reuses the onboarding form), then classes. */
export default function EditProfileScreen() {
  return (
    <Screen centered={false}>
      <DetailsForm onSaved={() => router.push('/edit-classes')} />
    </Screen>
  );
}
