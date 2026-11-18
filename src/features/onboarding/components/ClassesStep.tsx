import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, TextField } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { spacing } from '@/theme';

import { completeOnboarding, normaliseCourseCode } from '../api';
import { useMyCourses, type AddCourseResult } from '../useMyCourses';

import { CourseChip } from './CourseChip';

const ADD_ERROR_KEY = {
  duplicate: 'onboarding.courseDuplicate',
  invalid_course_code: 'onboarding.courseInvalid',
  too_many_courses: 'onboarding.courseTooMany',
  unknown: 'common.tryAgain',
} as const satisfies Record<Exclude<AddCourseResult, 'ok'>, string>;

/** Add course codes as chips, then finish onboarding (the auth gate then opens the app). */
export function ClassesStep({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { refresh } = useAuth();
  const { courses, add, remove } = useMyCourses();
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [finishing, setFinishing] = useState(false);

  async function onAdd() {
    setInputError(null);
    const code = normaliseCourseCode(input);
    if (!code) return setInputError(t('onboarding.courseInvalid'));
    setAdding(true);
    const result = await add(code);
    setAdding(false);
    if (result === 'ok') setInput('');
    else setInputError(t(ADD_ERROR_KEY[result]));
  }

  async function onRemove(course: (typeof courses)[number]) {
    setError(null);
    if (!(await remove(course))) setError(t('common.tryAgain'));
  }

  async function onFinish() {
    setError(null);
    setFinishing(true);
    try {
      await completeOnboarding();
      await refresh(); // stage → ready; the gate sends us to the map
    } catch {
      setError(t('common.tryAgain'));
      setFinishing(false);
    }
  }

  return (
    <>
      <AppText variant="title">{t('onboarding.classesTitle')}</AppText>
      <AppText tone="muted">{t('onboarding.classesSubtitle')}</AppText>
      <View style={styles.addRow}>
        <View style={styles.input}>
          <TextField
            label={t('onboarding.courseCode')}
            placeholder={t('onboarding.courseCodePlaceholder')}
            value={input}
            onChangeText={setInput}
            error={inputError}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={10}
            returnKeyType="done"
            onSubmitEditing={() => void onAdd()}
          />
        </View>
        <View style={styles.addButton}>
          <Button label={t('onboarding.addCourse')} variant="secondary" onPress={() => void onAdd()} loading={adding} />
        </View>
      </View>
      <View style={styles.chips}>
        {courses.length === 0 ? (
          <AppText variant="caption" tone="muted">
            {t('onboarding.noCoursesYet')}
          </AppText>
        ) : (
          courses.map((c) => <CourseChip key={c.id} label={c.displayCode} onRemove={() => void onRemove(c)} />)
        )}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('onboarding.finish')} onPress={() => void onFinish()} loading={finishing} />
      <Button label={t('common.back')} variant="ghost" onPress={onBack} />
    </>
  );
}

const styles = StyleSheet.create({
  addRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  input: { flex: 1 },
  // Line the button up with the input box (below the field label).
  addButton: { paddingTop: spacing.xl },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
