import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { AvatarBuilder, useAvatarDraft } from '@/features/avatar';

import { completeOnboarding } from '../api';

/** Last onboarding step: build an avatar, save it, then finish (the gate opens the map). */
export function AvatarStep({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { refresh } = useAuth();
  const { draft, setDraft, saving, save } = useAvatarDraft();
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFinish() {
    setError(null);
    if (!(await save())) return setError(t('common.tryAgain'));
    setFinishing(true);
    try {
      await completeOnboarding();
      await refresh(); // stage → ready
    } catch {
      setError(t('common.tryAgain'));
      setFinishing(false);
    }
  }

  return (
    <>
      <AppText variant="title">{t('avatar.stepTitle')}</AppText>
      <AppText tone="muted">{t('avatar.stepSubtitle')}</AppText>
      <AvatarBuilder value={draft} onChange={setDraft} />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('onboarding.finish')} onPress={() => void onFinish()} loading={saving || finishing} />
      <Button label={t('common.back')} variant="ghost" onPress={onBack} />
    </>
  );
}
