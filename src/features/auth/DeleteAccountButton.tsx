import { useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';

import { deleteMyAccount } from './api';

/** Confirms, then permanently deletes the account (rows + photos). */
export function DeleteAccountButton({ label }: { label: string }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  function onPress() {
    Alert.alert(t('settings.deleteConfirmTitle'), t('settings.deleteConfirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.deleteConfirm'),
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await deleteMyAccount(); // auth listener sends the user back to sign-in
          } catch {
            Alert.alert(t('common.tryAgain'));
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  }

  return <Button label={label} variant="danger" loading={loading} onPress={onPress} />;
}
