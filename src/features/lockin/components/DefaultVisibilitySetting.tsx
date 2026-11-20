import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup, type ChipOption } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { spacing } from '@/theme';

import { fetchDefaultVisibility, saveDefaultVisibility, type SessionVisibility } from '../api';

/** Settings: "Default visibility when I lock in" — Just me / Friends / Classmates (saves on tap). */
export function DefaultVisibilitySetting() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const userId = session?.user.id;
  const [value, setValue] = useState<SessionVisibility | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchDefaultVisibility(userId)
      .then((v) => !cancelled && setValue(v))
      .catch(() => !cancelled && setValue('friends'));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function choose(next: SessionVisibility) {
    if (!userId) return;
    const previous = value;
    setValue(next);
    setFailed(false);
    try {
      await saveDefaultVisibility(userId, next);
    } catch {
      setValue(previous);
      setFailed(true);
    }
  }

  const options: ChipOption<SessionVisibility>[] = [
    { value: 'private', label: t('lockIn.visibility.private') },
    { value: 'friends', label: t('lockIn.visibility.friends') },
    { value: 'classmates', label: t('lockIn.visibility.classmates') },
  ];

  return (
    <View style={styles.wrapper}>
      <ChipGroup
        label={t('lockIn.defaultVisibility')}
        options={options}
        value={value}
        onChange={(v) => void choose(v)}
      />
      <AppText variant="caption" tone={failed ? 'danger' : 'muted'}>
        {failed ? t('common.tryAgain') : t('lockIn.defaultVisibilityHint')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({ wrapper: { gap: spacing.xs } });
