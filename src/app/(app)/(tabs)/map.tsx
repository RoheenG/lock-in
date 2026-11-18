import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { BuildingSheet } from '@/features/lockin/components/BuildingSheet';
import { CampusMap } from '@/features/lockin/components/CampusMap';
import { useCampusActivity } from '@/features/lockin/useCampusActivity';
import { useNow } from '@/lib/hooks/useNow';
import { colors, radii, shadows, spacing } from '@/theme';

export default function MapTab() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const { activity, failed, refetch } = useCampusActivity();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const now = useNow(selectedId !== null, 30_000);
  const total = activity.reduce((n, a) => n + a.people.length, 0);
  // Look the building up on every render so the open sheet stays live.
  const selected = activity.find((a) => a.building.id === selectedId) ?? null;

  return (
    <View style={styles.container}>
      <CampusMap activity={activity} onSelect={(a) => setSelectedId(a.building.id)} />
      <SafeAreaView edges={['top']} style={styles.overlay} pointerEvents="box-none">
        <View style={styles.header}>
          <AppText variant="subtitle">{t('map.title')}</AppText>
          <AppText variant="caption" tone={failed ? 'danger' : 'muted'}>
            {failed ? t('common.tryAgain') : t('map.campusCount', { count: total })}
          </AppText>
        </View>
      </SafeAreaView>
      <BuildingSheet
        activity={selected}
        myUserId={session?.user.id ?? ''}
        now={now}
        onClose={() => setSelectedId(null)}
        onBlocked={() => void refetch()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: {
    margin: spacing.lg,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    ...shadows.card,
  },
});
