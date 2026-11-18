import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui';
import { ReportForm } from '@/features/safety';

/** Report a person. Params: userId, name, sessionId? (from the map sheet or a profile). */
export default function ReportScreen() {
  const { t } = useTranslation();
  const {
    userId = '',
    name = '',
    sessionId,
  } = useLocalSearchParams<{
    userId: string;
    name: string;
    sessionId?: string;
  }>();
  const done = () => (router.canGoBack() ? router.back() : router.replace('/map'));

  return (
    <Screen centered={false}>
      <Stack.Screen options={{ title: t('safety.report') }} />
      <ReportForm target={{ userId, name: name || t('safety.someone'), sessionId: sessionId ?? null }} onDone={done} />
    </Screen>
  );
}
