import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, fontSizes, radii, spacing } from '@/theme';

import { useSafetyActions, type SafetyTarget } from '../useSafetyActions';

/**
 * "⋯" next to a person (map sheet rows, lists): Report or Block.
 * Don't render it for yourself.
 */
export function PersonMenuButton({
  target,
  onBlocked,
  beforeReport,
}: {
  target: SafetyTarget;
  onBlocked?: () => void;
  /** Runs before navigating to the report screen, e.g. close a Modal that would cover it. */
  beforeReport?: () => void;
}) {
  const { t } = useTranslation();
  const { openReport, confirmBlock } = useSafetyActions();

  function openMenu() {
    Alert.alert(target.name, undefined, [
      {
        text: t('safety.report'),
        onPress: () => {
          beforeReport?.();
          openReport(target);
        },
      },
      { text: t('safety.block'), style: 'destructive', onPress: () => confirmBlock(target, onBlocked) },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('safety.moreOptions', { name: target.name })}
      hitSlop={spacing.sm}
      onPress={openMenu}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Ionicons name="ellipsis-horizontal" size={fontSizes.lg} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: spacing.xs, borderRadius: radii.pill },
  pressed: { backgroundColor: colors.surfaceMuted },
});
