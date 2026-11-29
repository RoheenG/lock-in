import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import { freezeLastWeek, type FreezeResult, type WeekGoal } from '../weekGoal';

/**
 * Studdle+ members only: freezes left this month, and "Save my streak" when I missed
 * last week's goal (the server decides; see freeze_last_week). `onFrozen` reloads.
 */
export function WeekFreezeCard({ goal, onFrozen }: { goal: WeekGoal; onFrozen: () => void }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<FreezeResult | null>(null);

  if (!goal.isPlus || (!goal.goalMinutes && !goal.canFreezeLastWeek)) return null;

  async function onFreeze() {
    setBusy(true);
    const r = await freezeLastWeek();
    setBusy(false);
    setResult(r);
    onFrozen();
  }

  return (
    <View style={styles.card}>
      <AppText variant="subtitle">{t('stats.freezesTitle')}</AppText>
      <AppText variant="caption" tone="muted">
        {t('stats.freezesLeft', { count: goal.freezesLeftThisMonth })}
      </AppText>
      {goal.canFreezeLastWeek ? (
        <>
          <AppText>{t('stats.freezeOffer')}</AppText>
          <Button label={t('stats.freezeButton')} onPress={() => void onFreeze()} loading={busy} />
        </>
      ) : null}
      {result ? (
        <AppText variant="caption" tone={result === 'ok' ? 'success' : 'danger'} accessibilityLiveRegion="polite">
          {t(`stats.freezeResult.${result}`)}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.sky, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.sm },
});
