import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, ListGroup, ListRow, Screen } from '@/components/ui';
import { signOut } from '@/features/auth';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';

// F6 (Younes-SEG) adds a "Blocked users" row to the Privacy group.
export default function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AppText variant="label" tone="muted">
        {t('settings.legal')}
      </AppText>
      <ListGroup>
        <ListRow icon="document-text-outline" label={t('settings.terms')} onPress={() => router.push('/terms')} />
        <ListRow icon="heart-outline" label={t('settings.about')} onPress={() => router.push('/about')} />
      </ListGroup>
      <AppText variant="label" tone="muted">
        {t('settings.account')}
      </AppText>
      <ListGroup>
        <ListRow icon="log-out-outline" label={t('common.signOut')} onPress={() => void signOut()} />
      </ListGroup>
      <DeleteAccountButton label={t('settings.deleteAccount')} />
    </Screen>
  );
}
