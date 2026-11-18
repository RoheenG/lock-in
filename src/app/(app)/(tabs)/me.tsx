import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, ListGroup, ListRow, Screen } from '@/components/ui';

// Profile header (photo, badge, classes…) arrives with F7.
export default function MeTab() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AppText variant="title">{t('tabs.me')}</AppText>
      <ListGroup>
        <ListRow icon="happy-outline" label={t('avatar.editTitle')} onPress={() => router.push('/edit-avatar')} />
        <ListRow icon="stats-chart-outline" label={t('stats.title')} onPress={() => router.push('/stats')} />
        <ListRow icon="settings-outline" label={t('settings.title')} onPress={() => router.push('/settings')} />
      </ListGroup>
    </Screen>
  );
}
