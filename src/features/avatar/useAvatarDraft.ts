import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';

import { fetchMyAvatar, saveAvatar } from './api';
import { DEFAULT_AVATAR, type Avatar } from './config';

/** Edit-then-save state for the signed-in user's avatar. Starts from the saved one (or defaults). */
export function useAvatarDraft() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [draft, setDraft] = useState<Avatar>(DEFAULT_AVATAR);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchMyAvatar(userId)
      .then((a) => !cancelled && setDraft(a))
      .catch(() => undefined) // defaults are fine
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  /** Resolves true on success. */
  const save = useCallback(async (): Promise<boolean> => {
    if (!userId) return false;
    setSaving(true);
    try {
      await saveAvatar(userId, draft);
      return true;
    } catch {
      return false;
    } finally {
      setSaving(false);
    }
  }, [userId, draft]);

  return { draft, setDraft, loading, saving, save };
}
