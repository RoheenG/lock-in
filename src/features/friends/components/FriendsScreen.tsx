import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';
import { colors, spacing } from '@/theme';

import { useFriends } from '../useFriends';

import { FriendSearch } from './FriendSearch';
import { FriendshipButton } from './FriendshipButton';
import { PersonRow } from './PersonRow';

/** Friends tab: search, requests (incoming first), then my friends. */
export function FriendsScreen() {
  const { t } = useTranslation();
  const { friends, incoming, outgoing, loaded, failed, reload } = useFriends();
  const changed = () => void reload();

  return (
    <Screen centered={false}>
      <AppText variant="title">{t('tabs.friends')}</AppText>
      <FriendSearch onChanged={changed} />

      {incoming.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="label" tone="muted">
            {t('friends.incoming', { count: incoming.length })}
          </AppText>
          {incoming.map((r) => (
            <PersonRow
              key={r.requestId}
              userId={r.userId}
              name={r.displayName}
              program={r.program}
              year={r.year}
              avatar={r.avatar}
              right={
                <FriendshipButton
                  userId={r.userId}
                  name={r.displayName}
                  state="request_received"
                  requestId={r.requestId}
                  onChanged={changed}
                />
              }
            />
          ))}
        </View>
      ) : null}

      {outgoing.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="label" tone="muted">
            {t('friends.outgoing', { count: outgoing.length })}
          </AppText>
          {outgoing.map((r) => (
            <PersonRow
              key={r.requestId}
              userId={r.userId}
              name={r.displayName}
              program={r.program}
              year={r.year}
              avatar={r.avatar}
              right={
                <FriendshipButton userId={r.userId} name={r.displayName} state="request_sent" onChanged={changed} />
              }
            />
          ))}
        </View>
      ) : null}

      <View style={styles.section}>
        <AppText variant="label" tone="muted">
          {t('friends.yourFriends', { count: friends.length })}
        </AppText>
        {!loaded ? <ActivityIndicator color={colors.primary} /> : null}
        {failed ? <AppText tone="danger">{t('common.tryAgain')}</AppText> : null}
        {loaded && !failed && friends.length === 0 ? <AppText tone="muted">{t('friends.noFriends')}</AppText> : null}
        {friends.map((f) => (
          <PersonRow
            key={f.userId}
            userId={f.userId}
            name={f.displayName}
            program={f.program}
            year={f.year}
            avatar={f.avatar}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
});
