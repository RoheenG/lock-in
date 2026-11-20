import type { FriendshipState } from '@/features/friends';
import { supabase } from '@/lib/supabase';

export type ProfileFriendship = FriendshipState | 'self';

export type UserProfile = {
  userId: string;
  displayName: string;
  program: string | null;
  year: number | null;
  /** Public icon id (what everyone sees). */
  icon: string | null;
  /** Real photo path — the server only returns it to me and my friends (else null). */
  photoPath: string | null;
  verified: boolean;
  friendship: ProfileFriendship;
  /** Set when they sent me a pending request (accept / decline it with this). */
  incomingRequestId: string | null;
};

const FRIENDSHIP: readonly ProfileFriendship[] = ['self', 'none', 'friends', 'request_sent', 'request_received'];

/**
 * One person's profile, or null if I may not see them (blocked either way, suspended,
 * not onboarded, other school, unknown). The server decides: get_user_profile().
 */
export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase.rpc('get_user_profile', { p_user_id: userId });
  if (error) throw error;
  const r = data[0];
  if (!r) return null;
  return {
    userId: r.user_id,
    displayName: r.display_name ?? '',
    program: r.program ?? null,
    year: r.year ?? null,
    icon: r.icon,
    photoPath: r.photo_path ?? null,
    verified: r.verified,
    friendship: FRIENDSHIP.find((f) => f === r.friendship) ?? 'none',
    incomingRequestId: r.incoming_request_id ?? null,
  };
}

export type ProfileCourse = { id: string; displayCode: string };

/** Their classes (RLS: only for people I can see). */
export async function fetchUserCourses(userId: string): Promise<ProfileCourse[]> {
  const { data, error } = await supabase
    .from('user_courses')
    .select('course_id, courses(display_code)')
    .eq('user_id', userId);
  if (error) throw error;
  return data
    .map((row) => ({ id: row.course_id, displayCode: row.courses?.display_code ?? '' }))
    .filter((c) => c.displayCode !== '')
    .sort((a, b) => a.displayCode.localeCompare(b.displayCode));
}
