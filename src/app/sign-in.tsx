import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen, TextField } from '@/components/ui';
import { emailDomain, fetchAllowedDomains, sendEmailCode } from '@/features/auth';

export default function SignInScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [domains, setDomains] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllowedDomains()
      .then(setDomains)
      .catch(() => setDomains([])); // server hook still enforces the rule
  }, []);

  const domainList = domains.map((d) => `@${d}`).join(', ');

  async function onSubmit() {
    setError(null);
    const domain = emailDomain(email);
    if (!domain) return setError(t('auth.invalidEmail'));
    if (domains.length > 0 && !domains.includes(domain)) {
      return setError(t('auth.domainNotAllowed', { domains: domainList }));
    }
    setLoading(true);
    const code = await sendEmailCode(email);
    setLoading(false);
    if (code === null) {
      router.push({ pathname: '/verify-code', params: { email: email.trim().toLowerCase() } });
    } else if (code === 'domain_not_allowed') {
      setError(t('auth.domainNotAllowed', { domains: domainList || '@uottawa.ca' }));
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
        returnKeyType="send"
        onSubmitEditing={onSubmit}
      />
      <Button label={t('auth.sendCode')} onPress={onSubmit} loading={loading} />
    </Screen>
  );
}
