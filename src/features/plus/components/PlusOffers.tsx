import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { colors, spacing } from '@/theme';

import { buy, connectStore, fetchOffers, restore, storeState, type PlusOffer } from '../store';

/**
 * Yearly / monthly with the store's own prices, 7-day trial, Restore, Terms + Privacy.
 * `onBought` runs after a purchase or restore (the page then waits for the server).
 */
export function PlusOffers({ onBought }: { onBought: () => Promise<void> }) {
  const { t } = useTranslation();
  const { session } = useAuth();
  const state = storeState();
  const [offers, setOffers] = useState<PlusOffer[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const userId = session?.user.id;
    if (state !== 'ready' || !userId) return;
    connectStore(userId)
      .then(() => fetchOffers())
      .then(setOffers)
      .catch(() => setOffers([]));
  }, [state, session?.user.id]);

  async function run(key: string, action: () => Promise<string>) {
    setBusy(key);
    setMessage(null);
    const r = await action();
    if (r === 'ok') await onBought();
    else if (r !== 'cancelled') setMessage(t('plus.failed'));
    setBusy(null);
  }

  if (state !== 'ready') {
    return <AppText tone="muted">{t(`plus.unavailable.${state}`)}</AppText>;
  }
  if (offers === null) return <ActivityIndicator color={colors.primary} />;

  return (
    <View style={styles.wrapper}>
      {offers.length === 0 ? <AppText tone="muted">{t('plus.noOffers')}</AppText> : null}
      {offers.map((o) => (
        <View key={o.period} style={styles.offer}>
          <Button
            label={t(`plus.buy.${o.period}`, { price: o.price })}
            variant={o.period === 'yearly' ? 'primary' : 'secondary'}
            loading={busy === o.period}
            disabled={busy !== null}
            onPress={() => void run(o.period, () => buy(o))}
          />
          <AppText variant="caption" tone="muted" style={styles.center}>
            {t(`plus.trialThen.${o.period}`, { price: o.price })}
          </AppText>
        </View>
      ))}
      {message ? <AppText tone="danger">{message}</AppText> : null}
      <Button
        label={t('plus.restore')}
        variant="ghost"
        loading={busy === 'restore'}
        disabled={busy !== null}
        onPress={() => void run('restore', restore)}
      />
      <AppText variant="caption" tone="muted" style={styles.center}>
        {t('plus.fineprint')}
      </AppText>
      <View style={styles.links}>
        <Button label={t('settings.terms')} variant="ghost" onPress={() => router.push('/terms')} />
        <Button label={t('legal.privacyPolicy')} variant="ghost" onPress={() => router.push('/privacy-policy')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.md },
  offer: { gap: spacing.xs },
  center: { textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md },
});
