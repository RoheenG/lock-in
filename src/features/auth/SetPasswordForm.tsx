import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, TextField } from '@/components/ui';

import { isStrongEnough, PASSWORD_MIN_LENGTH, setMyPassword } from './api';

/** Settings → Password: set or change it, so you can sign in without a code next time. */
export function SetPasswordForm({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function onSave() {
    setError(null);
    if (!isStrongEnough(password)) return setError(t('auth.passwordWeak', { min: PASSWORD_MIN_LENGTH }));
    if (password !== confirm) return setError(t('auth.passwordMismatch'));
    setSaving(true);
    const result = await setMyPassword(password);
    setSaving(false);
    if (result === 'ok') setSaved(true);
    else if (result === 'weak') setError(t('auth.passwordWeak', { min: PASSWORD_MIN_LENGTH }));
    else if (result === 'same') setError(t('auth.passwordSame'));
    else setError(t('common.tryAgain'));
  }

  if (saved) {
    return (
      <>
        <AppText variant="title">{t('auth.passwordSavedTitle')}</AppText>
        <AppText tone="muted">{t('auth.passwordSavedBody')}</AppText>
        <Button label={t('safety.done')} onPress={onDone} />
      </>
    );
  }

  return (
    <>
      <AppText tone="muted">{t('auth.passwordIntro')}</AppText>
      <TextField
        label={t('auth.newPassword')}
        hint={t('auth.passwordRules', { min: PASSWORD_MIN_LENGTH })}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label={t('auth.confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={() => void onSave()}
      />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('auth.savePassword')} onPress={() => void onSave()} loading={saving} />
    </>
  );
}
