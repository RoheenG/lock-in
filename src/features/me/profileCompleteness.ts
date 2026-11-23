/** The REQUIRED profile fields (the optional friends-only photo never counts). */
export type MissingField = 'name' | 'program' | 'year' | 'classes' | 'icon';

export function missingProfileFields(p: {
  displayName: string;
  program: string | null;
  year: number | null;
  icon: string | null;
  courses: readonly unknown[];
}): MissingField[] {
  const missing: MissingField[] = [];
  if (!p.displayName.trim()) missing.push('name');
  if (!p.program?.trim()) missing.push('program');
  if (p.year === null) missing.push('year');
  if (p.courses.length === 0) missing.push('classes');
  if (!p.icon) missing.push('icon');
  return missing;
}
