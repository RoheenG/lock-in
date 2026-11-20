import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen, TextField } from '@/components/ui';
import { sendEmailCode, verifyEmailCode } from '@/features/auth';
import { config } from '@/lib/config';

export default function VerifyCodeScreen() {
  const { t } = useTranslation();
  const { email = '', mode = 'signup' } = useLocalSearchParams<{ email: string; mode?: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onVerify() {
    setError(null);
    setLoading(true);
    const result = await verifyEmailCode(email, code);
    setLoading(false);
    // On success the auth listener updates the stage and the gate navigates.
    if (result === 'rate_limited') setError(t('auth.tooManyRequests'));
    else if (result !== null) setError(t('auth.invalidCode'));
  }

  async function onResend() {
    setError(null);
    const result = await sendEmailCode(email, mode === 'login' ? 'login' : 'signup');
    if (result === null) setInfo(t('auth.codeResent'));
    else setError(result === 'rate_limited' ? t('auth.tooManyRequests') : t('common.tryAgain'));
  }

  return (
    <Screen>
      <AppText variant="title">{t('auth.codeTitle')}</AppText>
      <AppText tone="muted">{t('auth.codeSubtitle', { length: config.otpLength, email })}</AppText>
      <TextField
        label={t('auth.codeLabel')}
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, config.otpLength))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={config.otpLength}
        error={error}
        hint={info ?? undefined}
        onSubmitEditing={onVerify}
      />
      <Button
        label={t('auth.verify')}
        onPress={onVerify}
        loading={loading}
        disabled={code.length !== config.otpLength}
      />
      <Button label={t('auth.resend')} variant="ghost" onPress={onResend} />
      <Button label={t('auth.useDifferentEmail')} variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
