import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui';
import { SetPasswordForm } from '@/features/auth/SetPasswordForm';

/** Settings → Password. */
export default function PasswordScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <Stack.Screen options={{ title: t('auth.passwordTitle') }} />
      <SetPasswordForm onDone={() => (router.canGoBack() ? router.back() : router.replace('/settings'))} />
    </Screen>
  );
}
