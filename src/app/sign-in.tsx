import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen, TextField } from '@/components/ui';
import { emailDomain, fetchAllowedDomains, sendEmailCode } from '@/features/auth';
import { DevAccounts } from '@/features/auth/DevAccounts';

export default function SignInScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [domains, setDomains] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<'code' | 'password' | null>(null);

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

  /** Checks format + allowed domain. Returns the normalised email, or null after showing why. */
  async function validEmail(): Promise<string | null> {
    setError(null);
    const domain = emailDomain(email);
    if (!domain) {
      setError(t('auth.invalidEmail'));
      return null;
    }
    const allowed = await allowedDomains();
    // "Use your university email" only when we KNOW the domain isn't allowed.
    if (allowed.length > 0 && !allowed.includes(domain)) {
      setError(t('auth.domainNotAllowed', { domains: allowed.map((d) => `@${d}`).join(', ') }));
      return null;
    }
    return email.trim().toLowerCase();
  }

  /** "Email me a code": signs in existing accounts and is the ONLY way to sign up. */
  async function onEmailCode() {
    setLoading('code');
    const address = await validEmail();
    if (!address) return setLoading(null);
    const code = await sendEmailCode(address);
    setLoading(null);
    if (code === null) router.push({ pathname: '/verify-code', params: { email: address } });
    else if (code === 'rate_limited') setError(t('auth.tooManyRequests'));
    else setError(t('common.tryAgain'));
  }

  /** "Log in with password": next screen asks for the password (accounts that set one). */
  async function onPassword() {
    setLoading('password');
    const address = await validEmail();
    setLoading(null);
    if (address) router.push({ pathname: '/password-sign-in', params: { email: address } });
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
        returnKeyType="go"
        onSubmitEditing={() => void onPassword()}
      />
      <Button label={t('auth.logInWithPassword')} onPress={() => void onPassword()} loading={loading === 'password'} />
      <Button
        label={t('auth.emailMeACode')}
        variant="secondary"
        onPress={() => void onEmailCode()}
        loading={loading === 'code'}
      />
      <AppText variant="caption" tone="muted">
        {t('auth.newHereHint')}
      </AppText>
      <DevAccounts />
    </Screen>
  );
}
