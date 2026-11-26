-- =============================================================================
-- SP1 — Deeper stats + weekly goal (Studdle+) (RoheenG, 2026-11-26)
--
-- Free stats (today, week, streak: get_my_stats) are unchanged. Studdle+ adds, for
-- the signed-in user ONLY (never anyone else's): last 12 months, time per course,
-- best start hours, top buildings, and a weekly goal with progress.
-- * Same minute rules as B4 (a session counts for the day/month/hour it STARTED,
--   up to its end or expiry, school timezone). "Just me" sessions count: they're yours.
-- * Plus only, checked with has_plus() (SP7). The goal is kept if Plus ends but only
--   shown/changed with Plus.
-- Tests: supabase/tests/18_deep_stats.test.sql
-- =============================================================================
create table public.study_goals (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  weekly_minutes int not null check (weekly_minutes between 60 and 4800),  -- 1 h … 80 h
  updated_at timestamptz not null default now()
);
alter table public.study_goals enable row level security;
create policy "read own goal" on public.study_goals
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.study_goals from anon;
revoke insert, update, delete on public.study_goals from authenticated;
create trigger study_goals_touch_updated_at before update on public.study_goals
  for each row execute function public.touch_updated_at();

-- Set (minutes, 60–4800) or clear (null) my weekly goal. Plus only.
create function public.set_weekly_goal(p_minutes int)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.has_plus(v_me) then raise exception 'not_plus' using errcode = '42501'; end if;
  if p_minutes is null then
    delete from public.study_goals where user_id = v_me;
  else
    insert into public.study_goals (user_id, weekly_minutes) values (v_me, p_minutes)
    on conflict (user_id) do update set weekly_minutes = excluded.weekly_minutes;
  end if;
end $$;
revoke execute on function public.set_weekly_goal(int) from public, anon;
grant execute on function public.set_weekly_goal(int) to authenticated;

-- My deeper stats as one JSON object (Plus only):
-- { months: [{month:'YYYY-MM', minutes}] (12, oldest first, zeros included),
--   courses: [{code, minutes}] (most first, max 8), hours: [{hour 0–23, minutes}] (24),
--   buildings: [{name, name_fr, minutes}] (most first, max 5),
--   week_minutes, weekly_goal_minutes (null = none) }
create function public.get_my_deep_stats()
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
  select s.timezone into v_tz from public.profiles p join public.schools s on s.id = p.school_id where p.id = v_me;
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
    'weekly_goal_minutes', (select weekly_minutes from public.study_goals where user_id = v_me)
  ) into v_result;
  return v_result;
end $$;
revoke execute on function public.get_my_deep_stats() from public, anon;
grant execute on function public.get_my_deep_stats() to authenticated;
