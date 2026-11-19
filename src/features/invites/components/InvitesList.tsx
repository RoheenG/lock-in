import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, spacing } from '@/theme';

import { useInviteActions } from '../useInviteActions';
import { useInvites } from '../useInvites';

import { InviteRow } from './InviteRow';

/** Received first, then sent. Live (Realtime). Answered ones stay 24 h, faded. */
export function InvitesList() {
  const { t } = useTranslation();
  const { invites, loaded, failed, reload } = useInvites();
  const { accept, decline, cancel, busyId, message } = useInviteActions(() => void reload());
  const received = invites.filter((i) => i.direction === 'incoming');
  const sent = invites.filter((i) => i.direction === 'outgoing');

  const section = (title: string, list: typeof invites, empty: string) => (
    <View style={styles.section}>
      <AppText variant="label" tone="muted">
        {title}
      </AppText>
      {list.length === 0 ? <AppText tone="muted">{empty}</AppText> : null}
      {list.map((i) => (
        <InviteRow
          key={i.inviteId}
          invite={i}
          busy={busyId === i.inviteId}
          onAccept={() => void accept(i)}
          onDecline={() => void decline(i)}
          onCancel={() => void cancel(i)}
        />
      ))}
    </View>
  );

  if (!loaded) return <ActivityIndicator color={colors.primary} />;
  return (
    <View style={styles.wrapper}>
      {failed ? <AppText tone="danger">{t('common.tryAgain')}</AppText> : null}
      {message ? <AppText tone={message.tone}>{message.text}</AppText> : null}
      {section(t('invites.received'), received, t('invites.noneReceived'))}
      {section(t('invites.sent'), sent, t('invites.noneSent'))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xl },
  section: { gap: spacing.sm },
});
