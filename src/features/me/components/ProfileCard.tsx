import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { PersonPicture } from '@/features/photo';
import { colors, radii, shadows, sizes, spacing } from '@/theme';

import type { MyProfile } from '../useMyProfile';

/** Me tab header: my photo (or icon), name, program · year, classes, Edit. */
export function ProfileCard({ profile }: { profile: MyProfile }) {
  const { t } = useTranslation();
  const details = [profile.program, profile.year ? t('me.yearLabel', { year: profile.year }) : null]
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <PersonPicture
          icon={profile.icon}
          photoPath={profile.photoPath}
          size={sizes.profileAvatar}
          label={profile.displayName}
        />
        <View style={styles.text}>
          <AppText variant="title">{profile.displayName || t('me.noName')}</AppText>
          {details ? <AppText tone="muted">{details}</AppText> : null}
        </View>
      </View>
      <View style={styles.chips}>
        {profile.courses.length === 0 ? (
          <AppText variant="caption" tone="muted">
            {t('me.noClasses')}
          </AppText>
        ) : (
          profile.courses.map((c) => (
            <View key={c.id} style={styles.chip}>
              <AppText variant="label" style={styles.chipText}>
                {c.displayCode}
              </AppText>
            </View>
          ))
        )}
      </View>
      <Button label={t('me.editProfile')} variant="secondary" onPress={() => router.push('/edit-profile')} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.lg,
    ...shadows.card,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  text: { flex: 1, gap: spacing.xxs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipText: { color: colors.primaryText },
});
