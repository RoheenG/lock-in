import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen, TextField } from '@/components/ui';
import { emailDomain, fetchAllowedDomains, sendEmailCode } from '@/features/auth';
import { DevAccounts } from '@/features/auth/DevAccounts';
import { PasswordSignIn } from '@/features/auth/PasswordSignIn';

export default function SignInScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [domains, setDomains] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [usePassword, setUsePassword] = useState(false);

  useEffect(() => {
    fetchAllowedDomains()
      .then(setDomains)
      .catch(() => setDomains([])); // retried on submit; the server trigger enforces the rule anyway
  }, []);

  const domainList = domains.map((d) => `@${d}`).join(', ');

  /** Allowed domains, re-fetching once if the first load failed. Empty = unknown. */
  async function allowedDomains(): Promise<string[]> {
    if (domains.length > 0) return domains;
    try {
      const fresh = await fetchAllowedDomains();
      setDomains(fresh);
      return fresh;
    } catch {
      return [];
    }
  }

  async function onSubmit() {
    setError(null);
    const domain = emailDomain(email);
    if (!domain) return setError(t('auth.invalidEmail'));
    setLoading(true);
    const allowed = await allowedDomains();
    // "Use your university email" only when we KNOW the domain isn't allowed.
    if (allowed.length > 0 && !allowed.includes(domain)) {
      setLoading(false);
      return setError(t('auth.domainNotAllowed', { domains: allowed.map((d) => `@${d}`).join(', ') }));
    }
    const code = await sendEmailCode(email);
    setLoading(false);
    if (code === null) {
      router.push({ pathname: '/verify-code', params: { email: email.trim().toLowerCase() } });
    } else if (code === 'rate_limited') {
      setError(t('auth.tooManyRequests'));
    } else {
      setError(t('common.tryAgain'));
    }
  }

  return (
    <Screen>
      <AppText variant="hero">{t('common.appName')}</AppText>
      <AppText variant="title">{t('auth.welcomeTitle')}</AppText>
      <AppText tone="muted">{t('auth.welcomeSubtitle')}</AppText>
      <TextField
        label={t('auth.emailLabel')}
        placeholder={t('auth.emailPlaceholder', { domain: domains[0] ?? 'uottawa.ca' })}
        hint={domainList ? t('auth.emailHint', { domains: domainList }) : undefined}
        error={error}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType={usePassword ? 'next' : 'send'}
        onSubmitEditing={usePassword ? undefined : onSubmit}
      />
      {usePassword ? (
        <>
          <PasswordSignIn email={email} onError={setError} />
          <Button
            label={t('auth.useCodeInstead')}
            variant="ghost"
            onPress={() => {
              setError(null);
              setUsePassword(false);
            }}
          />
        </>
      ) : (
        <>
          <Button label={t('auth.sendCode')} onPress={onSubmit} loading={loading} />
          <Button
            label={t('auth.usePassword')}
            variant="ghost"
            onPress={() => {
              setError(null);
              setUsePassword(true);
            }}
          />
        </>
      )}
      <DevAccounts />
    </Screen>
  );
}
