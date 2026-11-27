-- =============================================================================
-- SP9 — Weekly goal streak (Younes-SEG + RoheenG, 2026-11-27)
--
-- The daily streak (B4) and daily freezes (SP2) are replaced by a WEEKLY streak:
-- you set your own goal ("4 h this week"), split it however you like, and the streak
-- goes up for every week you reach it. Miss your goal (or have none) and it ends.
-- Free for everyone (it's what brings people back); extra freezes stay Studdle+.
--
-- Rules (keep in sync with ISSUES.md → SP9):
-- * Weeks run Monday 00:00 → Sunday 24:00 in the SCHOOL timezone. Minutes follow B4
--   (a session counts for the day it STARTED, up to its end/expiry; running ones up to now).
-- * Goal = 1 h … 80 h, or none. Goals are kept per week (`weekly_goals`, a row means
--   "from this Monday on"), so the goal of week W = the latest row with week_start <= W.
-- * A goal change starts NEXT Monday (no lowering it on Sunday night to save the streak).
--   Exceptions, where it applies right away:
--     - you had no goal this week AND last week (starting fresh);
--     - you set this week's goal less than 1 hour ago (fixing a typo).
--   So clearing a goal (from next week) ends the streak: a week with no goal never counts.
-- * A week counts when it has a goal and its minutes reach it, or when it was frozen.
-- * Current streak = consecutive counting weeks ending this week, or ending LAST week
--   (this week is still in progress). Friends see only the streak, never goal or hours.
-- * Freeze (Studdle+): during this week you can freeze LAST week if it had a goal you
--   missed and the week before it counts (there is a streak to save). 1 per month
--   (month of the frozen week's Monday).
-- Tests: supabase/tests/03_lockin_stats, 17_week_freezes, 20_weekly_goal_streak.
-- =============================================================================

-- Old daily streak pieces (SP2, SP1's single goal) ----------------------------------------
drop function public.get_my_stats();
drop function public.get_user_stats(uuid);
drop function public.freeze_yesterday();
drop function public.get_my_streak_freezes();
drop function public.is_streak_day(uuid, date, text);
drop function public.streak_freezes_per_month();
drop function public.set_weekly_goal(int);
drop table public.streak_freezes;

-- Goals per week ------------------------------------------------------------------------------
create table public.weekly_goals (
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),  -- a Monday
  minutes int check (minutes between 60 and 4800),                       -- null = no goal from then on
  created_at timestamptz not null default now(),
  primary key (user_id, week_start)
);
alter table public.weekly_goals enable row level security;
create policy "read own weekly goals" on public.weekly_goals
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.weekly_goals from anon;
revoke insert, update, delete on public.weekly_goals from authenticated;

-- SP1's goals carry over, starting this week.
insert into public.weekly_goals (user_id, week_start, minutes)
select g.user_id, date_trunc('week', now() at time zone s.timezone)::date, g.weekly_minutes
from public.study_goals g
join public.profiles p on p.id = g.user_id
join public.schools s on s.id = p.school_id;
drop table public.study_goals;

create table public.week_freezes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  created_at timestamptz not null default now(),
  primary key (user_id, week_start)
);
alter table public.week_freezes enable row level security;
create policy "read own week freezes" on public.week_freezes
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.week_freezes from anon;
revoke insert, update, delete on public.week_freezes from authenticated;

create function public.week_freezes_per_month()
returns int language sql immutable set search_path = '' as $$ select 1 $$;

-- Helpers (server only) ---------------------------------------------------------------------
create function public.school_tz(p_uid uuid)
returns text language sql stable security definer set search_path = ''
as $$ select s.timezone from public.profiles p join public.schools s on s.id = p.school_id where p.id = p_uid $$;

-- Monday of the current week in the user's school timezone.
create function public.current_week_start(p_uid uuid)
returns date language sql stable security definer set search_path = ''
as $$ select date_trunc('week', now() at time zone public.school_tz(p_uid))::date $$;

create function public.goal_for_week(p_uid uuid, p_week date)
returns int language sql stable security definer set search_path = ''
as $$
  select g.minutes from public.weekly_goals g
  where g.user_id = p_uid and g.week_start <= p_week
  order by g.week_start desc limit 1
$$;

create function public.minutes_in_week(p_uid uuid, p_week date)
returns int language sql stable security definer set search_path = ''
as $$
  select coalesce(floor(sum(greatest(0, extract(epoch from
           (least(coalesce(s.ended_at, now()), s.expires_at) - s.started_at)) / 60.0)))::int, 0)
  from public.lock_in_sessions s
  where s.user_id = p_uid
    and date_trunc('week', s.started_at at time zone public.school_tz(p_uid))::date = p_week
$$;

create function public.week_counts(p_uid uuid, p_week date)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.week_freezes f where f.user_id = p_uid and f.week_start = p_week)
    or coalesce(public.minutes_in_week(p_uid, p_week) >= public.goal_for_week(p_uid, p_week), false)
$$;

create function public.weekly_streak(p_uid uuid)
returns table (current_weeks int, longest_weeks int)
language sql stable security definer set search_path = ''
as $$
  with this_week as (select public.current_week_start(p_uid) as w),
  weeks as (
    select g::date as week
    from this_week, generate_series(
      (select min(week_start) from public.weekly_goals where user_id = p_uid), this_week.w, interval '1 week') g
  ),
  ok as (
    select week, week - (row_number() over (order by week))::int * 7 as island
    from weeks where public.week_counts(p_uid, week)
  ),
  islands as (select max(week) as last_week, count(*)::int as len from ok group by island)
  select
    coalesce((select len from islands, this_week where last_week >= this_week.w - 7
              order by last_week desc limit 1), 0),
    coalesce((select max(len) from islands), 0)
$$;

revoke execute on function public.school_tz(uuid), public.current_week_start(uuid),
  public.goal_for_week(uuid, date), public.minutes_in_week(uuid, date), public.week_counts(uuid, date),
  public.weekly_streak(uuid)
  from public, anon, authenticated;

-- Set (minutes 60–4800) or clear (null) my goal. Returns the Monday it takes effect.
-- Errors: invalid_goal.
create function public.set_weekly_goal(p_minutes int)
returns date language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_week date;
  v_row public.weekly_goals;
  v_start date;
begin
  if v_me is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if p_minutes is not null and (p_minutes < 60 or p_minutes > 4800) then
    raise exception 'invalid_goal' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('weekly_goal:' || v_me::text));
  v_week := public.current_week_start(v_me);
  select * into v_row from public.weekly_goals
  where user_id = v_me and week_start <= v_week order by week_start desc limit 1;

  if (public.goal_for_week(v_me, v_week) is null and public.goal_for_week(v_me, v_week - 7) is null)
     or (v_row.week_start = v_week and v_row.created_at > now() - interval '1 hour'
         and v_row.created_at >= (v_week::timestamp at time zone public.school_tz(v_me))) then
    v_start := v_week;  -- starting fresh, or fixing a goal set less than an hour ago
  else
    v_start := v_week + 7;
  end if;

  delete from public.weekly_goals where user_id = v_me and week_start > v_start;
  if v_start > v_week and p_minutes is not distinct from public.goal_for_week(v_me, v_week) then
    delete from public.weekly_goals where user_id = v_me and week_start = v_start;  -- no change after all
  elsif p_minutes is null and v_start = v_week and public.goal_for_week(v_me, v_week - 7) is null then
    delete from public.weekly_goals where user_id = v_me and week_start = v_week;
  else
    insert into public.weekly_goals as g (user_id, week_start, minutes) values (v_me, v_start, p_minutes)
    on conflict (user_id, week_start) do update set minutes = excluded.minutes;  -- created_at kept
  end if;
  return v_start;
end $$;
revoke execute on function public.set_weekly_goal(int) from public, anon;
grant execute on function public.set_weekly_goal(int) to authenticated;

-- Everything the goal card needs, for me only:
-- { week_start, days_left (incl. today), week_minutes, goal_minutes, next_goal_minutes,
--   goal_changes_next_week, current_streak_weeks, longest_streak_weeks, week_done,
--   is_plus, freezes_left_this_month, can_freeze_last_week }
create function public.get_my_week_goal()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_week date;
  v_today date;
  v_goal int;
  v_next int;
  v_minutes int;
  v_plus boolean;
  v_streak record;
begin
  if v_me is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  v_week := public.current_week_start(v_me);
  v_today := (now() at time zone public.school_tz(v_me))::date;
  v_goal := public.goal_for_week(v_me, v_week);
  v_next := public.goal_for_week(v_me, v_week + 7);
  v_minutes := public.minutes_in_week(v_me, v_week);
  v_plus := public.has_plus(v_me);
  select * into v_streak from public.weekly_streak(v_me);
  return jsonb_build_object(
    'week_start', v_week,
    'days_left', v_week + 7 - v_today,
    'week_minutes', v_minutes,
    'goal_minutes', v_goal,
    'next_goal_minutes', v_next,
    'goal_changes_next_week', v_next is distinct from v_goal,
    'current_streak_weeks', v_streak.current_weeks,
    'longest_streak_weeks', v_streak.longest_weeks,
    'week_done', public.week_counts(v_me, v_week),
    'is_plus', v_plus,
    'freezes_left_this_month', greatest(0, public.week_freezes_per_month() - (
      select count(*)::int from public.week_freezes
      where user_id = v_me and date_trunc('month', week_start) = date_trunc('month', v_today))),
    'can_freeze_last_week', v_plus
      and (select count(*) from public.week_freezes f where f.user_id = v_me
           and date_trunc('month', f.week_start) = date_trunc('month', v_week - 7)) < public.week_freezes_per_month()
      and public.goal_for_week(v_me, v_week - 7) is not null
      and not public.week_counts(v_me, v_week - 7)
      and public.week_counts(v_me, v_week - 14)
  );
end $$;
revoke execute on function public.get_my_week_goal() from public, anon;
grant execute on function public.get_my_week_goal() to authenticated;

-- Freeze last week (Studdle+). Errors: not_plus · no_freezes_left · nothing_to_save.
create function public.freeze_last_week()
returns date language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_week date;
begin
  if v_me is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.has_plus(v_me) then raise exception 'not_plus' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('week_freeze:' || v_me::text));
  v_week := public.current_week_start(v_me) - 7;
  if (select count(*) from public.week_freezes where user_id = v_me
      and date_trunc('month', week_start) = date_trunc('month', v_week)) >= public.week_freezes_per_month() then
    raise exception 'no_freezes_left' using errcode = 'P0001';
  end if;
  if public.goal_for_week(v_me, v_week) is null or public.week_counts(v_me, v_week)
     or not public.week_counts(v_me, v_week - 7) then
    raise exception 'nothing_to_save' using errcode = 'P0001';
  end if;
  insert into public.week_freezes (user_id, week_start) values (v_me, v_week);
  return v_week;
end $$;
revoke execute on function public.freeze_last_week() from public, anon;
grant execute on function public.freeze_last_week() to authenticated;

-- Stats (B4 + S2 visibility): streak is now in weeks --------------------------------------------
create function public.get_user_stats(p_user_id uuid)
returns table (
  total_minutes int,
  sessions_count int,
  current_streak_weeks int,
  longest_streak_weeks int,
  week_minutes int,
  last_7_days_minutes int[],  -- index 1 = 6 days ago … index 7 = today
  member_since timestamptz,
  today date                  -- "today" in the school timezone (label the chart with this)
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
  v_tz := public.school_tz(p_user_id);
  v_today := (now() at time zone v_tz)::date;

  return query
  with sessions as (
    select
      (s.started_at at time zone v_tz)::date as day,
      greatest(0, extract(epoch from (least(coalesce(s.ended_at, now()), s.expires_at) - s.started_at)) / 60.0) as minutes
    from public.lock_in_sessions s
    where s.user_id = p_user_id
  ),
  per_day as (select day, sum(minutes) as minutes from sessions group by day)
  select
    coalesce((select floor(sum(minutes))::int from sessions), 0),
    (select count(*)::int from sessions where minutes > 0),
    ws.current_weeks,
    ws.longest_weeks,
    coalesce((select floor(sum(minutes))::int from per_day
              where day >= date_trunc('week', v_today::timestamp)::date), 0),
    (select array_agg(coalesce(floor(pd.minutes)::int, 0) order by g.day)
       from generate_series(v_today - 6, v_today, interval '1 day') as g(day)
       left join per_day pd on pd.day = g.day::date),
    (select p.created_at from public.profiles p where p.id = p_user_id),
    v_today
  from public.weekly_streak(p_user_id) ws;
end $$;

create function public.get_my_stats()
returns table (
  total_minutes int,
  sessions_count int,
  current_streak_weeks int,
  longest_streak_weeks int,
  week_minutes int,
  last_7_days_minutes int[],
  member_since timestamptz,
  today date
)
language sql stable security definer set search_path = ''
as $$ select * from public.get_user_stats(auth.uid()) $$;

revoke execute on function public.get_user_stats(uuid), public.get_my_stats() from public, anon;
grant execute on function public.get_user_stats(uuid), public.get_my_stats() to authenticated;

-- SP1 deeper stats: the goal now comes from weekly_goals (this week's goal).
create or replace function public.get_my_deep_stats()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_tz text;
  v_today date;
  v_result jsonb;
begin
  if v_me is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.has_plus(v_me) then raise exception 'not_plus' using errcode = '42501'; end if;
  v_tz := public.school_tz(v_me);
  v_today := (now() at time zone v_tz)::date;

  with sessions as (
    select
      (s.started_at at time zone v_tz) as local_start,
      s.course_id,
      s.building_id,
      greatest(0, extract(epoch from (least(coalesce(s.ended_at, now()), s.expires_at) - s.started_at)) / 60.0) as minutes
    from public.lock_in_sessions s
    where s.user_id = v_me
  )
  select jsonb_build_object(
    'months', (
      select jsonb_agg(jsonb_build_object('month', to_char(m, 'YYYY-MM'),
               'minutes', coalesce((select floor(sum(minutes))::int from sessions
                                    where date_trunc('month', local_start) = m), 0)) order by m)
      from generate_series(date_trunc('month', v_today::timestamp) - interval '11 months',
                           date_trunc('month', v_today::timestamp), interval '1 month') m),
    'courses', coalesce((
      select jsonb_agg(jsonb_build_object('code', code, 'minutes', minutes) order by minutes desc, code)
      from (select c.display_code as code, floor(sum(x.minutes))::int as minutes
            from sessions x join public.courses c on c.id = x.course_id
            group by c.display_code order by 2 desc, 1 limit 8) t
      where minutes > 0), '[]'::jsonb),
    'hours', (
      select jsonb_agg(jsonb_build_object('hour', h,
               'minutes', coalesce((select floor(sum(minutes))::int from sessions
                                    where extract(hour from local_start) = h), 0)) order by h)
      from generate_series(0, 23) h),
    'buildings', coalesce((
      select jsonb_agg(jsonb_build_object('name', name, 'name_fr', name_fr, 'minutes', minutes) order by minutes desc, name)
      from (select b.name, b.name_fr, floor(sum(x.minutes))::int as minutes
            from sessions x join public.buildings b on b.id = x.building_id
            group by b.name, b.name_fr order by 3 desc, 1 limit 5) t
      where minutes > 0), '[]'::jsonb),
    'week_minutes', coalesce((select floor(sum(minutes))::int from sessions
                              where local_start::date >= date_trunc('week', v_today::timestamp)::date), 0),
    'weekly_goal_minutes', public.goal_for_week(v_me, date_trunc('week', v_today::timestamp)::date)
  ) into v_result;
  return v_result;
end $$;
