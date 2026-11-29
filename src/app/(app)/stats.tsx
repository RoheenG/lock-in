import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';
import { fetchMyStats, type LockInStats } from '@/features/stats';
import { StatsView } from '@/features/stats/components/StatsView';
import { DeepStatsSection } from '@/features/stats/components/DeepStatsSection';
import { WeekGoalSection } from '@/features/stats/components/WeekGoalSection';
import { colors } from '@/theme';

export default function StatsScreen() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<LockInStats | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(() => {
    setReloadKey((k) => k + 1);
    fetchMyStats()
      .then((s) => {
        setStats(s);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, []);
  useFocusEffect(load);

  return (
    <Screen centered={false}>
      {failed ? <AppText tone="danger">{t('common.tryAgain')}</AppText> : null}
      {stats ? <StatsView stats={stats} /> : !failed ? <ActivityIndicator color={colors.primary} /> : null}
      {stats ? <WeekGoalSection reloadKey={reloadKey} onStreakChanged={load} /> : null}
      {stats ? <DeepStatsSection reloadKey={reloadKey} /> : null}
    </Screen>
  );
}
