import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';

import { addMyCourse, CourseError, fetchMyCourses, removeMyCourse, type Course, type CourseErrorCode } from './api';

export type AddCourseResult = 'ok' | 'duplicate' | CourseErrorCode;

/** The signed-in user's courses, with add/remove. Removing is optimistic. */
export function useMyCourses() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchMyCourses(userId)
      .then((list) => !cancelled && setCourses(list))
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  /** `code` must already be normalised ("SEG3102"). */
  const add = useCallback(
    async (code: string): Promise<AddCourseResult> => {
      if (courses.some((c) => c.displayCode.replace(/\s+/g, '') === code)) return 'duplicate';
      try {
        const course = await addMyCourse(code);
        setCourses((list) => (list.some((c) => c.id === course.id) ? list : [...list, course]));
        return 'ok';
      } catch (e) {
        return e instanceof CourseError ? e.code : 'unknown';
      }
    },
    [courses],
  );

  const remove = useCallback(
    async (course: Course): Promise<boolean> => {
      if (!userId) return false;
      setCourses((list) => list.filter((c) => c.id !== course.id));
      try {
        await removeMyCourse(userId, course.id);
        return true;
      } catch {
        setCourses((list) => (list.some((c) => c.id === course.id) ? list : [...list, course]));
        return false;
      }
    },
    [userId],
  );

  return { courses, loading, add, remove };
}
