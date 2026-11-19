-- F7: get_user_profile() — who can see a profile, and what friendship state they get.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cat','dan','eve']) h;
select tests.create_user('kid', false);  -- signed up, not onboarded

-- ana ↔ bob friends · cat → ana pending · ana → dan pending · eve blocked ana
insert into public.friendships (requester_id, addressee_id, status) values
  (tests.uid('ana'), tests.uid('bob'), 'accepted'),
  (tests.uid('cat'), tests.uid('ana'), 'pending'),
  (tests.uid('ana'), tests.uid('dan'), 'pending');
insert into public.blocks values (tests.uid('eve'), tests.uid('ana'));

select tests.as_user('ana');
select is((select friendship from public.get_user_profile(auth.uid())), 'self', 'own profile is "self"');
select is((select friendship from public.get_user_profile(tests.uid('bob'))), 'friends', 'friend');
select is((select friendship from public.get_user_profile(tests.uid('cat'))), 'request_received', 'they asked me');
select is(
  (select incoming_request_id from public.get_user_profile(tests.uid('cat'))),
  (select id from public.friendships where requester_id = tests.uid('cat')),
  'incoming request id given so I can accept it'
);
select is((select incoming_request_id from public.get_user_profile(tests.uid('dan'))), null, 'no request id for my own outgoing request');
select is((select friendship from public.get_user_profile(tests.uid('dan'))), 'request_sent', 'I asked them');
select is((select display_name from public.get_user_profile(tests.uid('bob'))), 'Bob', 'returns profile fields');
select ok((select verified from public.get_user_profile(tests.uid('bob'))), 'verified flag from the confirmed email');

-- hidden: blocked either way, not onboarded, suspended, unknown
select is((select count(*)::int from public.get_user_profile(tests.uid('eve'))), 0, 'someone who blocked me is hidden');
select is((select count(*)::int from public.get_user_profile(tests.uid('kid'))), 0, 'a user who is not onboarded is hidden');
select is((select count(*)::int from public.get_user_profile(gen_random_uuid())), 0, 'unknown id returns nothing');
select tests.as_user('eve');
select is((select count(*)::int from public.get_user_profile(tests.uid('ana'))), 0, 'the blocker cannot see the blocked person either');
select tests.as_service();
update public.profiles set is_suspended = true where id = tests.uid('bob');
select tests.as_user('ana');
select is((select count(*)::int from public.get_user_profile(tests.uid('bob'))), 0, 'suspended users are hidden');

-- a decline is never revealed to the declined person
select tests.as_service();
update public.friendships set status = 'declined' where requester_id = tests.uid('ana') and addressee_id = tests.uid('dan');
select tests.as_user('ana');
select is((select friendship from public.get_user_profile(tests.uid('dan'))), 'request_sent', 'declined request still looks "sent" to the requester');
select tests.as_user('dan');
select is((select friendship from public.get_user_profile(tests.uid('ana'))), 'none', 'the decliner sees "none"');

-- signed-out can't call it
select tests.as_service();
set local role anon;
select throws_like($$ select * from public.get_user_profile(gen_random_uuid()) $$, '%permission denied%', 'anon cannot call it');

select * from finish();
rollback;
