import { useCallback, useEffect, useState } from 'react';

import { config } from '@/lib/config';

import { fetchMyPlus, FREE, type MyPlus } from './api';

/** My Studdle+ status from the server, with a refresh and a "wait until the webhook lands". */
export function usePlus() {
  const [plus, setPlus] = useState<MyPlus>(FREE);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async (): Promise<MyPlus> => {
    try {
      const p = await fetchMyPlus();
      setPlus(p);
      return p;
    } catch {
      return FREE;
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  /** After a purchase / restore the store tells RevenueCat, which tells our server: poll briefly. */
  const waitForPlus = useCallback(async (): Promise<boolean> => {
    for (let i = 0; i < config.plusPollTries; i++) {
      if ((await refresh()).isPlus) return true;
      await new Promise((r) => setTimeout(r, config.plusPollMs));
    }
    return false;
  }, [refresh]);

  return { plus, loaded, refresh, waitForPlus };
}
