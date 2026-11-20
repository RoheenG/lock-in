import { useState } from 'react';

import type { SessionVisibility } from './api';

/**
 * "Who can see me" on the Lock In form. "Friends + classmates" needs a course:
 * - tapping it with no course keeps the current choice, raises `needsCourse` (show the hint,
 *   reveal the Course row) and remembers the wish, so picking a course then selects it;
 * - switching the course back to None falls back to "Friends only" with the same hint.
 * The remembered last choice works the same way (classmates waits for a course if that
 * course is gone).
 */
export function useVisibilityChoice(initial: SessionVisibility, initialHasCourse: boolean) {
  const waitsForCourse = initial === 'classmates' && !initialHasCourse;
  const [visibility, setVisibility] = useState<SessionVisibility>(waitsForCourse ? 'friends' : initial);
  const [wantsClassmates, setWantsClassmates] = useState(waitsForCourse);
  const [needsCourse, setNeedsCourse] = useState(false);

  /** Returns false when the choice needs a course first (caller should reveal the Course row). */
  function choose(next: SessionVisibility, hasCourse: boolean): boolean {
    if (next === 'classmates' && !hasCourse) {
      setWantsClassmates(true);
      setNeedsCourse(true);
      return false;
    }
    setVisibility(next);
    setWantsClassmates(false);
    setNeedsCourse(false);
    return true;
  }

  function courseChanged(hasCourse: boolean) {
    if (hasCourse) {
      setNeedsCourse(false);
      if (wantsClassmates) {
        setVisibility('classmates');
        setWantsClassmates(false);
      }
    } else if (visibility === 'classmates') {
      setVisibility('friends');
      setWantsClassmates(true);
      setNeedsCourse(true);
    }
  }

  return { visibility, needsCourse, choose, courseChanged };
}
