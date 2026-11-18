/**
 * Groups building pins whose labels would overlap on screen at the current zoom.
 * Pure (no React / maps imports) so it can be tested on its own.
 */

export type LatLng = { latitude: number; longitude: number };
export type Region = LatLng & { latitudeDelta: number; longitudeDelta: number };
export type PinBox = { id: string; coordinate: LatLng; width: number; height: number };
export type Cluster = { ids: string[]; coordinate: LatLng };

/** Screen position (px) of a coordinate inside a map view showing `region`. */
export function project(c: LatLng, region: Region, size: { width: number; height: number }) {
  const x = ((c.longitude - (region.longitude - region.longitudeDelta / 2)) / region.longitudeDelta) * size.width;
  const y = ((region.latitude + region.latitudeDelta / 2 - c.latitude) / region.latitudeDelta) * size.height;
  return { x, y };
}

/**
 * Union of every pair of pins whose label boxes (centred above the coordinate, plus `gap`)
 * intersect. Clusters keep the input order of their ids and sit at the members' average.
 */
export function clusterPins(
  pins: PinBox[],
  region: Region,
  size: { width: number; height: number },
  gap: number,
): Cluster[] {
  if (size.width <= 0 || size.height <= 0) return pins.map((p) => ({ ids: [p.id], coordinate: p.coordinate }));
  const pos = pins.map((p) => project(p.coordinate, region, size));
  const parent = pins.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]!]!;
    return i;
  };
  for (let i = 0; i < pins.length; i++) {
    for (let j = i + 1; j < pins.length; j++) {
      const a = pins[i]!;
      const b = pins[j]!;
      const dx = Math.abs(pos[i]!.x - pos[j]!.x);
      const dy = Math.abs(pos[i]!.y - pos[j]!.y);
      if (dx < (a.width + b.width) / 2 + gap && dy < (a.height + b.height) / 2 + gap) {
        parent[find(i)] = find(j);
      }
    }
  }
  const groups = new Map<number, number[]>();
  pins.forEach((_, i) => groups.set(find(i), [...(groups.get(find(i)) ?? []), i]));
  return [...groups.values()]
    .sort((a, b) => a[0]! - b[0]!)
    .map((idx) => ({
      ids: idx.map((i) => pins[i]!.id),
      coordinate: {
        latitude: idx.reduce((s, i) => s + pins[i]!.coordinate.latitude, 0) / idx.length,
        longitude: idx.reduce((s, i) => s + pins[i]!.coordinate.longitude, 0) / idx.length,
      },
    }));
}
