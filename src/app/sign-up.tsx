import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen, TextField } from '@/components/ui';
import { sendEmailCode, useEmailEntry } from '@/features/auth';

/** Sign up: university email → 6-digit code → onboarding. The only way to create an account. */
export default function SignUpScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ email?: string }>();
  const { setError, validEmail, fieldProps } = useEmailEntry(params.email ?? '');
  const [loading, setLoading] = useState(false);

  async function onSendCode() {
    setLoading(true);
    const address = await validEmail();
    if (!address) return setLoading(false);
    const result = await sendEmailCode(address, 'signup');
    setLoading(false);
    if (result === null) router.push({ pathname: '/verify-code', params: { email: address, mode: 'signup' } });
    else setError(t(result === 'rate_limited' ? 'auth.tooManyRequests' : 'common.tryAgain'));
  }

  return (
    <Screen>
      <AppText variant="title">{t('welcome.signUpTitle')}</AppText>
      <AppText tone="muted">{t('welcome.signUpSubtitle')}</AppText>
      <TextField {...fieldProps} returnKeyType="send" onSubmitEditing={() => void onSendCode()} />
      <Button label={t('auth.emailMeACode')} onPress={() => void onSendCode()} loading={loading} />
      <Button label={t('welcome.haveAccount')} variant="ghost" onPress={() => router.replace('/log-in')} />
    </Screen>
  );
}
