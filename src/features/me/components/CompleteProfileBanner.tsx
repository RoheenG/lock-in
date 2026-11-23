import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import { missingProfileFields } from '../profileCompleteness';
import type { MyProfile } from '../useMyProfile';

/** Nudge only when a REQUIRED field is missing (name, program, year, classes, icon) — never the photo. */
export function CompleteProfileBanner({ profile }: { profile: MyProfile }) {
  const { t } = useTranslation();
  const missing = missingProfileFields(profile);
  if (missing.length === 0) return null;
  const onlyClasses = missing.length === 1 && missing[0] === 'classes';
  return (
    <Pressable
      accessibilityRole="button"
      style={styles.banner}
      onPress={() => router.push(onlyClasses ? '/edit-classes' : '/edit-profile')}
    >
      <AppText variant="subtitle">{t('me.completeTitle')}</AppText>
      <AppText variant="caption">
        {t('me.completeBody', { missing: missing.map((m) => t(`me.missing.${m}`)).join(t('me.and')) })}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.butter, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.xs },
});
