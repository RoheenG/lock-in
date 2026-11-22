-- Hard rule 4 (expiry, 4 h cap, UPDATE not DELETE) + lock-in RPCs (B1) + stats (B4).
begin;
select no_plan();

select tests.create_user('ana');
select tests.create_user('fri');
select tests.create_user('newbie', false);
insert into public.courses (school_id, code, display_code)
  select id, 'CSI2110', 'CSI 2110' from public.schools where slug = 'uottawa';

create function pg_temp.mrt() returns uuid language sql as $$ select id from public.buildings where short_name = 'MRT' $$;
grant execute on function pg_temp.mrt() to authenticated;

-- start_lock_in rules ------------------------------------------------------------
select tests.as_user('newbie');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 60, 'friends') $$, 'not_allowed',
  'a not-onboarded user cannot lock in');
select tests.as_user('ana');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 50, 'friends') $$, 'invalid_session_length', 'lengths go in 15-minute steps (50 min refused)');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 0, 'friends') $$, 'invalid_session_length', 'zero minutes is refused');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', -15, 'friends') $$, 'invalid_session_length', 'negative is refused');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 300, 'friends') $$, 'invalid_session_length', 'longer than 4 h is refused');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 60, 'classmates') $$, 'classmates_needs_course', 'classmates needs a course');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 60, 'friends', (select id from public.courses where code = 'CSI2110')) $$,
  'not_enrolled_in_course', 'cannot pick a course you are not in');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '99', 60, 'friends') $$, 'invalid_floor', 'floor must exist in the building');

select lives_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 120, 'friends') $$, 'a valid session starts');
select is((select round(extract(epoch from expires_at - started_at) / 60)::int from public.lock_in_sessions
           where user_id = auth.uid() and ended_at is null), 120, 'expires exactly after the chosen length');
-- P1: custom lengths and "until I stop"
select lives_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 15, 'friends') $$, 'custom: 15 min works');
select lives_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', 90, 'friends') $$, 'custom: 90 min works');
select is((select round(extract(epoch from expires_at - started_at) / 60)::int from public.lock_in_sessions
           where user_id = auth.uid() and ended_at is null), 90, 'custom length sets the expiry');
select lives_ok($$ select public.start_lock_in(pg_temp.mrt(), '2', null, 'friends') $$, '"until I stop" (no length) works');
select is((select planned_minutes from public.lock_in_sessions where user_id = auth.uid() and ended_at is null), null,
  '"until I stop" stores no planned length');
select is((select round(extract(epoch from expires_at - started_at) / 60)::int from public.lock_in_sessions
           where user_id = auth.uid() and ended_at is null), 240, '"until I stop" still auto-expires at the 4 h cap (hard rule 4)');
select lives_ok($$ select public.start_lock_in(pg_temp.mrt(), '3', 240, 'private') $$, 'starting again works');
select is((select count(*)::int from public.lock_in_sessions where user_id = auth.uid() and ended_at is null), 1,
  'starting again closes the previous session (only one open)');

-- direct writes are blocked ----------------------------------------------------------
select throws_like($$ insert into public.lock_in_sessions (user_id, building_id, floor, planned_minutes, expires_at)
  values (auth.uid(), pg_temp.mrt(), '2', 60, now() + interval '1 hour') $$, '%permission denied%', 'no direct INSERT');
select throws_like($$ update public.lock_in_sessions set expires_at = now() + interval '9 hours' where user_id = auth.uid() $$,
  '%permission denied%', 'no direct UPDATE (cannot extend a session)');
select throws_like($$ delete from public.lock_in_sessions where user_id = auth.uid() $$,
  '%permission denied%', 'no DELETE (sessions end by UPDATE)');

-- end_lock_in -------------------------------------------------------------------------
select isnt((public.end_lock_in()).ended_at, null, 'end_lock_in sets ended_at');
select is((public.end_lock_in()).id, null, 'ending again returns nothing');
select tests.as_service();
select throws_ok($$ insert into public.lock_in_sessions (user_id, building_id, floor, planned_minutes, started_at, expires_at)
  values (tests.uid('ana'), pg_temp.mrt(), '2', 240, now(), now() + interval '5 hours') $$, '23514', null,
  'the table itself refuses any session longer than 4 h');

-- expiry job ------------------------------------------------------------------------------
insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at)
  values (tests.uid('fri'), pg_temp.mrt(), '1', 'friends', 60, now() - interval '2 hours', now() - interval '1 hour');
select tests.as_user('ana');
select throws_like($$ select public.close_expired_lock_ins() $$, '%permission denied%', 'clients cannot run the expiry job');
select tests.as_service();
select public.close_expired_lock_ins();
select is((select ended_at = expires_at from public.lock_in_sessions where user_id = tests.uid('fri')), true,
  'expiry job closes a forgotten session at its expiry time');
select is((select count(*)::int from cron.job where jobname = 'close-expired-lock-ins'), 1, 'expiry job is scheduled');

-- stats (B4): known scenario in the school timezone ---------------------------------
delete from public.lock_in_sessions;
create function pg_temp.past(k int, m int) returns void language sql as $$
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at, ended_at)
  select tests.uid('ana'), pg_temp.mrt(), '1', 'friends', 240, st, st + interval '4 hours', st + make_interval(mins => m)
  from (select (((now() at time zone 'America/Toronto')::date - k) + time '12:00') at time zone 'America/Toronto' as st) x $$;
select pg_temp.past(1, 60), pg_temp.past(2, 60), pg_temp.past(3, 60), pg_temp.past(4, 3);
select pg_temp.past(k, 20) from generate_series(6, 10) k;
select tests.as_user('ana');
select results_eq($$ select total_minutes, sessions_count, current_streak_days, longest_streak_days, last_7_days_minutes from public.get_my_stats() $$,
  $$ values (283, 9, 3, 5, array[20, 0, 3, 60, 60, 60, 0]) $$,
  'stats: totals, streak alive via yesterday, a 3-min day does not count, 7-day bars');
select is((select today from public.get_my_stats()), (now() at time zone 'America/Toronto')::date, 'stats report today in the school timezone');
select tests.as_service();
insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at)
  values (tests.uid('ana'), pg_temp.mrt(), '1', 'friends', 60, now() - interval '10 minutes', now() + interval '50 minutes');
select tests.as_user('ana');
select results_eq($$ select current_streak_days, last_7_days_minutes[7] from public.get_my_stats() $$,
  $$ values (4, 10) $$, 'a running 10-min session counts today and extends the streak');
select tests.as_user('fri');
-- S2: stats are friends-only (see 11_privacy_settings for the toggle)
select throws_ok($$ select * from public.get_user_stats(tests.uid('ana')) $$, 'not_allowed',
  'a schoolmate who is not a friend cannot read stats');
select tests.as_service();
insert into public.friendships (requester_id, addressee_id, status)
  values (tests.uid('ana'), tests.uid('fri'), 'accepted') on conflict do nothing;
select tests.as_user('fri');
select lives_ok($$ select * from public.get_user_stats(tests.uid('ana')) $$, 'a friend can read someone''s stats');
select tests.as_service();
insert into public.blocks values (tests.uid('ana'), tests.uid('fri'));
select tests.as_user('fri');
select throws_ok($$ select * from public.get_user_stats(tests.uid('ana')) $$, 'not_allowed', 'a blocked user cannot read stats');

select * from finish();
rollback;
