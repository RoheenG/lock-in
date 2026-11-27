import { supabase } from '@/lib/supabase';

/**
 * Weekly goal + weekly streak (SP9, free). The server decides everything (migration
 * weekly_goal_streak): weeks run Monday → Sunday (school timezone), a change starts next
 * Monday, a week counts when you reach your goal (or froze it with Studdle+).
 */
export type WeekGoal = {
  weekStart: string;
  /** Days left in this week, today included (7 on Monday, 1 on Sunday). */
  daysLeft: number;
  weekMinutes: number;
  goalMinutes: number | null;
  /** Next week's goal (null = none). */
  nextGoalMinutes: number | null;
  goalChangesNextWeek: boolean;
  currentStreakWeeks: number;
  longestStreakWeeks: number;
  weekDone: boolean;
  isPlus: boolean;
  freezesLeftThisMonth: number;
  canFreezeLastWeek: boolean;
};

type WeekGoalJson = {
  week_start: string;
  days_left: number;
  week_minutes: number;
  goal_minutes: number | null;
  next_goal_minutes: number | null;
  goal_changes_next_week: boolean;
  current_streak_weeks: number;
  longest_streak_weeks: number;
  week_done: boolean;
  is_plus: boolean;
  freezes_left_this_month: number;
  can_freeze_last_week: boolean;
};

export async function fetchMyWeekGoal(): Promise<WeekGoal> {
  const { data, error } = await supabase.rpc('get_my_week_goal');
  if (error) throw error;
  const j = data as unknown as WeekGoalJson;
  return {
    weekStart: j.week_start,
    daysLeft: j.days_left,
    weekMinutes: j.week_minutes,
    goalMinutes: j.goal_minutes,
    nextGoalMinutes: j.next_goal_minutes,
    goalChangesNextWeek: j.goal_changes_next_week,
    currentStreakWeeks: j.current_streak_weeks,
    longestStreakWeeks: j.longest_streak_weeks,
    weekDone: j.week_done,
    isPlus: j.is_plus,
    freezesLeftThisMonth: j.freezes_left_this_month,
    canFreezeLastWeek: j.can_freeze_last_week,
  };
}

/** Set (minutes) or clear (null) my goal. Resolves to the Monday (YYYY-MM-DD) it starts. */
export async function setWeeklyGoal(minutes: number | null): Promise<string | null> {
  const { data, error } = await supabase.rpc('set_weekly_goal', { p_minutes: minutes as number });
  if (error) throw error;
  return data;
}

export type FreezeResult = 'ok' | 'not_plus' | 'no_freezes_left' | 'nothing_to_save' | 'failed';

/** Studdle+: freeze last week (a missed goal) so the streak survives. */
export async function freezeLastWeek(): Promise<FreezeResult> {
  const { error } = await supabase.rpc('freeze_last_week');
  if (!error) return 'ok';
  const known = ['not_plus', 'no_freezes_left', 'nothing_to_save'] as const;
  return known.find((k) => error.message.includes(k)) ?? 'failed';
}

/** Goal choices in hours (the server accepts 1–80 h). */
export const GOAL_HOURS = [2, 4, 6, 8, 10, 15, 20, 30] as const;

/** 0…1 progress toward the weekly goal (0 when there is no goal). */
export function goalProgress(weekMinutes: number, goalMinutes: number | null): number {
  if (!goalMinutes || goalMinutes <= 0) return 0;
  return Math.max(0, Math.min(1, weekMinutes / goalMinutes));
}

/** Minutes still needed this week (0 once reached or without a goal). */
export function minutesLeft(weekMinutes: number, goalMinutes: number | null): number {
  if (!goalMinutes) return 0;
  return Math.max(0, goalMinutes - weekMinutes);
}
