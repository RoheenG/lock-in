import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { IconView } from '@/features/icon';
import { colors, fontSizes, iconSizes, radii, spacing } from '@/theme';

/**
 * Your two pictures side by side, same fixed size so nothing shifts:
 * the PUBLIC icon (everyone) and the PRIVATE photo (friends only, if shared).
 */
export function PicturePair({
  icon,
  photoUrl,
  sharedWithFriends,
}: {
  icon: unknown;
  photoUrl: string | null;
  sharedWithFriends: boolean;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <View style={styles.column}>
        <IconView icon={icon} size={iconSizes.pair} label={t('photo.publicIcon')} />
        <AppText variant="subtitle" style={styles.center}>
          {t('photo.publicIcon')}
        </AppText>
        <AppText variant="caption" tone="muted" style={styles.center}>
          {t('photo.everyoneSees')}
        </AppText>
      </View>
      <View style={styles.column}>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={styles.picture} accessibilityLabel={t('photo.privatePhoto')} />
        ) : (
          <View style={[styles.picture, styles.empty]} accessibilityLabel={t('photo.noPhoto')} accessible>
            <Ionicons name="camera-outline" size={fontSizes.xl} color={colors.textMuted} />
          </View>
        )}
        <AppText variant="subtitle" style={styles.center}>
          {t('photo.privatePhoto')}
        </AppText>
        <AppText variant="caption" tone="muted" style={styles.center}>
          {photoUrl && !sharedWithFriends ? t('photo.hiddenFromFriends') : t('photo.friendsOnlyShort')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-evenly' },
  column: { flex: 1, alignItems: 'center', gap: spacing.xs },
  center: { textAlign: 'center' },
  picture: { width: iconSizes.pair, height: iconSizes.pair, borderRadius: radii.pill },
  empty: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
