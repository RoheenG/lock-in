import { supabase } from '@/lib/supabase';

import { isIconId, type IconId } from './catalog';

export async function fetchMyIcon(userId: string): Promise<IconId | null> {
  const { data, error } = await supabase.from('profiles').select('icon').eq('id', userId).single();
  if (error) throw error;
  return isIconId(data.icon) ? data.icon : null;
}

/** `icon` is a column clients may update on their own profile; the server only accepts preset ids. */
export async function saveMyIcon(userId: string, icon: IconId): Promise<void> {
  const { error } = await supabase.from('profiles').update({ icon }).eq('id', userId);
  if (error) throw error;
}
