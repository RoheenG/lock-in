import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Checkbox, Screen, TextField } from '@/components/ui';
import { submitDateOfBirth, signOut, useAuth } from '@/features/auth';
import { toIsoDate } from '@/lib/dates';
import { colors, spacing } from '@/theme';

/**
 * 18+ gate. The server decides (submit_date_of_birth RPC): under 18 locks the
 * account for good and the date is not stored. The DOB can only be set once,
 * so we ask the user to confirm before sending.
 */
export default function DateOfBirthScreen() {
  const { t } = useTranslation();
  const { refresh, setFlow } = useAuth();
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const digits = (v: string, max: number) => v.replace(/\D/g, '').slice(0, max);

  function onContinue() {
    setError(null);
    const iso = toIsoDate(Number(year), Number(month), Number(day));
    if (!iso || year.length !== 4) return setError(t('age.invalidDate'));
    if (!accepted) return setError(t('age.mustAcceptTerms'));
    Alert.alert(t('age.confirmTitle'), `${iso}\n\n${t('age.confirmBody')}`, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.continue'), onPress: () => void send(iso) },
    ]);
  }

  async function send(iso: string) {
    setLoading(true);
    try {
      const result = await submitDateOfBirth(iso, accepted);
      // 18+ passed: offer "Create a password (optional)" before the rest of onboarding.
      if (result === 'ok') setFlow({ offerPassword: true });
      await refresh(); // gate moves to age-blocked or onboarding
    } catch {
      setError(t('common.tryAgain'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <AppText variant="title">{t('age.title')}</AppText>
      <AppText tone="muted">{t('age.subtitle')}</AppText>
      <View style={styles.row}>
        <View style={styles.small}>
          <TextField
            label={t('age.day')}
            value={day}
            onChangeText={(v) => setDay(digits(v, 2))}
            keyboardType="number-pad"
            placeholder={t('age.dayPlaceholder')}
          />
        </View>
        <View style={styles.small}>
          <TextField
            label={t('age.month')}
            value={month}
            onChangeText={(v) => setMonth(digits(v, 2))}
            keyboardType="number-pad"
            placeholder={t('age.monthPlaceholder')}
          />
        </View>
        <View style={styles.large}>
          <TextField
            label={t('age.year')}
            value={year}
            onChangeText={(v) => setYear(digits(v, 4))}
            keyboardType="number-pad"
            placeholder={t('age.yearPlaceholder')}
          />
        </View>
      </View>
      <Checkbox label={t('age.acceptTerms')} checked={accepted} onChange={setAccepted} />
      <Link href="/terms" style={styles.link}>
        {t('age.viewTerms')}
      </Link>
      <Link href="/privacy" style={styles.link}>
        {t('age.viewPrivacy')}
      </Link>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('common.continue')} onPress={onContinue} loading={loading} />
      <Button label={t('common.signOut')} variant="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  small: { flex: 1 },
  large: { flex: 1.6 },
  link: { color: colors.primaryText, textDecorationLine: 'underline' },
});
