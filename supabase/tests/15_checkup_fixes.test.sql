-- Checkup 2026-11-25: C1 push cooldown (no notification spam) and C4 (helpers not callable signed out).
-- pg_net only sends after COMMIT; this file rolls back, so nothing reaches Expo.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cy']) h;

-- Bob has a phone that can receive pushes.
select tests.as_user('bob');
select public.register_push_token('ExponentPushToken[bob-phone]', 'android', 'en');

create temp table q (n bigint);
grant all on q to authenticated;
insert into q select count(*) from net.http_request_queue;

-- C1: friend request → cancel → request again → only ONE push.
select tests.as_user('ana');
select public.send_friend_request(tests.uid('bob'));
select tests.as_service();
select is((select count(*) from net.http_request_queue), (select n from q) + 1, 'first friend request pushes');

select tests.as_user('ana');
select public.remove_friend(tests.uid('bob'));
select lives_ok($$ select public.send_friend_request(tests.uid('bob')) $$, 'the request itself still works');
select tests.as_user('ana');
select public.remove_friend(tests.uid('bob'));
select public.send_friend_request(tests.uid('bob'));
select tests.as_service();
select is((select count(*) from net.http_request_queue), (select n from q) + 1, 'cancel + re-send does not push again');
select is((select status::text from public.friendships where requester_id = tests.uid('ana') and addressee_id = tests.uid('bob')),
  'pending', 'bob still sees the request in the app');

-- Another sender is not affected by Ana's cooldown.
select tests.as_user('cy');
select public.send_friend_request(tests.uid('bob'));
select tests.as_service();
select is((select count(*) from net.http_request_queue), (select n from q) + 2, 'a different sender still pushes');

-- After 6 hours Ana can notify Bob again.
update public.push_cooldowns set sent_at = now() - interval '7 hours'
where sender_id = tests.uid('ana') and receiver_id = tests.uid('bob');
select tests.as_user('ana');
select public.remove_friend(tests.uid('bob'));
select public.send_friend_request(tests.uid('bob'));
select tests.as_service();
select is((select count(*) from net.http_request_queue), (select n from q) + 3, 'cooldown ends after 6 hours');

-- Accepting still notifies (no cooldown on "accepted").
select tests.as_user('bob');
select public.respond_friend_request(
  (select id from public.friendships where requester_id = tests.uid('ana') and addressee_id = tests.uid('bob')), true);
select tests.as_service();
select is((select count(*) from net.http_request_queue), (select n from q) + 3,
  'accepting pushes Ana only if she has a phone (she has none here)');

-- The cooldown table is server-only.
select tests.as_user('ana');
select throws_like($$ select * from public.push_cooldowns $$, '%permission denied%', 'clients cannot read cooldowns');
select throws_like($$ select public.claim_push_slot(auth.uid(), auth.uid(), 'invite') $$, '%permission denied%',
  'clients cannot call claim_push_slot');

-- C4: helpers are not callable signed out, still callable signed in.
select ok(not has_function_privilege('anon', 'public.current_school_id()', 'execute'), 'anon: no current_school_id');
select ok(not has_function_privilege('anon', 'public.photo_owner(text)', 'execute'), 'anon: no photo_owner');
select ok(not has_function_privilege('anon', 'public.email_sha256(text)', 'execute'), 'anon: no email_sha256');
select ok(not has_function_privilege('authenticated', 'public.email_sha256(text)', 'execute'), 'signed in: no email_sha256');
select ok(has_function_privilege('authenticated', 'public.current_school_id()', 'execute'), 'signed in: current_school_id');
select ok(has_function_privilege('authenticated', 'public.photo_owner(text)', 'execute'), 'signed in: photo_owner');
select lives_ok($$ select public.current_school_id() $$, 'policies using current_school_id still work');

select * from finish();
rollback;
