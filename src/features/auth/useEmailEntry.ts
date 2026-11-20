import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { emailDomain, fetchAllowedDomains } from './api';

/**
 * Email field state + validation shared by Log in and Sign up: checks the format and that the
 * domain is a university one (from `school_email_domains`; the server trigger enforces it too).
 */
export function useEmailEntry(initial = '') {
  const { t } = useTranslation();
  const [email, setEmail] = useState(initial);
  const [domains, setDomains] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAllowedDomains()
      .then(setDomains)
      .catch(() => setDomains([])); // retried in validEmail()
  }, []);

  /** Returns the normalised email, or null after showing why it can't be used. */
  async function validEmail(): Promise<string | null> {
    setError(null);
    const domain = emailDomain(email);
    if (!domain) {
      setError(t('auth.invalidEmail'));
      return null;
    }
    let allowed = domains;
    if (allowed.length === 0) {
      allowed = await fetchAllowedDomains().catch(() => []);
      setDomains(allowed);
    }
    // "Use your university email" only when we KNOW the domain isn't allowed.
    if (allowed.length > 0 && !allowed.includes(domain)) {
      setError(t('auth.domainNotAllowed', { domains: allowed.map((d) => `@${d}`).join(', ') }));
      return null;
    }
    return email.trim().toLowerCase();
  }

  const fieldProps = {
    label: t('auth.emailLabel'),
    placeholder: t('auth.emailPlaceholder', { domain: domains[0] ?? 'uottawa.ca' }),
    hint: domains.length ? t('auth.emailHint', { domains: domains.map((d) => `@${d}`).join(', ') }) : undefined,
    error,
    value: email,
    onChangeText: setEmail,
    autoCapitalize: 'none' as const,
    autoComplete: 'email' as const,
    autoCorrect: false,
    keyboardType: 'email-address' as const,
    textContentType: 'emailAddress' as const,
  };

  return { email, setError, validEmail, fieldProps };
}
