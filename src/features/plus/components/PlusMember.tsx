import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import type { MyPlus } from '../api';
import { openManageSubscription } from '../store';

/** "You have Studdle+" + until when + manage / cancel in the store. */
export function PlusMember({ plus }: { plus: MyPlus }) {
  const { t, i18n } = useTranslation();
  const date = plus.expiresAt
    ? new Date(plus.expiresAt).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })
    : null;
  const line = !date
    ? t('plus.noEnd')
    : plus.isTrial
      ? t('plus.trialUntil', { date })
      : plus.willRenew
        ? t('plus.renewsOn', { date })
        : t('plus.endsOn', { date });
  return (
    <View style={styles.card}>
      <AppText variant="title">{t('plus.memberTitle')}</AppText>
      <AppText>{line}</AppText>
      {plus.store ? (
        <Button label={t('plus.manage')} variant="secondary" onPress={() => void openManageSubscription()} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primarySoft, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.sm },
});
