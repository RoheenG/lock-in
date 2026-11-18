import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';
import { useAuth } from '@/features/auth';

/**
 * Shown when the server says the profile isn't finished (`not_allowed`). Re-reads the account:
 * if something required is missing, the auth gate moves the user into onboarding at the first
 * missing step; otherwise it opens Edit profile.
 */
export function FinishProfileButton() {
  const { t } = useTranslation();
  const { refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      label={t('lockIn.finishProfile')}
      variant="secondary"
      loading={busy}
      onPress={async () => {
        setBusy(true);
        await refresh();
        setBusy(false);
        router.push('/edit-profile');
      }}
    />
  );
}
