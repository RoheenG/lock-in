import { describe, expect, it } from '@jest/globals';

import { bestHours, hourLabel, monthLabel } from '@/features/stats/deepStats';
import { goalProgress, minutesLeft } from '@/features/stats/weekGoal';

describe('weekly goal helpers (SP9)', () => {
  it('goal progress is 0…1 and 0 without a goal', () => {
    expect(goalProgress(300, 600)).toBe(0.5);
    expect(goalProgress(900, 600)).toBe(1);
    expect(goalProgress(300, null)).toBe(0);
    expect(goalProgress(0, 600)).toBe(0);
  });
  it('minutes left never goes below 0', () => {
    expect(minutesLeft(200, 240)).toBe(40);
    expect(minutesLeft(300, 240)).toBe(0);
    expect(minutesLeft(100, null)).toBe(0);
  });
});

describe('deeper stats helpers (SP1)', () => {
  it('best hours: most minutes first, ties by earlier hour, empty hours ignored', () => {
    const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, minutes: 0 }));
    hours[14]!.minutes = 150;
    hours[9]!.minutes = 45;
    hours[20]!.minutes = 45;
    expect(bestHours(hours)).toEqual([14, 9, 20]);
    expect(bestHours(hours, 1)).toEqual([14]);
    expect(bestHours(hours.map((h) => ({ ...h, minutes: 0 })))).toEqual([]);
  });
  it('labels', () => {
    expect(hourLabel(9)).toBe('09:00');
    expect(monthLabel('2026-11', 'en')).toBe('Nov');
  });
});
