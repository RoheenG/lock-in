import { supabase } from '@/lib/supabase';

export type LockInStats = {
  totalMinutes: number;
  sessionsCount: number;
  /** Weekly streak (SP9): weeks in a row the weekly goal was reached. */
  currentStreakWeeks: number;
  longestStreakWeeks: number;
  weekMinutes: number;
  /** 7 values: index 0 = 6 days ago … index 6 = today (school timezone). */
  last7DaysMinutes: number[];
  memberSince: string;
  /** Today's date (YYYY-MM-DD) in the school timezone — the last day in `last7DaysMinutes`. */
  today: string;
};

type StatsRow = {
  total_minutes: number;
  sessions_count: number;
  current_streak_weeks: number;
  longest_streak_weeks: number;
  week_minutes: number;
  last_7_days_minutes: number[];
  member_since: string;
  today: string;
};

function toStats(row: StatsRow): LockInStats {
  return {
    totalMinutes: row.total_minutes,
    sessionsCount: row.sessions_count,
    currentStreakWeeks: row.current_streak_weeks,
    longestStreakWeeks: row.longest_streak_weeks,
    weekMinutes: row.week_minutes,
    last7DaysMinutes: row.last_7_days_minutes,
    memberSince: row.member_since,
    today: row.today,
  };
}

/** My lock-in stats. Rules (weekly streak, timezone…) are documented in the B4 migration. */
export async function fetchMyStats(): Promise<LockInStats> {
  const { data, error } = await supabase.rpc('get_my_stats').single();
  if (error) throw error;
  return toStats(data);
}

/** Someone else's stats (only if I can see them: same school, no block, both active). */
export async function fetchUserStats(userId: string): Promise<LockInStats> {
  const { data, error } = await supabase.rpc('get_user_stats', { p_user_id: userId }).single();
  if (error) throw error;
  return toStats(data);
}
