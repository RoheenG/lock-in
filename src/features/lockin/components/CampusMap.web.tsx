import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { spacing } from '@/theme';

import type { BuildingActivity } from '../useCampusActivity';
import { BuildingPin } from './BuildingPin';

/**
 * Web fallback (react-native-maps has no web support): the same pins as a list, busiest
 * first. Only used for `npm run web` previews; the app ships the native map.
 */
export function CampusMap({
  activity,
  onSelect,
}: {
  activity: BuildingActivity[];
  onSelect: (a: BuildingActivity) => void;
}) {
  const sorted = [...activity].sort((a, b) => b.people.length - a.people.length);
  return (
    <ScrollView contentContainerStyle={styles.list}>
      {sorted.map((a) => (
        <Pressable
          key={a.building.id}
          onPress={() => onSelect(a)}
          accessibilityRole="button"
          accessibilityLabel={a.building.name}
          style={styles.item}
        >
          <BuildingPin activity={a} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.xl, paddingTop: spacing.xxxl * 2, gap: spacing.md, alignItems: 'flex-start' },
  item: { alignSelf: 'flex-start' },
});
