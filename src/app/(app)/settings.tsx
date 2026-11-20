import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, ListGroup, ListRow, Screen } from '@/components/ui';
import { signOut } from '@/features/auth';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';
import { DefaultVisibilitySetting } from '@/features/lockin/components/DefaultVisibilitySetting';

export default function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <AppText variant="label" tone="muted">
        {t('safety.privacy')}
      </AppText>
      <DefaultVisibilitySetting />
      <ListGroup>
        <ListRow
          icon="hand-left-outline"
          label={t('safety.blockedUsers')}
          onPress={() => router.push('/blocked-users')}
        />
      </ListGroup>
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
        <ListRow icon="key-outline" label={t('auth.passwordTitle')} onPress={() => router.push('/password')} />
        <ListRow icon="log-out-outline" label={t('common.signOut')} onPress={() => void signOut()} />
      </ListGroup>
      <DeleteAccountButton label={t('settings.deleteAccount')} />
    </Screen>
  );
}
