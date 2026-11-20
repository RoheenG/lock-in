import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, fontSizes, radii, spacing } from '@/theme';

import { REPORT_REASONS, type ReportReason } from '../api';

/** Radio list of report reasons, each with a one-line explanation. */
export function ReasonPicker({ value, onChange }: { value: ReportReason | null; onChange: (r: ReportReason) => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.list} accessibilityRole="radiogroup" accessibilityLabel={t('safety.reasonLabel')}>
      {REPORT_REASONS.map((reason) => {
        const selected = reason === value;
        return (
          <Pressable
            key={reason}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(reason)}
            style={[styles.row, selected && styles.selected]}
          >
            <Ionicons
              name={selected ? 'radio-button-on' : 'radio-button-off'}
              size={fontSizes.lg}
              color={selected ? colors.primaryText : colors.textMuted}
            />
            <View style={styles.text}>
              <AppText variant="subtitle">{t(`safety.reasons.${reason}.title`)}</AppText>
              <AppText variant="caption" tone="muted">
                {t(`safety.reasons.${reason}.hint`)}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  text: { flex: 1, gap: spacing.xxs },
});
