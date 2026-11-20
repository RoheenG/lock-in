import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import type { MyProfile } from '../useMyProfile';

/** Nudge when optional-but-important bits are missing: classes or a photo for friends. */
export function CompleteProfileBanner({ profile }: { profile: MyProfile }) {
  const { t } = useTranslation();
  const missing = [
    profile.courses.length === 0 ? t('me.missingClasses') : null,
    profile.photoPath === null ? t('me.missingPhoto') : null,
  ].filter((m): m is string => m !== null);
  if (missing.length === 0) return null;
  const target = profile.courses.length === 0 ? '/edit-classes' : '/edit-profile';
  return (
    <Pressable accessibilityRole="button" style={styles.banner} onPress={() => router.push(target)}>
      <AppText variant="subtitle">{t('me.completeTitle')}</AppText>
      <AppText variant="caption">{t('me.completeBody', { missing: missing.join(t('me.and')) })}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.butter, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.xs },
});
