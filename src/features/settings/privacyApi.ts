import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

type Row = Database['public']['Tables']['privacy_settings']['Row'];

/** My privacy & safety choices. Enforced by the server (migration privacy_settings, tests 11). */
export type PrivacySettings = Pick<
  Row,
  | 'ghost_mode'
  | 'friend_requests_from'
  | 'show_in_search'
  | 'classes_visible_to'
  | 'stats_visible_to_friends'
  | 'photo_visible_to_friends'
>;

/** Same as the column defaults: what applies until I change anything. */
export const DEFAULT_PRIVACY: PrivacySettings = {
  ghost_mode: false,
  friend_requests_from: 'everyone',
  show_in_search: true,
  classes_visible_to: 'everyone',
  stats_visible_to_friends: true,
  photo_visible_to_friends: true,
};

export async function fetchPrivacySettings(userId: string): Promise<PrivacySettings> {
  const { data, error } = await supabase
    .from('privacy_settings')
    .select(
      'ghost_mode, friend_requests_from, show_in_search, classes_visible_to, stats_visible_to_friends, photo_visible_to_friends',
    )
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ?? DEFAULT_PRIVACY;
}

/** Saves some settings (creates my row on first change). */
export async function savePrivacySettings(userId: string, patch: Partial<PrivacySettings>): Promise<void> {
  const { error } = await supabase.from('privacy_settings').upsert({ user_id: userId, ...patch });
  if (error) throw error;
}
