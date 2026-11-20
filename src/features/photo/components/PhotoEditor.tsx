import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { colors, iconSizes, radii, spacing } from '@/theme';

import { useProfilePhoto, type PhotoResult } from '../useProfilePhoto';

/** Preview + "Choose from library" / "Take a photo" / "Remove". Used in onboarding and Edit profile. */
export function PhotoEditor({ onBusyChange }: { onBusyChange?: (busy: boolean) => void }) {
  const { t } = useTranslation();
  const { hasPhoto, url, busy, choose, remove } = useProfilePhoto();
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<PhotoResult>) {
    setError(null);
    onBusyChange?.(true);
    const result = await action();
    onBusyChange?.(false);
    if (result === 'failed') setError(t('photo.failed'));
    if (result === 'denied') setError(t('photo.cameraDenied'));
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.previewRow}>
        {url ? (
          <Image source={{ uri: url }} style={styles.photo} accessibilityLabel={t('photo.yourPhoto')} />
        ) : (
          <View style={[styles.photo, styles.empty]}>
            <AppText tone="muted">{t('photo.noPhoto')}</AppText>
          </View>
        )}
      </View>
      <AppText variant="caption" tone="muted" style={styles.center}>
        {t('photo.friendsOnly')}
      </AppText>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button
        label={hasPhoto ? t('photo.changeFromLibrary') : t('photo.chooseFromLibrary')}
        variant="secondary"
        onPress={() => void run(() => choose('library'))}
        loading={busy}
      />
      <Button
        label={t('photo.takePhoto')}
        variant="secondary"
        onPress={() => void run(() => choose('camera'))}
        disabled={busy}
      />
      {hasPhoto ? (
        <Button label={t('photo.remove')} variant="ghost" onPress={() => void run(remove)} disabled={busy} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.md },
  previewRow: { alignItems: 'center' },
  center: { textAlign: 'center' },
  photo: { width: iconSizes.preview, height: iconSizes.preview, borderRadius: radii.pill },
  empty: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
