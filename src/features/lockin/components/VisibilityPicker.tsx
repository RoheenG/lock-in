import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup, type ChipOption } from '@/components/ui';
import { colors, fontSizes, radii, spacing } from '@/theme';

import type { SessionVisibility } from '../api';

/** "Who can see me": Just me / Friends only / Friends + classmates, with the matching hint. */
export function VisibilityPicker({
  value,
  courseCode,
  needsCourse,
  onChange,
}: {
  value: SessionVisibility;
  /** Selected course (for "people in STA 2391"), or null. */
  courseCode: string | null;
  /** Show "Pick a course above…" (the user asked for classmates without a course). */
  needsCourse: boolean;
  onChange: (value: SessionVisibility) => void;
}) {
  const { t } = useTranslation();
  // All three stay tappable: "Friends + classmates" without a course explains itself instead.
  const options: ChipOption<SessionVisibility>[] = [
    { value: 'private', label: t('lockIn.visibility.private') },
    { value: 'friends', label: t('lockIn.visibility.friends') },
    { value: 'classmates', label: t('lockIn.visibility.classmates') },
  ];
  return (
    <View style={styles.wrapper}>
      <ChipGroup label={t('lockIn.whoCanSee')} options={options} value={value} onChange={onChange} />
      {needsCourse ? (
        <View style={styles.nudge} accessibilityLiveRegion="polite">
          <Ionicons name="arrow-up-circle" size={fontSizes.lg} color={colors.primaryText} />
          <AppText variant="label" style={styles.nudgeText}>
            {t('lockIn.pickCourseForClassmates')}
          </AppText>
        </View>
      ) : null}
      <AppText variant="caption" tone="muted">
        {t(`lockIn.visibilityHint.${value}`, { course: courseCode ?? t('lockIn.thisCourse') })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  nudge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  nudgeText: { flex: 1, color: colors.primaryText },
});
