import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, TextField } from '@/components/ui';

import { emailDomain, signInWithPassword } from './api';

/**
 * Password half of the sign-in screen (for accounts that set a password in Settings).
 * On success the auth listener updates the stage and the gate navigates.
 */
export function PasswordSignIn({ email, onError }: { email: string; onError: (message: string | null) => void }) {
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
      <Button label={t('auth.signIn')} onPress={() => void onSignIn()} loading={loading} />
    </>
  );
}
