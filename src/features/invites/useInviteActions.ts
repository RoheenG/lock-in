import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cancelInvite, InvitesError, respondToInvite, type Invite, type InvitesErrorCode } from './api';

export const INVITE_ERROR_KEY = {
  not_allowed: 'invites.errors.not_allowed',
  invalid_user: 'invites.errors.invalid_user',
  session_not_active: 'invites.errors.session_not_active',
  invite_not_found: 'invites.errors.invite_not_found',
  too_many_pending_invites: 'invites.errors.too_many_pending_invites',
  unknown: 'common.tryAgain',
} as const satisfies Record<InvitesErrorCode, string>;

/** Translation key for an invites error (pass it to t()). */
export function inviteErrorKey(e: unknown) {
  return INVITE_ERROR_KEY[e instanceof InvitesError ? e.code : 'unknown'];
}

/** Accept / decline / cancel one invite. Accepting an invite opens Lock In pre-filled. */
export function useInviteActions(onChanged: () => void) {
  const { t } = useTranslation();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: 'danger' | 'success' } | null>(null);

  const run = useCallback(
    async (invite: Invite, action: () => Promise<void>) => {
      setMessage(null);
      setBusyId(invite.inviteId);
      try {
        await action();
      } catch (e) {
        setMessage({ text: t(inviteErrorKey(e)), tone: 'danger' });
      } finally {
        setBusyId(null);
        onChanged();
      }
    },
    [onChanged, t],
  );

  const accept = useCallback(
    (invite: Invite) =>
      run(invite, async () => {
        const status = await respondToInvite(invite.inviteId, true);
        if (status === 'expired') return setMessage({ text: t('invites.tooLate'), tone: 'danger' });
        if (invite.kind === 'join_request') {
          return setMessage({ text: t('invites.joinAccepted', { name: invite.otherDisplayName }), tone: 'success' });
        }
        // "Come lock in with me": go lock in where they are (or pick a place if no session).
        router.push({
          pathname: '/lock-in',
          params: invite.buildingId
            ? {
                buildingId: invite.buildingId,
                ...(invite.floor ? { floor: invite.floor } : {}),
                // Shown on the form: "Ana is here", so nobody changes the place by reflex.
                ...(invite.otherDisplayName ? { joining: invite.otherDisplayName } : {}),
              }
            : {},
        });
      }),
    [run, t],
  );

  const decline = useCallback(
    (invite: Invite) => run(invite, () => respondToInvite(invite.inviteId, false).then(() => undefined)),
    [run],
  );
  const cancel = useCallback((invite: Invite) => run(invite, () => cancelInvite(invite.inviteId)), [run]);

  return { accept, decline, cancel, busyId, message };
}
