import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

/** Question ids under `help.faq.<id>.q / .a` in the locale files (same order on screen). */
const FAQ = ['what', 'whoSees', 'photo', 'ghost', 'autoEnd', 'classmates', 'block', 'delete'] as const;

/** Simple in-app Help & FAQ: one card per question. */
export function HelpFaq() {
  const { t } = useTranslation();
  return (
    <View style={styles.list}>
      <AppText variant="title">{t('support.help')}</AppText>
      {FAQ.map((id) => (
        <View key={id} style={styles.card}>
          <AppText variant="subtitle" accessibilityRole="header">
            {t(`help.faq.${id}.q`)}
          </AppText>
          <AppText tone="muted">{t(`help.faq.${id}.a`)}</AppText>
        </View>
      ))}
      <AppText variant="caption" tone="muted">
        {t('help.more')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
