import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';
import { BlockedUsersList } from '@/features/safety';

/** Settings → Blocked users. */
export default function BlockedUsersScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <Stack.Screen options={{ title: t('safety.blockedUsers') }} />
      <AppText tone="muted">{t('safety.blockedUsersHint')}</AppText>
      <BlockedUsersList />
    </Screen>
  );
}
