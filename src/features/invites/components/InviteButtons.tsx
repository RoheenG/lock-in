import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { fetchMyActiveSession } from '@/features/lockin/api';
import { spacing } from '@/theme';

import { requestToJoin, sendInvite } from '../api';
import { inviteErrorKey } from '../useInviteActions';

/**
 * Profile (friends only): "Invite to lock in". If I'm locked in right now the invite is
 * for my session (they see where); otherwise it's an open "come lock in with me".
 */
export function InviteToLockInButton({ userId, name }: { userId: string; name: string }) {
  const { t } = useTranslation();
  const { session } = useAuth();
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function invite() {
    setError(null);
    setState('busy');
    try {
      const mine = session ? await fetchMyActiveSession(session.user.id).catch(() => null) : null;
      await sendInvite(userId, mine?.id ?? null);
      setState('sent');
    } catch (e) {
      setError(t(inviteErrorKey(e)));
      setState('idle');
    }
  }

  return (
    <View style={styles.wrapper}>
      <Button
        label={state === 'sent' ? t('invites.inviteSent', { name }) : t('invites.inviteToLockIn')}
        variant={state === 'sent' ? 'secondary' : 'primary'}
        disabled={state === 'sent'}
        loading={state === 'busy'}
        onPress={() => void invite()}
      />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

/** Map sheet row: ask the owner of a visible session if I can join them. Compact. */
export function AskToJoinButton({ sessionId }: { sessionId: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'failed'>('idle');

  async function ask() {
    setState('busy');
    try {
      await requestToJoin(sessionId);
      setState('sent');
    } catch {
      setState('failed');
    }
  }

  if (state === 'sent' || state === 'failed') {
    return (
      <AppText variant="caption" tone={state === 'sent' ? 'success' : 'danger'}>
        {state === 'sent' ? t('invites.askSent') : t('invites.askFailed')}
      </AppText>
    );
  }
  return (
    <Button label={t('invites.askToJoin')} variant="secondary" loading={state === 'busy'} onPress={() => void ask()} />
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
});
