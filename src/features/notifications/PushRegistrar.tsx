import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { configureForegroundNotifications, pushSupported, registerThisDevice } from './push';

type PushData = { screen?: string; userId?: string };

/** Where tapping a notification takes you (data comes from the DB triggers). */
function openFromNotification(data: PushData | undefined): void {
  if (data?.screen === 'friends') router.push('/friends');
  else if (data?.screen === 'invites') router.push('/invites');
  else if (data?.screen === 'profile' && data.userId) {
    router.push({ pathname: '/profile/[id]', params: { id: data.userId } });
  }
}

/**
 * Mounted once in the signed-in app. Registers this device for push (and re-registers when the
 * app language changes, so notifications arrive in that language) and handles taps. Renders nothing.
 */
export function PushRegistrar() {
  const { i18n } = useTranslation();
  const locale = i18n.language === 'fr' ? 'fr' : 'en';

  useEffect(() => {
    configureForegroundNotifications();
  }, []);

  useEffect(() => {
    void registerThisDevice(locale);
  }, [locale]);

  useEffect(() => {
    if (!pushSupported()) return;
    // App opened by tapping a notification while it was closed.
    void Notifications.getLastNotificationResponseAsync().then((r) => {
      if (r) openFromNotification(r.notification.request.content.data as PushData);
    });
    // Tapped while the app was running / in the background.
    const sub = Notifications.addNotificationResponseReceivedListener((r) =>
      openFromNotification(r.notification.request.content.data as PushData),
    );
    return () => sub.remove();
  }, []);

  return null;
}
