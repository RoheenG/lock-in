import { describe, expect, it } from '@jest/globals';

import { missingProfileFields } from '@/features/me/profileCompleteness';

const full = { displayName: 'Ana', program: 'SEG', year: 2, icon: 'owl', courses: [{ code: 'SEG2105' }] };

describe('missingProfileFields (P7)', () => {
  it('a complete profile needs nothing, with or without a photo', () => {
    expect(missingProfileFields(full)).toEqual([]);
    expect(missingProfileFields({ ...full, photoPath: null } as typeof full)).toEqual([]);
  });
  it('lists each missing required field', () => {
    expect(missingProfileFields({ displayName: ' ', program: null, year: null, icon: null, courses: [] })).toEqual([
      'name',
      'program',
      'year',
      'classes',
      'icon',
    ]);
    expect(missingProfileFields({ ...full, courses: [] })).toEqual(['classes']);
  });
});
