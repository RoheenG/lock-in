-- =============================================================================
-- Lock In — core schema
-- Tables, enums, helper functions and Row Level Security for every table.
-- Rule: never edit a migration that has been merged to main. Add a new file.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.friendship_status as enum ('pending', 'accepted', 'declined');
create type public.session_visibility as enum ('private', 'friends', 'classmates');
create type public.session_note_type as enum ('silent', 'together');
create type public.invite_kind as enum ('invite', 'join_request');
create type public.invite_status as enum ('pending', 'accepted', 'declined', 'cancelled', 'expired');
create type public.report_reason as enum (
  'harassment', 'spam', 'inappropriate_avatar_or_photo', 'fake_account',
  'underage', 'safety_concern', 'other'
);
create type public.report_status as enum ('open', 'reviewing', 'actioned', 'dismissed');

-- ---------------------------------------------------------------------------
-- Schools and allowed email domains (the "config" for which schools can join)
-- ---------------------------------------------------------------------------
create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  timezone text not null default 'America/Toronto',
  created_at timestamptz not null default now()
);

create table public.school_email_domains (
  domain text primary key check (domain = lower(domain) and domain !~ '@'),
  school_id uuid not null references public.schools (id) on delete cascade
);

create table public.app_config (
  key text primary key,
  value jsonb not null
);

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user, created by trigger on sign-up)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  school_id uuid not null references public.schools (id),
  display_name text check (char_length(btrim(display_name)) between 1 and 50),
  program text check (char_length(program) <= 80),
  year smallint check (year between 1 and 8),
  photo_path text check (photo_path is null or photo_path like id::text || '/%'),
  avatar jsonb not null default '{}'::jsonb check (jsonb_typeof(avatar) = 'object'),
  -- Server-managed columns (clients have no UPDATE grant on these):
  verified_at timestamptz,          -- set when the university email was verified
  onboarded_at timestamptz,         -- set by complete_onboarding()
  age_blocked_at timestamptz,       -- set when DOB was under 18; account is locked
  is_suspended boolean not null default false,  -- moderation; service role only
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_school_idx on public.profiles (school_id);
create index profiles_name_trgm_idx on public.profiles (school_id, lower(display_name));

-- Private data: only the owner can read it. Never exposed to other users.
create table public.profile_private (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  date_of_birth date not null,
  accepted_terms_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Hash of emails whose account was age-blocked and later deleted, so the same
-- email can't sign up again and retry with another date. No DOB is kept.
create table public.age_blocked_emails (
  email_sha256 text primary key,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Courses
-- ---------------------------------------------------------------------------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  code text not null check (code ~ '^[A-Z]{3}[0-9]{4}$'),          -- SEG3102
  display_code text not null check (display_code ~ '^[A-Z]{3} [0-9]{4}$'), -- SEG 3102
  created_at timestamptz not null default now(),
  unique (school_id, code)
);

create table public.user_courses (
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
create index user_courses_course_idx on public.user_courses (course_id);

-- ---------------------------------------------------------------------------
-- Social graph and safety
-- ---------------------------------------------------------------------------
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (requester_id <> addressee_id)
);
-- Exactly one row per pair, whichever direction it was sent.
create unique index friendships_pair_uidx on public.friendships (
  least(requester_id, addressee_id), greatest(requester_id, addressee_id)
);
create index friendships_addressee_idx on public.friendships (addressee_id);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index blocks_blocked_idx on public.blocks (blocked_id);

-- ---------------------------------------------------------------------------
-- Campus buildings (location = building + floor only; no user GPS anywhere)
-- ---------------------------------------------------------------------------
create table public.buildings (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  name text not null,
  short_name text not null,
  latitude double precision not null,   -- building pin, public campus data
  longitude double precision not null,
  floors text[] not null check (cardinality(floors) > 0),
  needs_verification boolean not null default true,
  sort_order int not null default 0,
  unique (school_id, short_name)
);

-- ---------------------------------------------------------------------------
-- Lock-in sessions
-- ---------------------------------------------------------------------------
create table public.lock_in_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  building_id uuid not null references public.buildings (id),
  floor text not null,
  course_id uuid references public.courses (id) on delete set null,
  note_type public.session_note_type,
  visibility public.session_visibility not null default 'friends',
  planned_minutes int not null check (planned_minutes in (60, 120, 180, 240)),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  ended_at timestamptz,
  -- Hard server cap: never longer than 4 hours.
  check (expires_at > started_at and expires_at <= started_at + interval '4 hours'),
  check (ended_at is null or ended_at >= started_at),
  -- "Classmates" visibility needs a course on the session.
  check (visibility <> 'classmates' or course_id is not null)
);
-- At most one open session per user. Sessions are ended by UPDATE, never DELETE.
create unique index lock_in_sessions_one_open_uidx
  on public.lock_in_sessions (user_id) where ended_at is null;
create index lock_in_sessions_active_idx
  on public.lock_in_sessions (building_id, expires_at) where ended_at is null;
create index lock_in_sessions_user_started_idx
  on public.lock_in_sessions (user_id, started_at desc);

-- ---------------------------------------------------------------------------
-- Invites ("come lock in with me") and join requests
-- ---------------------------------------------------------------------------
create table public.session_invites (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.profiles (id) on delete cascade,
  to_user uuid not null references public.profiles (id) on delete cascade,
  kind public.invite_kind not null,
  session_id uuid references public.lock_in_sessions (id) on delete cascade,
  status public.invite_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  expires_at timestamptz not null default (now() + interval '2 hours'),
  check (from_user <> to_user),
  check (kind <> 'join_request' or session_id is not null)
);
create index session_invites_to_idx on public.session_invites (to_user, status);
create index session_invites_from_idx on public.session_invites (from_user, status);

-- ---------------------------------------------------------------------------
-- Reports (moderation is described in MODERATION.md)
-- ---------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  -- Kept if the reporter later deletes their account, so it can still be reviewed.
  reporter_id uuid references public.profiles (id) on delete set null,
  reported_id uuid not null references public.profiles (id) on delete cascade,
  reason public.report_reason not null,
  details text check (char_length(details) <= 1000),
  session_id uuid references public.lock_in_sessions (id) on delete set null,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewer_notes text,
  check (reporter_id is null or reporter_id <> reported_id)
);
create index reports_status_idx on public.reports (status, created_at);

-- =============================================================================
-- Helper functions (security definer so RLS policies stay simple and fast).
-- All set search_path = '' and fully qualify names.
-- =============================================================================

-- The school of the signed-in user.
create function public.current_school_id()
returns uuid language sql stable security definer set search_path = ''
as $$ select school_id from public.profiles where id = auth.uid() $$;

-- A user who is onboarded, not age-blocked and not suspended.
create function public.is_active_user(uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = uid
      and p.onboarded_at is not null
      and p.age_blocked_at is null
      and not p.is_suspended
  )
$$;

create function public.is_blocked_either_way(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  )
$$;

create function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and least(f.requester_id, f.addressee_id) = least(a, b)
      and greatest(f.requester_id, f.addressee_id) = greatest(a, b)
  )
$$;

create function public.is_enrolled(uid uuid, course uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.user_courses where user_id = uid and course_id = course)
$$;

-- Can `viewer` see `target` at all? Same school, both active, no block either way.
create function public.can_see_user(viewer uuid, target uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select viewer = target or (
    public.is_active_user(viewer)
    and public.is_active_user(target)
    and (select school_id from public.profiles where id = viewer)
        = (select school_id from public.profiles where id = target)
    and not public.is_blocked_either_way(viewer, target)
  )
$$;

-- Helpers are for policies and RPCs, not for clients probing other users.
revoke execute on function
  public.is_active_user(uuid), public.is_blocked_either_way(uuid, uuid),
  public.are_friends(uuid, uuid), public.is_enrolled(uuid, uuid),
  public.can_see_user(uuid, uuid)
from public, anon;

-- =============================================================================
-- Triggers
-- =============================================================================

create function public.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;

create trigger profiles_touch_updated_at before update on public.profiles
  for each row execute function public.touch_updated_at();

-- 18+ rule, enforced on every insert/update of the DOB.
create function public.enforce_adult_dob()
returns trigger language plpgsql set search_path = ''
as $$
declare
  tz text;
  today date;
begin
  select s.timezone into tz
  from public.profiles p join public.schools s on s.id = p.school_id
  where p.id = new.user_id;
  today := (now() at time zone coalesce(tz, 'America/Toronto'))::date;

  if new.date_of_birth < date '1900-01-01' or new.date_of_birth > today then
    raise exception 'invalid_date_of_birth' using errcode = '22023';
  end if;
  if new.date_of_birth + interval '18 years' > today then
    raise exception 'under_18' using errcode = '22023';
  end if;
  if exists (select 1 from public.profiles where id = new.user_id and age_blocked_at is not null) then
    raise exception 'age_blocked' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger profile_private_enforce_adult
  before insert or update on public.profile_private
  for each row execute function public.enforce_adult_dob();

-- Floor must exist in the building, and the building must be in the user's school.
create function public.validate_lock_in_session()
returns trigger language plpgsql set search_path = ''
as $$
declare b public.buildings;
begin
  select * into b from public.buildings where id = new.building_id;
  if not (new.floor = any (b.floors)) then
    raise exception 'invalid_floor' using errcode = '22023';
  end if;
  if b.school_id <> (select school_id from public.profiles where id = new.user_id) then
    raise exception 'building_not_in_school' using errcode = '22023';
  end if;
  return new;
end $$;

create trigger lock_in_sessions_validate
  before insert or update of building_id, floor on public.lock_in_sessions
  for each row execute function public.validate_lock_in_session();

-- Invites tied to a session expire with it; others default to 2 hours.
create function public.set_invite_expiry()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.session_id is not null then
    select least(s.expires_at, coalesce(s.ended_at, s.expires_at))
      into new.expires_at
    from public.lock_in_sessions s where s.id = new.session_id;
  end if;
  return new;
end $$;

create trigger session_invites_set_expiry
  before insert on public.session_invites
  for each row execute function public.set_invite_expiry();

-- Blocking removes the friendship and cancels pending invites between the two.
create function public.apply_block()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.friendships
  where least(requester_id, addressee_id) = least(new.blocker_id, new.blocked_id)
    and greatest(requester_id, addressee_id) = greatest(new.blocker_id, new.blocked_id);

  update public.session_invites
  set status = 'cancelled', responded_at = now()
  where status = 'pending'
    and ((from_user = new.blocker_id and to_user = new.blocked_id)
      or (from_user = new.blocked_id and to_user = new.blocker_id));
  return new;
end $$;

create trigger blocks_apply after insert on public.blocks
  for each row execute function public.apply_block();

-- =============================================================================
-- Row Level Security — enabled on EVERY table
-- =============================================================================
alter table public.schools              enable row level security;
alter table public.school_email_domains enable row level security;
alter table public.app_config           enable row level security;
alter table public.profiles             enable row level security;
alter table public.profile_private      enable row level security;
alter table public.age_blocked_emails   enable row level security;
alter table public.courses              enable row level security;
alter table public.user_courses         enable row level security;
alter table public.friendships          enable row level security;
alter table public.blocks               enable row level security;
alter table public.buildings            enable row level security;
alter table public.lock_in_sessions     enable row level security;
alter table public.session_invites      enable row level security;
alter table public.reports              enable row level security;

-- Public reference data. Domains are readable before sign-in so the app can
-- show "use your @uottawa.ca email" — the real check is the auth hook.
create policy "schools readable" on public.schools
  for select to anon, authenticated using (true);
create policy "domains readable" on public.school_email_domains
  for select to anon, authenticated using (true);
create policy "config readable" on public.app_config
  for select to anon, authenticated using (true);
-- age_blocked_emails: no policies → no client access at all.

-- profiles ------------------------------------------------------------------
create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "read visible profiles" on public.profiles
  for select to authenticated using (public.can_see_user((select auth.uid()), id));
create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) and age_blocked_at is null)
  with check (id = (select auth.uid()));
-- Column-level: clients may only change these columns.
revoke update on public.profiles from anon, authenticated;
grant update (display_name, program, year, photo_path, avatar) on public.profiles to authenticated;
revoke insert, delete on public.profiles from anon, authenticated;

-- profile_private: owner can read. Writes go through submit_date_of_birth().
create policy "read own private" on public.profile_private
  for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.profile_private from anon, authenticated;

-- courses -------------------------------------------------------------------
create policy "read school courses" on public.courses
  for select to authenticated using (school_id = public.current_school_id());
revoke insert, update, delete on public.courses from anon, authenticated; -- via add_my_course()

-- user_courses ----------------------------------------------------------------
create policy "read own courses" on public.user_courses
  for select to authenticated using (user_id = (select auth.uid()));
create policy "read visible users' courses" on public.user_courses
  for select to authenticated using (public.can_see_user((select auth.uid()), user_id));
create policy "remove own course" on public.user_courses
  for delete to authenticated using (user_id = (select auth.uid()));
revoke insert, update on public.user_courses from anon, authenticated; -- via add_my_course()

-- friendships -----------------------------------------------------------------
create policy "parties read friendship" on public.friendships
  for select to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));
create policy "parties delete friendship" on public.friendships
  for delete to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));
revoke insert, update on public.friendships from anon, authenticated; -- via RPCs

-- blocks ----------------------------------------------------------------------
create policy "read own blocks" on public.blocks
  for select to authenticated using (blocker_id = (select auth.uid()));
create policy "create own block" on public.blocks
  for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy "remove own block" on public.blocks
  for delete to authenticated using (blocker_id = (select auth.uid()));
revoke update on public.blocks from anon, authenticated;

-- buildings -------------------------------------------------------------------
create policy "read school buildings" on public.buildings
  for select to authenticated using (school_id = public.current_school_id());
revoke insert, update, delete on public.buildings from anon, authenticated;

-- lock_in_sessions ------------------------------------------------------------
create policy "read own sessions" on public.lock_in_sessions
  for select to authenticated using (user_id = (select auth.uid()));
-- Others: only live (or ended in the last 10 minutes, so Realtime can deliver
-- the "ended" UPDATE), never private, never across a block, and only friends
-- or people enrolled in the session's course for "classmates".
create policy "read visible live sessions" on public.lock_in_sessions
  for select to authenticated using (
    visibility <> 'private'
    and coalesce(ended_at, expires_at) > now() - interval '10 minutes'
    and public.can_see_user((select auth.uid()), user_id)
    and (
      public.are_friends((select auth.uid()), user_id)
      or (visibility = 'classmates' and public.is_enrolled((select auth.uid()), course_id))
    )
  );
revoke insert, update, delete on public.lock_in_sessions from anon, authenticated; -- via RPCs

-- session_invites -------------------------------------------------------------
create policy "parties read invites" on public.session_invites
  for select to authenticated using (
    (select auth.uid()) in (from_user, to_user)
    and not public.is_blocked_either_way(from_user, to_user)
  );
revoke insert, update, delete on public.session_invites from anon, authenticated; -- via RPCs

-- reports ---------------------------------------------------------------------
create policy "file a report" on public.reports
  for insert to authenticated with check (
    reporter_id = (select auth.uid()) and status = 'open'
  );
create policy "read own reports" on public.reports
  for select to authenticated using (reporter_id = (select auth.uid()));
revoke update, delete on public.reports from anon, authenticated;
revoke insert on public.reports from anon, authenticated;
grant insert (reporter_id, reported_id, reason, details, session_id) on public.reports to authenticated;
