import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button } from '@/components/ui';
import { AskToJoinButton } from '@/features/invites';
import { PersonMenuButton } from '@/features/safety';
import { PersonPicture } from '@/features/photo';
import { formatMinutes } from '@/features/stats/format';
import { colors, mapSizes, radii, spacing } from '@/theme';

import type { BuildingActivity } from '../useCampusActivity';

/** Bottom sheet: who's locked in at a building (photo for friends / icon, name, floor, course, time so far). */
export function BuildingSheet({
  activity,
  myUserId,
  now,
  onClose,
  onBlocked,
}: {
  activity: BuildingActivity | null;
  myUserId: string;
  now: Date;
  onClose: () => void;
  /** After blocking someone from a row: refresh so they disappear. */
  onBlocked?: () => void;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={activity !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('common.close')} />
      {activity ? (
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
          <View style={styles.handle} />
          <AppText variant="title">{activity.building.name}</AppText>
          <AppText tone="muted">{t('map.lockedInCount', { count: activity.people.length })}</AppText>
          <ScrollView contentContainerStyle={styles.list}>
            {activity.people.length === 0 ? <AppText tone="muted">{t('map.nobodyHere')}</AppText> : null}
            {activity.people.map((p) => {
              const minutes = p.started_at ? (now.getTime() - new Date(p.started_at).getTime()) / 60000 : 0;
              const details = [
                t('lockIn.floorLabel', { floor: p.floor ?? '' }),
                p.course_display_code,
                p.note_type ? t(`lockIn.noteType.${p.note_type}`) : null,
              ]
                .filter(Boolean)
                .join(' · ');
              return (
                <View key={p.session_id} style={styles.row}>
                  <PersonPicture icon={p.icon} photoPath={p.photo_path} size={mapSizes.sheetAvatar} />
                  <View style={styles.rowText}>
                    <AppText variant="subtitle">{p.user_id === myUserId ? t('map.you') : p.display_name}</AppText>
                    <AppText variant="caption" tone="muted">
                      {details}
                    </AppText>
                    {p.session_id && p.user_id && p.user_id !== myUserId ? (
                      <View style={styles.ask}>
                        <AskToJoinButton sessionId={p.session_id} />
                      </View>
                    ) : null}
                  </View>
                  <AppText variant="caption" tone="muted">
                    {t('map.timeSoFar', { time: formatMinutes(t, Math.max(0, minutes)) })}
                  </AppText>
                  {p.user_id && p.user_id !== myUserId ? (
                    <PersonMenuButton
                      target={{ userId: p.user_id, name: p.display_name ?? '', sessionId: p.session_id }}
                      onBlocked={onBlocked}
                      beforeReport={onClose}
                    />
                  ) : null}
                </View>
              );
            })}
          </ScrollView>
          <Button label={t('common.close')} variant="secondary" onPress={onClose} />
        </View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.md,
    maxHeight: '70%',
  },
  handle: {
    alignSelf: 'center',
    width: spacing.xxxl,
    height: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
  },
  list: { gap: spacing.md, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowText: { flex: 1, gap: spacing.xxs },
  ask: { alignSelf: 'flex-start', marginTop: spacing.xs },
});
