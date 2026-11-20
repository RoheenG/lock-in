import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ListRow, Screen } from '@/components/ui';
import { AccountSection, NotificationsSection, PrivacySection, SettingsSection } from '@/features/settings';

/** Settings, one section per feature (src/features/settings). */
export default function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AccountSection />
      <PrivacySection />
      <NotificationsSection />
      <SettingsSection title={t('settings.legal')}>
        <ListRow icon="document-text-outline" label={t('settings.terms')} onPress={() => router.push('/terms')} />
        <ListRow icon="heart-outline" label={t('settings.about')} onPress={() => router.push('/about')} />
      </SettingsSection>
    </Screen>
  );
}
