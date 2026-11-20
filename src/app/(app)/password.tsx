import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Button, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { SetPasswordForm } from '@/features/auth/SetPasswordForm';

/** Settings → Password; also "Set a new password" right after a Forgot-password code. */
export default function PasswordScreen() {
  const { t } = useTranslation();
  const { flow, setFlow } = useAuth();
  const resetting = flow.passwordResetPending;
  const finish = () => {
    if (resetting) {
      setFlow({ passwordResetPending: false });
      router.replace('/map');
    } else if (router.canGoBack()) router.back();
    else router.replace('/settings');
  };
  return (
    <Screen centered={false}>
      <Stack.Screen options={{ title: t(resetting ? 'auth.resetPasswordTitle' : 'auth.passwordTitle') }} />
      <SetPasswordForm onDone={finish} />
      {resetting ? <Button label={t('auth.skipForNow')} variant="ghost" onPress={finish} /> : null}
    </Screen>
  );
}
