// Hard rules the app relies on (the server enforces them too; these keep the app honest).
import { describe, expect, it } from '@jest/globals';

import { emailDomain, isStrongEnough, PASSWORD_MIN_LENGTH } from '@/features/auth/api';
import { HOME_FOR_STAGE, homeFor } from '@/features/auth/stages';
import { isSessionActive } from '@/features/lockin/api';
import { ageOn, toIsoDate } from '@/lib/dates';

describe('lock-in sessions auto-expire (hard rule 4)', () => {
  const now = new Date('2026-11-22T15:00:00Z');
  it('is active when not ended and not past expiry', () => {
    expect(isSessionActive({ ended_at: null, expires_at: '2026-11-22T16:00:00Z' }, now)).toBe(true);
  });
  it('is NOT active once expires_at has passed, even if nobody ended it', () => {
    expect(isSessionActive({ ended_at: null, expires_at: '2026-11-22T14:59:59Z' }, now)).toBe(false);
  });
  it('is NOT active exactly at expiry', () => {
    expect(isSessionActive({ ended_at: null, expires_at: '2026-11-22T15:00:00Z' }, now)).toBe(false);
  });
  it('is NOT active once ended, even before expiry', () => {
    expect(isSessionActive({ ended_at: '2026-11-22T14:30:00Z', expires_at: '2026-11-22T16:00:00Z' }, now)).toBe(false);
  });
});

describe('18+ age check (hard rule 1, UI side)', () => {
  const today = new Date(2026, 10, 22); // Nov 22, 2026 (local)
  it('turns 18 on the birthday itself', () => {
    expect(ageOn('2008-11-22', today)).toBe(18);
  });
  it('is still 17 the day before the 18th birthday', () => {
    expect(ageOn('2008-11-23', today)).toBe(17);
  });
  it('handles birthdays earlier in the year', () => {
    expect(ageOn('2000-01-15', today)).toBe(26);
  });
  it('builds real dates and rejects impossible ones', () => {
    expect(toIsoDate(2004, 2, 29)).toBe('2004-02-29');
    expect(toIsoDate(2005, 2, 29)).toBeNull();
    expect(toIsoDate(2005, 13, 1)).toBeNull();
    expect(toIsoDate(2005, 4, 31)).toBeNull();
    expect(toIsoDate(2005.5, 1, 1)).toBeNull();
  });
});

describe('university email domain (hard rule 2, fast feedback only)', () => {
  it('normalises case and spaces', () => {
    expect(emailDomain('  Me@UOttawa.CA ')).toBe('uottawa.ca');
  });
  it('rejects things that are not one email address', () => {
    expect(emailDomain('no-at-sign.ca')).toBeNull();
    expect(emailDomain('a@b@uottawa.ca')).toBeNull();
    expect(emailDomain('me@localhost')).toBeNull();
    expect(emailDomain('two words@uottawa.ca')).toBeNull();
  });
});

describe('password rules (same as the server: min 8, letters + digits)', () => {
  it('accepts letters + digits of the minimum length', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(8);
    expect(isStrongEnough('lockin26')).toBe(true);
  });
  it('rejects short, letters-only and digits-only passwords', () => {
    expect(isStrongEnough('lock1')).toBe(false);
    expect(isStrongEnough('onlyletters')).toBe(false);
    expect(isStrongEnough('1234567890')).toBe(false);
  });
});

describe('auth gate: where each stage lands', () => {
  const ready = { ageBlocked: false, hasDateOfBirth: true, onboarded: true, hasDetails: true } as never;
  it('sends each stage to its home screen', () => {
    expect(homeFor('signedOut', null)).toBe(HOME_FOR_STAGE.signedOut);
    expect(homeFor('ageBlocked', null)).toBe('/age-blocked');
    expect(homeFor('needsDob', null)).toBe('/date-of-birth');
    expect(homeFor('ready', ready)).toBe('/map');
  });
  it('resumes onboarding at the first missing step', () => {
    expect(homeFor('needsProfile', { hasDetails: false } as never)).toBe('/about-you');
    expect(homeFor('needsProfile', { hasDetails: true } as never)).toBe('/your-classes');
  });
  it('offers "create a password" right after the 18+ step', () => {
    expect(homeFor('needsProfile', null, { offerPassword: true } as never)).toBe('/create-password');
  });
  it('sends "forgot password" users to set a new one first', () => {
    expect(homeFor('ready', ready, { passwordResetPending: true } as never)).toBe('/password');
  });
});
