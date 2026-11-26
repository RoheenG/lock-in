-- =============================================================================
-- Beta first, everything free (RoheenG + Younes-SEG, 2026-11-26)
--
-- The first beta ships with NO paywall: every Studdle+ feature (streak freezes,
-- deeper stats) is free for everyone, and the app hides the purchase page. Plus is
-- switched on later, once students keep coming back (docs/PREMIUM.md).
--
-- Switch: app_config 'plus_free_for_all' (true now). While true, has_plus() is true
-- for every active user, so every Plus check in SQL just passes. Turning it off
-- (a migration setting it to false) brings back real entitlements, nothing else changes.
-- Tests: supabase/tests/16_plus.test.sql (paid mode) + 19_plus_free_for_all.test.sql.
-- =============================================================================
insert into public.app_config (key, value) values ('plus_free_for_all', 'true'::jsonb)
on conflict (key) do update set value = excluded.value;

create or replace function public.has_plus(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select p_uid is not null and (
    coalesce((select value from public.app_config where key = 'plus_free_for_all'), 'false'::jsonb) = 'true'::jsonb
    or exists (
      select 1 from public.plus_entitlements
      where user_id = p_uid and (expires_at is null or expires_at > now())
    )
  )
$$;
