-- =============================================================================
-- B4 — Lock-in stats + streaks
--
-- Rules (keep in sync with ISSUES.md → B4):
-- * Days are calendar days in the user's SCHOOL timezone.
-- * A session's length = least(coalesce(ended_at, now()), expires_at) - started_at,
--   so a running session counts up to now and nothing ever counts past 4 h.
-- * A session counts toward the day it STARTED (sessions are ≤ 4 h).
-- * A day counts for streaks if its sessions total ≥ 5 minutes
--   (so tapping Lock In + End doesn't keep a streak alive).
-- * Current streak = consecutive streak days ending today, or ending yesterday
--   (still alive until the end of today).
-- * Week = Monday 00:00 → now, school timezone.
-- =============================================================================

create function public.get_user_stats(p_user_id uuid)
returns table (
  total_minutes int,
  sessions_count int,
  current_streak_days int,
  longest_streak_days int,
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
  if not public.can_see_user(v_viewer, p_user_id) then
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

-- Convenience for "my stats".
create function public.get_my_stats()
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
language sql stable security definer set search_path = ''
as $$ select * from public.get_user_stats(auth.uid()) $$;

revoke execute on function public.get_user_stats(uuid), public.get_my_stats() from public, anon;
grant execute on function public.get_user_stats(uuid), public.get_my_stats() to authenticated;
