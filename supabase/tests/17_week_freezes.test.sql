-- SP9 (replaces SP2's daily freezes): freeze a missed WEEK, Studdle+ only, 1 per month.
begin;
select no_plan();
-- Paid mode (the beta runs with plus_free_for_all = true; see 19_plus_free_for_all).
update public.app_config set value = 'false'::jsonb where key = 'plus_free_for_all';
select tests.create_user(h) from unnest(array['ana','bob']) h;

create function pg_temp.cw() returns date language sql as $$
  select date_trunc('week', now() at time zone 'America/Toronto')::date $$;
grant execute on function pg_temp.cw() to authenticated;
create function pg_temp.study(p_user text, w int, m int) returns void language sql as $$
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at, ended_at)
  select tests.uid(p_user), (select id from public.buildings where short_name = 'MRT'), '1', 'friends', 240,
         st, st + interval '4 hours', st + make_interval(mins => m)
  from (select ((pg_temp.cw() - 7 * w) + time '12:00') at time zone 'America/Toronto' as st) x $$;

-- ana and bob: 1 h goal since 3 weeks ago; met 3 and 2 weeks ago, missed last week.
insert into public.weekly_goals (user_id, week_start, minutes)
  select tests.uid(u), pg_temp.cw() - 21, 60 from unnest(array['ana','bob']) u;
select pg_temp.study(u, 3, 60), pg_temp.study(u, 2, 60) from unnest(array['ana','bob']) u;

-- free (paid mode): no freezes
select tests.as_user('ana');
select is((select current_streak_weeks from public.get_my_stats()), 0, 'missed last week: streak gone');
select ok(not (select (public.get_my_week_goal() ->> 'can_freeze_last_week')::boolean), 'free: no freeze offered');
select throws_ok($$ select public.freeze_last_week() $$, '42501', 'not_plus', 'free users cannot freeze');
select throws_like($$ insert into public.week_freezes (user_id, week_start) values (auth.uid(), pg_temp.cw() - 7) $$,
  '%permission denied%', 'nobody writes freezes directly');

-- Plus
select tests.as_service();
insert into public.plus_entitlements (user_id, expires_at) values (tests.uid('ana'), now() + interval '30 days');
select tests.as_user('ana');
select ok((select (public.get_my_week_goal() ->> 'can_freeze_last_week')::boolean), 'Plus: freeze offered');
select is(public.freeze_last_week(), pg_temp.cw() - 7, 'last week frozen');
select is((select current_streak_weeks from public.get_my_stats()), 3, 'streak saved (the frozen week counts)');
select throws_ok($$ select public.freeze_last_week() $$, 'no_freezes_left', 'one freeze per month');
select ok(not (select (public.get_my_week_goal() ->> 'can_freeze_last_week')::boolean), 'no longer offered');

-- only your own
select tests.as_user('bob');
select is((select count(*)::int from public.week_freezes), 0, 'bob cannot see ana''s freezes');

-- nothing to save: no goal last week
select tests.as_service();
insert into public.plus_entitlements (user_id, expires_at) values (tests.uid('bob'), now() + interval '30 days');
insert into public.weekly_goals (user_id, week_start, minutes) values (tests.uid('bob'), pg_temp.cw() - 7, null);
select tests.as_user('bob');
select throws_ok($$ select public.freeze_last_week() $$, 'nothing_to_save', 'a week with no goal cannot be frozen');

-- Plus ends: the freeze stays
select tests.as_service();
delete from public.plus_entitlements where user_id = tests.uid('ana');
select tests.as_user('ana');
select is((select current_streak_weeks from public.get_my_stats()), 3, 'a used freeze stays when Plus ends');

select * from finish();
rollback;
