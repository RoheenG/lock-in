import { router } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, BuildStamp, ListGroup, ListRow, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { CompleteProfileBanner } from '@/features/me/components/CompleteProfileBanner';
import { ProfileCard } from '@/features/me/components/ProfileCard';
import { useMyProfile } from '@/features/me/useMyProfile';
import { colors } from '@/theme';

export default function MeTab() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const { profile, failed } = useMyProfile(session?.user.id ?? '');
  return (
    <Screen centered={false}>
      <AppText variant="title">{t('tabs.me')}</AppText>
      {profile ? (
        <>
          <CompleteProfileBanner profile={profile} />
          <ProfileCard profile={profile} />
        </>
      ) : failed ? (
        <AppText tone="danger">{t('common.tryAgain')}</AppText>
      ) : (
        <ActivityIndicator color={colors.primary} />
      )}
      <ListGroup>
        <ListRow icon="happy-outline" label={t('avatar.editTitle')} onPress={() => router.push('/edit-avatar')} />
        <ListRow icon="stats-chart-outline" label={t('stats.title')} onPress={() => router.push('/stats')} />
        <ListRow icon="settings-outline" label={t('settings.title')} onPress={() => router.push('/settings')} />
      </ListGroup>
      <BuildStamp />
    </Screen>
  );
}
