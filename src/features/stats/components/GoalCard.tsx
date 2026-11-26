import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup } from '@/components/ui';
import { chart, colors, radii, spacing } from '@/theme';

import { GOAL_HOURS, goalProgress, setWeeklyGoal } from '../deepStats';
import { formatMinutes } from '../format';

type GoalChoice = 'none' | `${(typeof GOAL_HOURS)[number]}`;

/** Weekly goal (Studdle+): progress bar this week + pick 5–30 h or none. Saves on tap. */
export function GoalCard({ weekMinutes, goalMinutes }: { weekMinutes: number; goalMinutes: number | null }) {
  const { t } = useTranslation();
  const [goal, setGoal] = useState<number | null>(goalMinutes);
  const [failed, setFailed] = useState(false);
  const progress = goalProgress(weekMinutes, goal);

  async function choose(choice: GoalChoice) {
    const next = choice === 'none' ? null : Number(choice) * 60;
    const before = goal;
    setGoal(next);
    setFailed(false);
    try {
      await setWeeklyGoal(next);
    } catch {
      setGoal(before);
      setFailed(true);
    }
  }

  return (
    <View style={styles.card}>
      <AppText variant="subtitle">{t('stats.goalTitle')}</AppText>
      {goal ? (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
          style={styles.progressWrap}
        >
          <AppText>
            {t('stats.goalProgress', { done: formatMinutes(t, weekMinutes), goal: formatMinutes(t, goal) })}
          </AppText>
          <View style={styles.track}>
            {progress > 0 ? <View style={[styles.fill, { width: `${progress * 100}%` }]} /> : null}
          </View>
          {progress >= 1 ? <AppText tone="success">{t('stats.goalReached')}</AppText> : null}
        </View>
      ) : (
        <AppText tone="muted">{t('stats.goalNone')}</AppText>
      )}
      <ChipGroup<GoalChoice>
        label={t('stats.goalPick')}
        options={[
          ...GOAL_HOURS.map((h) => ({ value: `${h}` as GoalChoice, label: t('stats.goalHours', { count: h }) })),
          { value: 'none', label: t('stats.goalOff') },
        ]}
        value={goal ? (`${goal / 60}` as GoalChoice) : 'none'}
        onChange={(v) => void choose(v)}
      />
      {failed ? <AppText tone="danger">{t('common.tryAgain')}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.mint, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.sm },
  progressWrap: { gap: spacing.xs },
  track: { height: chart.hBarHeight, borderRadius: chart.barRadius, backgroundColor: colors.surface },
  fill: { height: chart.hBarHeight, borderRadius: chart.barRadius, backgroundColor: colors.primary },
});
