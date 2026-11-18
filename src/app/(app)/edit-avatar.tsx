import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen } from '@/components/ui';
import { AvatarBuilder, useAvatarDraft } from '@/features/avatar';

/** Change your avatar after onboarding (pushed over the tabs, e.g. from the Me tab). */
export default function EditAvatarScreen() {
  const { t } = useTranslation();
  const { draft, setDraft, saving, save } = useAvatarDraft();
  const [error, setError] = useState<string | null>(null);

  async function onSave() {
    setError(null);
    if (await save()) router.back();
    else setError(t('common.tryAgain'));
  }

  return (
    <Screen centered={false}>
      <Stack.Screen options={{ title: t('avatar.editTitle') }} />
      <AvatarBuilder value={draft} onChange={setDraft} />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('avatar.save')} onPress={() => void onSave()} loading={saving} />
    </Screen>
  );
}
