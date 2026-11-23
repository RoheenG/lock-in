import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, mapSizes, radii, shadows, spacing } from '@/theme';

/**
 * A soft label bubble sitting on a small purple map-pin (the pin's tip is the building).
 * Colours come from the theme, so light = white/lavender and dark = deep purple.
 */
export function PinLabel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <View style={styles.wrap}>
      <View style={[styles.label, active ? styles.active : styles.quiet]}>{children}</View>
      <Ionicons name="location-sharp" size={mapSizes.pinMarker} color={colors.primaryText} style={styles.marker} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderColor: colors.primarySoft,
    ...shadows.card,
  },
  active: { paddingVertical: spacing.xxs, paddingLeft: spacing.xxs, paddingRight: spacing.md, borderWidth: 2 },
  quiet: { paddingVertical: spacing.xxs, paddingHorizontal: spacing.sm, borderWidth: 1.5 },
  // Overlap the bubble slightly so label + pin read as one marker.
  marker: { marginTop: -spacing.xs },
});
