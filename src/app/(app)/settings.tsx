import { Screen } from '@/components/ui';
import {
  AccountSection,
  LegalSection,
  NotificationsSection,
  PrivacySection,
  SupportSection,
} from '@/features/settings';

/** Settings, one section per feature (src/features/settings). */
export default function SettingsScreen() {
  return (
    <Screen centered={false}>
      <AccountSection />
      <PrivacySection />
      <NotificationsSection />
      <SupportSection />
      <LegalSection />
    </Screen>
  );
}
