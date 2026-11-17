import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';

// TODO(legal): replace the draft text in src/i18n/locales/en.json → terms.body before launch.
export default function TermsScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <AppText>{t('terms.body')}</AppText>
    </Screen>
  );
}
