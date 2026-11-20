import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup, type ChipOption } from '@/components/ui';
import { config } from '@/lib/config';
import { spacing } from '@/theme';

import type {
  Building,
  MyCourse,
  SessionLengthMinutes,
  SessionNoteType,
  SessionVisibility,
  StartLockInInput,
} from '../api';
import { LockInButton } from './LockInButton';

const NONE = 'none';

/** Building → floor → course → note → visibility → length → big Lock In button. */
export function LockInForm({
  buildings,
  courses,
  busy,
  onStart,
  initialBuildingId,
  initialFloor,
  defaultVisibility,
}: {
  buildings: Building[];
  courses: MyCourse[];
  busy: boolean;
  onStart: (input: StartLockInInput) => void;
  /** Pre-fill (e.g. from an accepted invite: "come lock in with me at Morisset, floor 2"). */
  initialBuildingId?: string | null;
  initialFloor?: string | null;
  /** From Settings. "Classmates" needs a course, so until one is picked it starts as Friends. */
  defaultVisibility: SessionVisibility;
}) {
  const { t } = useTranslation();
  const [buildingId, setBuildingId] = useState<string | null>(initialBuildingId ?? null);
  const [floor, setFloor] = useState<string | null>(initialFloor ?? null);
  const [courseId, setCourseId] = useState<string>(NONE);
  const [note, setNote] = useState<SessionNoteType | typeof NONE>(NONE);
  const [visibility, setVisibility] = useState<SessionVisibility>(
    defaultVisibility === 'classmates' ? 'friends' : defaultVisibility,
  );
  const [visibilityTouched, setVisibilityTouched] = useState(false);
  const [minutes, setMinutes] = useState<SessionLengthMinutes>(120);
  const [hint, setHint] = useState<string | null>(null);

  const building = buildings.find((b) => b.id === buildingId);
  const hasCourse = courseId !== NONE;

  const chooseCourse = (id: string) => {
    setCourseId(id);
    if (id === NONE && visibility === 'classmates') setVisibility('friends');
    else if (id !== NONE && defaultVisibility === 'classmates' && !visibilityTouched) setVisibility('classmates');
  };

  const submit = () => {
    if (!buildingId || !floor) return setHint(t('lockIn.pickPlace'));
    setHint(null);
    onStart({
      buildingId,
      floor,
      minutes,
      visibility,
      courseId: hasCourse ? courseId : null,
      noteType: note === NONE ? null : note,
    });
  };

  const visibilityOptions: ChipOption<SessionVisibility>[] = [
    { value: 'private', label: t('lockIn.visibility.private') },
    { value: 'friends', label: t('lockIn.visibility.friends') },
    { value: 'classmates', label: t('lockIn.visibility.classmates'), disabled: !hasCourse },
  ];
  const visibilityHint = {
    private: t('lockIn.visibilityHint.private'),
    friends: t('lockIn.visibilityHint.friends'),
    classmates: t('lockIn.visibilityHint.classmates'),
  }[visibility];

  return (
    <View style={styles.form}>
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
      <ChipGroup
        label={t('lockIn.course')}
        options={[
          { value: NONE, label: t('lockIn.noCourse') },
          ...courses.map((c) => ({ value: c.id, label: c.displayCode })),
        ]}
        value={courseId}
        onChange={chooseCourse}
      />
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
      <ChipGroup
        label={t('lockIn.whoCanSee')}
        options={visibilityOptions}
        value={visibility}
        onChange={(v) => {
          setVisibilityTouched(true);
          setVisibility(v);
        }}
      />
      <AppText variant="caption" tone="muted">
        {visibilityHint}
      </AppText>
      <ChipGroup
        label={t('lockIn.length')}
        options={config.sessionLengthOptionsMinutes.map((m) => ({
          value: String(m),
          label: t('lockIn.hours', { count: m / 60 }),
        }))}
        value={String(minutes)}
        onChange={(v) => setMinutes(Number(v) as SessionLengthMinutes)}
      />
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
