import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, motion, radii, shadows, sizes } from '@/theme';

/** The big round, bouncy Lock In button. */
export function LockInButton({ label, onPress, busy }: { label: string; onPress: () => void; busy: boolean }) {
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
        accessibilityState={{ busy }}
        disabled={busy}
        onPressIn={() => spring(motion.pressScale).start()}
        onPressOut={() => spring(1).start()}
        onPress={handlePress}
        style={styles.button}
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
  wrap: { alignSelf: 'center', borderRadius: radii.pill, ...shadows.card },
  button: {
    width: sizes.lockInButton,
    height: sizes.lockInButton,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    borderWidth: 8,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
