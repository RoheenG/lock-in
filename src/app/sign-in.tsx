import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen } from '@/components/ui';
import { DevAccounts } from '@/features/auth/DevAccounts';

/** Welcome: two clear paths. Log in (existing account) or Sign up (new, by email code). */
export default function WelcomeScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <AppText variant="hero">{t('common.appName')}</AppText>
      <AppText variant="title">{t('auth.welcomeTitle')}</AppText>
      <AppText tone="muted">{t('auth.welcomeSubtitle')}</AppText>
      <Button label={t('welcome.logIn')} onPress={() => router.push('/log-in')} />
      <Button label={t('welcome.signUp')} variant="secondary" onPress={() => router.push('/sign-up')} />
      <DevAccounts />
    </Screen>
  );
}
