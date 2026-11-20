import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { fetchMyCourses, type Course } from '@/features/onboarding';
import { fetchMyPhotoPath } from '@/features/photo';
import { supabase } from '@/lib/supabase';

export type MyProfile = {
  displayName: string;
  program: string | null;
  year: number | null;
  /** Public icon id (what everyone sees). */
  icon: string | null;
  /** My own photo path, or null (only my friends and I see the photo). */
  photoPath: string | null;
  courses: Course[];
};

/** My own profile for the Me tab; re-read whenever the tab gains focus (after edits). */
export function useMyProfile(userId: string) {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [failed, setFailed] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      Promise.all([
        supabase.from('profiles').select('display_name, program, year, icon').eq('id', userId).single(),
        fetchMyCourses(userId),
        fetchMyPhotoPath(userId),
      ])
        .then(([row, courses, photoPath]) => {
          if (cancelled) return;
          if (row.error) throw row.error;
          setProfile({
            displayName: row.data.display_name ?? '',
            program: row.data.program,
            year: row.data.year,
            icon: row.data.icon,
            photoPath,
            courses,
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
