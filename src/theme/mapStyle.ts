import type { MapStyleElement } from 'react-native-maps';

/**
 * Soft pastel Google Maps style (Android; iOS Apple Maps can't be styled — we use
 * mapType "mutedStandard" there). Business POIs are hidden so building pins stand out.
 */
export const pastelMapStyle: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#FFF7F2' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6E6680' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', stylers: [{ visibility: 'on' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#DDF5E8' }] },
  { featureType: 'poi.school', stylers: [{ visibility: 'on' }] },
  { featureType: 'poi.school', elementType: 'geometry', stylers: [{ color: '#F7F1FA' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#FBEFF5' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#FFE1E5' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#BFE0FF' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry', stylers: [{ color: '#F3ECF7' }] },
];

/** The same map at night (Android, dark mode): deep purple ground, soft lavender labels. */
export const darkMapStyle: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#1C1828' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#B4AACB' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1C1828' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', stylers: [{ visibility: 'on' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1E3A31' }] },
  { featureType: 'poi.school', stylers: [{ visibility: 'on' }] },
  { featureType: 'poi.school', elementType: 'geometry', stylers: [{ color: '#262036' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#302A44' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#3B3452' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#4A2F45' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#22344F' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry', stylers: [{ color: '#272237' }] },
];

/** Android map style for the scheme the app started in (iOS uses userInterfaceStyle instead). */
export const mapStyleFor = (scheme: 'light' | 'dark'): MapStyleElement[] =>
  scheme === 'dark' ? darkMapStyle : pastelMapStyle;
