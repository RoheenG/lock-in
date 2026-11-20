import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fontSizes, radii, spacing } from '@/theme';

import { AppText } from './AppText';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type ListRowProps = {
  label: string;
  icon?: IconName;
  onPress?: () => void;
  tone?: 'default' | 'danger';
  /** Short text shown on the right (e.g. a count). */
  detail?: string;
};

/** Tappable settings-style row with an optional leading icon and a chevron. */
export function ListRow({ label, icon, onPress, tone = 'default', detail }: ListRowProps) {
  const color = tone === 'danger' ? colors.danger : colors.text;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon ? <Ionicons name={icon} size={fontSizes.lg} color={color} /> : null}
      <AppText variant="subtitle" tone={tone === 'danger' ? 'danger' : 'default'} style={styles.label}>
        {label}
      </AppText>
      {detail ? (
        <AppText tone="muted" numberOfLines={1} style={styles.detail}>
          {detail}
        </AppText>
      ) : null}
      {onPress ? <Ionicons name="chevron-forward" size={fontSizes.md} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

/** Rounded white card that groups ListRows. */
export function ListGroup({ children }: { children: React.ReactNode }) {
  return <View style={styles.group}>{children}</View>;
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56 },
  pressed: { opacity: 0.6 },
  label: { flex: 1 },
  detail: { flexShrink: 1, maxWidth: '60%' },
});
