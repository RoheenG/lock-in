import { supabase } from '@/lib/supabase';

/** Studdle+ streak freezes (SP2). The server decides everything (migration streak_freezes). */
export type StreakFreezes = {
  isPlus: boolean;
  usedThisMonth: number;
  leftThisMonth: number;
  /** True when I missed yesterday, the day before counts, and I have a freeze left. */
  canFreezeYesterday: boolean;
};

export async function fetchMyStreakFreezes(): Promise<StreakFreezes> {
  const { data, error } = await supabase.rpc('get_my_streak_freezes').single();
  if (error) throw error;
  return {
    isPlus: data.is_plus,
    usedThisMonth: data.used_this_month,
    leftThisMonth: data.left_this_month,
    canFreezeYesterday: data.can_freeze_yesterday,
  };
}

export type FreezeResult = 'ok' | 'not_plus' | 'no_freezes_left' | 'nothing_to_save' | 'failed';

/** Freeze yesterday so the streak survives. */
export async function freezeYesterday(): Promise<FreezeResult> {
  const { error } = await supabase.rpc('freeze_yesterday');
  if (!error) return 'ok';
  const known = ['not_plus', 'no_freezes_left', 'nothing_to_save'] as const;
  return known.find((k) => error.message.includes(k)) ?? 'failed';
}
