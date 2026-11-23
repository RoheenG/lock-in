import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { spacing } from '@/theme';

import type { PhotoResult, ProfilePhoto } from '../useProfilePhoto';

/**
 * "Choose from library" / "Take a photo" / "Remove" for the photo in `photo`
 * (the preview is PicturePair). `onAdded` runs when a photo is set where there was none.
 */
export function PhotoEditor({
  photo,
  onBusyChange,
  onAdded,
}: {
  photo: ProfilePhoto;
  onBusyChange?: (busy: boolean) => void;
  onAdded?: () => void;
}) {
  const { t } = useTranslation();
  const { hasPhoto, busy, choose, remove } = photo;
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<PhotoResult>, adding: boolean) {
    setError(null);
    onBusyChange?.(true);
    const result = await action();
    onBusyChange?.(false);
    if (result === 'ok' && adding) onAdded?.();
    if (result === 'failed') setError(t('photo.failed'));
    if (result === 'denied') setError(t('photo.cameraDenied'));
  }

  return (
    <View style={styles.wrapper}>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button
        label={hasPhoto ? t('photo.changeFromLibrary') : t('photo.chooseFromLibrary')}
        variant="secondary"
        onPress={() => void run(() => choose('library'), !hasPhoto)}
        loading={busy}
      />
      <Button
        label={t('photo.takePhoto')}
        variant="secondary"
        onPress={() => void run(() => choose('camera'), !hasPhoto)}
        disabled={busy}
      />
      {hasPhoto ? (
        <Button label={t('photo.remove')} variant="ghost" onPress={() => void run(remove, false)} disabled={busy} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ wrapper: { gap: spacing.md } });
