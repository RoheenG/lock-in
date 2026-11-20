import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';
import { EditIconSection } from '@/features/me/components/EditIconSection';
import { DetailsForm } from '@/features/onboarding';
import { PhotoEditor } from '@/features/photo';
import { spacing } from '@/theme';

/** Edit icon, photo, then name / program / year (reuses the onboarding form) → classes. */
export default function EditProfileScreen() {
  const { t } = useTranslation();
  return (
    <Screen centered={false}>
      <EditIconSection />
      <View style={styles.section}>
        <AppText variant="subtitle">{t('photo.editTitle')}</AppText>
        <PhotoEditor />
      </View>
      <DetailsForm onSaved={() => router.push('/edit-classes')} />
    </Screen>
  );
}

const styles = StyleSheet.create({ section: { gap: spacing.sm } });
