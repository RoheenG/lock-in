import type { TFunction } from 'i18next';

import { mapSizes } from '@/theme';

import type { PinBox } from './clusterPins';
import type { BuildingActivity } from './useCampusActivity';

/** Text shown on a single building pin (must match BuildingPin). */
export function pinLabel(t: TFunction, a: BuildingActivity): string {
  return a.people.length > 0
    ? t('map.pinLabel', { name: a.building.short_name, count: a.people.length })
    : a.building.short_name;
}

/** Text shown on a cluster pin: "CRX + STEM · 3 locked in", or "4 buildings" when many. */
export function clusterLabel(t: TFunction, members: BuildingActivity[]): string {
  const names =
    members.length <= 3
      ? members.map((m) => m.building.short_name).join(' + ')
      : t('map.clusterBuildings', { count: members.length });
  const count = members.reduce((n, m) => n + m.people.length, 0);
  return count > 0 ? t('map.clusterLabel', { names, count }) : names;
}

/** Estimated on-screen box of a pin, for overlap detection. Generous on purpose. */
export function estimatePinBox(t: TFunction, a: BuildingActivity): PinBox {
  const text = pinLabel(t, a).length * mapSizes.pinTextCharWidth;
  const active = a.people.length > 0;
  return {
    id: a.building.id,
    coordinate: { latitude: a.building.latitude, longitude: a.building.longitude },
    width: (active ? mapSizes.pinActiveBaseWidth : mapSizes.pinEmptyBaseWidth) + text,
    height: active ? mapSizes.pinActiveHeight : mapSizes.pinEmptyHeight,
  };
}
