import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui';
import { InvitesList } from '@/features/invites';

/** Invites + join requests, received and sent (F9). */
export default function InvitesScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <Stack.Screen options={{ title: t('invites.screenTitle') }} />
      <InvitesList />
    </Screen>
  );
}
