import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useNow } from '@/lib/hooks/useNow';

import { fetchBuildings, fetchCampusActivity, subscribeToLockIns, type Building, type CampusActivityRow } from './api';

/** Re-check expiry this often; expiry produces no Realtime event (rule 4). */
const EXPIRY_TICK_MS = 15_000;
/** Bursts of Realtime events cause one refetch. */
const REFETCH_DEBOUNCE_MS = 400;

export type BuildingActivity = { building: Building; people: CampusActivityRow[] };

/** Buildings + who I can see locked in at each, kept live via Realtime. */
export function useCampusActivity() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [rows, setRows] = useState<CampusActivityRow[]>([]);
  const [failed, setFailed] = useState(false);
  const now = useNow(true, EXPIRY_TICK_MS);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refetch = useCallback(async () => {
    try {
      setRows(await fetchCampusActivity());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    fetchBuildings()
      .then(setBuildings)
      .catch(() => setFailed(true));
    const unsubscribe = subscribeToLockIns(() => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void refetch(), REFETCH_DEBOUNCE_MS);
    });
    return () => {
      unsubscribe();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [refetch]);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const activity: BuildingActivity[] = useMemo(() => {
    const live = rows.filter((r) => r.expires_at !== null && new Date(r.expires_at).getTime() > now.getTime());
    return buildings.map((building) => ({
      building,
      people: live
        .filter((r) => r.building_id === building.id)
        .sort((a, b) => (a.started_at ?? '').localeCompare(b.started_at ?? '')),
    }));
  }, [buildings, rows, now]);

  return { activity, failed, refetch };
}
