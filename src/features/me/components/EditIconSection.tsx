import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { IconPicker, useIconChoice } from '@/features/icon';
import { spacing } from '@/theme';

/** Edit profile: change your public icon (saves on tap). */
export function EditIconSection() {
  const { t } = useTranslation();
  const { choice, pickAndSave } = useIconChoice();
  const [status, setStatus] = useState<'saved' | 'failed' | null>(null);

  return (
    <View style={styles.section}>
      <AppText variant="subtitle">{t('icon.editTitle')}</AppText>
      <AppText variant="caption" tone="muted">
        {t('icon.editHint')}
      </AppText>
      <IconPicker
        value={choice}
        onChange={(icon) => {
          setStatus(null);
          void pickAndSave(icon).then((ok) => setStatus(ok ? 'saved' : 'failed'));
        }}
      />
      {status ? (
        <AppText variant="caption" tone={status === 'saved' ? 'muted' : 'danger'} accessibilityLiveRegion="polite">
          {status === 'saved' ? t('icon.saved') : t('common.tryAgain')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: spacing.sm } });
