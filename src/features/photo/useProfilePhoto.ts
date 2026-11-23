import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';

import { fetchMyPhotoPath, pickPhoto, removeProfilePhoto, setProfilePhoto, type PhotoSource } from './api';
import { usePhotoUrl } from './usePhotoUrl';

export type PhotoResult = 'ok' | 'cancelled' | 'denied' | 'failed';

/** The signed-in user's real photo (only friends see it): current URL, choose/take/replace, remove. */
export function useProfilePhoto() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [path, setPath] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchMyPhotoPath(userId)
      .then((p) => !cancelled && setPath(p))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const url = usePhotoUrl(path);

  const choose = useCallback(
    async (source: PhotoSource): Promise<PhotoResult> => {
      if (!userId) return 'failed';
      const picked = await pickPhoto(source).catch(() => ({ status: 'cancelled' as const }));
      if (picked.status !== 'ok') return picked.status;
      setBusy(true);
      try {
        setPath(await setProfilePhoto(userId, picked.uri, path));
        return 'ok';
      } catch {
        return 'failed';
      } finally {
        setBusy(false);
      }
    },
    [userId, path],
  );

  const remove = useCallback(async (): Promise<PhotoResult> => {
    if (!userId || !path) return 'cancelled';
    setBusy(true);
    try {
      await removeProfilePhoto(userId, path);
      setPath(null);
      return 'ok';
    } catch {
      return 'failed';
    } finally {
      setBusy(false);
    }
  }, [userId, path]);

  return { hasPhoto: path !== null, url, busy, choose, remove };
}

export type ProfilePhoto = ReturnType<typeof useProfilePhoto>;
