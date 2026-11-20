import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

import { fetchAccountStatus, type AccountStatus } from './api';

/**
 * Where the user is in the sign-up funnel. The root layout routes on this.
 *  loading    → splash
 *  signedOut  → (auth) email + code
 *  ageBlocked → locked screen (under 18), can only delete the account
 *  needsDob   → (onboarding) date of birth
 *  needsProfile → (onboarding) name, program, year, classes → complete_onboarding()
 *  ready      → (app)
 */
export type AuthStage = 'loading' | 'signedOut' | 'ageBlocked' | 'needsDob' | 'needsProfile' | 'ready';

type AuthContextValue = {
  session: Session | null;
  stage: AuthStage;
  status: AccountStatus | null;
  /** Re-read the account status after an onboarding step. */
  refresh: () => Promise<void>;
  /** Short-lived navigation hints (not stored): see `homeFor` in stages.ts. */
  flow: AuthFlow;
  setFlow: (patch: Partial<AuthFlow>) => void;
};

export type AuthFlow = {
  /** "Forgot password?" was used: after the code, land on "Set a new password". */
  passwordResetPending: boolean;
  /** The 18+ step just passed: offer "Create a password (optional)" before onboarding. */
  offerPassword: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** PostgREST "0 rows for .single()" — the profile row doesn't exist. */
function isMissingRow(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { code?: unknown }).code === 'PGRST116';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [status, setStatus] = useState<AccountStatus | null>(null);
  const [flow, setFlowState] = useState<AuthFlow>({ passwordResetPending: false, offerPassword: false });
  const setFlow = useCallback((patch: Partial<AuthFlow>) => setFlowState((f) => ({ ...f, ...patch })), []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoaded(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  const refresh = useCallback(async () => {
    if (!userId) {
      setStatus(null);
      return;
    }
    try {
      setStatus(await fetchAccountStatus(userId));
    } catch (e) {
      // Signed in, but the account no longer has a profile (deleted on another device, or
      // a wiped local dev database). Without this the app sits on the splash forever.
      if (isMissingRow(e)) {
        await supabase.auth.signOut({ scope: 'local' });
        return;
      }
      console.warn('Could not load account status', e);
    }
  }, [userId]);

  useEffect(() => {
    setStatus(null);
    void refresh();
  }, [refresh]);

  const stage: AuthStage = useMemo(() => {
    if (!sessionLoaded) return 'loading';
    if (!session) return 'signedOut';
    if (!status) return 'loading';
    if (status.ageBlocked) return 'ageBlocked';
    if (!status.hasDateOfBirth) return 'needsDob';
    // Incomplete = not onboarded OR a required field is missing (e.g. accounts created before
    // onboarding existed, or edited by hand). They go back into onboarding at the first gap.
    if (!status.onboarded || !status.hasDetails) return 'needsProfile';
    return 'ready';
  }, [sessionLoaded, session, status]);

  // Signing out clears any pending hints.
  useEffect(() => {
    if (!session) setFlowState({ passwordResetPending: false, offerPassword: false });
  }, [session]);

  const value = useMemo(
    () => ({ session, stage, status, refresh, flow, setFlow }),
    [session, stage, status, refresh, flow, setFlow],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
