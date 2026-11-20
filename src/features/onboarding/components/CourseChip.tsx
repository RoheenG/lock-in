import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

/** A course code pill with an × to remove it. */
export function CourseChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.chip}>
      <AppText variant="label" style={styles.text}>
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('onboarding.removeCourse', { code: label })}
        hitSlop={spacing.md}
        onPress={onRemove}
        style={styles.remove}
      >
        <AppText variant="label" style={styles.text}>
          ×
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  text: { color: colors.primaryText },
  remove: { paddingHorizontal: spacing.xs },
});
