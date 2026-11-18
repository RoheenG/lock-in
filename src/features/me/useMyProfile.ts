import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { fetchMyCourses, type Course } from '@/features/onboarding';
import { supabase } from '@/lib/supabase';

export type MyProfile = {
  displayName: string;
  program: string | null;
  year: number | null;
  avatar: unknown;
  courses: Course[];
  /** False while profiles.avatar is still the empty default `{}`. */
  avatarSet: boolean;
};

/** My own profile for the Me tab; re-read whenever the tab gains focus (after edits). */
export function useMyProfile(userId: string) {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [failed, setFailed] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      Promise.all([
        supabase.from('profiles').select('display_name, program, year, avatar').eq('id', userId).single(),
        fetchMyCourses(userId),
      ])
        .then(([row, courses]) => {
          if (cancelled) return;
          if (row.error) throw row.error;
          const avatar = row.data.avatar;
          setProfile({
            displayName: row.data.display_name ?? '',
            program: row.data.program,
            year: row.data.year,
            avatar,
            courses,
            avatarSet: typeof avatar === 'object' && avatar !== null && Object.keys(avatar).length > 0,
          });
          setFailed(false);
        })
        .catch(() => !cancelled && setFailed(true));
      return () => {
        cancelled = true;
      };
    }, [userId]),
  );

  return { profile, failed };
}
