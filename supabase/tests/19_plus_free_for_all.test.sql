-- Beta: app_config plus_free_for_all = true makes every Plus feature free for everyone.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob']) h;

select is((select value from public.app_config where key = 'plus_free_for_all'), 'true'::jsonb,
  'the beta ships with Plus free for all');
select ok(public.has_plus(tests.uid('ana')), 'has_plus: true for a user with no purchase');
select ok(not public.has_plus(null), 'has_plus: never for nobody');

create function pg_temp.past(k int, m int) returns void language sql as $$
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at, ended_at)
  select tests.uid('ana'), (select id from public.buildings where short_name = 'MRT'), '1', 'friends', 240, st, st + interval '4 hours', st + make_interval(mins => m)
  from (select (((now() at time zone 'America/Toronto')::date - k) + time '12:00') at time zone 'America/Toronto' as st) x $$;
select pg_temp.past(2, 60), pg_temp.past(3, 60);

select tests.as_user('ana');
select is((select is_plus from public.get_my_plus()), true, 'get_my_plus says Plus (free)');
select is(public.freeze_yesterday(), (now() at time zone 'America/Toronto')::date - 1, 'free user can freeze a streak');
select is((select current_streak_days from public.get_my_stats()), 3, 'streak saved');
select lives_ok($$ select public.set_weekly_goal(600) $$, 'free user can set a weekly goal');
select is((select (public.get_my_deep_stats() ->> 'weekly_goal_minutes')::int), 600, 'free user gets deeper stats');
select throws_ok($$ insert into public.plus_entitlements (user_id) values (auth.uid()) $$, '42501', null,
  'still nobody writes entitlements');
update public.app_config set value = 'false'::jsonb where key = 'plus_free_for_all';
select is((select is_plus from public.get_my_plus()), true, 'users cannot flip the switch (their update changes nothing)');
select tests.as_user('bob');
select is((select count(*)::int from public.study_goals), 0, 'free for all, still only your own data');
select tests.as_service();

-- switch off → back to paid mode
update public.app_config set value = 'false'::jsonb where key = 'plus_free_for_all';
select ok(not public.has_plus(tests.uid('ana')), 'switch off: no purchase = no Plus');
select tests.as_user('ana');
select throws_ok($$ select public.get_my_deep_stats() $$, '42501', 'not_plus', 'switch off: deeper stats are Plus again');

select * from finish();
rollback;
