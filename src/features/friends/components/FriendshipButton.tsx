import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { spacing } from '@/theme';

import {
  FriendsError,
  removeFriend,
  respondToFriendRequest,
  sendFriendRequest,
  type FriendsErrorCode,
  type FriendshipState,
} from '../api';

const ERROR_KEY = {
  not_allowed: 'friends.errors.not_allowed',
  invalid_user: 'friends.errors.invalid_user',
  request_declined: 'friends.errors.request_declined',
  request_not_found: 'friends.errors.request_not_found',
  too_many_pending_requests: 'friends.errors.too_many_pending_requests',
  not_accepting_requests: 'friends.errors.not_accepting_requests',
  unknown: 'common.tryAgain',
} as const satisfies Record<FriendsErrorCode, string>;

/**
 * The one friendship action for a person, by state: Add · Requested (cancel) ·
 * Accept / Decline · Friends (unfriend). `onChanged` reloads the caller's data.
 */
export function FriendshipButton({
  userId,
  name,
  state,
  requestId,
  onChanged,
}: {
  userId: string;
  name: string;
  state: FriendshipState;
  /** Needed to Decline; Accept also works without it (sending back accepts theirs). */
  requestId?: string | null;
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await action();
      onChanged();
    } catch (e) {
      setError(t(ERROR_KEY[e instanceof FriendsError ? e.code : 'unknown']));
    } finally {
      setBusy(false);
    }
  }

  const confirm = (title: string, body: string, cta: string, action: () => Promise<void>) =>
    Alert.alert(title, body, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: cta, style: 'destructive', onPress: () => void run(action) },
    ]);

  let buttons;
  switch (state) {
    case 'none':
      buttons = (
        <Button label={t('friends.add')} onPress={() => void run(() => sendFriendRequest(userId))} loading={busy} />
      );
      break;
    case 'request_sent':
      buttons = (
        <Button
          label={t('friends.requested')}
          variant="secondary"
          loading={busy}
          onPress={() =>
            confirm(t('friends.cancelTitle', { name }), t('friends.cancelBody'), t('friends.cancelRequest'), () =>
              removeFriend(userId),
            )
          }
        />
      );
      break;
    case 'request_received':
      buttons = (
        <View style={styles.row}>
          <View style={styles.flex}>
            <Button
              label={t('friends.accept')}
              onPress={() => void run(() => sendFriendRequest(userId))}
              loading={busy}
            />
          </View>
          {requestId ? (
            <View style={styles.flex}>
              <Button
                label={t('friends.decline')}
                variant="secondary"
                disabled={busy}
                onPress={() => void run(() => respondToFriendRequest(requestId, false))}
              />
            </View>
          ) : null}
        </View>
      );
      break;
    case 'friends':
      buttons = (
        <Button
          label={t('friends.isFriend')}
          variant="secondary"
          loading={busy}
          onPress={() =>
            confirm(t('friends.unfriendTitle', { name }), t('friends.unfriendBody'), t('friends.unfriend'), () =>
              removeFriend(userId),
            )
          }
        />
      );
      break;
  }

  return (
    <View style={styles.wrapper}>
      {buttons}
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
