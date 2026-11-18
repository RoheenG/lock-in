import { supabase } from '@/lib/supabase';

import { parseAvatar, type Avatar } from './config';

export async function fetchMyAvatar(userId: string): Promise<Avatar> {
  const { data, error } = await supabase.from('profiles').select('avatar').eq('id', userId).single();
  if (error) throw error;
  return parseAvatar(data.avatar);
}

/** `avatar` is one of the columns clients may update on their own profile. */
export async function saveAvatar(userId: string, avatar: Avatar): Promise<void> {
  const { error } = await supabase.from('profiles').update({ avatar }).eq('id', userId);
  if (error) throw error;
}
