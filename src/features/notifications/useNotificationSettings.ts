import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';

import {
  DEFAULT_NOTIFICATIONS,
  fetchNotificationSettings,
  saveNotificationSettings,
  type NotificationSettings,
} from './api';

/** Settings → Notifications switches. Changes apply at once and roll back if saving fails. */
export function useNotificationSettings() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_NOTIFICATIONS);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchNotificationSettings(userId)
      .then((s) => !cancelled && setSettings(s))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const update = useCallback(
    async (patch: Partial<NotificationSettings>) => {
      if (!userId) return;
      const previous = settings;
      const next = { ...settings, ...patch };
      setSettings(next);
      setFailed(false);
      try {
        await saveNotificationSettings(userId, next);
      } catch {
        setSettings(previous);
        setFailed(true);
      }
    },
    [userId, settings],
  );

  return { settings, failed, update };
}
