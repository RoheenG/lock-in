import { supabase } from '@/lib/supabase';

/** Settings → Notifications switches (no row in the DB = all on). */
export type NotificationSettings = { friendRequests: boolean; invites: boolean; joinRequests: boolean };

export const DEFAULT_NOTIFICATIONS: NotificationSettings = { friendRequests: true, invites: true, joinRequests: true };

export async function fetchNotificationSettings(userId: string): Promise<NotificationSettings> {
  const { data, error } = await supabase
    .from('notification_settings')
    .select('friend_requests, invites, join_requests')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return DEFAULT_NOTIFICATIONS;
  return { friendRequests: data.friend_requests, invites: data.invites, joinRequests: data.join_requests };
}

export async function saveNotificationSettings(userId: string, s: NotificationSettings): Promise<void> {
  const { error } = await supabase.from('notification_settings').upsert({
    user_id: userId,
    friend_requests: s.friendRequests,
    invites: s.invites,
    join_requests: s.joinRequests,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function registerPushToken(
  token: string,
  platform: 'ios' | 'android',
  locale: 'en' | 'fr',
): Promise<void> {
  const { error } = await supabase.rpc('register_push_token', {
    p_token: token,
    p_platform: platform,
    p_locale: locale,
  });
  if (error) throw error;
}

export async function unregisterPushToken(token: string): Promise<void> {
  const { error } = await supabase.rpc('unregister_push_token', { p_token: token });
  if (error) throw error;
}
