-- Invites + join requests (B3).
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','fri','cls','str']) h;
insert into public.friendships (requester_id, addressee_id, status) values (tests.uid('ana'), tests.uid('fri'), 'accepted');
insert into public.courses (school_id, code, display_code) select id, 'SEG3102', 'SEG 3102' from public.schools where slug = 'uottawa';
insert into public.user_courses select tests.uid(h), (select id from public.courses where code = 'SEG3102') from unnest(array['ana','cls']) h;
create function pg_temp.open_session(who text) returns uuid language sql as $$
  select id from public.lock_in_sessions where user_id = tests.uid(who) and ended_at is null $$;
grant execute on function pg_temp.open_session(text) to authenticated;

select tests.as_user('ana');
select public.start_lock_in((select id from public.buildings where short_name = 'MRT'), '2', 120, 'friends');
select is((public.send_invite(tests.uid('fri'), pg_temp.open_session('ana'))).expires_at,
  (select expires_at from public.lock_in_sessions where id = pg_temp.open_session('ana')), 'a session invite expires with the session');
select is((public.send_invite(tests.uid('fri'), pg_temp.open_session('ana'))).id,
  (select id from public.session_invites where to_user = tests.uid('fri')), 're-sending returns the same invite');
select throws_ok($$ select public.send_invite(tests.uid('str')) $$, 'not_allowed', 'only friends can be invited');
select throws_ok($$ select public.send_invite(tests.uid('fri'), gen_random_uuid()) $$, 'session_not_active', 'only my own active session can be attached');
select throws_like($$ insert into public.session_invites (from_user, to_user, kind) values (auth.uid(), tests.uid('fri'), 'invite') $$,
  '%permission denied%', 'no direct INSERT on invites');

select tests.as_user('fri');
select is((select building_name_fr from public.get_my_invites() where kind = 'invite' limit 1), 'Bibliothèque Morisset',
  'invites carry the French building name too (S6)');
select is((public.request_to_join(pg_temp.open_session('ana'))).to_user, tests.uid('ana'), 'a friend can ask to join; it goes to the owner');
select results_eq($$ select direction || ' ' || kind || ' @ ' || building_name || ' fl ' || floor from public.get_my_invites() order by 1 $$,
  $$ values ('incoming invite @ Morisset Library fl 2'), ('outgoing join_request @ Morisset Library fl 2') $$,
  'inbox shows both directions with building and floor');
select tests.as_user('cls');
select throws_ok($$ select public.request_to_join(pg_temp.open_session('ana')) $$, 'not_allowed', 'cannot ask to join a session you cannot see');

select tests.as_user('ana');
select is((public.respond_invite((select invite_id from public.get_my_invites() where kind = 'join_request'), true)).status,
  'accepted', 'owner accepts the join request');
select tests.as_user('cls');
select throws_ok($$ select public.respond_invite((select id from public.session_invites where kind = 'invite'), true) $$,
  'invite_not_found', 'only the receiver can answer');

-- classmates session: enrolled classmate may ask; ending the session expires it
select tests.as_user('ana');
select public.start_lock_in((select id from public.buildings where short_name = 'STEM'), '3', 60, 'classmates',
  (select id from public.courses where code = 'SEG3102'));
select tests.as_user('cls');
select is((public.request_to_join(pg_temp.open_session('ana'))).status, 'pending', 'an enrolled classmate can ask to join');
select tests.as_user('ana'); select public.end_lock_in();
select tests.as_service();
select is((select status from public.session_invites where from_user = tests.uid('cls')), 'expired', 'ending a session expires its pending requests');

-- expiry + cancel + block
select tests.as_user('ana');
select is(round(extract(epoch from (public.send_invite(tests.uid('fri'))).expires_at - now()) / 3600)::int, 2, 'a plain invite lasts 2 h');
select tests.as_service();
update public.session_invites set created_at = now() - interval '3 hours', expires_at = now() - interval '1 hour'
  where session_id is null and status = 'pending';
select tests.as_user('fri');
select is((public.respond_invite((select id from public.session_invites where session_id is null and status = 'pending'), true)).status,
  'expired', 'answering too late returns and stores expired');
select tests.as_user('ana');
select public.cancel_invite((public.send_invite(tests.uid('fri'))).id);
select is((select status from public.session_invites where session_id is null order by created_at desc limit 1), 'cancelled', 'sender can cancel');
select public.send_invite(tests.uid('fri'));
insert into public.blocks values (auth.uid(), tests.uid('fri'));
select tests.as_user('fri');
select is((select count(*)::int from public.get_my_invites()), 0, 'blocking hides invites');

-- cap
select tests.as_service();
delete from public.blocks;
insert into public.friendships (requester_id, addressee_id, status) values (tests.uid('ana'), tests.uid('fri'), 'accepted'), (tests.uid('ana'), tests.uid('cls'), 'accepted');
insert into public.session_invites (from_user, to_user, kind) select tests.uid('ana'), tests.uid('fri'), 'invite' from generate_series(1, 10);
select tests.as_user('ana');
select throws_ok($$ select public.send_invite(tests.uid('cls')) $$, 'too_many_pending_invites', 'max 10 pending invites');

select * from finish();
rollback;
