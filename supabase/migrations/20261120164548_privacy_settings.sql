-- =============================================================================
-- S2 — Privacy & safety settings, all enforced here (RoheenG, 2026-11-20)
--
-- One row per user in public.privacy_settings (owner-only: nobody else can even
-- read my choices). No row = the defaults below.
--
-- * Ghost mode: hides me from everyone (can_see_user is false for others → map,
--   search, profiles, friends lists, requests, invites), ends my current VISIBLE
--   lock-in, and refuses new non-private lock-ins until it's off. A private
--   "Just me" timer still works.
-- * Friend requests from: 'everyone' (at my school) or 'nobody' → new requests
--   to me are refused ('not_accepting_requests'). Accepting a request I already
--   received still works.
-- * Show me in search: off → search_people never returns me.
-- * Show my classes: 'everyone' or 'friends' → non-friends can't read my
--   user_courses rows or mutual courses.
-- * Show my stats to friends: stats are friends-only (+ me); off → only me.
-- =============================================================================

create type public.friend_request_policy as enum ('everyone', 'nobody');
create type public.classes_visibility as enum ('everyone', 'friends');

create table public.privacy_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  ghost_mode boolean not null default false,
  friend_requests_from public.friend_request_policy not null default 'everyone',
  show_in_search boolean not null default true,
  classes_visible_to public.classes_visibility not null default 'everyone',
  stats_visible_to_friends boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.privacy_settings enable row level security;
create policy "read own privacy settings" on public.privacy_settings
  for select to authenticated using (user_id = (select auth.uid()));
create policy "insert own privacy settings" on public.privacy_settings
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "update own privacy settings" on public.privacy_settings
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.privacy_settings from anon;
revoke delete on public.privacy_settings from authenticated;

create trigger privacy_settings_touch_updated_at before update on public.privacy_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Helpers (defaults when there is no row)
-- ---------------------------------------------------------------------------
create function public.is_ghost(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce((select ghost_mode from public.privacy_settings where user_id = p_uid), false) $$;

create function public.accepts_friend_requests(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce((select friend_requests_from = 'everyone' from public.privacy_settings where user_id = p_uid), true)
$$;

create function public.shows_in_search(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce((select show_in_search from public.privacy_settings where user_id = p_uid), true) $$;

-- May `viewer` see `owner`'s classes? Self, or 'everyone', or an accepted friend.
create function public.can_see_classes(viewer uuid, owner uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select viewer = owner
    or coalesce((select classes_visible_to = 'everyone' from public.privacy_settings where user_id = owner), true)
    or public.are_friends(viewer, owner)
$$;

-- May `viewer` see `owner`'s lock-in stats? Self, or a friend while the owner allows it.
create function public.can_see_stats(viewer uuid, owner uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select viewer = owner or (
    public.are_friends(viewer, owner)
    and coalesce((select stats_visible_to_friends from public.privacy_settings where user_id = owner), true)
  )
$$;

revoke execute on function
  public.is_ghost(uuid), public.accepts_friend_requests(uuid), public.shows_in_search(uuid),
  public.can_see_classes(uuid, uuid), public.can_see_stats(uuid, uuid)
from public, anon;

-- ---------------------------------------------------------------------------
-- Ghost mode: hidden from everyone else everywhere can_see_user is used.
-- ---------------------------------------------------------------------------
create or replace function public.can_see_user(viewer uuid, target uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select viewer = target or (
    public.is_active_user(viewer)
    and public.is_active_user(target)
    and (select school_id from public.profiles where id = viewer)
        = (select school_id from public.profiles where id = target)
    and not public.is_blocked_either_way(viewer, target)
    and not public.is_ghost(target)
  )
$$;

-- Turning ghost mode on ends my current visible lock-in (UPDATE, never DELETE).
create function public.end_visible_lock_in_on_ghost()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.ghost_mode and (tg_op = 'INSERT' or not old.ghost_mode) then
    update public.lock_in_sessions
    set ended_at = now()
    where user_id = new.user_id and ended_at is null and expires_at > now()
      and visibility <> 'private';
  end if;
  return new;
end $$;
create trigger privacy_settings_ghost_ends_lock_in
  after insert or update of ghost_mode on public.privacy_settings
  for each row execute function public.end_visible_lock_in_on_ghost();

-- While in ghost mode only private ("Just me") lock-ins can start.
create function public.refuse_visible_lock_in_when_ghost()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.visibility <> 'private' and new.ended_at is null and public.is_ghost(new.user_id) then
    raise exception 'ghost_mode' using errcode = '42501',
      hint = 'Turn off ghost mode (Settings) or lock in as "Just me".';
  end if;
  return new;
end $$;
create trigger lock_in_sessions_refuse_when_ghost
  before insert or update of visibility on public.lock_in_sessions
  for each row execute function public.refuse_visible_lock_in_when_ghost();

-- ---------------------------------------------------------------------------
-- Friend requests from: 'nobody' refuses NEW requests (any path that makes a
-- pending request addressed to them).
-- ---------------------------------------------------------------------------
create function public.enforce_friend_request_policy()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.status = 'pending'
     and (tg_op = 'INSERT' or old.status <> 'pending' or old.requester_id <> new.requester_id)
     and not public.accepts_friend_requests(new.addressee_id) then
    raise exception 'not_accepting_requests' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger friendships_request_policy
  before insert or update of status, requester_id on public.friendships
  for each row execute function public.enforce_friend_request_policy();

-- ---------------------------------------------------------------------------
-- Show me in search
-- ---------------------------------------------------------------------------
create or replace function public.search_people(p_query text)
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
    and public.shows_in_search(p.id)
  order by (p.display_name ilike v_q || '%') desc, p.display_name
  limit 20;
end $$;

-- ---------------------------------------------------------------------------
-- Show my classes: everyone / friends only
-- ---------------------------------------------------------------------------
drop policy "read visible users' courses" on public.user_courses;
create policy "read visible users' courses" on public.user_courses
  for select to authenticated
  using (public.can_see_user((select auth.uid()), user_id)
         and public.can_see_classes((select auth.uid()), user_id));

create or replace function public.get_mutual_courses(p_user_id uuid)
returns table (course_id uuid, display_code text)
language sql stable security definer set search_path = ''
as $$
  select c.id, c.display_code
  from public.courses c
  where public.can_see_user(auth.uid(), p_user_id)
    and public.can_see_classes(auth.uid(), p_user_id)
    and p_user_id <> auth.uid()
    and public.is_enrolled(auth.uid(), c.id)
    and public.is_enrolled(p_user_id, c.id)
  order by c.display_code
$$;

-- ---------------------------------------------------------------------------
-- Stats: me, or friends while I allow it
-- ---------------------------------------------------------------------------
create or replace function public.get_user_stats(p_user_id uuid)
returns table (
  total_minutes int,
  sessions_count int,
  current_streak_days int,
  longest_streak_days int,
  week_minutes int,
  last_7_days_minutes int[],
  member_since timestamptz,
  today date
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_viewer uuid := auth.uid();
  v_tz text;
  v_today date;
begin
  if v_viewer is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.can_see_user(v_viewer, p_user_id) or not public.can_see_stats(v_viewer, p_user_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select s.timezone into v_tz
  from public.profiles p join public.schools s on s.id = p.school_id
  where p.id = p_user_id;
  v_today := (now() at time zone v_tz)::date;

  return query
  with sessions as (
    select
      (s.started_at at time zone v_tz)::date as day,
      greatest(0, extract(epoch from (least(coalesce(s.ended_at, now()), s.expires_at) - s.started_at)) / 60.0) as minutes
    from public.lock_in_sessions s
    where s.user_id = p_user_id
  ),
  per_day as (
    select day, sum(minutes) as minutes from sessions group by day
  ),
  streak_days as (
    select day, day - (row_number() over (order by day))::int as island
    from per_day where minutes >= 5
  ),
  islands as (
    select min(day) as first_day, max(day) as last_day, count(*)::int as len
    from streak_days group by island
  )
  select
    coalesce((select floor(sum(minutes))::int from sessions), 0),
    (select count(*)::int from sessions where minutes > 0),
    coalesce((select len from islands where last_day >= v_today - 1 order by last_day desc limit 1), 0),
    coalesce((select max(len) from islands), 0),
    coalesce((select floor(sum(minutes))::int from per_day
              where day >= date_trunc('week', v_today::timestamp)::date), 0),
    (select array_agg(coalesce(floor(pd.minutes)::int, 0) order by g.day)
       from generate_series(v_today - 6, v_today, interval '1 day') as g(day)
       left join per_day pd on pd.day = g.day::date),
    (select p.created_at from public.profiles p where p.id = p_user_id),
    v_today;
end $$;
