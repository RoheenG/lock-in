import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import { bestHours, fetchDeepStats, hourLabel, monthLabel, type DeepStats } from '../deepStats';
import { formatMinutes } from '../format';
import { BarList } from './BarList';
import { GoalCard } from './GoalCard';

/**
 * My stats screen, under the free stats: Studdle+ members get the weekly goal, time per
 * course, top buildings, best hours and the last 12 months; free users get one card
 * pointing to Studdle+. `reloadKey` changes when the screen regains focus.
 */
export function DeepStatsSection({ reloadKey }: { reloadKey: number }) {
  const { t, i18n } = useTranslation();
  const [data, setData] = useState<DeepStats | 'not_plus' | null>(null);

  useEffect(() => {
    fetchDeepStats()
      .then(setData)
      .catch(() => setData(null));
  }, [reloadKey]);

  if (data === null) return null;
  if (data === 'not_plus') {
    return (
      <View style={[styles.card, styles.teaser]}>
        <AppText variant="subtitle">{t('stats.deepTeaserTitle')}</AppText>
        <AppText>{t('stats.deepTeaserBody')}</AppText>
        <Button label={t('stats.deepTeaserButton')} variant="secondary" onPress={() => router.push('/plus')} />
      </View>
    );
  }

  const fr = i18n.language.startsWith('fr');
  const best = bestHours(data.hours);
  const minutes = (m: number) => formatMinutes(t, m);

  return (
    <View style={styles.wrapper}>
      <GoalCard weekMinutes={data.week_minutes} goalMinutes={data.weekly_goal_minutes} />
      <View style={styles.card}>
        <AppText variant="subtitle">{t('stats.byCourse')}</AppText>
        {data.courses.length ? (
          <BarList
            rows={data.courses.map((c) => ({
              key: c.code,
              label: c.code,
              value: c.minutes,
              valueText: minutes(c.minutes),
            }))}
          />
        ) : (
          <AppText tone="muted">{t('stats.byCourseEmpty')}</AppText>
        )}
      </View>
      <View style={styles.card}>
        <AppText variant="subtitle">{t('stats.topBuildings')}</AppText>
        <BarList
          rows={data.buildings.map((b) => {
            const name = (fr && b.name_fr) || b.name;
            return { key: b.name, label: name, value: b.minutes, valueText: minutes(b.minutes) };
          })}
        />
        <AppText variant="caption" tone="muted">
          {best.length ? t('stats.bestHours', { hours: best.map(hourLabel).join(', ') }) : t('stats.noHoursYet')}
        </AppText>
      </View>
      <View style={styles.card}>
        <AppText variant="subtitle">{t('stats.last12Months')}</AppText>
        <BarList
          rows={data.months.map((m) => ({
            key: m.month,
            label: monthLabel(m.month, i18n.language),
            value: m.minutes,
            valueText: minutes(m.minutes),
          }))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  teaser: { backgroundColor: colors.primarySoft, borderWidth: 0 },
});
