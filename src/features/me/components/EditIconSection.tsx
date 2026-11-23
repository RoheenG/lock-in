import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { IconPicker, type useIconChoice } from '@/features/icon';
import { spacing } from '@/theme';

/** Edit profile: change your public icon (saves on tap). `icon` is the screen's useIconChoice(). */
export function EditIconSection({ icon }: { icon: ReturnType<typeof useIconChoice> }) {
  const { t } = useTranslation();
  const { choice, pickAndSave } = icon;
  const [status, setStatus] = useState<'saved' | 'failed' | null>(null);

  return (
    <View style={styles.section}>
      <AppText variant="subtitle">{t('icon.editTitle')}</AppText>
      <AppText variant="caption" tone="muted">
        {t('icon.editHint')}
      </AppText>
      <IconPicker
        value={choice}
        onChange={(id) => {
          void pickAndSave(id).then((ok) => setStatus(ok ? 'saved' : 'failed'));
        }}
      />
      {/* Always rendered (blank until a save finishes) so the photo section below never moves. */}
      <AppText variant="caption" tone={status === 'failed' ? 'danger' : 'muted'} accessibilityLiveRegion="polite">
        {status === 'saved' ? t('icon.saved') : status === 'failed' ? t('common.tryAgain') : ' '}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: spacing.sm } });
