import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';

/** Settings → Legal → Privacy Policy. Placeholder until the real policy is written (before launch). */
export default function PrivacyPolicyScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AppText variant="title">{t('legal.privacyPolicy')}</AppText>
      <AppText tone="muted">{t('legal.privacyDraftNote')}</AppText>
      {(['collect', 'location', 'photo', 'who', 'delete'] as const).map((k) => (
        <AppText key={k}>{t(`legal.privacySummary.${k}`)}</AppText>
      ))}
    </Screen>
  );
}
