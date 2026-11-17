import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen } from '@/components/ui';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';
import { signOut } from '@/features/auth';

// Placeholder home until onboarding + tabs land. Delete account moves to Settings.
export default function HomeScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <AppText variant="title">{t('home.title')}</AppText>
      <AppText tone="muted">{t('home.body')}</AppText>
      <Button label={t('common.signOut')} variant="secondary" onPress={() => void signOut()} />
      <DeleteAccountButton label={t('home.deleteAccount')} />
    </Screen>
  );
}
