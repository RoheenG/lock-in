import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ListRow } from '@/components/ui';
import { signOut, useAuth } from '@/features/auth';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';

import { SettingsSection } from './SettingsSection';

/** Account: Edit profile, Email (read-only), Password, Sign out, Delete my account. */
export function AccountSection() {
  const { t } = useTranslation();
  const { session } = useAuth();
  return (
    <SettingsSection title={t('settings.account')} footer={<DeleteAccountButton label={t('settings.deleteAccount')} />}>
      <ListRow icon="person-circle-outline" label={t('me.editProfile')} onPress={() => router.push('/edit-profile')} />
      {/* Read-only: the university email is the account (no change-email flow in v1). */}
      <ListRow icon="mail-outline" label={t('settings.email')} detail={session?.user.email ?? ''} />
      <ListRow icon="key-outline" label={t('auth.passwordTitle')} onPress={() => router.push('/password')} />
      <ListRow icon="log-out-outline" label={t('common.signOut')} onPress={() => void signOut()} />
    </SettingsSection>
  );
}
