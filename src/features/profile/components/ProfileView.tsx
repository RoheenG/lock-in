import { Redirect, router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { FriendshipButton } from '@/features/friends';
import { InviteToLockInButton } from '@/features/invites';
import { BlockButton, ReportButton } from '@/features/safety';
import { StatsView } from '@/features/stats/components/StatsView';
import { colors, spacing } from '@/theme';

import { useUserProfile } from '../useUserProfile';

import { ProfileDetails } from './ProfileDetails';
import { ProfileHeader } from './ProfileHeader';

/** Someone's profile: header (photo here only), friendship action, classes, mutuals, stats, safety. */
export function ProfileView({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const { data, state, reload } = useUserProfile(userId);

  if (state === 'loading') return <ActivityIndicator color={colors.primary} />;
  if (state === 'failed')
    return (
      <View style={styles.section}>
        <AppText tone="danger">{t('common.tryAgain')}</AppText>
        <Button label={t('profile.retry')} variant="secondary" onPress={() => void reload()} />
      </View>
    );
  if (state === 'hidden' || !data) return <AppText tone="muted">{t('profile.unavailable')}</AppText>;

  const { profile } = data;
  if (profile.friendship === 'self') return <Redirect href="/me" />;
  const target = { userId: profile.userId, name: profile.displayName };

  return (
    <View style={styles.wrapper}>
      <ProfileHeader profile={profile} photo={data.photo} />
      <FriendshipButton
        userId={profile.userId}
        name={profile.displayName}
        state={profile.friendship}
        requestId={profile.incomingRequestId}
        onChanged={() => void reload()}
      />
      {profile.friendship === 'friends' ? (
        <InviteToLockInButton userId={profile.userId} name={profile.displayName} />
      ) : null}
      <ProfileDetails courses={data.courses} mutualCourses={data.mutualCourses} mutualFriends={data.mutualFriends} />
      {data.stats ? (
        <View style={styles.section}>
          <AppText variant="label" tone="muted">
            {t('profile.stats')}
          </AppText>
          <StatsView stats={data.stats} />
        </View>
      ) : null}
      <View style={styles.section}>
        <ReportButton target={target} />
        <BlockButton
          target={target}
          onBlocked={() => (router.canGoBack() ? router.back() : router.replace('/friends'))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xl },
  section: { gap: spacing.sm },
});
