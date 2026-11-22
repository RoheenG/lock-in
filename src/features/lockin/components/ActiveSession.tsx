import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { formatClockTime, formatDuration } from '@/lib/dates';
import { colors, fontSizes, fonts, radii, shadows, spacing } from '@/theme';

import type { Building, LockInSession, MyCourse } from '../api';

/** Live timer card for my running session. */
export function ActiveSession({
  session,
  building,
  course,
  now,
  busy,
  onEnd,
}: {
  session: LockInSession;
  building: Building | undefined;
  course: MyCourse | undefined;
  now: Date;
  busy: boolean;
  onEnd: () => void;
}) {
  const { t } = useTranslation();
  const elapsed = now.getTime() - new Date(session.started_at).getTime();
  const remaining = new Date(session.expires_at).getTime() - now.getTime();
  const place = [building?.name, t('lockIn.floorLabel', { floor: session.floor })].filter(Boolean).join(' · ');

  return (
    <View style={styles.card}>
      <AppText variant="label" tone="muted">
        {t('lockIn.lockedInAt')}
      </AppText>
      <AppText variant="title">{place}</AppText>
      {course ? <AppText variant="subtitle">{course.displayCode}</AppText> : null}
      <AppText style={styles.timer} accessibilityLabel={t('lockIn.elapsed', { time: formatDuration(elapsed) })}>
        {formatDuration(elapsed)}
      </AppText>
      <AppText tone="muted">
        {session.planned_minutes === null
          ? t('lockIn.untilStopEndsAt', { time: formatClockTime(session.expires_at) })
          : t('lockIn.endsAt', { time: formatClockTime(session.expires_at), left: formatDuration(remaining) })}
      </AppText>
      <AppText variant="caption" tone="muted">
        {t(`lockIn.visibilityHint.${session.visibility}`, { course: course?.displayCode ?? t('lockIn.thisCourse') })}
      </AppText>
      <Button label={t('lockIn.end')} variant="secondary" loading={busy} onPress={onEnd} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.md,
    alignItems: 'stretch',
    ...shadows.card,
  },
  timer: {
    fontFamily: fonts.extrabold,
    fontSize: fontSizes.hero,
    lineHeight: fontSizes.hero * 1.2,
    color: colors.primaryText,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
