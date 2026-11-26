import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { chart, colors, spacing } from '@/theme';

export type BarRow = { key: string; label: string; value: number; valueText: string };

/**
 * One-series horizontal bars (no legend: the card title names it). Thin bars in one hue,
 * 4px rounded ends from the baseline; label and value are text in text colours, so every
 * row also reads as a table (and is one accessible element: "SEG 3102, 3 h").
 */
export function BarList({ rows }: { rows: BarRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <View style={styles.list}>
      {rows.map((r) => (
        <View key={r.key} style={styles.row} accessible accessibilityLabel={`${r.label}, ${r.valueText}`}>
          <AppText variant="caption" style={styles.label} numberOfLines={2}>
            {r.label}
          </AppText>
          <View style={styles.track}>
            {r.value > 0 ? <View style={[styles.bar, { width: `${(r.value / max) * 100}%` }]} /> : null}
          </View>
          <AppText variant="caption" tone="muted" style={styles.value}>
            {r.valueText}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { width: chart.hBarLabelWidth },
  track: { flex: 1, height: chart.hBarHeight, justifyContent: 'center' },
  bar: {
    height: chart.hBarHeight,
    backgroundColor: colors.primary,
    borderTopRightRadius: chart.barRadius,
    borderBottomRightRadius: chart.barRadius,
  },
  value: { width: chart.hBarValueWidth, textAlign: 'right' },
});
