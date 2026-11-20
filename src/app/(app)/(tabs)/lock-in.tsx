import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { ActiveSession } from '@/features/lockin/components/ActiveSession';
import { FinishProfileButton } from '@/features/lockin/components/FinishProfileButton';
import { LockInForm } from '@/features/lockin/components/LockInForm';
import { useLockIn } from '@/features/lockin/useLockIn';
import { colors } from '@/theme';

export default function LockInTab() {
  const { session: auth } = useAuth();
  // The (app) group is only reachable when signed in.
  return <LockInScreen userId={auth?.user.id ?? ''} />;
}

function LockInScreen({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const lockIn = useLockIn(userId);
  // F9: accepting an invite opens this tab with the inviter's building/floor.
  const { buildingId, floor } = useLocalSearchParams<{ buildingId?: string; floor?: string }>();
  const { session } = lockIn;

  return (
    <Screen centered={false}>
      <AppText variant="title">{session ? t('lockIn.activeTitle') : t('lockIn.title')}</AppText>
      {lockIn.autoEnded ? <AppText tone="success">{t('lockIn.autoEnded')}</AppText> : null}
      {lockIn.error === 'not_allowed' ? (
        <FinishProfileButton />
      ) : lockIn.error ? (
        <AppText tone="danger">{t(`lockIn.errors.${lockIn.error}`)}</AppText>
      ) : null}
      {lockIn.loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : session ? (
        <ActiveSession
          session={session}
          building={lockIn.buildings.find((b) => b.id === session.building_id)}
          course={lockIn.courses.find((c) => c.id === session.course_id)}
          now={lockIn.now}
          busy={lockIn.busy}
          onEnd={() => void lockIn.end()}
        />
      ) : (
        <LockInForm
          key={`${buildingId ?? ''}:${floor ?? ''}:${lockIn.defaultVisibility}`}
          initialBuildingId={buildingId ?? null}
          initialFloor={floor ?? null}
          buildings={lockIn.buildings}
          courses={lockIn.courses}
          busy={lockIn.busy}
          defaultVisibility={lockIn.defaultVisibility}
          onStart={(input) => void lockIn.start(input)}
        />
      )}
    </Screen>
  );
}
