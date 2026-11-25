import { useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useJoining } from '@/features/invites';
import { ActiveSession } from '@/features/lockin/components/ActiveSession';
import { FinishProfileButton } from '@/features/lockin/components/FinishProfileButton';
import { LockInButton } from '@/features/lockin/components/LockInButton';
import { LockInForm } from '@/features/lockin/components/LockInForm';
import { useLockIn } from '@/features/lockin/useLockIn';
import { colors, spacing } from '@/theme';

export default function LockInTab() {
  const { session: auth } = useAuth();
  // The (app) group is only reachable when signed in.
  return <LockInScreen userId={auth?.user.id ?? ''} />;
}

function LockInScreen({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const lockIn = useLockIn(userId);
  // F9: accepting an invite opens this tab with the inviter's building/floor.
  const { buildingId, floor, invite } = useLocalSearchParams<{
    buildingId?: string;
    floor?: string;
    invite?: string;
  }>();
  // "Ana is here": name + place come from the server, never from the link (checkup C5).
  const joining = useJoining(invite);
  const { session } = lockIn;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const formY = useRef(0);
  const submitRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const onReadyChange = useCallback((r: boolean) => setReady(r), []);
  const showForm = !lockIn.loading && !session;

  // Sticky at the bottom (above the tab bar); disabled until a building AND floor are picked.
  const footer = showForm ? (
    <>
      {!ready ? (
        <AppText variant="caption" tone="muted" style={styles.center}>
          {t('lockIn.pickPlace')}
        </AppText>
      ) : null}
      <LockInButton
        label={t('lockIn.button')}
        onPress={() => submitRef.current?.()}
        busy={lockIn.busy}
        disabled={!ready}
      />
    </>
  ) : null;

  return (
    <Screen centered={false} scrollRef={scrollRef} footer={footer}>
      <AppText variant="title">{session ? t('lockIn.activeTitle') : t('lockIn.title')}</AppText>
      {lockIn.ghost && !session ? <AppText tone="muted">{t('privacy.ghostOnLockIn')}</AppText> : null}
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
        <View onLayout={(e) => (formY.current = e.nativeEvent.layout.y)}>
          <LockInForm
            key={`${buildingId ?? ''}:${floor ?? ''}:${lockIn.lastChoice?.visibility ?? ''}:${lockIn.ghost}:${lockIn.lastChoice?.courseId ?? ''}`}
            initialBuildingId={buildingId ?? null}
            initialFloor={floor ?? null}
            joining={joining}
            buildings={lockIn.buildings}
            courses={lockIn.courses}
            initialVisibility={lockIn.ghost ? 'private' : (lockIn.lastChoice?.visibility ?? 'friends')}
            initialCourseId={lockIn.lastChoice?.courseId ?? null}
            initialMinutes={lockIn.lastChoice?.minutes ?? null}
            onRevealCourse={(y) =>
              scrollRef.current?.scrollTo({ y: Math.max(0, formY.current + y - spacing.xl), animated: true })
            }
            onStart={(input) => void lockIn.start(input)}
            submitRef={submitRef}
            onReadyChange={onReadyChange}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
