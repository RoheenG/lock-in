import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

/** What Plus gives today, and what's coming. Only list what really exists (store rules). */
export function PlusBenefits() {
  const { t } = useTranslation();
  return (
    <View style={styles.card}>
      <AppText variant="subtitle">{t('plus.nowTitle')}</AppText>
      <AppText>{t('plus.benefitFreezes')}</AppText>
      <AppText variant="subtitle">{t('plus.soonTitle')}</AppText>
      <AppText tone="muted">{t('plus.benefitsSoon')}</AppText>
      <AppText variant="caption" tone="muted">
        {t('plus.alwaysFree')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.sm },
});
