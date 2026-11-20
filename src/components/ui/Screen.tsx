import type { ReactNode, Ref } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

/**
 * Standard page: cream background, safe area, keyboard-aware scrolling.
 * `centered` (default) suits short flows like sign-in; pass `centered={false}` for lists.
 * `scrollRef` lets a screen scroll to a row (e.g. Lock In → Course).
 */
export function Screen({
  children,
  centered = true,
  scrollRef,
}: {
  children: ReactNode;
  centered?: boolean;
  scrollRef?: Ref<ScrollViewInstance>;
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[styles.content, centered && styles.centered]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.xl, gap: spacing.lg },
  centered: { justifyContent: 'center' },
});
