-- Push notifications: tokens, settings, who gets what, and triggers queue a send.
-- pg_net only sends after COMMIT; this file rolls back, so nothing reaches Expo.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cy']) h;

-- tokens -------------------------------------------------------------------
select tests.as_user('ana');
select lives_ok($$ select public.register_push_token('ExponentPushToken[ana-phone]', 'ios', 'en') $$, 'register a device');
select throws_ok($$ select public.register_push_token('not-a-token', 'ios') $$, 'invalid_push_token', 'rejects junk tokens');
select throws_ok($$ select public.register_push_token('ExponentPushToken[x]', 'windows') $$, 'invalid_platform', 'rejects unknown platforms');
select throws_like($$ insert into public.push_tokens (token, user_id, platform) values ('ExponentPushToken[y]', auth.uid(), 'ios') $$,
  '%permission denied%', 'no direct inserts (RPC only)');
select is((select count(*)::int from public.push_tokens), 1, 'owner sees their device');

select tests.as_user('bob');
select is((select count(*)::int from public.push_tokens), 0, 'others never see your devices');
select lives_ok($$ select public.register_push_token('ExponentPushToken[bob-phone]', 'android', 'fr') $$, 'bob registers (French phone)');

select tests.as_user('cy');
select public.register_push_token('ExponentPushToken[ana-phone]', 'ios', 'en');
select tests.as_service();
select is((select user_id from public.push_tokens where token = 'ExponentPushToken[ana-phone]'), tests.uid('cy'),
  'a device that signs into another account moves to it');
select tests.as_user('cy');
select public.unregister_push_token('ExponentPushToken[ana-phone]');
select is((select count(*)::int from public.push_tokens), 0, 'sign-out removes the device');
select tests.as_user('ana');
select public.register_push_token('ExponentPushToken[ana-phone]', 'ios', 'en');

-- messages -----------------------------------------------------------------
select tests.as_service();
select is(jsonb_array_length(public.push_messages(tests.uid('bob'), 'invites', 'EN', 'FR', '{}')), 1, 'one message per device');
select is(public.push_messages(tests.uid('bob'), 'invites', 'EN', 'FR', '{}') -> 0 ->> 'body', 'FR', 'French device gets French text');
select is(public.push_messages(tests.uid('ana'), 'invites', 'EN', 'FR', '{}') -> 0 ->> 'body', 'EN', 'English device gets English text');
select is(public.push_messages(tests.uid('ana'), 'invites', 'EN', 'FR', '{}') -> 0 ->> 'title', 'Studdle', 'title is the app name');

insert into public.notification_settings (user_id, invites) values (tests.uid('bob'), false);
select is(jsonb_array_length(public.push_messages(tests.uid('bob'), 'invites', 'EN', 'FR', '{}')), 0, 'switched-off kind sends nothing');
select is(jsonb_array_length(public.push_messages(tests.uid('bob'), 'join_requests', 'EN', 'FR', '{}')), 1, 'other kinds still send');

update public.profiles set is_suspended = true where id = tests.uid('bob');
select is(jsonb_array_length(public.push_messages(tests.uid('bob'), 'join_requests', 'EN', 'FR', '{}')), 0, 'suspended users get nothing');
update public.profiles set is_suspended = false where id = tests.uid('bob');

update public.app_config set value = 'false' where key = 'push_enabled';
select is(jsonb_array_length(public.push_messages(tests.uid('ana'), 'invites', 'EN', 'FR', '{}')), 0, 'kill switch stops everything');
update public.app_config set value = 'true' where key = 'push_enabled';

select is(jsonb_array_length(public.push_messages(tests.uid('cy'), 'invites', 'EN', 'FR', '{}')), 0, 'no device, nothing to send');

-- triggers queue a request ----------------------------------------------------
create temp table q0 as select count(*) as n from net.http_request_queue;
select tests.as_user('bob');
select public.send_friend_request(tests.uid('ana'));
select tests.as_service();
select ok((select count(*) from net.http_request_queue) > (select n from q0), 'a friend request queues a push to the receiver');

select tests.as_user('ana');
select public.send_friend_request(tests.uid('cy'));
select tests.as_service();
select is((select count(*) from net.http_request_queue), (select n from q0) + 1, 'no push when the receiver has no device');

select * from finish();
rollback;
