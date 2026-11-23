import '@/i18n';

import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { ToastHost } from '@/components/ui';
import { AuthProvider, homeFor, useAuth } from '@/features/auth';
import { useFollowSystemAppearance } from '@/features/settings/systemAppearance';
import { initSentry, Sentry } from '@/lib/sentry';
import { colorScheme, colors, fonts } from '@/theme';

// Crash reports in real builds only (no-op in dev / Expo Go). As early as possible.
initSentry();
void SplashScreen.preventAutoHideAsync();

export default Sentry.wrap(RootLayout);

function RootLayout() {
  useFollowSystemAppearance();
  return (
    <AuthProvider>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
      <ToastHost />
    </AuthProvider>
  );
}

/**
 * Auth gate. Each stage unlocks exactly one part of the app; Expo Router
 * redirects to the first allowed screen when a guard turns false.
 * The server enforces the same rules — this is only navigation.
 */
function RootNavigator() {
  const { stage, status, flow } = useAuth();
  const { t } = useTranslation();
  const [fontsLoaded] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  const ready = fontsLoaded && stage !== 'loading';

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null; // splash stays up (ready implies stage !== 'loading')
  const home = homeFor(stage, status, flow);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { fontFamily: fonts.bold, color: colors.text },
        headerTintColor: colors.primaryText,
        headerShadowVisible: false,
      }}
    >
      <Stack.Protected guard={stage === 'signedOut'} redirectTo={home}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="log-in" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="verify-code" />
        <Stack.Screen name="password-sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={stage === 'ageBlocked'} redirectTo={home}>
        <Stack.Screen name="age-blocked" />
      </Stack.Protected>
      <Stack.Protected guard={stage === 'needsDob'} redirectTo={home}>
        <Stack.Screen name="date-of-birth" />
      </Stack.Protected>
      <Stack.Protected guard={stage === 'needsProfile'} redirectTo={home}>
        <Stack.Screen name="create-password" />
        <Stack.Screen name="about-you" />
        <Stack.Screen name="your-classes" />
        <Stack.Screen name="your-icon" />
        <Stack.Screen name="your-photo" />
      </Stack.Protected>
      <Stack.Protected guard={stage === 'ready'} redirectTo={home}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Screen name="index" />
      <Stack.Screen name="terms" options={{ presentation: 'modal', headerShown: true, title: t('terms.title') }} />
      <Stack.Screen
        name="privacy"
        options={{ presentation: 'modal', headerShown: true, title: t('legal.privacyPolicy') }}
      />
    </Stack>
  );
}
