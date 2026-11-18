-- Hard rule 5: block + report (B5), and account deletion cascade (rule 10).
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','eve']) h;
insert into public.friendships (requester_id, addressee_id, status) values (tests.uid('ana'), tests.uid('bob'), 'accepted');

-- block
select tests.as_user('ana');
select lives_ok($$ insert into public.blocks values (auth.uid(), tests.uid('bob')) $$, 'a user can block');
select throws_like($$ insert into public.blocks values (tests.uid('eve'), tests.uid('bob')) $$, '%row-level security%', 'cannot block on someone else''s behalf');
select results_eq($$ select display_name from public.get_blocked_users() $$, $$ values ('Bob') $$, 'blocked list shows the person');
select tests.as_user('bob');
select is((select count(*)::int from public.blocks), 0, 'the blocked person cannot see who blocked them');
select tests.as_user('ana');
select lives_ok($$ delete from public.blocks where blocked_id = tests.uid('bob') $$, 'unblock');

-- reports
select isnt(public.submit_report(tests.uid('eve'), 'spam', 'sent me spam'), null, 'a report can be filed');
select throws_ok($$ select public.submit_report(auth.uid(), 'spam') $$, 'invalid_reported_user', 'cannot report yourself');
select throws_ok($$ select public.submit_report(tests.uid('eve'), 'spam', repeat('x', 1001)) $$, 'details_too_long', 'details max 1000 chars');
select throws_ok($$ select public.submit_report(gen_random_uuid(), 'spam') $$, 'user_not_found', 'unknown user');
select throws_like($$ insert into public.reports (reporter_id, reported_id, reason) values (auth.uid(), tests.uid('eve'), 'spam') $$,
  '%permission denied%', 'reports only through submit_report');
select throws_like($$ update public.reports set status = 'dismissed' $$, '%permission denied%', 'reporters cannot change status');
select is((select count(*)::int from public.reports), 1, 'reporter sees their own report');
select tests.as_user('eve');
select is((select count(*)::int from public.reports), 0, 'the reported person never sees reports');
select tests.as_user('ana');
select public.submit_report(tests.uid('eve'), 'spam') from generate_series(1, 9);
select throws_ok($$ select public.submit_report(tests.uid('eve'), 'spam') $$, 'rate_limited', 'max 10 reports per 24 h');

-- account deletion cascades (rows; photos are removed by the delete-account function)
select tests.as_service();
delete from auth.users where id = tests.uid('ana');
select is((select count(*)::int from public.profiles where id not in (select id from auth.users)), 0, 'deleting the auth user removes the profile');
select is((select count(*)::int from public.friendships), 0, 'and their friendships');
select is((select count(*)::int from public.reports where reporter_id is null), 10, 'reports they filed stay (reporter cleared) for moderation');

select * from finish();
rollback;
