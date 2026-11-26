import { supabase } from '@/lib/supabase';

/** Studdle+ deeper stats (SP1). The server decides who gets them (get_my_deep_stats, Plus only). */
export type DeepStats = {
  months: { month: string; minutes: number }[];
  courses: { code: string; minutes: number }[];
  hours: { hour: number; minutes: number }[];
  buildings: { name: string; name_fr: string | null; minutes: number }[];
  week_minutes: number;
  weekly_goal_minutes: number | null;
};

/** My deeper stats, or 'not_plus' for free users. */
export async function fetchDeepStats(): Promise<DeepStats | 'not_plus'> {
  const { data, error } = await supabase.rpc('get_my_deep_stats');
  if (error) {
    if (error.message.includes('not_plus')) return 'not_plus';
    throw error;
  }
  return data as unknown as DeepStats;
}

/** Set (minutes) or clear (null) my weekly goal. */
export async function setWeeklyGoal(minutes: number | null): Promise<void> {
  const { error } = await supabase.rpc('set_weekly_goal', { p_minutes: minutes as number });
  if (error) throw error;
}

/** Goal choices in hours (the server accepts 1–80 h). */
export const GOAL_HOURS = [5, 10, 15, 20, 30] as const;

/** 0…1 progress toward the weekly goal (0 when there is no goal). */
export function goalProgress(weekMinutes: number, goalMinutes: number | null): number {
  if (!goalMinutes || goalMinutes <= 0) return 0;
  return Math.max(0, Math.min(1, weekMinutes / goalMinutes));
}

/** The (up to) 3 start hours with the most minutes, best first; empty hours never count. */
export function bestHours(hours: { hour: number; minutes: number }[], n = 3): number[] {
  return [...hours]
    .filter((h) => h.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes || a.hour - b.hour)
    .slice(0, n)
    .map((h) => h.hour);
}

/** "YYYY-MM" → short month name in the app language ("Nov", "nov."). */
export function monthLabel(month: string, locale: string): string {
  const [y, m] = month.split('-').map(Number) as [number, number];
  return new Date(y, m - 1, 1).toLocaleDateString(locale, { month: 'short' });
}

/** "14:00" style label for an hour of the day. */
export function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}
