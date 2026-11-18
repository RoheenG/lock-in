import { supabase } from '@/lib/supabase';

/** Normalised email domain, e.g. " Me@UOttawa.ca " → "uottawa.ca". */
export function emailDomain(email: string): string | null {
  const match = /^[^@\s]+@([^@\s]+\.[^@\s]+)$/.exec(email.trim());
  return match?.[1]?.toLowerCase() ?? null;
}

/**
 * Allowed sign-up domains, read from the database (single source of truth).
 * Used only to give fast feedback — the server auth hook is the real check.
 */
export async function fetchAllowedDomains(): Promise<string[]> {
  const { data, error } = await supabase.from('school_email_domains').select('domain');
  if (error) throw error;
  return data.map((row) => row.domain);
}

/**
 * `domain_not_allowed` is NOT produced here: the sign-in screen checks the email's domain
 * against `school_email_domains` before calling Auth, and only that check shows
 * "Use your university email". Anything the server rejects after that (including
 * "Database error saving new user" from the `enforce_signup_email` trigger, e.g. a
 * blocked email) is a generic failure — logged here, shown as "try again".
 */
export type AuthErrorCode = 'invalid_code' | 'rate_limited' | 'unknown';

function toAuthErrorCode(error: { status?: number; message?: string; code?: string }): AuthErrorCode {
  if (error.status === 429 || error.code === 'over_email_send_rate_limit') return 'rate_limited';
  if (error.code === 'otp_expired' || /token|otp|expired|invalid/i.test(error.message ?? '')) return 'invalid_code';
  // Never log the email address — status, code and message only.
  console.error('[auth] request failed', { status: error.status, code: error.code, message: error.message });
  return 'unknown';
}

/** Emails a one-time code. Creates the user on first sign-in (if the auth hook allows the domain). */
export async function sendEmailCode(email: string): Promise<AuthErrorCode | null> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: true },
  });
  return error ? toAuthErrorCode(error) : null;
}

export async function verifyEmailCode(email: string, token: string): Promise<AuthErrorCode | null> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: token.trim(),
    type: 'email',
  });
  return error ? toAuthErrorCode(error) : null;
}

export type AccountStatus = {
  ageBlocked: boolean;
  hasDateOfBirth: boolean;
  /** Name, program and year are all filled in (the "About you" step). */
  hasDetails: boolean;
  onboarded: boolean;
};

export async function fetchAccountStatus(userId: string): Promise<AccountStatus> {
  const [profile, priv] = await Promise.all([
    supabase
      .from('profiles')
      .select('age_blocked_at, onboarded_at, display_name, program, year')
      .eq('id', userId)
      .single(),
    supabase.from('profile_private').select('user_id').eq('user_id', userId).maybeSingle(),
  ]);
  if (profile.error) throw profile.error;
  if (priv.error) throw priv.error;
  return {
    ageBlocked: profile.data.age_blocked_at !== null,
    hasDateOfBirth: priv.data !== null,
    hasDetails: !!profile.data.display_name?.trim() && !!profile.data.program?.trim() && profile.data.year !== null,
    onboarded: profile.data.onboarded_at !== null,
  };
}

/** Server decides: 'ok' (stored) or 'age_blocked' (account locked, DOB not stored). */
export async function submitDateOfBirth(isoDate: string, acceptTerms: boolean): Promise<'ok' | 'age_blocked'> {
  const { data, error } = await supabase.rpc('submit_date_of_birth', {
    p_date_of_birth: isoDate,
    p_accept_terms: acceptTerms,
  });
  if (error) throw error;
  return data === 'age_blocked' ? 'age_blocked' : 'ok';
}

/** Deletes the account, its rows and its Storage photos (Edge Function), then signs out locally. */
export async function deleteMyAccount(): Promise<void> {
  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error) throw error;
  await supabase.auth.signOut({ scope: 'local' });
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}
