import type { Database } from '@/types/database';
import { supabase } from '@/lib/supabase';

export type ReportReason = Database['public']['Enums']['report_reason'];

/** Order shown in the report screen (most serious first). Must match the DB enum. */
export const REPORT_REASONS = [
  'safety_concern',
  'harassment',
  'underage',
  'inappropriate_avatar_or_photo',
  'fake_account',
  'spam',
  'other',
] as const satisfies readonly ReportReason[];

export const REPORT_DETAILS_MAX = 1000;

/** Blocked people show their public icon only, never a photo. */
export type BlockedUser = { userId: string; displayName: string | null; icon: string | null; blockedAt: string };

/** People I blocked (RLS hides their profiles otherwise). B5's get_blocked_users(). */
export async function fetchBlockedUsers(): Promise<BlockedUser[]> {
  const { data, error } = await supabase.rpc('get_blocked_users');
  if (error) throw error;
  return data.map((r) => ({
    userId: r.user_id,
    displayName: r.display_name,
    icon: r.icon,
    blockedAt: r.blocked_at,
  }));
}

/**
 * Block: hides both people from each other everywhere, removes the friendship and cancels
 * pending invites (DB trigger). Blocking someone already blocked counts as success.
 */
export async function blockUser(myId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('blocks').insert({ blocker_id: myId, blocked_id: userId });
  if (error && error.code !== '23505') throw error; // 23505 = already blocked
}

export async function unblockUser(myId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('blocks').delete().eq('blocker_id', myId).eq('blocked_id', userId);
  if (error) throw error;
}

export type ReportErrorCode = 'rate_limited' | 'details_too_long' | 'user_not_found' | 'unknown';

export class ReportError extends Error {
  constructor(readonly code: ReportErrorCode) {
    super(code);
  }
}

/** Files a report (max 10 per 24 h, server-enforced). Works after blocking too. */
export async function submitReport(input: {
  reportedId: string;
  reason: ReportReason;
  details?: string;
  sessionId?: string;
}): Promise<void> {
  const details = input.details?.trim();
  const { error } = await supabase.rpc('submit_report', {
    p_reported_id: input.reportedId,
    p_reason: input.reason,
    ...(details ? { p_details: details } : {}),
    ...(input.sessionId ? { p_session_id: input.sessionId } : {}),
  });
  if (!error) return;
  const msg = error.message;
  throw new ReportError(
    msg === 'rate_limited' || msg === 'details_too_long' || msg === 'user_not_found' ? msg : 'unknown',
  );
}
