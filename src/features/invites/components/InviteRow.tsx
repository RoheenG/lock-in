import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { PersonPicture } from '@/features/photo';
import { colors, mapSizes, radii, spacing } from '@/theme';

import type { Invite } from '../api';

/** One invite / join request, both directions, with the actions that fit its state. */
export function InviteRow({
  invite,
  busy,
  onAccept,
  onDecline,
  onCancel,
}: {
  invite: Invite;
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const name = invite.otherDisplayName || t('safety.someone');
  const place = invite.buildingName
    ? invite.floor
      ? t('invites.placeWithFloor', { building: invite.buildingName, floor: invite.floor })
      : invite.buildingName
    : null;
  // e.g. "Ana invited you to lock in" / "You asked Bob to join"
  const title = t(`invites.title.${invite.direction}.${invite.kind}`, { name });
  const pending = invite.status === 'pending';
  const until = new Date(invite.expiresAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <View style={[styles.row, !pending && styles.done]}>
      <PersonPicture icon={invite.otherIcon} photoPath={invite.otherPhotoPath} size={mapSizes.sheetAvatar} />
      <View style={styles.body}>
        <AppText variant="subtitle">{title}</AppText>
        {place ? (
          <AppText variant="caption" tone="muted">
            {place}
          </AppText>
        ) : null}
        <AppText variant="caption" tone={pending ? 'muted' : 'default'}>
          {pending ? t('invites.validUntil', { time: until }) : t(`invites.status.${invite.status}`)}
        </AppText>
        {pending && invite.direction === 'incoming' ? (
          <View style={styles.actions}>
            <View style={styles.flex}>
              <Button label={t('invites.accept')} onPress={onAccept} loading={busy} />
            </View>
            <View style={styles.flex}>
              <Button label={t('invites.decline')} variant="secondary" onPress={onDecline} disabled={busy} />
            </View>
          </View>
        ) : null}
        {pending && invite.direction === 'outgoing' ? (
          <Button label={t('invites.cancel')} variant="ghost" onPress={onCancel} loading={busy} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  done: { opacity: 0.6 },
  body: { flex: 1, gap: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  flex: { flex: 1 },
});
