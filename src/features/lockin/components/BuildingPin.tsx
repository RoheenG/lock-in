import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, mapSizes, radii, shadows, spacing } from '@/theme';

import type { BuildingActivity } from '../useCampusActivity';
import { AvatarStack } from './AvatarStack';

/** Pin bubble: avatar stack + "Morisset · 5 locked in", or a small dot when empty. */
export function BuildingPin({ activity }: { activity: BuildingActivity }) {
  const { t } = useTranslation();
  const count = activity.people.length;
  if (count === 0) {
    return (
      <View style={styles.empty}>
        <AppText variant="caption" tone="muted">
          {activity.building.short_name}
        </AppText>
      </View>
    );
  }
  return (
    <View style={styles.bubble}>
      <AvatarStack people={activity.people} size={mapSizes.pinAvatar} />
      <AppText variant="label">{t('map.pinLabel', { name: activity.building.short_name, count })}</AppText>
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
  empty: {
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
