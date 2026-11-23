import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, PasswordField } from '@/components/ui';

import { isStrongEnough, PASSWORD_MIN_LENGTH, setMyPassword } from './api';

/**
 * Set or change your password (Settings, onboarding, forgot password).
 * On success it calls `onSaved` straight away — the caller moves on and shows a toast.
 */
export function SetPasswordForm({ onSaved }: { onSaved: () => void }) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSave() {
    setError(null);
    if (!isStrongEnough(password)) return setError(t('auth.passwordWeak', { min: PASSWORD_MIN_LENGTH }));
    if (password !== confirm) return setError(t('auth.passwordMismatch'));
    setSaving(true);
    const result = await setMyPassword(password);
    setSaving(false);
    if (result === 'ok') onSaved();
    else if (result === 'weak') setError(t('auth.passwordWeak', { min: PASSWORD_MIN_LENGTH }));
    else if (result === 'same') setError(t('auth.passwordSame'));
    else setError(t('common.tryAgain'));
  }

  return (
    <>
      <AppText tone="muted">{t('auth.passwordIntro')}</AppText>
      <PasswordField
        label={t('auth.newPassword')}
        hint={t('auth.passwordRules', { min: PASSWORD_MIN_LENGTH })}
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <PasswordField
        label={t('auth.confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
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
