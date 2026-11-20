import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, TextField } from '@/components/ui';

import { emailDomain, signInWithPassword } from './api';

/**
 * Password field + Log in + "Forgot password?" for accounts that set a password.
 * On success the auth listener updates the stage and the gate navigates.
 */
export function PasswordSignIn({
  email,
  onError,
  onForgot,
  forgotLoading,
}: {
  email: string;
  onError: (message: string | null) => void;
  onForgot: () => void;
  forgotLoading: boolean;
}) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSignIn() {
    onError(null);
    if (!emailDomain(email)) return onError(t('auth.invalidEmail'));
    if (!password) return onError(t('auth.passwordRequired'));
    setLoading(true);
    const result = await signInWithPassword(email, password);
    setLoading(false);
    if (result === 'wrong_credentials') onError(t('auth.wrongPassword'));
    else if (result === 'not_confirmed') onError(t('auth.emailNotConfirmed'));
    else if (result === 'rate_limited') onError(t('auth.tooManyRequests'));
    else if (result !== null) onError(t('common.tryAgain'));
  }

  return (
    <>
      <TextField
        label={t('auth.passwordLabel')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={() => void onSignIn()}
      />
      <Button label={t('auth.logIn')} onPress={() => void onSignIn()} loading={loading} />
      <Button label={t('auth.forgotPassword')} variant="ghost" onPress={onForgot} loading={forgotLoading} />
    </>
  );
}
