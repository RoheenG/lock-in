import { useCallback, useEffect, useState } from 'react';

import { fetchMutuals, type MutualCourse, type MutualFriend } from '@/features/friends';
import { photoUrl } from '@/features/photo';
import { fetchUserStats, type LockInStats } from '@/features/stats';

import { fetchUserCourses, fetchUserProfile, type ProfileCourse, type UserProfile } from './api';

export type ProfileData = {
  profile: UserProfile;
  courses: ProfileCourse[];
  mutualFriends: MutualFriend[];
  mutualCourses: MutualCourse[];
  stats: LockInStats | null;
  photo: string | null;
};

/**
 * Everything for a profile screen. `hidden` = I may not see this person (blocked,
 * suspended, gone). Extras (stats, photo, mutuals) are best-effort.
 */
export function useUserProfile(userId: string) {
  const [data, setData] = useState<ProfileData | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'hidden' | 'failed'>('loading');

  const load = useCallback(async () => {
    try {
      const profile = await fetchUserProfile(userId);
      if (!profile) {
        setData(null);
        return setState('hidden');
      }
      const [courses, mutuals, stats, photo] = await Promise.all([
        fetchUserCourses(userId).catch(() => []),
        profile.friendship === 'self'
          ? { friends: [], courses: [] }
          : fetchMutuals(userId).catch(() => ({ friends: [], courses: [] })),
        fetchUserStats(userId).catch(() => null),
        profile.photoPath ? photoUrl(profile.photoPath).catch(() => null) : null,
      ]);
      setData({ profile, courses, mutualFriends: mutuals.friends, mutualCourses: mutuals.courses, stats, photo });
      setState('ready');
    } catch {
      setState('failed');
    }
  }, [userId]);

  useEffect(() => {
    setState('loading');
    void load();
  }, [load]);

  return { data, state, reload: load };
}
