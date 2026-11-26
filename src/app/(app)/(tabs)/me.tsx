import { router } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, BuildStamp, ListGroup, ListRow, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { CompleteProfileBanner } from '@/features/me/components/CompleteProfileBanner';
import { ProfileCard } from '@/features/me/components/ProfileCard';
import { useMyProfile } from '@/features/me/useMyProfile';
import { usePlusOnSale } from '@/features/plus';
import { colors } from '@/theme';

export default function MeTab() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const { profile, failed } = useMyProfile(session?.user.id ?? '');
  const plusOnSale = usePlusOnSale();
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
        <ListRow icon="stats-chart-outline" label={t('stats.title')} onPress={() => router.push('/stats')} />
        {/* Hidden during the beta (everything is free). */}
        {plusOnSale ? (
          <ListRow icon="sparkles-outline" label={t('plus.name')} onPress={() => router.push('/plus')} />
        ) : null}
        <ListRow icon="settings-outline" label={t('settings.title')} onPress={() => router.push('/settings')} />
      </ListGroup>
      <BuildStamp />
    </Screen>
  );
}
