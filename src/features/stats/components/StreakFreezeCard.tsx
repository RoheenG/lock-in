import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import { fetchMyStreakFreezes, freezeYesterday, type FreezeResult, type StreakFreezes } from '../freezes';

/**
 * My stats only, Studdle+ members only: freezes left this month, and "Save my streak"
 * when I missed yesterday. `onFrozen` reloads the stats so the streak shows again.
 */
export function StreakFreezeCard({ onFrozen }: { onFrozen: () => void }) {
  const { t } = useTranslation();
  const [state, setState] = useState<StreakFreezes | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<FreezeResult | null>(null);

  const load = useCallback(() => {
    fetchMyStreakFreezes()
      .then(setState)
      .catch(() => setState(null));
  }, []);
  useEffect(load, [load]);

  if (!state?.isPlus) return null;

  async function onFreeze() {
    setBusy(true);
    const r = await freezeYesterday();
    setBusy(false);
    setResult(r);
    load();
    if (r === 'ok') onFrozen();
  }

  return (
    <View style={styles.card}>
      <AppText variant="subtitle">{t('stats.freezesTitle')}</AppText>
      <AppText variant="caption" tone="muted">
        {t('stats.freezesLeft', { count: state.leftThisMonth })}
      </AppText>
      {state.canFreezeYesterday ? (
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
