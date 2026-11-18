import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

/**
 * Friends (B2). All writes go through RPCs that enforce: same school, no blocks,
 * active users only, private declines, max 50 pending outgoing requests.
 */

/** How the other person relates to me. A decline shows as 'request_sent' to the declined person. */
export type FriendshipState = 'none' | 'friends' | 'request_sent' | 'request_received';

export type PersonSummary = {
  userId: string;
  displayName: string;
  program: string | null;
  year: number | null;
  /** Avatar JSON (never a photo). */
  avatar: unknown;
};

export type SearchResult = PersonSummary & { friendship: FriendshipState };
export type Friend = PersonSummary & { friendsSince: string };
export type FriendRequest = PersonSummary & { requestId: string; direction: 'incoming' | 'outgoing'; sentAt: string };
export type MutualFriend = { userId: string; displayName: string; avatar: unknown };
export type MutualCourse = { courseId: string; displayCode: string };

export type FriendsErrorCode =
  'not_allowed' | 'invalid_user' | 'request_declined' | 'request_not_found' | 'too_many_pending_requests' | 'unknown';

const KNOWN: readonly FriendsErrorCode[] = [
  'not_allowed',
  'invalid_user',
  'request_declined',
  'request_not_found',
  'too_many_pending_requests',
];

export class FriendsError extends Error {
  constructor(public readonly code: FriendsErrorCode) {
    super(code);
  }
}

const toError = (e: PostgrestError) => new FriendsError(KNOWN.find((c) => c === e.message) ?? 'unknown');

const STATES: readonly FriendshipState[] = ['none', 'friends', 'request_sent', 'request_received'];
const toState = (s: string): FriendshipState => STATES.find((x) => x === s) ?? 'none';

type PersonRow = {
  user_id: string;
  display_name: string | null;
  program: string | null;
  year: number | null;
  avatar: unknown;
};
const toPerson = (r: PersonRow): PersonSummary => ({
  userId: r.user_id,
  displayName: r.display_name ?? '',
  program: r.program,
  year: r.year,
  avatar: r.avatar,
});

/** Search people at my school by name (≥ 2 characters; fewer returns []). Max 20. */
export async function searchPeople(query: string): Promise<SearchResult[]> {
  const { data, error } = await supabase.rpc('search_people', { p_query: query });
  if (error) throw toError(error);
  return data.map((r) => ({ ...toPerson(r), friendship: toState(r.friendship) }));
}

/** Send a request (or accept theirs if they already asked me). */
export async function sendFriendRequest(userId: string): Promise<void> {
  const { error } = await supabase.rpc('send_friend_request', { p_user_id: userId });
  if (error) throw toError(error);
}

export async function respondToFriendRequest(requestId: string, accept: boolean): Promise<void> {
  const { error } = await supabase.rpc('respond_friend_request', { p_request_id: requestId, p_accept: accept });
  if (error) throw toError(error);
}

/** Unfriend, or cancel a request I sent. */
export async function removeFriend(userId: string): Promise<void> {
  const { error } = await supabase.rpc('remove_friend', { p_user_id: userId });
  if (error) throw toError(error);
}

export async function fetchMyFriends(): Promise<Friend[]> {
  const { data, error } = await supabase.rpc('get_my_friends');
  if (error) throw toError(error);
  return data.map((r) => ({ ...toPerson(r), friendsSince: r.friends_since }));
}

export async function fetchFriendRequests(): Promise<FriendRequest[]> {
  const { data, error } = await supabase.rpc('get_friend_requests');
  if (error) throw toError(error);
  return data.map((r) => ({
    ...toPerson(r),
    requestId: r.request_id,
    direction: r.direction === 'incoming' ? 'incoming' : 'outgoing',
    sentAt: r.sent_at,
  }));
}

/** Mutual friends + mutual courses for a profile screen (empty if I can't see them). */
export async function fetchMutuals(userId: string): Promise<{ friends: MutualFriend[]; courses: MutualCourse[] }> {
  const [friends, courses] = await Promise.all([
    supabase.rpc('get_mutual_friends', { p_user_id: userId }),
    supabase.rpc('get_mutual_courses', { p_user_id: userId }),
  ]);
  if (friends.error) throw toError(friends.error);
  if (courses.error) throw toError(courses.error);
  return {
    friends: friends.data.map((r) => ({ userId: r.user_id, displayName: r.display_name ?? '', avatar: r.avatar })),
    courses: courses.data.map((r) => ({ courseId: r.course_id, displayCode: r.display_code })),
  };
}
