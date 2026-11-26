-- =============================================================================
-- SP2 — Streak freezes (Studdle+) (RoheenG, 2026-11-26)
--
-- A Plus member who missed YESTERDAY can freeze it so their streak survives:
-- * only yesterday (school timezone): no back-filling older days, nothing in the future;
-- * only if there is a streak to save (the day before yesterday counts) and yesterday
--   doesn't already count;
-- * at most config `streak_freezes_per_month` (2) per calendar month;
-- * Plus only, checked here with has_plus() (SP7). A freeze already used stays if
--   Plus ends (it was earned).
-- A frozen day counts as a streak day in get_user_stats() but adds no minutes.
-- Tests: supabase/tests/17_streak_freezes.test.sql
-- =============================================================================
create table public.streak_freezes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.streak_freezes enable row level security;
create policy "read own freezes" on public.streak_freezes
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.streak_freezes from anon;
revoke insert, update, delete on public.streak_freezes from authenticated;

create function public.streak_freezes_per_month()
returns int language sql immutable set search_path = '' as $$ select 2 $$;

-- Which day counts as "a streak day" for p_uid, without freezes or with them.
create function public.is_streak_day(p_uid uuid, p_day date, p_tz text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.streak_freezes where user_id = p_uid and day = p_day)
    or coalesce((
      select sum(greatest(0, extract(epoch from (least(coalesce(s.ended_at, now()), s.expires_at) - s.started_at)) / 60.0))
      from public.lock_in_sessions s
      where s.user_id = p_uid and (s.started_at at time zone p_tz)::date = p_day
    ), 0) >= 5
$$;
revoke execute on function public.is_streak_day(uuid, date, text) from public, anon, authenticated;

-- My freeze status for the Me tab / stats screen.
create function public.get_my_streak_freezes()
returns table (is_plus boolean, used_this_month int, left_this_month int, can_freeze_yesterday boolean)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_tz text;
  v_today date;
  v_used int;
  v_plus boolean;
begin
  if v_me is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  select s.timezone into v_tz from public.profiles p join public.schools s on s.id = p.school_id where p.id = v_me;
  v_today := (now() at time zone v_tz)::date;
  v_plus := public.has_plus(v_me);
  select count(*)::int into v_used from public.streak_freezes
  where user_id = v_me and day >= date_trunc('month', v_today::timestamp)::date;
  return query select
    v_plus,
    v_used,
    greatest(0, public.streak_freezes_per_month() - v_used),
    v_plus
      and (select count(*) from public.streak_freezes f where f.user_id = v_me
           and date_trunc('month', f.day::timestamp) = date_trunc('month', (v_today - 1)::timestamp))
          < public.streak_freezes_per_month()
      and not public.is_streak_day(v_me, v_today - 1, v_tz)
      and public.is_streak_day(v_me, v_today - 2, v_tz);
end $$;
revoke execute on function public.get_my_streak_freezes() from public, anon;
grant execute on function public.get_my_streak_freezes() to authenticated;

-- Freeze yesterday. Errors: not_plus · no_freezes_left · nothing_to_save.
create function public.freeze_yesterday()
returns date language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_tz text;
  v_day date;
  v_used int;
begin
  if v_me is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.has_plus(v_me) then raise exception 'not_plus' using errcode = '42501'; end if;
  select s.timezone into v_tz from public.profiles p join public.schools s on s.id = p.school_id where p.id = v_me;
  v_day := (now() at time zone v_tz)::date - 1;
  -- One at a time per user, so two taps can't both pass the monthly check.
  perform pg_advisory_xact_lock(hashtext('streak_freeze:' || v_me::text));
  select count(*)::int into v_used from public.streak_freezes
  -- The limit is per month of the FROZEN day (freezing Nov 30 on Dec 1 uses a November freeze).
  where user_id = v_me and date_trunc('month', day::timestamp) = date_trunc('month', v_day::timestamp);
  if v_used >= public.streak_freezes_per_month() then
    raise exception 'no_freezes_left' using errcode = 'P0001';
  end if;
  if public.is_streak_day(v_me, v_day, v_tz) or not public.is_streak_day(v_me, v_day - 1, v_tz) then
    raise exception 'nothing_to_save' using errcode = 'P0001';
  end if;
  insert into public.streak_freezes (user_id, day) values (v_me, v_day);
  return v_day;
end $$;
revoke execute on function public.freeze_yesterday() from public, anon;
grant execute on function public.freeze_yesterday() to authenticated;

-- Stats: a frozen day counts toward streaks (same function as before + the freezes).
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
  -- SP2: a frozen day keeps the streak alive (adds no minutes).
  qualifying as (
    select day from per_day where minutes >= 5
    union
    select f.day from public.streak_freezes f where f.user_id = p_user_id
  ),
  streak_days as (
    select day, day - (row_number() over (order by day))::int as island
    from qualifying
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
