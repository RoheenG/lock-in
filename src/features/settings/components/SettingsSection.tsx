import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, ListGroup } from '@/components/ui';
import { spacing } from '@/theme';

/** A titled group of settings rows. `footer` goes under the card (e.g. a danger button). */
export function SettingsSection({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <AppText variant="label" tone="muted" accessibilityRole="header">
        {title}
      </AppText>
      <ListGroup>{children}</ListGroup>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: spacing.sm } });
