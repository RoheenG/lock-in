-- =============================================================================
-- P6 — "Show my private photo to friends" (RoheenG, 2026-11-23)
--
-- privacy_settings.photo_visible_to_friends (default ON). When OFF, friends get
-- the public icon like everyone else; only the owner still sees their photo.
--
-- Enforced in ONE place: can_see_photo(). Everything that returns a photo goes
-- through it — profile_photos RLS, the Storage policy on the files, and
-- visible_photo_path() used by get_user_profile, search_people, get_my_friends,
-- campus_activity (map pins + who's-here sheet), invites and requests.
-- Tests: supabase/tests/12_photo_toggle.test.sql
-- =============================================================================
alter table public.privacy_settings
  add column photo_visible_to_friends boolean not null default true;

create function public.shares_photo_with_friends(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce((select photo_visible_to_friends from public.privacy_settings where user_id = p_uid), true)
$$;
revoke execute on function public.shares_photo_with_friends(uuid) from public, anon;

create or replace function public.can_see_photo(viewer uuid, owner uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select viewer is not null and owner is not null and (
    viewer = owner
    or (
      public.are_friends(viewer, owner)
      and public.can_see_user(viewer, owner)
      and public.shares_photo_with_friends(owner)
    )
  )
$$;
