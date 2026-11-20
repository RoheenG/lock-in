import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen, TextField } from '@/components/ui';
import { sendEmailCode, useEmailEntry } from '@/features/auth';

/** Log in: email → Password or Email me a code. Unknown email → "no account" + Sign up. */
export default function LogInScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ email?: string }>();
  const { email, setError, validEmail, fieldProps } = useEmailEntry(params.email ?? '');
  const [loading, setLoading] = useState<'password' | 'code' | null>(null);
  const [noAccount, setNoAccount] = useState(false);

  async function onPassword() {
    setNoAccount(false);
    setLoading('password');
    const address = await validEmail();
    setLoading(null);
    if (address) router.push({ pathname: '/password-sign-in', params: { email: address } });
  }

  async function onCode() {
    setNoAccount(false);
    setLoading('code');
    const address = await validEmail();
    if (!address) return setLoading(null);
    const result = await sendEmailCode(address, 'login');
    setLoading(null);
    if (result === null) router.push({ pathname: '/verify-code', params: { email: address, mode: 'login' } });
    else if (result === 'no_account') setNoAccount(true);
    else setError(t(result === 'rate_limited' ? 'auth.tooManyRequests' : 'common.tryAgain'));
  }

  return (
    <Screen>
      <AppText variant="title">{t('welcome.logInTitle')}</AppText>
      <TextField {...fieldProps} returnKeyType="go" onSubmitEditing={() => void onPassword()} />
      <Button label={t('welcome.withPassword')} onPress={() => void onPassword()} loading={loading === 'password'} />
      <Button
        label={t('auth.emailMeACode')}
        variant="secondary"
        onPress={() => void onCode()}
        loading={loading === 'code'}
      />
      {noAccount ? (
        <>
          <AppText tone="danger">{t('welcome.noAccount')}</AppText>
          <Button
            label={t('welcome.signUpInstead')}
            onPress={() => router.replace({ pathname: '/sign-up', params: { email: email.trim().toLowerCase() } })}
          />
        </>
      ) : (
        <Button label={t('welcome.newHere')} variant="ghost" onPress={() => router.replace('/sign-up')} />
      )}
    </Screen>
  );
}
