-- SP9: weekly goal + weekly streak (free for everyone). Rules: migration weekly_goal_streak.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cy','dee','eve','fri']) h;

-- Monday of this week (school timezone) and a helper for sessions in week `w` ago (0 = this week).
create function pg_temp.cw() returns date language sql as $$
  select date_trunc('week', now() at time zone 'America/Toronto')::date $$;
grant execute on function pg_temp.cw() to authenticated;
create function pg_temp.study(p_user text, w int, m int) returns void language sql as $$
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at, ended_at)
  select tests.uid(p_user), (select id from public.buildings where short_name = 'MRT'), '1', 'friends', 240,
         st, st + interval '4 hours', st + make_interval(mins => m)
  from (select ((pg_temp.cw() - 7 * w) + case when w = 0 then time '00:00' else time '12:00' end)
               at time zone 'America/Toronto' as st) x $$;
create function pg_temp.goal(p_user text, w int, m int) returns void language sql as $$
  insert into public.weekly_goals (user_id, week_start, minutes, created_at)
  values (tests.uid(p_user), pg_temp.cw() - 7 * w, m, now() - interval '30 days') $$;

-- Setting a goal ---------------------------------------------------------------------------------
select tests.as_user('ana');
select is((select public.get_my_week_goal() -> 'goal_minutes'), 'null'::jsonb, 'no goal yet');
select is((select (public.get_my_week_goal() ->> 'current_streak_weeks')::int), 0, 'no goal = no streak');
select is(public.set_weekly_goal(240), pg_temp.cw(), 'first goal starts this week');
select is((select (public.get_my_week_goal() ->> 'goal_minutes')::int), 240, 'goal is 4 h');
select is(public.set_weekly_goal(300), pg_temp.cw(), 'a goal set less than an hour ago can be fixed right away');
select is((select (public.get_my_week_goal() ->> 'goal_minutes')::int), 300, 'fixed to 5 h');
select throws_ok($$ select public.set_weekly_goal(30) $$, '22023', 'invalid_goal', 'goal is at least 1 h');
select throws_ok($$ select public.set_weekly_goal(5000) $$, '22023', 'invalid_goal', 'goal is at most 80 h');
select throws_like($$ insert into public.weekly_goals (user_id, week_start, minutes) values (auth.uid(), pg_temp.cw(), 60) $$,
  '%permission denied%', 'nobody writes goals directly');
select tests.as_service();
update public.weekly_goals set created_at = now() - interval '2 hours' where user_id = tests.uid('ana');
select tests.as_user('ana');
select is(public.set_weekly_goal(120), pg_temp.cw() + 7, 'after an hour, a change waits for next Monday');
select is((select (public.get_my_week_goal() ->> 'goal_minutes')::int), 300, 'this week keeps 5 h');
select is((select (public.get_my_week_goal() ->> 'next_goal_minutes')::int), 120, 'next week: 2 h');
select ok((select (public.get_my_week_goal() ->> 'goal_changes_next_week')::boolean), 'the card can say it changes Monday');
select is(public.set_weekly_goal(300), pg_temp.cw() + 7, 'setting the same goal again…');
select ok(not (select (public.get_my_week_goal() ->> 'goal_changes_next_week')::boolean), '…cancels the pending change');
select is(public.set_weekly_goal(null), pg_temp.cw() + 7, 'clearing also waits for Monday');
select is((select public.get_my_week_goal() -> 'next_goal_minutes'), 'null'::jsonb, 'no goal from next week');
select is((select (public.get_my_week_goal() ->> 'goal_minutes')::int), 300, 'still 5 h this week');
select is((select (public.get_my_week_goal() ->> 'days_left')::int),
  pg_temp.cw() + 7 - (now() at time zone 'America/Toronto')::date, 'days left in the week, today included');

-- Streaks --------------------------------------------------------------------------------------
-- bob: 2 h goal since 4 weeks ago. Weeks: 4 ✓ (120), 3 ✓ (130), 2 ✗ (60), 1 ✓ (150), this week 0.
select tests.as_service();
select pg_temp.goal('bob', 4, 120);
select pg_temp.study('bob', 4, 120), pg_temp.study('bob', 3, 130), pg_temp.study('bob', 2, 60), pg_temp.study('bob', 1, 150);
select tests.as_user('bob');
select results_eq($$ select current_streak_weeks, longest_streak_weeks from public.get_my_stats() $$,
  $$ values (1, 2) $$, 'streak alive from last week while this week is in progress; best = 2');
select ok(not (select (public.get_my_week_goal() ->> 'week_done')::boolean), 'this week not done yet');
select tests.as_service();
select pg_temp.study('bob', 0, 70), pg_temp.study('bob', 0, 50);
select tests.as_user('bob');
select ok((select (public.get_my_week_goal() ->> 'week_done')::boolean), 'split any way you like: 70 + 50 min reach 2 h');
select is((select current_streak_weeks from public.get_my_stats()), 2, 'reaching the goal this week adds a week');
select is((select (public.get_my_week_goal() ->> 'week_minutes')::int), 120, 'week minutes');

-- cy: a week with no goal never counts. Goals: 3 weeks ago 1 h, 2 weeks ago none, last week 1 h.
select tests.as_service();
select pg_temp.goal('cy', 3, 60), pg_temp.goal('cy', 2, null), pg_temp.goal('cy', 1, 60);
select pg_temp.study('cy', 3, 60), pg_temp.study('cy', 2, 60), pg_temp.study('cy', 1, 60);
select tests.as_user('cy');
select results_eq($$ select current_streak_weeks, longest_streak_weeks from public.get_my_stats() $$,
  $$ values (1, 1) $$, 'the no-goal week broke the streak');
-- A goal raised for last week has to be reached too.
select tests.as_service();
update public.weekly_goals set minutes = 120 where user_id = tests.uid('cy') and week_start = pg_temp.cw() - 7;
select tests.as_user('cy');
select is((select current_streak_weeks from public.get_my_stats()), 0, 'missed last week''s goal = streak over');

-- dee: had a goal, then none last week → starting fresh applies right away.
select tests.as_service();
select pg_temp.goal('dee', 2, 60), pg_temp.goal('dee', 1, null);
select tests.as_user('dee');
select is(public.set_weekly_goal(180), pg_temp.cw(), 'no goal this week or last: a new goal starts now');
-- eve: a goal last week, cleared from this week → a new goal waits (no "clear, then set what I did on Sunday").
select tests.as_service();
select pg_temp.goal('eve', 2, 60), pg_temp.goal('eve', 0, null);
select tests.as_user('eve');
select is(public.set_weekly_goal(60), pg_temp.cw() + 7, 'cleared last week: the new goal waits for Monday');

-- Privacy: friends see the streak, never the goal ---------------------------------------------------
select tests.as_service();
insert into public.friendships (requester_id, addressee_id, status) values (tests.uid('bob'), tests.uid('fri'), 'accepted');
select tests.as_user('fri');
select is((select current_streak_weeks from public.get_user_stats(tests.uid('bob'))), 2, 'a friend sees the streak');
select is((select count(*)::int from public.weekly_goals), 0, 'a friend never sees the goal');
select throws_ok($$ select public.freeze_last_week() $$, 'nothing_to_save', 'fri has nothing to freeze');
set local role anon;
select throws_ok($$ select public.get_my_week_goal() $$, '42501', null, 'signed out: nothing');
select throws_ok($$ select public.set_weekly_goal(60) $$, '42501', null, 'signed out: cannot set');
select tests.as_service();

-- helpers are server-only
select ok(not has_function_privilege('authenticated', 'public.weekly_streak(uuid)', 'execute'), 'weekly_streak is server-only');
select ok(not has_function_privilege('authenticated', 'public.week_counts(uuid, date)', 'execute'), 'week_counts is server-only');

-- Account deletion removes goals
delete from auth.users where id = tests.uid('bob');
select is((select count(*)::int from public.weekly_goals where user_id not in (select id from public.profiles)), 0,
  'deleting the account removes the goals');

select * from finish();
rollback;
