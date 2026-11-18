import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button } from '@/components/ui';
import { avatarSizes, colors, radii } from '@/theme';

import { useProfilePhoto } from '../useProfilePhoto';

/** Optional onboarding step: pick a real profile photo (profile screen only), or skip. */
export function PhotoStep({ onBack, onContinue }: { onBack: () => void; onContinue: () => void }) {
  const { t } = useTranslation();
  const { hasPhoto, url, busy, choose, remove } = useProfilePhoto();
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<'ok' | 'cancelled' | 'failed'>) {
    setError(null);
    if ((await action()) === 'failed') setError(t('photo.failed'));
  }

  return (
    <>
      <AppText variant="title">{t('photo.title')}</AppText>
      <AppText tone="muted">{t('photo.subtitle')}</AppText>
      <View style={styles.previewRow}>
        {url ? (
          <Image source={{ uri: url }} style={styles.photo} accessibilityLabel={t('photo.yourPhoto')} />
        ) : (
          <View style={[styles.photo, styles.empty]}>
            <AppText tone="muted">{t('photo.noPhoto')}</AppText>
          </View>
        )}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button
        label={hasPhoto ? t('photo.change') : t('photo.choose')}
        variant="secondary"
        onPress={() => void run(choose)}
        loading={busy}
      />
      {hasPhoto ? (
        <Button label={t('photo.remove')} variant="ghost" onPress={() => void run(remove)} disabled={busy} />
      ) : null}
      <Button label={hasPhoto ? t('common.continue') : t('photo.skip')} onPress={onContinue} disabled={busy} />
      <Button label={t('common.back')} variant="ghost" onPress={onBack} disabled={busy} />
    </>
  );
}

const styles = StyleSheet.create({
  previewRow: { alignItems: 'center' },
  photo: { width: avatarSizes.preview, height: avatarSizes.preview, borderRadius: radii.pill },
  empty: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
