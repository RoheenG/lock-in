import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { InviteBanner } from '@/features/invites';
import { PushRegistrar } from '@/features/notifications/PushRegistrar';
import { colors, fonts } from '@/theme';

/** Signed-in app: the tab bar plus screens that push over it. */
export default function AppLayout() {
  const { t } = useTranslation();
  return (
    <>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { fontFamily: fonts.bold, color: colors.text },
          headerTintColor: colors.primaryText,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
        <Stack.Screen name="stats" options={{ title: t('stats.title') }} />
        <Stack.Screen name="plus" options={{ title: t('plus.name') }} />
        <Stack.Screen name="about" options={{ title: t('legal.licenses') }} />
        <Stack.Screen name="help" options={{ title: t('support.help') }} />
        <Stack.Screen name="privacy-policy" options={{ title: t('legal.privacyPolicy') }} />
        <Stack.Screen name="edit-profile" options={{ title: t('me.editProfileTitle') }} />
        <Stack.Screen name="edit-classes" options={{ title: t('me.editClassesTitle') }} />
      </Stack>
      {/* F9: in-app alert for new invites / join requests, over every signed-in screen. */}
      <InviteBanner />
      {/* Push notifications: register this device + open the right screen on tap. */}
      <PushRegistrar />
    </>
  );
}
