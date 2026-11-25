import { useEffect, useState } from 'react';

import { fetchMyInvites, type Invite } from './api';

/** Who you're joining and where, after accepting their invite. */
export type Joining = { name: string; buildingId: string; floor: string | null };

/**
 * The accepted "come lock in with me" invite with this id, from MY invites on the server.
 * Null for anything else, so a crafted link (lockin://lock-in?invite=…) can't make the
 * Lock In tab show a made-up name or place (checkup C5).
 */
export function joiningFromInvites(invites: Invite[], inviteId: string): Joining | null {
  const invite = invites.find(
    (i) => i.inviteId === inviteId && i.direction === 'incoming' && i.kind === 'invite' && i.status === 'accepted',
  );
  if (!invite?.buildingId || !invite.otherDisplayName) return null;
  return { name: invite.otherDisplayName, buildingId: invite.buildingId, floor: invite.floor };
}

/** Loads `joiningFromInvites` for the invite id in the Lock In tab's link (null while loading). */
export function useJoining(inviteId: string | null | undefined): Joining | null {
  const [joining, setJoining] = useState<Joining | null>(null);
  useEffect(() => {
    setJoining(null);
    if (!inviteId) return;
    let alive = true;
    fetchMyInvites()
      .then((invites) => alive && setJoining(joiningFromInvites(invites, inviteId)))
      .catch(() => alive && setJoining(null));
    return () => {
      alive = false;
    };
  }, [inviteId]);
  return joining;
}
