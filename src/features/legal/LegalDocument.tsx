import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { env } from '@/lib/config';
import { spacing } from '@/theme';

/*
 * Terms of Use + Privacy Policy, rendered from i18n (`legalDocs.*` in en.json) so French can
 * be added later. Section order lives here; the text lives in en.json.
 * Before launch: legal review, a real support email (EXPO_PUBLIC_SUPPORT_EMAIL), and a public
 * web copy for the App Store / Play listing (see ISSUES.md).
 */
const TERMS = [
  'about',
  'eligibility',
  'account',
  'rules',
  'meeting',
  'content',
  'moderation',
  'privacy',
  'service',
  'plus',
  'liability',
  'ending',
  'law',
  'changes',
] as const;

const PRIVACY = [
  'collect',
  'notCollect',
  'use',
  'visibility',
  'providers',
  'retention',
  'rights',
  'security',
  'age',
  'changes',
] as const;

export type LegalDoc = 'terms' | 'privacy';

export function LegalDocument({ doc, showTitle = true }: { doc: LegalDoc; showTitle?: boolean }) {
  const { t } = useTranslation();
  const sections =
    doc === 'terms'
      ? TERMS.map((k) => ({ k, title: t(`legalDocs.terms.${k}.title`), body: t(`legalDocs.terms.${k}.body`) }))
      : PRIVACY.map((k) => ({ k, title: t(`legalDocs.privacy.${k}.title`), body: t(`legalDocs.privacy.${k}.body`) }));

  return (
    <View style={styles.wrapper}>
      {showTitle ? <AppText variant="title">{t(`legalDocs.${doc}.title`)}</AppText> : null}
      <AppText variant="caption" tone="muted">
        {t('legalDocs.updated')}
      </AppText>
      <AppText>{t(`legalDocs.${doc}.intro`)}</AppText>
      {sections.map((s) => (
        <View key={s.k} style={styles.section}>
          <AppText variant="subtitle" accessibilityRole="header">
            {s.title}
          </AppText>
          <AppText>{s.body}</AppText>
        </View>
      ))}
      <AppText tone="muted">{t('legalDocs.contactLine', { email: env.supportEmail })}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.lg },
  section: { gap: spacing.xs },
});
