import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, motion, radii, shadows, sizes } from '@/theme';

/** The bouncy Lock In button: a wide bar pinned at the bottom of the Lock In tab. */
export function LockInButton({
  label,
  onPress,
  busy,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  busy: boolean;
  disabled?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (toValue: number) =>
    Animated.spring(scale, { toValue, useNativeDriver: Platform.OS !== 'web', ...motion.bounce });

  const handlePress = () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Little "boing": overshoot, then settle.
    Animated.sequence([spring(1.08), spring(1)]).start();
    onPress();
  };

  return (
    <Animated.View style={[styles.wrap, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ busy, disabled }}
        disabled={busy || disabled}
        onPressIn={() => spring(motion.pressScale).start()}
        onPressOut={() => spring(1).start()}
        onPress={handlePress}
        style={[styles.button, disabled ? styles.disabled : null]}
      >
        {busy ? (
          <ActivityIndicator color={colors.textOnPrimary} />
        ) : (
          <AppText variant="title" tone="onPrimary">
            {label}
          </AppText>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch', borderRadius: radii.pill, ...shadows.card },
  button: {
    height: sizes.lockInBar,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.45 },
});
