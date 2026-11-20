-- =============================================================================
-- H5 — Public icon + friends-only profile photo + default lock-in visibility
--
-- Design change (RoheenG, 2026-11-20), replaces the avatar builder:
-- * Every user has a PUBLIC ICON (required): one of the preset icons in
--   public.profile_icons. Everyone who can see the user sees the icon.
-- * The real PROFILE PHOTO is optional and is only ever returned to the owner and
--   their ACCEPTED friends (can_see_photo). Everyone else gets the icon only:
--   classmates on the map, search results, requests, non-friend profiles.
--   - The path moves from profiles.photo_path (readable by anyone who could see the
--     profile) to public.profile_photos, whose RLS only lets owner + friends read it.
--   - Storage: photo files are readable only by owner + friends.
--   - Every RPC / view that returned `avatar` now returns `icon` and, where a
--     picture is shown, `photo_path` = visible_photo_path() (null unless friends).
-- * profiles.default_visibility: "Default visibility when I lock in" (Settings).
-- * profiles.avatar (the old builder JSON) is no longer written or returned. The
--   column is dropped in a later migration (ISSUES.md H5 follow-up).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Icon catalogue (reference data; art lives in the app: src/features/icon)
-- ---------------------------------------------------------------------------
create table public.profile_icons (
  id text primary key check (id ~ '^[a-z][a-z0-9_]{1,30}$'),
  pack text not null default 'basic',   -- later: icon packs (ROADMAP)
  sort_order smallint not null unique,
  created_at timestamptz not null default now()
);
alter table public.profile_icons enable row level security;
create policy "icons readable" on public.profile_icons
  for select to anon, authenticated using (true);
revoke insert, update, delete on public.profile_icons from anon, authenticated;

insert into public.profile_icons (id, sort_order) values
  ('cat', 1), ('bear', 2), ('bunny', 3), ('frog', 4),
  ('panda', 5), ('chick', 6), ('penguin', 7), ('fox', 8),
  ('book', 9), ('coffee', 10), ('plant', 11), ('star', 12),
  ('moon', 13), ('cloud', 14), ('strawberry', 15), ('mushroom', 16);

alter table public.profiles add column icon text references public.profile_icons (id);

-- Existing accounts get a stable icon from their id, so nobody shows up blank.
-- (They can change it in Me → Edit profile.) New accounts pick one in onboarding.
update public.profiles p
set icon = (
  select i.id from public.profile_icons i
  order by i.sort_order
  offset ((hashtext(p.id::text)::bigint % 16) + 16) % 16
  limit 1
)
where p.icon is null;

-- ---------------------------------------------------------------------------
-- 2. Default visibility when I lock in (Settings; the Lock In screen pre-selects it)
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column default_visibility public.session_visibility not null default 'friends';

-- Clients may now update icon + default_visibility; no longer the avatar JSON.
grant update (icon, default_visibility) on public.profiles to authenticated;
revoke update (avatar) on public.profiles from authenticated;

-- ---------------------------------------------------------------------------
-- 3. Friends-only photo
-- ---------------------------------------------------------------------------

-- May `viewer` see `owner`'s real photo? Only themselves, or accepted friends who
-- can still see each other (no block, both active, same school).
create function public.can_see_photo(viewer uuid, owner uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select viewer is not null and owner is not null and (
    viewer = owner
    or (public.are_friends(viewer, owner) and public.can_see_user(viewer, owner))
  )
$$;
revoke execute on function public.can_see_photo(uuid, uuid) from public, anon;

create table public.profile_photos (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  path text not null check (path like user_id::text || '/%'),
  updated_at timestamptz not null default now()
);
alter table public.profile_photos enable row level security;

create policy "owner and friends read photo" on public.profile_photos
  for select to authenticated using (public.can_see_photo((select auth.uid()), user_id));
create policy "insert own photo row" on public.profile_photos
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "update own photo row" on public.profile_photos
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own photo row" on public.profile_photos
  for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.profile_photos from anon;

create trigger profile_photos_updated_at
  before update on public.profile_photos
  for each row execute function public.touch_updated_at();

-- Move existing photos over, then remove the column that anyone could read.
insert into public.profile_photos (user_id, path)
select id, photo_path from public.profiles where photo_path is not null;

-- get_user_profile reads photo_path: drop it before the column (recreated below).
drop function public.get_user_profile(uuid);
alter table public.profiles drop column photo_path;

-- The photo path the CALLER may see for `p_owner`, or null (not friends / no photo).
create function public.visible_photo_path(p_owner uuid)
returns text language sql stable security definer set search_path = ''
as $$
  select ph.path from public.profile_photos ph
  where ph.user_id = p_owner and public.can_see_photo(auth.uid(), p_owner)
$$;
revoke execute on function public.visible_photo_path(uuid) from public, anon;

-- Storage: photo files readable only by the owner and their friends.
drop policy "view visible users' photos" on storage.objects;
create policy "view own or friends' photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'profile-photos'
         and public.can_see_photo((select auth.uid()), public.photo_owner(name)));

-- ---------------------------------------------------------------------------
-- 4. Onboarding now requires an icon
-- ---------------------------------------------------------------------------
create or replace function public.complete_onboarding()
returns void language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_p public.profiles;
begin
  select * into v_p from public.profiles where id = v_uid;
  if v_p.id is null or v_p.age_blocked_at is not null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profile_private where user_id = v_uid) then
    raise exception 'date_of_birth_missing' using errcode = '22023';
  end if;
  if v_p.display_name is null or v_p.program is null or v_p.year is null then
    raise exception 'profile_incomplete' using errcode = '22023';
  end if;
  if v_p.icon is null then
    raise exception 'icon_missing' using errcode = '22023';
  end if;
  update public.profiles set onboarded_at = coalesce(onboarded_at, now()) where id = v_uid;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Everything that returned `avatar` now returns `icon` (+ friends-only photo)
-- ---------------------------------------------------------------------------

-- Map: active sessions I may see (RLS decides), icon + photo for friends only.
drop view public.campus_activity;
create view public.campus_activity
with (security_invoker = true)
as
select
  s.id as session_id,
  s.user_id,
  p.display_name,
  p.icon,
  public.visible_photo_path(s.user_id) as photo_path,
  s.building_id,
  s.floor,
  s.course_id,
  c.display_code as course_display_code,
  s.note_type,
  s.visibility,
  s.started_at,
  s.expires_at
from public.lock_in_sessions s
join public.profiles p on p.id = s.user_id
left join public.courses c on c.id = s.course_id
where s.ended_at is null
  and s.expires_at > now();
revoke all on public.campus_activity from public, anon;
grant select on public.campus_activity to authenticated;

drop function public.search_people(text);
create function public.search_people(p_query text)
returns table (
  user_id uuid, display_name text, program text, year smallint, icon text, photo_path text,
  friendship text
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_q text := btrim(coalesce(p_query, ''));
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if char_length(v_q) < 2 then return; end if;
  v_q := replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_');

  return query
  select p.id, p.display_name, p.program, p.year, p.icon, public.visible_photo_path(p.id),
         public.friendship_state(v_uid, p.id)
  from public.profiles p
  where p.id <> v_uid
    and p.display_name ilike '%' || v_q || '%'
    and public.can_see_user(v_uid, p.id)
  order by (p.display_name ilike v_q || '%') desc, p.display_name
  limit 20;
end $$;

drop function public.get_my_friends();
create function public.get_my_friends()
returns table (
  user_id uuid, display_name text, program text, year smallint, icon text, photo_path text,
  friends_since timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.program, p.year, p.icon, public.visible_photo_path(p.id),
         coalesce(f.responded_at, f.created_at)
  from public.friendships f
  join public.profiles p
    on p.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where f.status = 'accepted'
    and auth.uid() in (f.requester_id, f.addressee_id)
    and public.can_see_user(auth.uid(), p.id)
  order by p.display_name
$$;

-- Requests are never between friends, so they carry the icon only.
drop function public.get_friend_requests();
create function public.get_friend_requests()
returns table (
  request_id uuid, direction text, user_id uuid, display_name text, program text,
  year smallint, icon text, sent_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select f.id,
         case when f.addressee_id = auth.uid() then 'incoming' else 'outgoing' end,
         p.id, p.display_name, p.program, p.year, p.icon, f.created_at
  from public.friendships f
  join public.profiles p
    on p.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where ((f.addressee_id = auth.uid() and f.status = 'pending')
      or (f.requester_id = auth.uid() and f.status in ('pending', 'declined')))
    and public.can_see_user(auth.uid(), p.id)
  order by f.created_at desc
$$;

-- Mutual friends are, by definition, the caller's friends: photo allowed.
drop function public.get_mutual_friends(uuid);
create function public.get_mutual_friends(p_user_id uuid)
returns table (user_id uuid, display_name text, icon text, photo_path text)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.icon, public.visible_photo_path(p.id)
  from public.profiles p
  where public.can_see_user(auth.uid(), p_user_id)
    and p.id not in (auth.uid(), p_user_id)
    and public.are_friends(auth.uid(), p.id)
    and public.are_friends(p_user_id, p.id)
    and public.can_see_user(auth.uid(), p.id)
  order by p.display_name
$$;

revoke execute on function
  public.search_people(text), public.get_my_friends(), public.get_friend_requests(),
  public.get_mutual_friends(uuid)
from public, anon;
grant execute on function
  public.search_people(text), public.get_my_friends(), public.get_friend_requests(),
  public.get_mutual_friends(uuid)
to authenticated;

-- Blocked users: icon only, never the photo.
drop function public.get_blocked_users();
create function public.get_blocked_users()
returns table (user_id uuid, display_name text, icon text, blocked_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.icon, b.created_at
  from public.blocks b
  join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = auth.uid()
    and not p.is_suspended
  order by b.created_at desc
$$;
revoke execute on function public.get_blocked_users() from public, anon;
grant execute on function public.get_blocked_users() to authenticated;

-- Invites: invites are between friends (photo allowed); join requests can come
-- from classmates (visible_photo_path returns null for them).
drop function public.get_my_invites();
create function public.get_my_invites()
returns table (
  invite_id uuid,
  direction text,                   -- 'incoming' | 'outgoing'
  kind public.invite_kind,
  status public.invite_status,
  other_user_id uuid,
  other_display_name text,
  other_icon text,
  other_photo_path text,
  session_id uuid,
  building_id uuid,
  building_name text,
  floor text,
  created_at timestamptz,
  expires_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select
    i.id,
    case when i.to_user = auth.uid() then 'incoming' else 'outgoing' end,
    i.kind,
    case when i.status = 'pending' and i.expires_at <= now() then 'expired'::public.invite_status else i.status end,
    p.id, p.display_name, p.icon, public.visible_photo_path(p.id),
    i.session_id, s.building_id, b.name, s.floor,
    i.created_at, i.expires_at
  from public.session_invites i
  join public.profiles p
    on p.id = case when i.to_user = auth.uid() then i.from_user else i.to_user end
  left join public.lock_in_sessions s on s.id = i.session_id
  left join public.buildings b on b.id = s.building_id
  where auth.uid() in (i.from_user, i.to_user)
    and public.can_see_user(auth.uid(), p.id)
    and (i.status = 'pending' or i.responded_at > now() - interval '24 hours')
  order by i.created_at desc
$$;
revoke execute on function public.get_my_invites() from public, anon;
grant execute on function public.get_my_invites() to authenticated;

-- Profile screen: photo_path only for self + friends.
create function public.get_user_profile(p_user_id uuid)
returns table (
  user_id uuid,
  display_name text,
  program text,
  year smallint,
  icon text,
  photo_path text,
  verified boolean,
  friendship text,          -- 'self' | 'none' | 'friends' | 'request_sent' | 'request_received'
  incoming_request_id uuid  -- set when friendship = 'request_received' (to accept / decline)
)
language sql stable security definer set search_path = ''
as $$
  select
    p.id,
    p.display_name,
    p.program,
    p.year,
    p.icon,
    public.visible_photo_path(p.id),
    p.verified_at is not null,
    case when p.id = auth.uid() then 'self' else public.friendship_state(auth.uid(), p.id) end,
    (
      select f.id from public.friendships f
      where f.requester_id = p.id and f.addressee_id = auth.uid() and f.status = 'pending'
    )
  from public.profiles p
  where auth.uid() is not null
    and p.id = p_user_id
    and public.can_see_user(auth.uid(), p.id)
$$;
revoke execute on function public.get_user_profile(uuid) from public, anon;
grant execute on function public.get_user_profile(uuid) to authenticated;
