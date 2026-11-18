-- =============================================================================
-- Sign-up email enforcement moves from the Auth hook to a BEFORE INSERT trigger.
--
-- Why: on the hosted project the "Before User Created" Postgres hook failed inside
-- Supabase Auth with `25P01 SET LOCAL can only be used in transaction blocks`, so it
-- was removed from the dashboard. Without it, the age-blocked email check (which only
-- lived in the hook) was not enforced.
--
-- Now a BEFORE INSERT trigger on auth.users enforces both rules for every way a
-- user can be created (Auth API, dashboard, admin API, SQL):
--   1. the email's domain must be in school_email_domains   → 'email_domain_not_allowed'
--   2. the email must not belong to a deleted age-blocked account → 'email_not_allowed'
-- Supabase Auth turns the exception into an error response ("Database error saving
-- new user"), which the app shows as "Use your university email".
-- The existing AFTER INSERT trigger (handle_new_user) still creates the profile.
-- =============================================================================

create function public.enforce_signup_email()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.email is null or public.school_for_email(new.email) is null then
    raise exception 'email_domain_not_allowed'
      using errcode = '42501', hint = 'Sign up with a university email (see school_email_domains).';
  end if;
  if exists (select 1 from public.age_blocked_emails where email_sha256 = public.email_sha256(new.email)) then
    raise exception 'email_not_allowed' using errcode = '42501';
  end if;
  return new;
end $$;

revoke execute on function public.enforce_signup_email() from public, anon, authenticated;

create trigger enforce_signup_email
  before insert on auth.users
  for each row execute function public.enforce_signup_email();

-- The hook is no longer configured anywhere (dashboard or config.toml); remove it so
-- nobody re-enables a function that breaks sign-in on hosted Supabase.
drop function public.hook_before_user_created(jsonb);
