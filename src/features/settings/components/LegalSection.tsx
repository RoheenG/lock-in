import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ListRow } from '@/components/ui';
import { appVersion, buildInfo } from '@/lib/build';

import { SettingsSection } from './SettingsSection';

/** Legal: Terms, Privacy Policy, Licenses & credits, app version + build. */
export function LegalSection() {
  const { t } = useTranslation();
  const { commit } = buildInfo();
  return (
    <SettingsSection title={t('settings.legal')}>
      <ListRow icon="document-text-outline" label={t('settings.terms')} onPress={() => router.push('/terms')} />
      <ListRow
        icon="shield-checkmark-outline"
        label={t('legal.privacyPolicy')}
        onPress={() => router.push('/privacy-policy')}
      />
      <ListRow icon="heart-outline" label={t('legal.licenses')} onPress={() => router.push('/about')} />
      <ListRow
        icon="information-circle-outline"
        label={t('legal.version')}
        detail={t('legal.versionValue', { version: appVersion(), commit })}
      />
    </SettingsSection>
  );
}
