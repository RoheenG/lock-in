-- SP2: streak freezes (Studdle+). Freeze YESTERDAY only, only to save a real streak,
-- 2 per month, Plus only; a frozen day counts as a streak day but adds no minutes.
begin;
select no_plan();
-- Paid mode (the beta runs with plus_free_for_all = true; see 19_plus_free_for_all).
update public.app_config set value = 'false'::jsonb where key = 'plus_free_for_all';
select tests.create_user(h) from unnest(array['ana','bob','cy']) h;
insert into public.friendships (requester_id, addressee_id, status)
  values (tests.uid('ana'), tests.uid('bob'), 'accepted');

create function pg_temp.mrt() returns uuid language sql as $$
  select id from public.buildings where short_name = 'MRT' $$;
-- A finished session of `m` minutes at noon `k` days ago (school timezone).
create function pg_temp.past(p_who text, k int, m int) returns void language sql as $$
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at, ended_at)
  select tests.uid(p_who), pg_temp.mrt(), '1', 'friends', 240, st, st + interval '4 hours', st + make_interval(mins => m)
  from (select (((now() at time zone 'America/Toronto')::date - k) + time '12:00') at time zone 'America/Toronto' as st) x $$;
create function pg_temp.yesterday() returns date language sql as $$
  select (now() at time zone 'America/Toronto')::date - 1 $$;
create function pg_temp.give_plus(p_who text) returns void language sql as $$
  insert into public.plus_entitlements (user_id, expires_at) values (tests.uid(p_who), now() + interval '30 days') $$;

-- ana studied 2 and 3 days ago, missed yesterday → her streak is gone today.
select pg_temp.past('ana', 2, 60), pg_temp.past('ana', 3, 60);
select pg_temp.past('bob', 2, 60), pg_temp.past('bob', 3, 60);
select tests.as_user('ana');
select is((select current_streak_days from public.get_my_stats()), 0, 'missed yesterday: streak is 0');

-- free users can't freeze -------------------------------------------------------------------
select is((select is_plus from public.get_my_streak_freezes()), false, 'ana is free');
select is((select can_freeze_yesterday from public.get_my_streak_freezes()), false, 'free: no freeze offered');
select throws_ok($$ select public.freeze_yesterday() $$, '42501', 'not_plus', 'free users cannot freeze');
select throws_ok($$ insert into public.streak_freezes (user_id, day) values (auth.uid(), pg_temp.yesterday()) $$,
  '42501', null, 'nobody can insert a freeze directly');
set local role anon;
select throws_ok($$ select public.freeze_yesterday() $$, '42501', null, 'signed out: no freeze');
select tests.as_service();

-- Plus: freeze yesterday and the streak is back ----------------------------------------------
select pg_temp.give_plus('ana');
select tests.as_user('ana');
select results_eq($$ select is_plus, used_this_month, left_this_month, can_freeze_yesterday from public.get_my_streak_freezes() $$,
  $$ values (true, 0, 2, true) $$, 'Plus with a streak to save: freeze offered, 2 left');
select is(public.freeze_yesterday(), pg_temp.yesterday(), 'freezes yesterday');
select results_eq($$ select current_streak_days, longest_streak_days, total_minutes from public.get_my_stats() $$,
  $$ values (3, 3, 120) $$, 'streak saved (3 days incl. the frozen one), no minutes added');
select is((select count(*)::int from public.streak_freezes), 1, 'ana sees her own freeze');
select throws_ok($$ select public.freeze_yesterday() $$, 'P0001', 'nothing_to_save', 'cannot freeze the same day twice');
select is((select can_freeze_yesterday from public.get_my_streak_freezes()), false, 'no longer offered');
select tests.as_user('bob');
select is((select current_streak_days from public.get_user_stats(tests.uid('ana'))), 3,
  'a friend sees the saved streak too');
select is((select count(*)::int from public.streak_freezes), 0, 'bob cannot see ana''s freezes');
select tests.as_service();

-- nothing to save: no streak, or yesterday already counts -------------------------------------
select pg_temp.give_plus('cy');
select tests.as_user('cy');
select throws_ok($$ select public.freeze_yesterday() $$, 'P0001', 'nothing_to_save', 'no streak: nothing to save');
select tests.as_service();
select pg_temp.past('cy', 1, 30), pg_temp.past('cy', 2, 30);
select tests.as_user('cy');
select throws_ok($$ select public.freeze_yesterday() $$, 'P0001', 'nothing_to_save', 'studied yesterday: nothing to save');
select tests.as_service();

-- monthly limit (2 per month of the frozen day) ------------------------------------------------
delete from public.lock_in_sessions where user_id = tests.uid('cy');
select pg_temp.past('cy', 2, 30);
-- Two freezes already used in yesterday's month, on days that are neither yesterday nor the day before.
insert into public.streak_freezes (user_id, day)
select tests.uid('cy'), d from (
  select case when extract(day from pg_temp.yesterday()) <= 15
    then (date_trunc('month', pg_temp.yesterday()::timestamp) + interval '1 month' - make_interval(days => n))::date
    else (date_trunc('month', pg_temp.yesterday()::timestamp) + make_interval(days => n - 1))::date end as d
  from generate_series(1, 2) n) x;
select tests.as_user('cy');
select results_eq($$ select left_this_month, can_freeze_yesterday from public.get_my_streak_freezes() $$,
  $$ values (0, false) $$, 'limit reached: none left, not offered');
select throws_ok($$ select public.freeze_yesterday() $$, 'P0001', 'no_freezes_left', 'third freeze in a month refused');
select tests.as_service();

-- Plus ends: no new freezes; earned ones stay --------------------------------------------------
delete from public.plus_entitlements where user_id = tests.uid('ana');
select tests.as_user('ana');
select is((select current_streak_days from public.get_my_stats()), 3, 'Plus ended: the saved streak stays');
select throws_ok($$ select public.freeze_yesterday() $$, '42501', 'not_plus', 'Plus ended: no new freezes');
select tests.as_service();

-- account deletion removes freezes -------------------------------------------------------------
delete from auth.users where id = tests.uid('ana');
select is((select count(*)::int from public.streak_freezes where user_id not in (select id from public.profiles)), 0,
  'deleting the account removes its freezes');

select * from finish();
rollback;
