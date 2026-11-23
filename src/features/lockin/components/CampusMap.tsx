import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, type LayoutChangeEvent } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { useTranslation } from 'react-i18next';

import { usePrefetchedPhotos } from '@/features/photo';
import { mapSizes } from '@/theme';
import { pastelMapStyle } from '@/theme/mapStyle';

import { clusterPins } from '../clusterPins';
import { clusterLabel, estimatePinBox } from '../pinLabels';
import type { BuildingActivity } from '../useCampusActivity';
import { BuildingPin } from './BuildingPin';
import { ClusterPin } from './ClusterPin';

/** uOttawa main campus (between Tabaret, SITE and Marion) until the pins load and fit. */
const CAMPUS_FALLBACK: Region = {
  latitude: 45.4219,
  longitude: -75.6826,
  latitudeDelta: mapSizes.campusDelta,
  longitudeDelta: mapSizes.campusDelta,
};

/**
 * Native campus map. No location permission and no user dot (hard rule 3) — only
 * building pins. Android gets the pastel style; iOS uses Apple's muted map.
 * Fits all buildings on load; pins whose labels would overlap merge into one cluster
 * label (tap it to zoom in until they separate).
 */
export function CampusMap({
  activity,
  onSelect,
}: {
  activity: BuildingActivity[];
  onSelect: (a: BuildingActivity) => void;
}) {
  const { t } = useTranslation();
  const map = useRef<MapView>(null);
  const [region, setRegion] = useState<Region>(CAMPUS_FALLBACK);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const fitted = useRef(false);
  // Android snapshots custom markers; let them redraw briefly after their content changes so
  // the icon SVGs (and friends' photos, once downloaded) are captured, then stop tracking to
  // keep panning smooth.
  const [tracking, setTracking] = useState(true);
  const photosReady = usePrefetchedPhotos(activity.flatMap((a) => a.people.map((p) => p.photo_path)));

  const fit = (items: BuildingActivity[], animated: boolean) => {
    if (items.length === 0) return;
    map.current?.fitToCoordinates(
      items.map((a) => ({ latitude: a.building.latitude, longitude: a.building.longitude })),
      { edgePadding: mapSizes.fitPadding, animated },
    );
  };

  // Fit the whole campus once, as soon as the map and the buildings are both ready.
  const fitOnce = () => {
    if (fitted.current || activity.length === 0 || size.width === 0) return;
    fitted.current = true;
    fit(activity, false);
  };

  const clusters = useMemo(() => {
    const byId = new Map(activity.map((a) => [a.building.id, a]));
    return clusterPins(
      activity.map((a) => estimatePinBox(t, a)),
      region,
      size,
      mapSizes.pinGap,
    ).map((c) => ({ ...c, members: c.ids.map((id) => byId.get(id)).filter((a): a is BuildingActivity => !!a) }));
  }, [activity, region, size, t]);

  const contentKey =
    clusters.map((c) => c.ids.join('+') + ':' + c.members.length).join('|') +
    activity.map((a) => a.people.map((p) => p.session_id).join(',')).join('|') +
    `#${photosReady}`;
  useEffect(() => {
    setTracking(true);
    const id = setTimeout(() => setTracking(false), mapSizes.markerRedrawMs);
    return () => clearTimeout(id);
  }, [contentKey]);

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      initialRegion={CAMPUS_FALLBACK}
      onLayout={(e: LayoutChangeEvent) => setSize(e.nativeEvent.layout)}
      onMapReady={fitOnce}
      onRegionChangeComplete={(r) => {
        setRegion(r);
        fitOnce();
      }}
      customMapStyle={pastelMapStyle}
      mapType={Platform.OS === 'ios' ? 'mutedStandard' : 'standard'}
      showsUserLocation={false}
      showsPointsOfInterests={false}
      toolbarEnabled={false}
      pitchEnabled={false}
      userInterfaceStyle="light"
    >
      {clusters.map((c) => {
        const only = c.members.length === 1 ? c.members[0] : undefined;
        return (
          <Marker
            // Re-mount when membership or people change so the custom view re-renders.
            key={`${c.ids.join('+')}:${c.members.flatMap((m) => m.people.map((p) => p.session_id)).join(',')}`}
            coordinate={c.coordinate}
            onPress={() => (only ? onSelect(only) : fit(c.members, true))}
            tracksViewChanges={tracking}
            accessibilityLabel={only ? only.building.name : clusterLabel(t, c.members)}
          >
            {only ? (
              <BuildingPin activity={only} />
            ) : (
              <ClusterPin members={c.members} label={clusterLabel(t, c.members)} />
            )}
          </Marker>
        );
      })}
    </MapView>
  );
}
