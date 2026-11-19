import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchMyInvites, subscribeToInvites, type Invite } from './api';

const REFETCH_DEBOUNCE_MS = 300;

/** My invites + join requests (both ways), live via Realtime, refreshed on focus. */
export function useInvites() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reload = useCallback(async () => {
    try {
      setInvites(await fetchMyInvites());
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToInvites(() => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void reload(), REFETCH_DEBOUNCE_MS);
    });
    return () => {
      unsubscribe();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [reload]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return {
    invites,
    incomingPending: invites.filter((i) => i.direction === 'incoming' && i.status === 'pending'),
    loaded,
    failed,
    reload,
  };
}
