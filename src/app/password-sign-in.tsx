import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen } from '@/components/ui';
import { sendEmailCode, useAuth } from '@/features/auth';
import { PasswordSignIn } from '@/features/auth/PasswordSignIn';

/** Step 2 of "Log in with password". "Forgot password?" = code, then set a new password. */
export default function PasswordSignInScreen() {
  const { t } = useTranslation();
  const { setFlow } = useAuth();
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function onForgot() {
    setError(null);
    setSending(true);
    // Same code as normal sign-in (never reveals whether the email has an account).
    const result = await sendEmailCode(email);
    setSending(false);
    if (result === 'rate_limited') return setError(t('auth.tooManyRequests'));
    if (result !== null) return setError(t('common.tryAgain'));
    setFlow({ passwordResetPending: true });
    router.push({ pathname: '/verify-code', params: { email, reset: '1' } });
  }

  return (
    <Screen>
      <AppText variant="title">{t('auth.passwordSignInTitle')}</AppText>
      <AppText tone="muted">{email}</AppText>
      <PasswordSignIn email={email} onError={setError} onForgot={() => void onForgot()} forgotLoading={sending} />
      {error ? <AppText tone="danger">{error}</AppText> : null}
      <Button label={t('auth.useDifferentEmail')} variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
