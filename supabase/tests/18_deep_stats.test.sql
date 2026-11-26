-- SP1: deeper stats + weekly goal (Studdle+). Only for yourself, Plus only.
begin;
select no_plan();
-- Paid mode (the beta runs with plus_free_for_all = true; see 19_plus_free_for_all).
update public.app_config set value = 'false'::jsonb where key = 'plus_free_for_all';
select tests.create_user(h) from unnest(array['ana','bob']) h;
insert into public.friendships (requester_id, addressee_id, status)
  values (tests.uid('ana'), tests.uid('bob'), 'accepted');
insert into public.courses (school_id, code, display_code)
  values ('00000000-0000-4000-8000-000000000001', 'SEG3102', 'SEG 3102'),
         ('00000000-0000-4000-8000-000000000001', 'CSI2110', 'CSI 2110');

-- A finished session for ana: `m` minutes, `k` days ago at `hh`:00 (school time), course code or null.
create function pg_temp.past(k int, hh int, m int, p_course text, p_building text default 'MRT')
returns void language sql as $$
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, course_id, started_at, expires_at, ended_at)
  select tests.uid('ana'), (select id from public.buildings where short_name = p_building), '1', 'private', 240,
         (select id from public.courses where code = p_course), st, st + interval '4 hours', st + make_interval(mins => m)
  from (select (((now() at time zone 'America/Toronto')::date - k) + make_time(hh, 0, 0)) at time zone 'America/Toronto' as st) x $$;

select pg_temp.past(0, 0, 30, 'SEG3102');           -- today 00:00 (so it's in this week and month)
select pg_temp.past(1, 14, 90, 'SEG3102', 'STEM');
select pg_temp.past(2, 14, 60, 'CSI2110');
select pg_temp.past(40, 9, 45, null);                -- a month or two ago, no course
select pg_temp.past(500, 9, 120, 'CSI2110');         -- older than 12 months: not in `months`

-- free: no deeper stats, no goal ----------------------------------------------------------
select tests.as_user('ana');
select throws_ok($$ select public.get_my_deep_stats() $$, '42501', 'not_plus', 'free users get no deeper stats');
select throws_ok($$ select public.set_weekly_goal(600) $$, '42501', 'not_plus', 'free users cannot set a goal');
select throws_ok($$ insert into public.study_goals (user_id, weekly_minutes) values (auth.uid(), 600) $$,
  '42501', null, 'nobody writes goals directly');
set local role anon;
select throws_ok($$ select public.get_my_deep_stats() $$, '42501', null, 'signed out: nothing');
select tests.as_service();

-- Plus ---------------------------------------------------------------------------------------
insert into public.plus_entitlements (user_id, expires_at) values (tests.uid('ana'), now() + interval '30 days');
select tests.as_user('ana');
create temp table d on commit drop as select public.get_my_deep_stats() as j;
select is(jsonb_array_length((select j -> 'months' from d)), 12, '12 months, zeros included');
select is((select (j -> 'months' -> 11 ->> 'month') from d),
  to_char((now() at time zone 'America/Toronto')::date, 'YYYY-MM'), 'last month in the list is this month');
select is((select sum((m ->> 'minutes')::int)::int from d, jsonb_array_elements(j -> 'months') m),
  225, 'months add up to the last year only (the 500-day-old session is left out)');
select is((select j -> 'courses' from d),
  '[{"code":"CSI 2110","minutes":180},{"code":"SEG 3102","minutes":120}]'::jsonb,
  'time per course, most first, all time (no-course sessions left out)');
select is((select (j -> 'hours' -> 14 ->> 'minutes')::int from d), 150, 'by start hour: 14:00 = 150 min');
select is(jsonb_array_length((select j -> 'hours' from d)), 24, '24 hours');
select is((select j -> 'buildings' -> 0 ->> 'name' from d), 'Morisset Library', 'top building first');
select is((select (j -> 'buildings' -> 0 ->> 'minutes')::int from d), 255, 'Morisset minutes');
select ok((select j -> 'buildings' -> 0 ? 'name_fr' from d), 'buildings carry the French name');
select ok((select (j ->> 'week_minutes')::int >= 30 from d), 'this week includes today''s session');
select is((select j -> 'weekly_goal_minutes' from d), 'null'::jsonb, 'no goal yet');

-- weekly goal -----------------------------------------------------------------------------------
select lives_ok($$ select public.set_weekly_goal(600) $$, 'set a 10 h goal');
select is((select (public.get_my_deep_stats() ->> 'weekly_goal_minutes')::int), 600, 'goal is returned');
select throws_ok($$ select public.set_weekly_goal(30) $$, '23514', null, 'goal must be at least 1 h');
select throws_ok($$ select public.set_weekly_goal(5000) $$, '23514', null, 'goal at most 80 h');
select lives_ok($$ select public.set_weekly_goal(null) $$, 'clear the goal');
select is((select public.get_my_deep_stats() -> 'weekly_goal_minutes'), 'null'::jsonb, 'goal cleared');
select public.set_weekly_goal(900);

-- only ever your own ----------------------------------------------------------------------------
select tests.as_user('bob');
select is((select count(*)::int from public.study_goals), 0, 'a friend cannot read my goal');
select throws_ok($$ select public.get_my_deep_stats() $$, '42501', 'not_plus', 'bob (free) gets nothing, and never ana''s');
select tests.as_service();
insert into public.plus_entitlements (user_id, expires_at) values (tests.uid('bob'), now() + interval '30 days');
select tests.as_user('bob');
select is((select public.get_my_deep_stats() -> 'courses'), '[]'::jsonb, 'bob with Plus sees only his own (empty) stats');
select tests.as_service();

-- Plus ends; account deletion -------------------------------------------------------------------
delete from public.plus_entitlements where user_id = tests.uid('ana');
select tests.as_user('ana');
select throws_ok($$ select public.get_my_deep_stats() $$, '42501', 'not_plus', 'Plus ended: deeper stats hidden again');
select tests.as_service();
delete from auth.users where id = tests.uid('ana');
select is((select count(*)::int from public.study_goals where user_id not in (select id from public.profiles)), 0,
  'deleting the account removes the goal');

select * from finish();
rollback;
