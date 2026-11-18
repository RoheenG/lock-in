import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { useNow } from '@/lib/hooks/useNow';

import {
  endLockIn,
  fetchBuildings,
  fetchMyActiveSession,
  fetchMyCourses,
  isSessionActive,
  LockInError,
  startLockIn,
  type Building,
  type LockInErrorCode,
  type LockInSession,
  type MyCourse,
  type StartLockInInput,
} from './api';

/** Data + actions for the Lock In tab. Restores the open session and expires it locally. */
export function useLockIn(userId: string) {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [courses, setCourses] = useState<MyCourse[]>([]);
  const [session, setSession] = useState<LockInSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<LockInErrorCode | null>(null);
  const [autoEnded, setAutoEnded] = useState(false);
  const now = useNow(session !== null);

  const load = useCallback(async () => {
    try {
      const [b, c, s] = await Promise.all([fetchBuildings(), fetchMyCourses(userId), fetchMyActiveSession(userId)]);
      setBuildings(b);
      setCourses(c);
      setSession(s);
    } catch {
      setError('unknown');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Refresh whenever the tab comes into focus (courses may have changed).
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  // Rule 4: hide the session on the client as soon as it expires.
  useEffect(() => {
    if (session && !isSessionActive(session, now)) {
      setSession(null);
      setAutoEnded(true);
    }
  }, [session, now]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setAutoEnded(false);
    try {
      await action();
    } catch (e) {
      setError(e instanceof LockInError ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  const start = (input: StartLockInInput) => run(async () => setSession(await startLockIn(input)));
  const end = () =>
    run(async () => {
      await endLockIn();
      setSession(null);
    });

  return { buildings, courses, session, loading, busy, error, autoEnded, now, start, end };
}
