import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { mapSizes } from '@/theme';
import { pastelMapStyle } from '@/theme/mapStyle';

import type { BuildingActivity } from '../useCampusActivity';
import { BuildingPin } from './BuildingPin';

/**
 * Native campus map. No location permission and no user dot (hard rule 3) — only
 * building pins. Android gets the pastel style; iOS uses Apple's muted map.
 */
export function CampusMap({
  activity,
  onSelect,
}: {
  activity: BuildingActivity[];
  onSelect: (a: BuildingActivity) => void;
}) {
  const lats = activity.map((a) => a.building.latitude);
  const lngs = activity.map((a) => a.building.longitude);
  const center = lats.length
    ? { latitude: (Math.min(...lats) + Math.max(...lats)) / 2, longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2 }
    : { latitude: 45.4215, longitude: -75.6831 }; // uOttawa fallback until buildings load

  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...center, latitudeDelta: mapSizes.campusDelta, longitudeDelta: mapSizes.campusDelta }}
      customMapStyle={pastelMapStyle}
      mapType={Platform.OS === 'ios' ? 'mutedStandard' : 'standard'}
      showsUserLocation={false}
      showsPointsOfInterests={false}
      toolbarEnabled={false}
      pitchEnabled={false}
      userInterfaceStyle="light"
    >
      {activity.map((a) => (
        <Marker
          // Re-mount when the people change so the custom view re-renders.
          key={`${a.building.id}:${a.people.map((p) => p.session_id).join(',')}`}
          coordinate={{ latitude: a.building.latitude, longitude: a.building.longitude }}
          onPress={() => onSelect(a)}
          tracksViewChanges={false}
          accessibilityLabel={a.building.name}
        >
          <BuildingPin activity={a} />
        </Marker>
      ))}
    </MapView>
  );
}
