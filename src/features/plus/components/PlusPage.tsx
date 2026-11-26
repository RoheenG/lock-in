import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { showToast } from '@/lib/toast';
import { colors, radii, spacing } from '@/theme';

import { usePlus } from '../usePlus';
import { usePlusOnSale } from '../usePlusOnSale';
import { PlusBenefits } from './PlusBenefits';
import { PlusMember } from './PlusMember';
import { PlusOffers } from './PlusOffers';

/** The Studdle+ page (SP7): status for members, offers + restore for everyone else. */
export function PlusPage() {
  const { t } = useTranslation();
  const { plus, loaded, waitForPlus } = usePlus();
  const onSale = usePlusOnSale();
  const [waiting, setWaiting] = useState(false);

  async function onBought() {
    setWaiting(true);
    const ok = await waitForPlus();
    setWaiting(false);
    showToast(t(ok ? 'plus.welcome' : 'plus.pending'));
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.hero}>
        <AppText variant="hero">{t('plus.name')}</AppText>
        <AppText>{t('plus.tagline')}</AppText>
      </View>
      {/* Beta: everything is free, no store (app_config plus_free_for_all). */}
      {!onSale ? <AppText variant="subtitle">{t('plus.freeDuringBeta')}</AppText> : null}
      {onSale && plus.isPlus ? <PlusMember plus={plus} /> : null}
      <PlusBenefits />
      {waiting ? <AppText tone="muted">{t('plus.activating')}</AppText> : null}
      {onSale && loaded && !plus.isPlus ? <PlusOffers onBought={onBought} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.lg },
  hero: { backgroundColor: colors.lavender, borderRadius: radii.xl, padding: spacing.xl, gap: spacing.xs },
});
