import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { useIconChoice } from '@/features/icon';

import { ProfilePictures } from './ProfilePictures';

/**
 * Last onboarding step: optional real photo ("only friends see it"), then Finish.
 * `onFinish` completes onboarding; it resolves false on failure.
 */
export function PhotoStep({ onBack, onFinish }: { onBack: () => void; onFinish: () => Promise<boolean> }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { choice: icon } = useIconChoice();

  async function finish() {
    setError(null);
    setFinishing(true);
    if (!(await onFinish())) {
      setError(t('common.tryAgain'));
      setFinishing(false);
    }
  }

  return (
    <>
      <AppText variant="title">{t('photo.title')}</AppText>
      <AppText tone="muted">{t('photo.subtitle')}</AppText>
      <ProfilePictures icon={icon} onBusyChange={setBusy} />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('onboarding.finish')} onPress={() => void finish()} loading={finishing} disabled={busy} />
      <Button label={t('common.back')} variant="ghost" onPress={onBack} disabled={busy || finishing} />
    </>
  );
}
