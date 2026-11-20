import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { PersonPicture } from '@/features/photo';
import { colors, mapSizes, radii, spacing } from '@/theme';

/** A person in a list: photo (friends only, decided by the server) or icon, name, program · year. Tap opens their profile. */
export function PersonRow({
  userId,
  name,
  program,
  year,
  icon,
  photoPath,
  right,
}: {
  userId: string;
  name: string;
  program?: string | null;
  year?: number | null;
  icon: string | null;
  /** Pass exactly what the server returned (null unless we're friends). */
  photoPath?: string | null;
  /** Action area on the right (button, status). */
  right?: ReactNode;
}) {
  const { t } = useTranslation();
  const details = [program, year ? t('me.yearLabel', { year }) : null].filter(Boolean).join(' · ');
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('friends.openProfile', { name })}
        onPress={() => router.push({ pathname: '/profile/[id]', params: { id: userId } })}
        style={({ pressed }) => [styles.person, pressed && styles.pressed]}
      >
        <PersonPicture icon={icon} photoPath={photoPath} size={mapSizes.sheetAvatar} />
        <View style={styles.text}>
          <AppText variant="subtitle" numberOfLines={1}>
            {name}
          </AppText>
          {details ? (
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {details}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  person: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pressed: { opacity: 0.7 },
  text: { flex: 1, gap: spacing.xxs },
  right: { flexShrink: 0 },
});
