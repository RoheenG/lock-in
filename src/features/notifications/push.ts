import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { registerPushToken, unregisterPushToken } from './api';

/*
 * Push notifications (expo-notifications). Only in real builds: Expo Go can't receive remote
 * push, and web has none. Android also needs the Firebase (FCM V1) credentials on EAS; iOS needs
 * the Apple Developer account. Until those exist, registration fails quietly and nothing breaks.
 * What gets sent, and to whom, is decided by the database (migration push_notifications).
 */

/** The token this device registered in this app run (so sign-out can remove it). */
let currentToken: string | null = null;

export function pushSupported(): boolean {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return false;
  return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient; // not Expo Go
}

/** How a notification looks when it arrives while the app is open. */
export function configureForegroundNotifications(): void {
  if (!pushSupported()) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Ask permission (once; the OS remembers "no"), get this device's Expo push token and save it
 * for the signed-in user. Returns false if not possible (Expo Go, no permission, no credentials).
 */
export async function registerThisDevice(locale: 'en' | 'fr'): Promise<boolean> {
  if (!pushSupported()) return false;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Studdle',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return false;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await registerPushToken(token, Platform.OS === 'ios' ? 'ios' : 'android', locale);
    currentToken = token;
    return true;
  } catch (e) {
    console.warn('Push registration failed', e);
    return false;
  }
}

/** On sign-out: this device stops getting this account's notifications. Never throws. */
export async function unregisterThisDevice(): Promise<void> {
  if (!currentToken) return;
  try {
    await unregisterPushToken(currentToken);
  } catch {
    // Signing out must still work offline; the server also drops tokens of deleted accounts.
  }
  currentToken = null;
}
