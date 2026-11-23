import { describe, expect, it } from '@jest/globals';
import type { TFunction } from 'i18next';

import type { Building } from '@/features/lockin/api';
import { clusterLabel, pinLabel, pinName } from '@/features/lockin/pinLabels';
import type { BuildingActivity } from '@/features/lockin/useCampusActivity';

// Minimal t(): renders the two map strings the way en.json does.
const t = ((key: string, o: { name?: string; names?: string; count?: number }) =>
  key === 'map.pinLabel'
    ? `${o.name} · ${o.count} locked in`
    : key === 'map.clusterLabel'
      ? `${o.names} · ${o.count} locked in`
      : `${o.count} buildings`) as unknown as TFunction;

const b = (short_name: string, map_label: string | null) =>
  ({ id: short_name, short_name, map_label, latitude: 0, longitude: 0 }) as Building;
const at = (building: Building, n = 0) =>
  ({ building, people: Array.from({ length: n }, () => ({})) }) as unknown as BuildingActivity;

describe('pin names (P12)', () => {
  it('uses the friendly map label, else the short code', () => {
    expect(pinName(b('MRT', 'Morisset'))).toBe('Morisset');
    expect(pinName(b('XYZ', null))).toBe('XYZ');
    expect(pinName(b('XYZ', '  '))).toBe('XYZ');
  });
  it('labels single pins and merged clusters with friendly names', () => {
    expect(pinLabel(t, at(b('MRT', 'Morisset')))).toBe('Morisset');
    expect(pinLabel(t, at(b('MRT', 'Morisset'), 5))).toBe('Morisset · 5 locked in');
    expect(clusterLabel(t, [at(b('MRT', 'Morisset')), at(b('UCU', 'UCU'))])).toBe('Morisset + UCU');
    expect(clusterLabel(t, [at(b('MRT', 'Morisset'), 2), at(b('UCU', 'UCU'), 1)])).toBe('Morisset + UCU · 3 locked in');
    expect(
      clusterLabel(
        t,
        ['a', 'b', 'c', 'd'].map((x) => at(b(x, x))),
      ),
    ).toBe('4 buildings');
  });
});
