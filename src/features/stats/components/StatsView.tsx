import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import type { LockInStats } from '../api';
import { formatMinutes } from '../format';
import { StatTile } from './StatTile';
import { WeekBars } from './WeekBars';

/** Streak card + tiles + 7-day chart. Reusable on profile screens (F7). */
export function StatsView({ stats }: { stats: LockInStats }) {
  const { t } = useTranslation();
  const memberSince = new Date(stats.memberSince).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <View style={styles.wrapper}>
      <View style={styles.streak} accessible>
        <AppText variant="hero">{t('stats.streakValue', { count: stats.currentStreakWeeks })}</AppText>
        <AppText variant="subtitle">{t('stats.currentStreak')}</AppText>
        <AppText variant="caption" tone="muted">
          {t('stats.bestStreak', { count: stats.longestStreakWeeks })}
        </AppText>
      </View>
      <View style={styles.tiles}>
        <StatTile
          value={t('stats.hoursValue', { value: (stats.totalMinutes / 60).toFixed(1) })}
          label={t('stats.totalHours')}
        />
        <StatTile value={formatMinutes(t, stats.weekMinutes)} label={t('stats.thisWeek')} />
        <StatTile value={String(stats.sessionsCount)} label={t('stats.sessions')} />
        <StatTile value={memberSince} label={t('stats.memberSince')} />
      </View>
      <View style={styles.card}>
        <WeekBars minutes={stats.last7DaysMinutes} today={stats.today} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.lg },
  streak: { backgroundColor: colors.peach, borderRadius: radii.xl, padding: spacing.xl, gap: spacing.xs },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
