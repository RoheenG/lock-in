import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup } from '@/components/ui';
import { spacing } from '@/theme';

import type { Building, MyCourse, SessionLength, SessionNoteType, SessionVisibility, StartLockInInput } from '../api';
import { useVisibilityChoice } from '../useVisibilityChoice';
import { Highlightable } from './Highlightable';
import { LengthPicker } from './LengthPicker';
import { JoiningNote } from './JoiningNote';
import { LockInButton } from './LockInButton';
import { VisibilityPicker } from './VisibilityPicker';

const NONE = 'none';

/** Building → floor → course → note → visibility → length → big Lock In button. */
export function LockInForm({
  buildings,
  courses,
  busy,
  onStart,
  initialBuildingId,
  initialFloor,
  initialCourseId,
  initialVisibility,
  initialMinutes,
  onRevealCourse,
  joiningName,
}: {
  buildings: Building[];
  courses: MyCourse[];
  busy: boolean;
  onStart: (input: StartLockInInput) => void;
  /** Pre-fill (e.g. from an accepted invite: "come lock in with me at Morisset, floor 2"). */
  initialBuildingId?: string | null;
  initialFloor?: string | null;
  /** My last lock-in's course (pre-selected), if it's still one of my courses. */
  initialCourseId?: string | null;
  /** My last lock-in's visibility (Friends only if I never locked in). */
  initialVisibility: SessionVisibility;
  /** My last lock-in's length (null = until I stop, the default). */
  initialMinutes?: SessionLength;
  /** Scroll so the Course row (at `y` inside this form) is visible. */
  onRevealCourse?: (y: number) => void;
  /** Set after accepting an invite: the friend's name, so the form says "Ana is here". */
  joiningName?: string | null;
}) {
  const { t } = useTranslation();
  const [buildingId, setBuildingId] = useState<string | null>(initialBuildingId ?? null);
  const [floor, setFloor] = useState<string | null>(initialFloor ?? null);
  const [courseId, setCourseId] = useState<string>(
    initialCourseId && courses.some((c) => c.id === initialCourseId) ? initialCourseId : NONE,
  );
  const [note, setNote] = useState<SessionNoteType | typeof NONE>(NONE);
  const vis = useVisibilityChoice(initialVisibility, courseId !== NONE);
  const [courseY, setCourseY] = useState(0);
  const [coursePulse, setCoursePulse] = useState(0);
  const [minutes, setMinutes] = useState<SessionLength>(initialMinutes ?? null);
  const [hint, setHint] = useState<string | null>(null);

  const building = buildings.find((b) => b.id === buildingId);
  const hasCourse = courseId !== NONE;

  const course = courses.find((c) => c.id === courseId);

  const revealCourse = () => {
    onRevealCourse?.(courseY);
    setCoursePulse((n) => n + 1);
  };

  const chooseCourse = (id: string) => {
    setCourseId(id);
    vis.courseChanged(id !== NONE);
    if (id === NONE && vis.visibility === 'classmates') revealCourse();
  };

  const submit = () => {
    if (!buildingId || !floor) return setHint(t('lockIn.pickPlace'));
    setHint(null);
    onStart({
      buildingId,
      floor,
      minutes,
      visibility: vis.visibility,
      courseId: hasCourse ? courseId : null,
      noteType: note === NONE ? null : note,
    });
  };

  // After accepting an invite: where the friend is, so nobody changes it by reflex.
  const joinBuilding = buildings.find((b) => b.id === initialBuildingId);
  const stillThere = buildingId === initialBuildingId && (!initialFloor || floor === initialFloor);

  return (
    <View style={styles.form}>
      {joiningName && joinBuilding ? (
        <JoiningNote name={joiningName} building={joinBuilding} floor={initialFloor ?? null} stillThere={stillThere} />
      ) : null}
      <ChipGroup
        label={t('lockIn.building')}
        options={buildings.map((b) => ({ value: b.id, label: b.name }))}
        value={buildingId}
        onChange={(id) => {
          setBuildingId(id);
          setFloor(null);
        }}
      />
      {building ? (
        <ChipGroup
          label={t('lockIn.floor')}
          options={building.floors.map((f) => ({ value: f, label: t('lockIn.floorLabel', { floor: f }) }))}
          value={floor}
          onChange={setFloor}
        />
      ) : null}
      <Highlightable pulse={coursePulse} onLayout={(e) => setCourseY(e.nativeEvent.layout.y)}>
        <ChipGroup
          label={t('lockIn.course')}
          options={[
            { value: NONE, label: t('lockIn.noCourse') },
            ...courses.map((c) => ({ value: c.id, label: c.displayCode })),
          ]}
          value={courseId}
          onChange={chooseCourse}
        />
      </Highlightable>
      <ChipGroup
        label={t('lockIn.note')}
        options={[
          { value: NONE, label: t('lockIn.noNote') },
          { value: 'silent', label: t('lockIn.noteType.silent') },
          { value: 'together', label: t('lockIn.noteType.together') },
        ]}
        value={note}
        onChange={setNote}
      />
      <VisibilityPicker
        value={vis.visibility}
        courseCode={course?.displayCode ?? null}
        needsCourse={vis.needsCourse}
        onChange={(v) => {
          if (!vis.choose(v, hasCourse)) revealCourse();
        }}
      />
      <LengthPicker value={minutes} onChange={setMinutes} />
      {hint ? (
        <AppText variant="caption" tone="danger">
          {hint}
        </AppText>
      ) : null}
      <LockInButton label={t('lockIn.button')} onPress={submit} busy={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.xl },
});
