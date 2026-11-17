import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen } from '@/components/ui';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';
import { signOut } from '@/features/auth';

/** Under-18 accounts land here permanently. They can only sign out or delete. */
export default function AgeBlockedScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <AppText variant="title">{t('age.blockedTitle')}</AppText>
      <AppText tone="muted">{t('age.blockedBody')}</AppText>
      <DeleteAccountButton label={t('age.deleteAccount')} />
      <Button label={t('common.signOut')} variant="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}
