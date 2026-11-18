import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { chart, colors, spacing } from '@/theme';

import { formatMinutes, last7Days } from '../format';

/** Minimum scale so one short day doesn't fill the whole chart. */
const MIN_SCALE_MINUTES = 60;

/**
 * 7-day bar chart, one series (no legend: the title names it). Tap a bar to read its
 * value; today is selected by default. Each bar has an accessibility label, which is
 * the table view for screen readers.
 */
export function WeekBars({ minutes, today }: { minutes: number[]; today: string }) {
  const { t } = useTranslation();
  const days = last7Days(today);
  const [selected, setSelected] = useState(days.length - 1);
  const max = Math.max(MIN_SCALE_MINUTES, ...minutes);
  const dayName = (d: Date, style: 'narrow' | 'long') => d.toLocaleDateString(undefined, { weekday: style });
  const selectedDay = days[selected];

  return (
    <View style={styles.wrapper}>
      <AppText variant="label">{t('stats.last7Days')}</AppText>
      <AppText variant="caption" tone="muted">
        {selectedDay
          ? t('stats.dayValue', {
              day: selected === 6 ? t('stats.today') : dayName(selectedDay, 'long'),
              value: formatMinutes(t, minutes[selected] ?? 0),
            })
          : ''}
      </AppText>
      <View style={styles.plot}>
        {days.map((day, i) => {
          const value = minutes[i] ?? 0;
          const isSelected = i === selected;
          return (
            <Pressable
              key={day.toISOString()}
              style={styles.column}
              onPress={() => setSelected(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${dayName(day, 'long')}: ${formatMinutes(t, value)}`}
              hitSlop={spacing.xs}
            >
              <View style={styles.track}>
                {value > 0 ? (
                  <View style={[styles.bar, { height: `${(value / max) * 100}%` }, !isSelected && styles.barDimmed]} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.labels}>
        {days.map((day, i) => (
          <AppText
            key={day.toISOString()}
            variant="caption"
            tone={i === selected ? 'default' : 'muted'}
            style={[styles.label, i === selected && styles.labelSelected]}
          >
            {dayName(day, 'narrow')}
          </AppText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  plot: {
    height: chart.height,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    borderBottomWidth: chart.baseline,
    borderBottomColor: colors.border,
  },
  column: { flex: 1, height: '100%', alignItems: 'center' },
  track: { flex: 1, width: '100%', maxWidth: chart.barMaxWidth, justifyContent: 'flex-end' },
  bar: {
    width: '100%',
    backgroundColor: colors.primary,
    borderTopLeftRadius: chart.barRadius,
    borderTopRightRadius: chart.barRadius,
  },
  barDimmed: { opacity: 0.55 },
  labels: { flexDirection: 'row', gap: spacing.sm },
  label: { flex: 1, textAlign: 'center' },
  labelSelected: { fontWeight: '700' },
});
