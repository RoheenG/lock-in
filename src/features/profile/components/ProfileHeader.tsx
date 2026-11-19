import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { AvatarView } from '@/features/avatar';
import { avatarSizes, colors, fontSizes, radii, spacing } from '@/theme';

import type { UserProfile } from '../api';

/**
 * Real photo (the ONLY screen that shows it — hard rule 6), with their avatar as a badge;
 * avatar alone if there's no photo. Name, verified mark, program · year.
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
          <View style={styles.avatarBadge}>
            <AvatarView avatar={profile.avatar} size={avatarSizes.swatch} />
          </View>
        </View>
      ) : (
        <AvatarView avatar={profile.avatar} size={avatarSizes.preview} label={profile.displayName} />
      )}
      <View style={styles.nameRow}>
        <AppText variant="title">{profile.displayName}</AppText>
        {profile.verified ? (
          <Ionicons
            name="checkmark-circle"
            size={fontSizes.lg}
            color={colors.primary}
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
  photo: { width: avatarSizes.preview, height: avatarSizes.preview, borderRadius: radii.pill },
  avatarBadge: { position: 'absolute', right: 0, bottom: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
});
