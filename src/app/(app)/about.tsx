import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';

/** Credits required/promised in LICENSES.md. */
export default function AboutScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AppText variant="title">{t('common.appName')}</AppText>
      <AppText>{t('settings.creditsAvatars')}</AppText>
      <AppText>{t('settings.creditsFont')}</AppText>
    </Screen>
  );
}
