import type { PostgrestError } from '@supabase/supabase-js';

import i18n from '@/i18n';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

type Public = Database['public'];
export type LockInSession = Public['Tables']['lock_in_sessions']['Row'];
export type Building = Public['Tables']['buildings']['Row'];
export type CampusActivityRow = Public['Views']['campus_activity']['Row'];
export type SessionVisibility = Public['Enums']['session_visibility'];
export type SessionNoteType = Public['Enums']['session_note_type'];
/** Planned length in minutes (15–240, 15-minute steps), or null = "until I stop" (4 h cap). */
export type SessionLength = number | null;

/** Error codes raised by the lock-in RPCs (map them to i18n keys in the UI). */
export type LockInErrorCode =
  | 'not_allowed'
  | 'invalid_session_length'
  | 'invalid_visibility'
  | 'classmates_needs_course'
  | 'not_enrolled_in_course'
  | 'invalid_floor'
  | 'building_not_in_school'
  | 'ghost_mode'
  | 'unknown';

const KNOWN_CODES: readonly LockInErrorCode[] = [
  'not_allowed',
  'invalid_session_length',
  'invalid_visibility',
  'classmates_needs_course',
  'not_enrolled_in_course',
  'invalid_floor',
  'building_not_in_school',
  'ghost_mode',
];

export class LockInError extends Error {
  constructor(public readonly code: LockInErrorCode) {
    super(code);
  }
}

function toLockInError(error: PostgrestError): LockInError {
  const code = KNOWN_CODES.find((c) => c === error.message) ?? 'unknown';
  return new LockInError(code);
}

/** Active = not ended and not past expiry. Always use this on the client too (rule 4). */
export function isSessionActive(
  session: Pick<LockInSession, 'ended_at' | 'expires_at'>,
  now: Date = new Date(),
): boolean {
  return session.ended_at === null && new Date(session.expires_at).getTime() > now.getTime();
}

export type StartLockInInput = {
  buildingId: string;
  floor: string;
  minutes: SessionLength;
  visibility: SessionVisibility;
  courseId?: string | null;
  noteType?: SessionNoteType | null;
};

/** Starts a session (closes any open one first). Server caps it at 4 h. */
export async function startLockIn(input: StartLockInInput): Promise<LockInSession> {
  const { data, error } = await supabase.rpc('start_lock_in', {
    p_building_id: input.buildingId,
    p_floor: input.floor,
    // SQL accepts NULL (= until I stop); generated RPC arg types can't say "nullable".
    p_planned_minutes: input.minutes as number,
    p_visibility: input.visibility,
    p_course_id: input.courseId ?? undefined,
    p_note_type: input.noteType ?? undefined,
  });
  if (error) throw toLockInError(error);
  return data;
}

/** Ends my open session. Returns it, or null if there was none. */
export async function endLockIn(): Promise<LockInSession | null> {
  const { data, error } = await supabase.rpc('end_lock_in');
  if (error) throw toLockInError(error);
  return data?.id ? data : null;
}

/** My currently active session, if any (restore the timer on app start). */
export async function fetchMyActiveSession(userId: string): Promise<LockInSession | null> {
  const { data, error } = await supabase
    .from('lock_in_sessions')
    .select('*')
    .eq('user_id', userId)
    .is('ended_at', null)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** What I chose last time (from my most recent lock-in), or null if I never locked in. */
export type LastChoice = { visibility: SessionVisibility; courseId: string | null; minutes: SessionLength };

/** My most recent lock-in's visibility + course. The Lock In screen pre-selects them. */
export async function fetchLastChoice(userId: string): Promise<LastChoice | null> {
  const { data, error } = await supabase
    .from('lock_in_sessions')
    .select('visibility, course_id, planned_minutes')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? { visibility: data.visibility, courseId: data.course_id, minutes: data.planned_minutes } : null;
}

export type MyCourse = { id: string; displayCode: string };

/** My courses (for the optional course picker and "Classmates" visibility). */
export async function fetchMyCourses(userId: string): Promise<MyCourse[]> {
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

/**
 * Campus buildings for my school (pins + building/floor pickers). `name` comes back in the
 * app's language: the French name (`name_fr`) when the app is in French and one exists.
 */
export async function fetchBuildings(): Promise<Building[]> {
  const { data, error } = await supabase.from('buildings').select('*').order('sort_order');
  if (error) throw error;
  const french = i18n.language === 'fr';
  return data.map((b) => ({ ...b, name: (french && b.name_fr) || b.name }));
}

/**
 * Every active session I'm allowed to see (RLS decides), with name + public icon.
 * `photo_path` is set only for my friends (server-side). Group by `building_id` for the map.
 */
export async function fetchCampusActivity(): Promise<CampusActivityRow[]> {
  const { data, error } = await supabase.from('campus_activity').select('*');
  if (error) throw error;
  return data;
}

/**
 * Calls `onChange` whenever a lock-in I can see starts, changes or ends.
 * Realtime applies the same RLS as reads. Re-fetch `fetchCampusActivity()` in
 * the callback, and also drop rows locally once `expires_at` passes (expiry
 * produces no event). Returns an unsubscribe function.
 */
export function subscribeToLockIns(onChange: () => void): () => void {
  const channel = supabase
    .channel('lock-in-sessions')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'lock_in_sessions' }, () => onChange())
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}
