import { Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui';
import { ProfileView } from '@/features/profile';

/** Someone else's profile (your own redirects to the Me tab). */
export default function ProfileScreen() {
  const { t } = useTranslation();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  return (
    <Screen centered={false}>
      <Stack.Screen options={{ title: t('profile.title') }} />
      <ProfileView userId={id} />
    </Screen>
  );
}
