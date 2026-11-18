import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { AvatarView } from '@/features/avatar';
import { colors, mapSizes, radii, spacing } from '@/theme';

import { fetchBlockedUsers, unblockUser, type BlockedUser } from '../api';

/** Settings → Blocked users. Unblock asks first. */
export function BlockedUsersList() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const myId = session?.user.id;
  const [users, setUsers] = useState<BlockedUser[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    fetchBlockedUsers()
      .then((list) => {
        setUsers(list);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, []);

  useFocusEffect(load);

  function confirmUnblock(user: BlockedUser) {
    const name = user.displayName ?? t('safety.someone');
    Alert.alert(t('safety.unblockConfirmTitle', { name }), t('safety.unblockConfirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('safety.unblock'),
        onPress: () => {
          if (!myId) return;
          unblockUser(myId, user.userId)
            .then(() => setUsers((list) => list?.filter((u) => u.userId !== user.userId) ?? null))
            .catch(() => Alert.alert(t('common.tryAgain')));
        },
      },
    ]);
  }

  if (failed) return <AppText tone="danger">{t('common.tryAgain')}</AppText>;
  if (users === null) return <AppText tone="muted">{t('common.loading')}</AppText>;
  if (users.length === 0) return <AppText tone="muted">{t('safety.noBlockedUsers')}</AppText>;

  return (
    <View style={styles.list}>
      {users.map((u) => (
        <View key={u.userId} style={styles.row}>
          <AvatarView avatar={u.avatar} size={mapSizes.sheetAvatar} />
          <View style={styles.text}>
            <AppText variant="subtitle">{u.displayName ?? t('safety.someone')}</AppText>
            <AppText variant="caption" tone="muted">
              {t('safety.blockedOn', { date: new Date(u.blockedAt).toLocaleDateString() })}
            </AppText>
          </View>
          <Button label={t('safety.unblock')} variant="secondary" onPress={() => confirmUnblock(u)} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  text: { flex: 1, gap: spacing.xxs },
});
