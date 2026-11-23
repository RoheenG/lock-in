import { router } from 'expo-router';

import { Screen } from '@/components/ui';
import { useIconChoice } from '@/features/icon';
import { EditIconSection } from '@/features/me/components/EditIconSection';
import { DetailsForm } from '@/features/onboarding';
import { ProfilePictures } from '@/features/photo';

/** Icon + photo side by side (and who sees the photo), then name / program / year → classes. */
export default function EditProfileScreen() {
  const icon = useIconChoice();
  return (
    <Screen centered={false}>
      <ProfilePictures icon={icon.choice}>
        <EditIconSection icon={icon} />
      </ProfilePictures>
      <DetailsForm onSaved={() => router.push('/edit-classes')} />
    </Screen>
  );
}
