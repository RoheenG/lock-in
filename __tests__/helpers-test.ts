// Small pure helpers: course codes, icons, time formatting, map pin clustering.
import { describe, expect, it } from '@jest/globals';

import { FALLBACK_ICON, ICON_IDS, isIconId, toIconId } from '@/features/icon/catalog';
import { INVITE_ERROR_KEY, inviteErrorKey } from '@/features/invites/useInviteActions';
import { InvitesError, type Invite } from '@/features/invites/api';
import { joiningFromInvites } from '@/features/invites/useJoining';
import { clusterPins, type PinBox, type Region } from '@/features/lockin/clusterPins';
import { normaliseCourseCode, toDetailsErrorCode } from '@/features/onboarding/api';
import { uniquePhotoPaths } from '@/features/photo/usePrefetchedPhotos';
import { last7Days } from '@/features/stats/format';
import { formatDuration } from '@/lib/dates';

describe('course codes', () => {
  it('accepts any spacing / case and returns the stored form', () => {
    expect(normaliseCourseCode('seg 3102')).toBe('SEG3102');
    expect(normaliseCourseCode('  Csi2110 ')).toBe('CSI2110');
  });
  it('rejects anything that is not 3 letters + 4 digits', () => {
    expect(normaliseCourseCode('SEG31')).toBeNull();
    expect(normaliseCourseCode('SE 3102')).toBeNull();
    expect(normaliseCourseCode('SEGG3102')).toBeNull();
    expect(normaliseCourseCode('')).toBeNull();
  });
});

describe('profile icons', () => {
  it('has 24 unique ids, including the fallback', () => {
    expect(ICON_IDS).toHaveLength(24);
    expect(new Set(ICON_IDS).size).toBe(ICON_IDS.length);
    expect(isIconId(FALLBACK_ICON)).toBe(true);
  });
  it('falls back for unknown / missing values instead of crashing', () => {
    expect(toIconId('cat')).toBe('cat');
    expect(toIconId('dragon')).toBe(FALLBACK_ICON);
    expect(toIconId(null)).toBe(FALLBACK_ICON);
    expect(toIconId({ v: 1 })).toBe(FALLBACK_ICON);
  });
});

describe('time formatting', () => {
  it('formats the live timer', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65_000)).toBe('01:05');
    expect(formatDuration(3_909_000)).toBe('1:05:09');
    expect(formatDuration(-5_000)).toBe('00:00');
  });
  it('builds the 7 chart days ending today, across a month boundary', () => {
    const days = last7Days('2026-12-03');
    expect(days).toHaveLength(7);
    expect([days[0]!.getMonth(), days[0]!.getDate()]).toEqual([10, 27]); // Nov 27
    expect([days[6]!.getMonth(), days[6]!.getDate()]).toEqual([11, 3]); // Dec 3
  });
});

describe('invite error messages', () => {
  it('maps every server error code to a message, unknown errors to "try again"', () => {
    expect(inviteErrorKey(new InvitesError('not_allowed'))).toBe(INVITE_ERROR_KEY.not_allowed);
    expect(inviteErrorKey(new Error('boom'))).toBe('common.tryAgain');
  });
});

describe('map pin clustering', () => {
  const region: Region = { latitude: 45.42, longitude: -75.68, latitudeDelta: 0.01, longitudeDelta: 0.01 };
  const size = { width: 400, height: 800 };
  const pin = (id: string, latitude: number, longitude: number): PinBox => ({
    id,
    coordinate: { latitude, longitude },
    width: 80,
    height: 30,
  });

  it('keeps far-apart buildings as separate pins', () => {
    const clusters = clusterPins([pin('a', 45.418, -75.684), pin('b', 45.422, -75.676)], region, size, 4);
    expect(clusters.map((c) => c.ids)).toEqual([['a'], ['b']]);
  });
  it('merges overlapping pins and puts the cluster at their average position', () => {
    const clusters = clusterPins([pin('a', 45.42, -75.68), pin('b', 45.42001, -75.68001)], region, size, 4);
    expect(clusters).toHaveLength(1);
    expect(clusters[0]!.ids).toEqual(['a', 'b']);
    expect(clusters[0]!.coordinate.latitude).toBeCloseTo(45.420005, 6);
  });
  it('merges chains (a overlaps b, b overlaps c) into one cluster', () => {
    const lngStep = (80 / 400) * 0.01 * 0.9; // just under one label width apart
    const pins = [pin('a', 45.42, -75.68), pin('b', 45.42, -75.68 + lngStep), pin('c', 45.42, -75.68 + 2 * lngStep)];
    expect(clusterPins(pins, region, size, 0).map((c) => c.ids)).toEqual([['a', 'b', 'c']]);
  });
  it('does not cluster before the map has a size', () => {
    const pins = [pin('a', 45.42, -75.68), pin('b', 45.42, -75.68)];
    expect(clusterPins(pins, region, { width: 0, height: 0 }, 4)).toHaveLength(2);
  });
});

describe('uniquePhotoPaths (map pin photo prefetch)', () => {
  it('drops empty values (no photo / not a friend) and duplicates, sorted', () => {
    expect(uniquePhotoPaths(['u2/b.jpg', null, 'u1/a.jpg', undefined, '', 'u2/b.jpg'])).toEqual([
      'u1/a.jpg',
      'u2/b.jpg',
    ]);
  });
  it('is empty when nobody on the map is a friend with a photo', () => {
    expect(uniquePhotoPaths([null, null])).toEqual([]);
  });
});

describe('toDetailsErrorCode (L6 name filter)', () => {
  it('keeps the server filter codes', () => {
    expect(toDetailsErrorCode('name_not_allowed')).toBe('name_not_allowed');
    expect(toDetailsErrorCode('program_not_allowed')).toBe('program_not_allowed');
  });
  it('maps anything else to unknown', () => {
    expect(toDetailsErrorCode('new row violates row-level security policy')).toBe('unknown');
    expect(toDetailsErrorCode('')).toBe('unknown');
  });
});

describe('joiningFromInvites (checkup C5)', () => {
  const base: Invite = {
    inviteId: 'inv-1',
    direction: 'incoming',
    kind: 'invite',
    status: 'accepted',
    otherUserId: 'u-ana',
    otherDisplayName: 'Ana',
    otherIcon: null,
    otherPhotoPath: null,
    sessionId: 's-1',
    buildingId: 'b-morisset',
    buildingName: 'Morisset',
    floor: '2',
    createdAt: '',
    expiresAt: '',
  };
  it('uses the name and place from my accepted invite', () => {
    expect(joiningFromInvites([base], 'inv-1')).toEqual({ name: 'Ana', buildingId: 'b-morisset', floor: '2' });
  });
  it('ignores ids that are not one of my accepted incoming invites', () => {
    expect(joiningFromInvites([base], 'made-up')).toBeNull();
    expect(joiningFromInvites([{ ...base, status: 'pending' }], 'inv-1')).toBeNull();
    expect(joiningFromInvites([{ ...base, direction: 'outgoing' }], 'inv-1')).toBeNull();
    expect(joiningFromInvites([{ ...base, kind: 'join_request' }], 'inv-1')).toBeNull();
    expect(joiningFromInvites([{ ...base, buildingId: null }], 'inv-1')).toBeNull();
  });
});
