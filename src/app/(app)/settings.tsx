import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';
import {
  AccountSection,
  AppSection,
  LegalSection,
  NotificationsSection,
  PrivacySection,
  SupportSection,
} from '@/features/settings';

/** Settings, one section per feature (src/features/settings). Delete my account comes last, on its own. */
export default function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AccountSection />
      <PrivacySection />
      <NotificationsSection />
      <AppSection />
      <SupportSection />
      <LegalSection />
      <DeleteAccountButton label={t('settings.deleteAccount')} />
    </Screen>
  );
}
