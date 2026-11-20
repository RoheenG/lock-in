import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { IconView } from '@/features/icon';
import { colors, fontSizes, iconSizes, radii, spacing } from '@/theme';

import type { UserProfile } from '../api';

/**
 * Real photo (only when the server returned one: me + my friends — hard rule 6) with their
 * public icon as a badge; the icon alone otherwise. Name, verified mark, program · year.
 */
export function ProfileHeader({ profile, photo }: { profile: UserProfile; photo: string | null }) {
  const { t } = useTranslation();
  const details = [profile.program, profile.year ? t('me.yearLabel', { year: profile.year }) : null]
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={styles.wrapper}>
      {photo ? (
        <View>
          <Image
            source={{ uri: photo }}
            style={styles.photo}
            accessibilityLabel={t('profile.photoOf', { name: profile.displayName })}
          />
          <View style={styles.iconBadge}>
            <IconView icon={profile.icon} size={iconSizes.badge} />
          </View>
        </View>
      ) : (
        <IconView icon={profile.icon} size={iconSizes.preview} label={profile.displayName} />
      )}
      <View style={styles.nameRow}>
        <AppText variant="title">{profile.displayName}</AppText>
        {profile.verified ? (
          <Ionicons
            name="checkmark-circle"
            size={fontSizes.lg}
            color={colors.primaryText}
            accessibilityLabel={t('profile.verified')}
          />
        ) : null}
      </View>
      {details ? <AppText tone="muted">{details}</AppText> : null}
      {profile.verified ? (
        <AppText variant="caption" tone="muted">
          {t('profile.verifiedHint')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: spacing.xs },
  photo: { width: iconSizes.preview, height: iconSizes.preview, borderRadius: radii.pill },
  iconBadge: { position: 'absolute', right: 0, bottom: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
});
