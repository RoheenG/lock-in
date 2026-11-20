import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';

import { fetchMyIcon, saveMyIcon } from './api';
import type { IconId } from './catalog';

/** Pick-then-save state for the signed-in user's public icon. `choice` is null until one is picked. */
export function useIconChoice() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [choice, setChoice] = useState<IconId | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchMyIcon(userId)
      .then((icon) => !cancelled && icon && setChoice((current) => current ?? icon))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userId]);

  /** Resolves true on success (false if nothing is picked or saving failed). */
  const save = useCallback(async (): Promise<boolean> => {
    if (!userId || !choice) return false;
    setSaving(true);
    try {
      await saveMyIcon(userId, choice);
      return true;
    } catch {
      return false;
    } finally {
      setSaving(false);
    }
  }, [userId, choice]);

  /** Pick and save straight away (Edit profile). Reverts the choice if saving fails. */
  const pickAndSave = useCallback(
    async (icon: IconId): Promise<boolean> => {
      if (!userId) return false;
      const previous = choice;
      setChoice(icon);
      setSaving(true);
      try {
        await saveMyIcon(userId, icon);
        return true;
      } catch {
        setChoice(previous);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [userId, choice],
  );

  return { choice, setChoice, saving, save, pickAndSave };
}
