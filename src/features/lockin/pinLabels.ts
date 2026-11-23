import type { TFunction } from 'i18next';

import { mapSizes } from '@/theme';

import type { Building } from './api';
import type { PinBox } from './clusterPins';
import type { BuildingActivity } from './useCampusActivity';

/** Friendly name on a pin ("Morisset", not "MRT"): buildings.map_label, else short_name. */
export function pinName(b: Pick<Building, 'map_label' | 'short_name'>): string {
  return b.map_label?.trim() || b.short_name;
}

/** Text shown on a single building pin (must match BuildingPin). */
export function pinLabel(t: TFunction, a: BuildingActivity): string {
  const name = pinName(a.building);
  return a.people.length > 0 ? t('map.pinLabel', { name, count: a.people.length }) : name;
}

/** Text shown on a cluster pin: "Morisset + UCU · 3 locked in", or "4 buildings" when many. */
export function clusterLabel(t: TFunction, members: BuildingActivity[]): string {
  const names =
    members.length <= 3
      ? members.map((m) => pinName(m.building)).join(' + ')
      : t('map.clusterBuildings', { count: members.length });
  const count = members.reduce((n, m) => n + m.people.length, 0);
  return count > 0 ? t('map.clusterLabel', { names, count }) : names;
}

/** Estimated on-screen box of a pin's label, for overlap detection. Generous on purpose. */
export function estimatePinBox(t: TFunction, a: BuildingActivity): PinBox {
  const active = a.people.length > 0;
  const chars = pinLabel(t, a).length;
  return {
    id: a.building.id,
    coordinate: { latitude: a.building.latitude, longitude: a.building.longitude },
    width: active
      ? mapSizes.pinActiveBaseWidth + chars * mapSizes.pinTextCharWidth
      : mapSizes.pinEmptyBaseWidth + chars * mapSizes.pinEmptyCharWidth,
    height: active ? mapSizes.pinActiveHeight : mapSizes.pinEmptyHeight,
  };
}
