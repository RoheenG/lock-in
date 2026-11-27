import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { fetchMyWeekGoal, type WeekGoal } from '../weekGoal';
import { GoalCard } from './GoalCard';
import { WeekFreezeCard } from './WeekFreezeCard';

/**
 * My stats screen: weekly goal + (Studdle+) week freezes. `reloadKey` changes when the
 * screen regains focus; `onStreakChanged` reloads the stats above (the streak number).
 */
export function WeekGoalSection({ reloadKey, onStreakChanged }: { reloadKey: number; onStreakChanged: () => void }) {
  const [goal, setGoal] = useState<WeekGoal | null>(null);

  const load = useCallback(() => {
    fetchMyWeekGoal()
      .then(setGoal)
      .catch(() => setGoal(null));
  }, []);
  useEffect(load, [load, reloadKey]);

  if (!goal) return null;

  // Reloads the stats screen, which bumps reloadKey, which reloads this section too.
  return (
    <View style={styles.wrapper}>
      <GoalCard goal={goal} onChanged={onStreakChanged} />
      <WeekFreezeCard goal={goal} onFrozen={onStreakChanged} />
    </View>
  );
}

const styles = StyleSheet.create({ wrapper: { gap: spacing.lg } });
