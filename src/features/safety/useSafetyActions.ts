import { router } from 'expo-router';
import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth';

import { blockUser } from './api';

export type SafetyTarget = { userId: string; name: string; sessionId?: string | null };

/** Block (with a confirm) and Report, usable from any screen that shows a person. */
export function useSafetyActions() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const myId = session?.user.id;

  const openReport = useCallback((target: SafetyTarget) => {
    router.push({
      pathname: '/report',
      params: {
        userId: target.userId,
        name: target.name,
        ...(target.sessionId ? { sessionId: target.sessionId } : {}),
      },
    });
  }, []);

  /** Asks first. `onBlocked` runs after a successful block (e.g. refresh a list, close a sheet). */
  const confirmBlock = useCallback(
    (target: SafetyTarget, onBlocked?: () => void) => {
      if (!myId || target.userId === myId) return;
      Alert.alert(t('safety.blockConfirmTitle', { name: target.name }), t('safety.blockConfirmBody'), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('safety.block'),
          style: 'destructive',
          onPress: () => {
            blockUser(myId, target.userId)
              .then(() => {
                onBlocked?.();
                Alert.alert(t('safety.blockedTitle', { name: target.name }), t('safety.blockedBody'));
              })
              .catch(() => Alert.alert(t('common.tryAgain')));
          },
        },
      ]);
    },
    [myId, t],
  );

  return { openReport, confirmBlock };
}
