import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';

import { DEFAULT_PRIVACY, fetchPrivacySettings, savePrivacySettings, type PrivacySettings } from './privacyApi';

/** Load + change my privacy settings. Changes apply at once and roll back if saving fails. */
export function usePrivacySettings() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [settings, setSettings] = useState<PrivacySettings>(DEFAULT_PRIVACY);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchPrivacySettings(userId)
      .then((s) => !cancelled && setSettings(s))
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const update = useCallback(
    async (patch: Partial<PrivacySettings>) => {
      if (!userId) return;
      const previous = settings;
      setSettings({ ...settings, ...patch });
      setFailed(false);
      try {
        await savePrivacySettings(userId, patch);
      } catch {
        setSettings(previous);
        setFailed(true);
      }
    },
    [userId, settings],
  );

  return { settings, loaded, failed, update };
}
