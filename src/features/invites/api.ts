import type { PostgrestError } from '@supabase/supabase-js';

import i18n from '@/i18n';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

/**
 * Invites ("come lock in with me") and join requests (B3). Rules live in SQL:
 * friends only for invites, visible sessions only for join requests, max 10 pending,
 * expiry with the session (or 2 h), and ending a session expires its pending rows.
 */

type Enums = Database['public']['Enums'];
export type InviteKind = Enums['invite_kind'];
export type InviteStatus = Enums['invite_status'];

export type Invite = {
  inviteId: string;
  direction: 'incoming' | 'outgoing';
  kind: InviteKind;
  /** 'expired' also covers pending invites whose time ran out. */
  status: InviteStatus;
  otherUserId: string;
  otherDisplayName: string;
  /** Their public icon id. */
  otherIcon: string | null;
  /** Real photo path — set by the server only when we're friends. */
  otherPhotoPath: string | null;
  sessionId: string | null;
  buildingId: string | null;
  buildingName: string | null;
  floor: string | null;
  createdAt: string;
  expiresAt: string;
};

export type InvitesErrorCode =
  'not_allowed' | 'invalid_user' | 'session_not_active' | 'invite_not_found' | 'too_many_pending_invites' | 'unknown';

const KNOWN: readonly InvitesErrorCode[] = [
  'not_allowed',
  'invalid_user',
  'session_not_active',
  'invite_not_found',
  'too_many_pending_invites',
];

export class InvitesError extends Error {
  constructor(public readonly code: InvitesErrorCode) {
    super(code);
  }
}

const toError = (e: PostgrestError) => new InvitesError(KNOWN.find((c) => c === e.message) ?? 'unknown');

/** Invite a friend, optionally to my current session. Re-sending returns the same invite. */
export async function sendInvite(toUserId: string, sessionId?: string | null): Promise<void> {
  const { error } = await supabase.rpc('send_invite', { p_to_user: toUserId, p_session_id: sessionId ?? undefined });
  if (error) throw toError(error);
}

/** Ask to join a session I can see on the map. */
export async function requestToJoin(sessionId: string): Promise<void> {
  const { error } = await supabase.rpc('request_to_join', { p_session_id: sessionId });
  if (error) throw toError(error);
}

/**
 * Accept or decline. Returns the resulting status — `'expired'` means it was too late
 * (show "this invite expired" rather than an error).
 */
export async function respondToInvite(inviteId: string, accept: boolean): Promise<InviteStatus> {
  const { data, error } = await supabase.rpc('respond_invite', { p_invite_id: inviteId, p_accept: accept });
  if (error) throw toError(error);
  return data.status;
}

export async function cancelInvite(inviteId: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_invite', { p_invite_id: inviteId });
  if (error) throw toError(error);
}

/** Pending invites/requests both ways, plus ones answered in the last 24 h. Newest first. */
export async function fetchMyInvites(): Promise<Invite[]> {
  const { data, error } = await supabase.rpc('get_my_invites');
  if (error) throw toError(error);
  return data.map((r) => ({
    inviteId: r.invite_id,
    direction: r.direction === 'incoming' ? 'incoming' : 'outgoing',
    kind: r.kind,
    status: r.status,
    otherUserId: r.other_user_id,
    otherDisplayName: r.other_display_name ?? '',
    otherIcon: r.other_icon,
    otherPhotoPath: r.other_photo_path,
    sessionId: r.session_id,
    buildingId: r.building_id,
    // Building in the app's language (French name when the app is in French and one exists).
    buildingName: (i18n.language === 'fr' && r.building_name_fr) || r.building_name,
    floor: r.floor,
    createdAt: r.created_at,
    expiresAt: r.expires_at,
  }));
}

/**
 * Calls `onChange` when an invite/request to or from me is created or changes
 * (Realtime applies the same RLS as reads). Re-fetch `fetchMyInvites()` in the
 * callback. Returns an unsubscribe function.
 */
export function subscribeToInvites(onChange: () => void): () => void {
  // Unique name per subscriber: the banner and the Invites screen can both listen at once.
  const channel = supabase
    .channel(`session-invites-${Math.random().toString(36).slice(2)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'session_invites' }, () => onChange())
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}
