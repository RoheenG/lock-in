import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { IconPicker, useIconChoice } from '@/features/icon';

/** Onboarding step: pick your public icon (required — it's what everyone sees). */
export function IconStep({ onBack, onContinue }: { onBack: () => void; onContinue: () => void }) {
  const { t } = useTranslation();
  const { choice, setChoice, saving, save } = useIconChoice();
  const [error, setError] = useState<string | null>(null);

  async function onNext() {
    setError(null);
    if (await save()) onContinue();
    else setError(t('common.tryAgain'));
  }

  return (
    <>
      <AppText variant="title">{t('icon.stepTitle')}</AppText>
      <AppText tone="muted">{t('icon.stepSubtitle')}</AppText>
      <IconPicker value={choice} onChange={setChoice} />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('common.continue')} onPress={() => void onNext()} loading={saving} disabled={!choice} />
      <Button label={t('common.back')} variant="ghost" onPress={onBack} />
    </>
  );
}
