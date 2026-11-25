import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, ChipGroup, TextField } from '@/components/ui';
import { useAuth } from '@/features/auth';

import {
  DetailsError,
  fetchProfileDetails,
  NAME_MAX,
  PROGRAM_MAX,
  saveProfileDetails,
  YEARS,
  type StudyYear,
} from '../api';

/** Name, program, year. Calls `onSaved` once the profile row is updated. */
export function DetailsForm({ onSaved }: { onSaved: () => void }) {
  const { t } = useTranslation();
  const { session } = useAuth();
  const userId = session?.user.id;
  const [name, setName] = useState('');
  const [program, setProgram] = useState('');
  const [year, setYear] = useState<StudyYear | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Prefill when coming back to this step (e.g. via Back from the classes screen).
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchProfileDetails(userId)
      .then((d) => {
        if (cancelled) return;
        setName((v) => v || d.displayName);
        setProgram((v) => v || d.program);
        setYear((v) => v ?? d.year);
      })
      .catch(() => undefined); // empty form is fine
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function onContinue() {
    setError(null);
    if (!name.trim()) return setError(t('onboarding.nameRequired'));
    if (!program.trim()) return setError(t('onboarding.programRequired'));
    if (!year) return setError(t('onboarding.yearRequired'));
    if (!userId) return setError(t('common.tryAgain'));
    setSaving(true);
    try {
      await saveProfileDetails(userId, { displayName: name, program, year });
      onSaved();
    } catch (e) {
      const code = e instanceof DetailsError ? e.code : 'unknown';
      setError(
        code === 'name_not_allowed'
          ? t('onboarding.nameNotAllowed')
          : code === 'program_not_allowed'
            ? t('onboarding.programNotAllowed')
            : t('common.tryAgain'),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AppText variant="title">{t('onboarding.detailsTitle')}</AppText>
      <AppText tone="muted">{t('onboarding.detailsSubtitle')}</AppText>
      <TextField
        label={t('onboarding.name')}
        hint={t('onboarding.nameHint')}
        value={name}
        onChangeText={setName}
        maxLength={NAME_MAX}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />
      <TextField
        label={t('onboarding.program')}
        placeholder={t('onboarding.programPlaceholder')}
        value={program}
        onChangeText={setProgram}
        maxLength={PROGRAM_MAX}
        autoCapitalize="words"
      />
      <ChipGroup
        label={t('onboarding.year')}
        options={YEARS.map((y) => ({ value: y, label: t('onboarding.yearOption', { year: y }) }))}
        value={year}
        onChange={setYear}
      />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('common.continue')} onPress={() => void onContinue()} loading={saving} />
    </>
  );
}
