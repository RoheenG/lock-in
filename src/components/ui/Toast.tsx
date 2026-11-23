import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { config } from '@/lib/config';
import { hideToast, subscribeToast, type ToastMessage } from '@/lib/toast';
import { colors, radii, shadows, spacing } from '@/theme';

import { AppText } from './AppText';

/** Shows `showToast()` messages at the top of the screen. Mounted once, in the root layout. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => subscribeToast(setToast), []);

  useEffect(() => {
    if (!toast) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: config.toastFadeMs, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: config.toastFadeMs, useNativeDriver: true }).start(() =>
        hideToast(toast.id),
      );
    }, config.toastVisibleMs);
    return () => clearTimeout(timer);
  }, [toast, opacity]);

  if (!toast) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { top: insets.top + spacing.sm, opacity }]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <AppText style={styles.text}>{toast.text}</AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '90%',
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    ...shadows.card,
  },
  text: { color: colors.textOnPrimary, textAlign: 'center' },
});
