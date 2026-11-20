-- S2: Privacy & safety settings, enforced server-side.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cy','dan']) h;
-- ana ↔ bob friends · cy = classmate (shares SEG3102 with ana) · dan = stranger
insert into public.friendships (requester_id, addressee_id, status) values (tests.uid('ana'), tests.uid('bob'), 'accepted');
insert into public.courses (school_id, code, display_code)
  values ('00000000-0000-4000-8000-000000000001', 'SEG3102', 'SEG 3102');
insert into public.user_courses (user_id, course_id)
  select tests.uid(h), (select id from public.courses where code = 'SEG3102') from unnest(array['ana','cy']) h;

create function pg_temp.mrt() returns uuid language sql as $$ select id from public.buildings where short_name = 'MRT' $$;
create function pg_temp.set_ana(p_sql text) returns void language plpgsql as $$
begin
  perform tests.as_user('ana');
  insert into public.privacy_settings (user_id) values (auth.uid()) on conflict do nothing;
  execute 'update public.privacy_settings set ' || p_sql || ' where user_id = auth.uid()';
  perform tests.as_service();
end $$;
create function pg_temp.as_count(p_who text, p_sql text) returns int language plpgsql as $$
declare n int;
begin
  perform tests.as_user(p_who);
  execute 'select count(*)::int from (' || p_sql || ') q' into n;
  perform tests.as_service();
  return n;
end $$;

-- the settings row is private ------------------------------------------------------------
select pg_temp.set_ana('show_in_search = true');
select is(pg_temp.as_count('ana', 'select * from public.privacy_settings'), 1, 'I can read my settings');
select is(pg_temp.as_count('bob', 'select * from public.privacy_settings'), 0, 'a friend cannot read my settings');
select tests.as_user('bob');
select throws_ok($$ insert into public.privacy_settings (user_id, ghost_mode) values (tests.uid('ana'), true) $$,
  '42501', null, 'nobody can write my settings for me');
update public.privacy_settings set ghost_mode = true where user_id = tests.uid('ana');
select tests.as_service();
select is((select ghost_mode from public.privacy_settings where user_id = tests.uid('ana')), false, '…or update them');
set local role anon;
select throws_ok($$ select * from public.privacy_settings $$, '42501', null, 'signed out: no access');
select tests.as_service();

-- show me in search --------------------------------------------------------------------
select is(pg_temp.as_count('dan', $$ select * from public.search_people('Ana') $$), 1, 'search finds me by default');
select pg_temp.set_ana('show_in_search = false');
select is(pg_temp.as_count('dan', $$ select * from public.search_people('Ana') $$), 0, 'search off: a stranger cannot find me');
select is(pg_temp.as_count('bob', $$ select * from public.search_people('Ana') $$), 0, 'search off: hidden from friends'' search too');
select is(pg_temp.as_count('bob', $$ select * from public.get_user_profile(tests.uid('ana')) $$), 1,
  'search off: my profile still opens (it only hides me from search)');
select pg_temp.set_ana('show_in_search = true');

-- friend requests from: everyone / nobody -----------------------------------------------
select pg_temp.set_ana($$ friend_requests_from = 'nobody' $$);
select tests.as_user('cy');
select throws_ok($$ select public.send_friend_request(tests.uid('ana')) $$, 'not_accepting_requests',
  'Nobody: new requests are refused');
select tests.as_user('ana');
select lives_ok($$ select public.send_friend_request(tests.uid('dan')) $$, 'Nobody: I can still send requests');
select tests.as_user('dan');
select lives_ok($$ select public.send_friend_request(tests.uid('ana')) $$,
  'Nobody: someone I asked can still accept (it accepts my request)');
select is((select status::text from public.friendships where tests.uid('dan') in (requester_id, addressee_id)), 'accepted',
  'that made us friends');
select pg_temp.set_ana($$ friend_requests_from = 'everyone' $$);
select tests.as_user('cy');
select lives_ok($$ select public.send_friend_request(tests.uid('ana')) $$, 'Everyone: requests work again');
select tests.as_service();
delete from public.friendships where tests.uid('cy') in (requester_id, addressee_id);
delete from public.friendships where tests.uid('dan') in (requester_id, addressee_id);

-- show my classes: everyone / friends only ------------------------------------------------
select is(pg_temp.as_count('cy', $$ select * from public.user_courses where user_id = tests.uid('ana') $$), 1,
  'classes visible to everyone by default');
select pg_temp.set_ana($$ classes_visible_to = 'friends' $$);
select is(pg_temp.as_count('cy', $$ select * from public.user_courses where user_id = tests.uid('ana') $$), 0,
  'friends only: a classmate cannot read my classes');
select is(pg_temp.as_count('cy', $$ select * from public.get_mutual_courses(tests.uid('ana')) $$), 0,
  'friends only: no mutual classes for non-friends');
select is(pg_temp.as_count('dan', $$ select * from public.user_courses where user_id = tests.uid('ana') $$), 0,
  'friends only: a stranger cannot read my classes');
select is(pg_temp.as_count('bob', $$ select * from public.user_courses where user_id = tests.uid('ana') $$), 1,
  'friends only: a friend can');
select is(pg_temp.as_count('ana', $$ select * from public.user_courses where user_id = tests.uid('ana') $$), 1,
  'I always see my own classes');
select pg_temp.set_ana($$ classes_visible_to = 'everyone' $$);

-- stats: friends only, toggle -----------------------------------------------------------
select tests.as_user('bob');
select lives_ok($$ select * from public.get_user_stats(tests.uid('ana')) $$, 'a friend sees my stats by default');
select tests.as_user('cy');
select throws_ok($$ select * from public.get_user_stats(tests.uid('ana')) $$, 'not_allowed', 'a non-friend never sees my stats');
select pg_temp.set_ana('stats_visible_to_friends = false');
select tests.as_user('bob');
select throws_ok($$ select * from public.get_user_stats(tests.uid('ana')) $$, 'not_allowed', 'stats off: friends cannot see them');
select tests.as_user('ana');
select lives_ok($$ select * from public.get_my_stats() $$, 'stats off: I still see my own');
select pg_temp.set_ana('stats_visible_to_friends = true');

-- ghost mode ------------------------------------------------------------------------------
select tests.as_user('ana');
select public.start_lock_in(pg_temp.mrt(), '1', 60, 'friends');
select is(pg_temp.as_count('bob', $$ select * from public.campus_activity where user_id = tests.uid('ana') $$), 1,
  'before ghost: my friend sees my lock-in');
select pg_temp.set_ana('ghost_mode = true');
select tests.as_service();
select isnt((select ended_at from public.lock_in_sessions where user_id = tests.uid('ana') order by started_at desc limit 1),
  null, 'ghost on: my visible lock-in was ended (UPDATE, row kept)');
select is(pg_temp.as_count('bob', $$ select * from public.campus_activity where user_id = tests.uid('ana') $$), 0,
  'ghost: not on the map');
select is(pg_temp.as_count('bob', $$ select * from public.get_user_profile(tests.uid('ana')) $$), 0, 'ghost: profile hidden from friends');
select is(pg_temp.as_count('bob', $$ select * from public.get_my_friends() where user_id = tests.uid('ana') $$), 0,
  'ghost: hidden from friends lists');
select is(pg_temp.as_count('dan', $$ select * from public.search_people('Ana') $$), 0, 'ghost: not in search');
select is(pg_temp.as_count('bob', $$ select * from public.profiles where id = tests.uid('ana') $$), 0,
  'ghost: profile row unreadable');
select tests.as_user('bob');
select throws_ok($$ select public.send_invite(tests.uid('ana')) $$, 'not_allowed', 'ghost: friends cannot invite me');
select tests.as_user('ana');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '1', 60, 'friends') $$, 'ghost_mode',
  'ghost: visible lock-ins are refused');
select throws_ok($$ select public.start_lock_in(pg_temp.mrt(), '1', 60, 'classmates',
  (select id from public.courses where code = 'SEG3102')) $$, 'ghost_mode', 'ghost: classmates lock-ins too');
select lives_ok($$ select public.start_lock_in(pg_temp.mrt(), '1', 60, 'private') $$, 'ghost: a private timer still works');
select is(pg_temp.as_count('ana', $$ select * from public.get_user_profile(tests.uid('ana')) $$), 1, 'ghost: I still see myself');
select tests.as_service();
update public.lock_in_sessions set ended_at = now() where user_id = tests.uid('ana') and ended_at is null;
select pg_temp.set_ana('ghost_mode = false');
select is(pg_temp.as_count('bob', $$ select * from public.get_user_profile(tests.uid('ana')) $$), 1, 'ghost off: visible again');
select tests.as_user('ana');
select lives_ok($$ select public.start_lock_in(pg_temp.mrt(), '1', 60, 'friends') $$, 'ghost off: visible lock-ins work again');

select * from finish();
rollback;
