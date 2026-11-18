-- Friends (B2): requests, private declines, search, mutuals, blocks.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cleo','dax','eve','sus']) h;
select tests.create_user('newbie', false);
update public.profiles set display_name = 'Bob Sus' where id = tests.uid('sus');
update public.profiles set display_name = 'Dax Bo' where id = tests.uid('dax');
update public.profiles set display_name = 'Eve Bose' where id = tests.uid('eve');
update public.profiles set is_suspended = true where id = tests.uid('sus');
insert into public.courses (school_id, code, display_code) select id, 'SEG3102', 'SEG 3102' from public.schools where slug = 'uottawa';
insert into public.user_courses select tests.uid(h), (select id from public.courses where code = 'SEG3102') from unnest(array['ana','bob']) h;

select tests.as_user('ana');
select is((public.send_friend_request(tests.uid('bob'))).status, 'pending', 'request sent');
select results_eq($$ select display_name || '=' || friendship from public.search_people('bo') order by 1 $$,
  $$ values ('Bob=request_sent'), ('Dax Bo=none'), ('Eve Bose=none') $$,
  'search: same school, shows state; hides suspended users and myself');
select is((select count(*)::int from public.search_people('b')), 0, 'search needs 2+ characters');
select is((select count(*)::int from public.search_people('%%')), 0, 'LIKE wildcards are escaped');
select throws_ok($$ select public.send_friend_request(auth.uid()) $$, 'invalid_user', 'cannot befriend yourself');
select throws_like($$ insert into public.friendships (requester_id, addressee_id) values (auth.uid(), tests.uid('eve')) $$,
  '%permission denied%', 'no direct INSERT on friendships');

select tests.as_user('bob');
select is((select direction from public.get_friend_requests()), 'incoming', 'bob sees it as incoming');
select is((public.send_friend_request(tests.uid('ana'))).status, 'accepted', 'sending back accepts the pending request');

-- private declines
select tests.as_user('ana'); select public.send_friend_request(tests.uid('cleo'));
select tests.as_user('cleo');
select is((public.respond_friend_request((select request_id from public.get_friend_requests()), false)).status, 'declined', 'cleo declines');
select tests.as_user('ana');
select is((select friendship from public.search_people('cleo')), 'request_sent', 'a decline is never revealed to the requester');
select throws_ok($$ select public.send_friend_request(tests.uid('cleo')) $$, 'request_declined', 'the declined person cannot resend');
delete from public.friendships where addressee_id = tests.uid('cleo');
select is((select count(*)::int from public.friendships where addressee_id = tests.uid('cleo')), 1,
  'the declined person cannot delete the declined row to resend');
select tests.as_user('cleo');
select is((select friendship from public.search_people('ana')), 'none', 'the decliner sees no relationship');
select is((public.send_friend_request(tests.uid('ana'))).status, 'pending', 'the decliner can still reach out later');

-- answering someone else's request
select tests.as_user('eve');
select throws_ok(format($$ select public.respond_friend_request(%L, true) $$,
  (select id from public.friendships where addressee_id = tests.uid('ana') and status = 'pending')), 'request_not_found',
  'only the addressee can answer a request');

-- mutuals + friends list
select tests.as_service();
insert into public.friendships (requester_id, addressee_id, status) values
  (tests.uid('eve'), tests.uid('ana'), 'accepted'), (tests.uid('eve'), tests.uid('bob'), 'accepted');
select tests.as_user('ana');
select results_eq($$ select display_name from public.get_mutual_friends(tests.uid('bob')) $$, $$ values ('Eve Bose') $$, 'mutual friends');
select results_eq($$ select display_code from public.get_mutual_courses(tests.uid('bob')) $$, $$ values ('SEG 3102') $$, 'mutual courses');
select results_eq($$ select display_name from public.get_my_friends() order by 1 $$, $$ values ('Bob'), ('Eve Bose') $$, 'friends list');
select lives_ok($$ select public.remove_friend(tests.uid('bob')) $$, 'unfriend');
select results_eq($$ select display_name from public.get_my_friends() $$, $$ values ('Eve Bose') $$, 'friend removed');

-- blocks
insert into public.blocks values (auth.uid(), tests.uid('dax'));
select is((select count(*)::int from public.search_people('dax')), 0, 'blocked users are hidden from search');
select is((select count(*)::int from public.get_mutual_courses(tests.uid('dax'))), 0, 'no mutuals with a blocked user');
select tests.as_user('dax');
select throws_ok($$ select public.send_friend_request(tests.uid('ana')) $$, 'not_allowed', 'a blocked user cannot send a request');
select tests.as_user('newbie');
select throws_ok($$ select public.send_friend_request(tests.uid('ana')) $$, 'not_allowed', 'a not-onboarded user cannot send requests');

select * from finish();
rollback;
