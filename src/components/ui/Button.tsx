import { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { colors, fontSizes, motion, radii, spacing } from '@/theme';

import { AppText } from './AppText';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: Variant;
  loading?: boolean;
};

/** Rounded pill button with a small bouncy press. */
export function Button({ label, variant = 'primary', loading = false, disabled, ...rest }: ButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (toValue: number) =>
    Animated.spring(scale, { toValue, useNativeDriver: true, ...motion.bounce }).start();
  const isDisabled = disabled || loading;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!isDisabled, busy: loading }}
        disabled={isDisabled}
        onPressIn={() => spring(motion.pressScale)}
        onPressOut={() => spring(1)}
        style={[styles.base, containers[variant], isDisabled && styles.disabled]}
        {...rest}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? colors.textOnPrimary : colors.primary} />
        ) : (
          <AppText variant="label" style={[styles.label, labels[variant]]}>
            {label}
          </AppText>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: fontSizes.md },
  disabled: { opacity: 0.5 },
});

const containers = StyleSheet.create({
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primarySoft },
  danger: { backgroundColor: colors.dangerSoft },
  ghost: { backgroundColor: colors.transparent },
});

const labels = StyleSheet.create({
  primary: { color: colors.textOnPrimary },
  secondary: { color: colors.primaryText },
  danger: { color: colors.danger },
  ghost: { color: colors.primaryText },
});
