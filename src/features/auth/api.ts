import { unregisterThisDevice } from '@/features/notifications/push';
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
/** `no_account`: a Log-in code was requested for an email that has never signed up. */
export type AuthErrorCode = 'invalid_code' | 'rate_limited' | 'no_account' | 'unknown';

function toAuthErrorCode(error: { status?: number; message?: string; code?: string }): AuthErrorCode {
  if (error.status === 429 || error.code === 'over_email_send_rate_limit') return 'rate_limited';
  // Log-in codes never create accounts; Auth answers "Signups not allowed for otp".
  if (error.code === 'otp_disabled' || /signups not allowed/i.test(error.message ?? '')) return 'no_account';
  if (error.code === 'otp_expired' || /token|otp|expired|invalid/i.test(error.message ?? '')) return 'invalid_code';
  // Never log the email address — status, code and message only.
  console.error('[auth] request failed', { status: error.status, code: error.code, message: error.message });
  return 'unknown';
}

/** Emails a one-time code. Creates the user on first sign-in (if the auth hook allows the domain). */
/**
 * Emails a 6-digit code. `signup` creates the account if it's new (the ONLY way to sign up);
 * `login` never creates one and returns `no_account` for an unknown email.
 */
export type CodeMode = 'signup' | 'login';

export async function sendEmailCode(email: string, mode: CodeMode = 'signup'): Promise<AuthErrorCode | null> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: mode === 'signup' },
  });
  return error ? toAuthErrorCode(error) : null;
}

/**
 * `wrong_credentials` = wrong password OR no account/no password for that email (Supabase
 * deliberately doesn't say which). `not_confirmed` = signed up with a password but never
 * confirmed the email.
 */
export type PasswordSignInError = 'wrong_credentials' | 'not_confirmed' | 'rate_limited' | 'unknown';

/**
 * Email + password, for accounts that already set a password (Settings → Password).
 * New accounts still start with the email code: that's what proves the university email.
 * "Wrong credentials" also covers "no password set yet" — we don't reveal which.
 */
export async function signInWithPassword(email: string, password: string): Promise<PasswordSignInError | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (!error) return null;
  if (error.status === 429) return 'rate_limited';
  if (error.code === 'email_not_confirmed') return 'not_confirmed';
  if (error.status === 400 || error.code === 'invalid_credentials') return 'wrong_credentials';
  return 'unknown';
}

export const PASSWORD_MIN_LENGTH = 8;

/** Same rule as the server (config: min 8, letters + digits). */
export function isStrongEnough(password: string): boolean {
  return password.length >= PASSWORD_MIN_LENGTH && /[A-Za-z]/.test(password) && /\d/.test(password);
}

/** Sets or changes the signed-in user's password. */
export async function setMyPassword(password: string): Promise<'ok' | 'weak' | 'same' | 'unknown'> {
  const { error } = await supabase.auth.updateUser({ password });
  if (!error) return 'ok';
  if (error.code === 'weak_password') return 'weak';
  if (error.code === 'same_password') return 'same';
  return 'unknown';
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
  // This device stops getting this account's push notifications (needs the session, so first).
  await unregisterThisDevice();
  await supabase.auth.signOut();
}
