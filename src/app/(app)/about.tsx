import { useTranslation } from 'react-i18next';

import { AppText, BuildStamp, Screen } from '@/components/ui';

/** Settings → Legal → Licenses & credits (kept in sync with LICENSES.md). */
export default function AboutScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AppText variant="title">{t('legal.licenses')}</AppText>
      <AppText>{t('settings.creditsIcons')}</AppText>
      <AppText>{t('settings.creditsFont')}</AppText>
      <AppText>{t('legal.creditsMaps')}</AppText>
      <AppText>{t('legal.creditsOpenSource')}</AppText>
      <BuildStamp />
    </Screen>
  );
}
