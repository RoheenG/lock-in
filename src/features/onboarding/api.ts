import { supabase } from '@/lib/supabase';

export const NAME_MAX = 50;
export const PROGRAM_MAX = 80;
export const YEARS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;
export type StudyYear = (typeof YEARS)[number];

export type ProfileDetails = { displayName: string; program: string; year: StudyYear | null };

function toStudyYear(year: number | null): StudyYear | null {
  const value = year === null ? null : String(year);
  return YEARS.find((y) => y === value) ?? null;
}

/** Prefills the form if the user comes back to it. */
export async function fetchProfileDetails(userId: string): Promise<ProfileDetails> {
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name, program, year')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return { displayName: data.display_name ?? '', program: data.program ?? '', year: toStudyYear(data.year) };
}

export type DetailsErrorCode = 'name_not_allowed' | 'program_not_allowed' | 'unknown';

export class DetailsError extends Error {
  constructor(readonly code: DetailsErrorCode) {
    super(code);
  }
}

/** The server's word filter (L6) answers 'name_not_allowed' / 'program_not_allowed'. */
export function toDetailsErrorCode(message: string): DetailsErrorCode {
  if (message === 'name_not_allowed' || message === 'program_not_allowed') return message;
  return 'unknown';
}

/** Writes name / program / year (the only profile columns clients may update besides photo + avatar). */
export async function saveProfileDetails(userId: string, details: ProfileDetails): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({
      display_name: details.displayName.trim(),
      program: details.program.trim(),
      year: details.year === null ? null : Number(details.year),
    })
    .eq('id', userId);
  if (error) throw new DetailsError(toDetailsErrorCode(error.message));
}

export type Course = { id: string; displayCode: string };

export async function fetchMyCourses(userId: string): Promise<Course[]> {
  const { data, error } = await supabase
    .from('user_courses')
    .select('course_id, courses(display_code)')
    .eq('user_id', userId)
    .order('created_at');
  if (error) throw error;
  return data.map((row) => ({ id: row.course_id, displayCode: row.courses?.display_code ?? '' }));
}

/** "seg 3102" / "SEG3102" → "SEG3102", or null if it isn't 3 letters + 4 digits. */
export function normaliseCourseCode(input: string): string | null {
  const code = input.replace(/\s+/g, '').toUpperCase();
  return /^[A-Z]{3}[0-9]{4}$/.test(code) ? code : null;
}

export type CourseErrorCode = 'invalid_course_code' | 'too_many_courses' | 'unknown';

/** Adds a course (creates it for the school if new). Server validates and caps at 12. */
export async function addMyCourse(code: string): Promise<Course> {
  const { data, error } = await supabase.rpc('add_my_course', { p_code: code });
  if (error) throw new CourseError(toCourseErrorCode(error.message));
  return { id: data.id, displayCode: data.display_code };
}

export async function removeMyCourse(userId: string, courseId: string): Promise<void> {
  const { error } = await supabase.from('user_courses').delete().eq('user_id', userId).eq('course_id', courseId);
  if (error) throw error;
}

/** Server checks DOB + name/program/year, then marks the profile onboarded. */
export async function completeOnboarding(): Promise<void> {
  const { error } = await supabase.rpc('complete_onboarding');
  if (error) throw error;
}

export class CourseError extends Error {
  constructor(readonly code: CourseErrorCode) {
    super(code);
  }
}

function toCourseErrorCode(message: string): CourseErrorCode {
  if (message === 'invalid_course_code' || message === 'too_many_courses') return message;
  return 'unknown';
}
