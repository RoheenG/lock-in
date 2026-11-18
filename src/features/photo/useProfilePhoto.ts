import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';

import { fetchMyPhotoPath, photoUrl, pickPhoto, removeProfilePhoto, setProfilePhoto } from './api';

export type PhotoResult = 'ok' | 'cancelled' | 'failed';

/** The signed-in user's real photo: current URL, choose/replace, remove. */
export function useProfilePhoto() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [path, setPath] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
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

  // Signed URL for whatever path we have now.
  useEffect(() => {
    if (!path) return setUrl(null);
    let cancelled = false;
    photoUrl(path)
      .then((u) => !cancelled && setUrl(u))
      .catch(() => !cancelled && setUrl(null));
    return () => {
      cancelled = true;
    };
  }, [path]);

  const choose = useCallback(async (): Promise<PhotoResult> => {
    if (!userId) return 'failed';
    const uri = await pickPhoto().catch(() => null);
    if (!uri) return 'cancelled';
    setBusy(true);
    try {
      setPath(await setProfilePhoto(userId, uri, path));
      return 'ok';
    } catch {
      return 'failed';
    } finally {
      setBusy(false);
    }
  }, [userId, path]);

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
