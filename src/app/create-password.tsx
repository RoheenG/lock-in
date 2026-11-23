import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen } from '@/components/ui';
import { homeFor, useAuth } from '@/features/auth';
import { SetPasswordForm } from '@/features/auth/SetPasswordForm';
import { showToast } from '@/lib/toast';

/** Onboarding, right after the 18+ step: optional password for faster logins later. */
export default function CreatePasswordScreen() {
  const { t } = useTranslation();
  const { status, setFlow } = useAuth();
  const next = () => {
    setFlow({ offerPassword: false, passwordResetPending: false });
    router.replace(homeFor('needsProfile', status));
  };
  return (
    <Screen centered={false}>
      <AppText variant="title">{t('auth.createPasswordTitle')}</AppText>
      <SetPasswordForm
        onSaved={() => {
          showToast(t('auth.passwordSavedToast'));
          next();
        }}
      />
      <Button label={t('auth.skipForNow')} variant="ghost" onPress={next} />
    </Screen>
  );
}
