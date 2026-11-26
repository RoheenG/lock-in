import { supabase } from '@/lib/supabase';

/** My Studdle+ status. The SERVER decides (get_my_plus / has_plus, CLAUDE.md hard rule 11). */
export type MyPlus = {
  isPlus: boolean;
  expiresAt: string | null;
  willRenew: boolean;
  isTrial: boolean;
  store: string | null;
};

export const FREE: MyPlus = { isPlus: false, expiresAt: null, willRenew: false, isTrial: false, store: null };

export async function fetchMyPlus(): Promise<MyPlus> {
  const { data, error } = await supabase.rpc('get_my_plus').maybeSingle();
  if (error) throw error;
  if (!data) return FREE;
  return {
    isPlus: data.is_plus,
    expiresAt: data.expires_at,
    willRenew: data.will_renew,
    isTrial: data.is_trial,
    store: data.store,
  };
}
