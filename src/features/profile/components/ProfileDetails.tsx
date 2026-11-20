import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { PersonPicture } from '@/features/photo';
import type { MutualCourse, MutualFriend } from '@/features/friends';
import { colors, mapSizes, radii, spacing } from '@/theme';

import type { ProfileCourse } from '../api';

const MAX_MUTUAL_SHOWN = 5;

/** Their classes (shared ones highlighted) and mutual friends. */
export function ProfileDetails({
  courses,
  mutualCourses,
  mutualFriends,
}: {
  courses: ProfileCourse[];
  mutualCourses: MutualCourse[];
  mutualFriends: MutualFriend[];
}) {
  const { t } = useTranslation();
  const shared = new Set(mutualCourses.map((c) => c.courseId));
  const names = mutualFriends.slice(0, MAX_MUTUAL_SHOWN).map((f) => f.displayName);
  const more = mutualFriends.length - names.length;

  return (
    <View style={styles.wrapper}>
      <AppText variant="label" tone="muted">
        {t('profile.classes')}
      </AppText>
      <View style={styles.chips}>
        {courses.length === 0 ? (
          <AppText variant="caption" tone="muted">
            {t('profile.noClasses')}
          </AppText>
        ) : (
          courses.map((c) => (
            <View key={c.id} style={[styles.chip, shared.has(c.id) && styles.sharedChip]}>
              <AppText variant="label" style={shared.has(c.id) ? styles.sharedText : styles.chipText}>
                {c.displayCode}
              </AppText>
            </View>
          ))
        )}
      </View>
      {mutualCourses.length > 0 ? (
        <AppText variant="caption" tone="muted">
          {t('profile.sharedClasses', { count: mutualCourses.length })}
        </AppText>
      ) : null}

      {mutualFriends.length > 0 ? (
        <>
          <AppText variant="label" tone="muted">
            {t('profile.mutualFriends', { count: mutualFriends.length })}
          </AppText>
          <View style={styles.mutualRow}>
            {mutualFriends.slice(0, MAX_MUTUAL_SHOWN).map((f, i) => (
              <View key={f.userId} style={i > 0 ? styles.overlap : null}>
                <PersonPicture icon={f.icon} photoPath={f.photoPath} size={mapSizes.pinAvatar} />
              </View>
            ))}
            <AppText variant="caption" tone="muted" style={styles.mutualNames}>
              {more > 0 ? t('profile.namesAndMore', { names: names.join(', '), count: more }) : names.join(', ')}
            </AppText>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 2,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  sharedChip: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { color: colors.text },
  sharedText: { color: colors.primaryText },
  mutualRow: { flexDirection: 'row', alignItems: 'center' },
  overlap: { marginLeft: -spacing.sm },
  mutualNames: { flex: 1, marginLeft: spacing.sm },
});
