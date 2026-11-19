import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { env } from '@/lib/config';
import { supabase } from '@/lib/supabase';
import { colors, radii, spacing } from '@/theme';

/*
 * DEV ONLY. One-tap sign-in as the fake classmates in supabase/seed.sql, so testing
 * friends/profiles doesn't need a new email code each time. Renders nothing unless this is
 * a development build (__DEV__) talking to a LOCAL Supabase (http + localhost / private IP).
 * Production builds and the hosted project never show it, and real accounts have no
 * password: email code stays the only real sign-in method (CLAUDE.md hard rule 2).
 */
const DEV_PASSWORD = 'lockin-dev';
const DEV_ACCOUNTS = [
  { name: 'Ana', email: 'ana.dev@uottawa.ca' },
  { name: 'Bob', email: 'bob.dev@uottawa.ca' },
  { name: 'Cy', email: 'cy.dev@uottawa.ca' },
  { name: 'Dee', email: 'dee.dev@uottawa.ca' },
] as const;

/** http://localhost, 127.x, 10.x, 192.168.x, 172.16–31.x (a Supabase on this computer / LAN). */
function isLocalBackend(url: string): boolean {
  const m = /^http:\/\/([^/:]+)/.exec(url);
  const host = m?.[1];
  if (!host) return false;
  return (
    host === 'localhost' ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  );
}

export const devAccountsEnabled = __DEV__ && isLocalBackend(env.supabaseUrl);

export function DevAccounts() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!devAccountsEnabled) return null;

  async function signInAs(email: string) {
    setError(null);
    setBusy(email);
    const { error: e } = await supabase.auth.signInWithPassword({ email, password: DEV_PASSWORD });
    setBusy(null);
    // On success the auth listener updates the stage and the gate navigates.
    if (e) setError(t('auth.devAccountsFailed'));
  }

  return (
    <View style={styles.box}>
      <AppText variant="label">{t('auth.devAccountsTitle')}</AppText>
      <AppText variant="caption" tone="muted">
        {t('auth.devAccountsHint')}
      </AppText>
      <View style={styles.row}>
        {DEV_ACCOUNTS.map((a) => (
          <View key={a.email} style={styles.item}>
            <Button
              label={a.name}
              variant="secondary"
              loading={busy === a.email}
              disabled={busy !== null}
              onPress={() => void signInAs(a.email)}
            />
          </View>
        ))}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  item: { minWidth: spacing.xxxl * 2 },
});
