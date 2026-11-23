import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

import { colors, radii } from '@/theme';

import { ICON_ART } from '../art';
import { iconBackground, toIconId } from '../catalog';

/**
 * A person's PUBLIC icon on a pastel circle — what everyone who can see them sees.
 * Takes the raw `profiles.icon` value (unknown/null falls back to a default).
 * Decorative by default; pass `label` (e.g. the person's name) when it stands alone.
 */
export const IconView = memo(function IconView({ icon, size, label }: { icon: unknown; size: number; label?: string }) {
  const id = toIconId(icon);
  const Art = ICON_ART[id];
  return (
    <View
      style={[styles.circle, { width: size, height: size, backgroundColor: iconBackground(id) }]}
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
    >
      {/* The border sits INSIDE `size`, so the art gets what's left and is centred in it
          (full-size art used to start at the border's edge: shifted right/down and clipped). */}
      <Svg width={size - 2 * BORDER} height={size - 2 * BORDER} viewBox="0 0 100 100">
        <Art />
      </Svg>
    </View>
  );
});

const BORDER = 2;

const styles = StyleSheet.create({
  circle: {
    borderRadius: radii.pill,
    overflow: 'hidden',
    borderWidth: BORDER,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
