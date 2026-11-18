import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, mapSizes, radii, shadows, spacing } from '@/theme';

import type { BuildingActivity } from '../useCampusActivity';
import { AvatarStack } from './AvatarStack';

/** One label for several buildings that would overlap at this zoom ("CRX + STEM · 3 locked in"). */
export function ClusterPin({ members, label }: { members: BuildingActivity[]; label: string }) {
  const people = members.flatMap((m) => m.people);
  return (
    <View style={[styles.bubble, people.length === 0 && styles.quiet]}>
      {people.length > 0 ? <AvatarStack people={people} size={mapSizes.pinAvatar} /> : null}
      <AppText variant={people.length > 0 ? 'label' : 'caption'} tone={people.length > 0 ? 'default' : 'muted'}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingVertical: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.primarySoft,
    ...shadows.card,
  },
  quiet: { paddingVertical: spacing.xxs, paddingLeft: spacing.sm, borderWidth: 1, borderColor: colors.border },
});
