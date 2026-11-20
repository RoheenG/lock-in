import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, type LayoutChangeEvent } from 'react-native';

import { colors, motion, radii, spacing } from '@/theme';

/** Wraps a form row; each time `pulse` changes (> 0) the row flashes a soft highlight. */
export function Highlightable({
  pulse,
  onLayout,
  children,
}: {
  pulse: number;
  onLayout?: (e: LayoutChangeEvent) => void;
  children: ReactNode;
}) {
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (pulse === 0) return;
    glow.setValue(0);
    Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: motion.highlightMs, useNativeDriver: false }),
      Animated.timing(glow, { toValue: 0, duration: motion.highlightMs * 2, useNativeDriver: false }),
    ]).start();
  }, [pulse, glow]);
  const backgroundColor = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.background, colors.primarySoft],
  });
  const borderColor = glow.interpolate({ inputRange: [0, 1], outputRange: [colors.background, colors.primary] });
  return (
    <Animated.View style={[styles.box, { backgroundColor, borderColor }]} onLayout={onLayout}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { margin: -spacing.sm, padding: spacing.sm - 2, borderRadius: radii.md, borderWidth: 2 },
});
