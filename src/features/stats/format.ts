import type { TFunction } from 'i18next';

/** "45 min", "2 h", "2 h 5 min". */
export function formatMinutes(t: TFunction, minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return t('stats.minutesShort', { count: m });
  if (m === 0) return t('stats.hoursShort', { count: h });
  return t('stats.hoursMinutesShort', { h, m });
}

/**
 * The 7 calendar dates shown in the chart (index 0 = 6 days ago … 6 = today), built from
 * the server's school-timezone `today` (YYYY-MM-DD) so labels match the server's day buckets
 * even if the phone's timezone differs. Dates are local-midnight Date objects: only use them
 * for weekday names.
 */
export function last7Days(todayIso: string): Date[] {
  const [y, m, d] = todayIso.split('-').map(Number) as [number, number, number];
  return Array.from({ length: 7 }, (_, i) => new Date(y, m - 1, d - (6 - i)));
}
