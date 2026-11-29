import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup } from '@/components/ui';
import { chart, colors, radii, spacing } from '@/theme';

import { formatMinutes } from '../format';
import { GOAL_HOURS, goalProgress, minutesLeft, setWeeklyGoal, type WeekGoal } from '../weekGoal';

type GoalChoice = 'none' | `${(typeof GOAL_HOURS)[number]}`;

const toChoice = (minutes: number | null): GoalChoice =>
  minutes && GOAL_HOURS.some((h) => h * 60 === minutes) ? (`${minutes / 60}` as GoalChoice) : 'none';

/**
 * Weekly goal (SP9, free): progress bar for this week, time left, and the goal picker.
 * Reach the goal → the weekly streak goes up. A change starts next Monday (server rule),
 * so the card says so. `onChanged` reloads the goal + streak.
 */
export function GoalCard({ goal, onChanged }: { goal: WeekGoal; onChanged: () => void }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const { weekMinutes, goalMinutes } = goal;
  const progress = goalProgress(weekMinutes, goalMinutes);
  const left = minutesLeft(weekMinutes, goalMinutes);
  const minutes = (m: number) => formatMinutes(t, m);

  async function choose(choice: GoalChoice) {
    setBusy(true);
    setFailed(false);
    try {
      await setWeeklyGoal(choice === 'none' ? null : Number(choice) * 60);
      onChanged();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.card}>
      <AppText variant="subtitle">{t('stats.goalTitle')}</AppText>
      {goalMinutes ? (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
          style={styles.progressWrap}
        >
          <AppText>{t('stats.goalProgress', { done: minutes(weekMinutes), goal: minutes(goalMinutes) })}</AppText>
          <View style={styles.track}>
            {progress > 0 ? <View style={[styles.fill, { width: `${progress * 100}%` }]} /> : null}
          </View>
          {goal.weekDone ? (
            <AppText tone="success">{t('stats.goalReached')}</AppText>
          ) : (
            <AppText variant="caption" tone="muted">
              {t('stats.goalLeft', { left: minutes(left), count: goal.daysLeft })}
            </AppText>
          )}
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
        value={toChoice(goal.nextGoalMinutes)}
        onChange={(v) => {
          if (!busy) void choose(v);
        }}
      />
      {goal.goalChangesNextWeek ? (
        <AppText variant="caption" tone="muted" accessibilityLiveRegion="polite">
          {goal.nextGoalMinutes
            ? t('stats.goalFromMonday', { goal: minutes(goal.nextGoalMinutes) })
            : t('stats.goalOffFromMonday')}
        </AppText>
      ) : null}
      <AppText variant="caption" tone="muted">
        {t('stats.goalHowItWorks')}
      </AppText>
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
