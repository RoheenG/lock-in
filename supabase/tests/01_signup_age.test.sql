-- Hard rules 1 + 2: university email only, 18+ only, DOB private and set once.
begin;
select no_plan();

-- BEFORE INSERT trigger on auth.users (replaced the Auth hook, which failed on hosted) ----
select has_trigger('auth', 'users', 'enforce_signup_email', 'sign-up email trigger is installed');
select hasnt_function('public', 'hook_before_user_created', array['jsonb'], 'the broken Auth hook function is gone');
select throws_ok($$ insert into auth.users (id, email) values (gen_random_uuid(), 'bad@gmail.com') $$,
  'email_domain_not_allowed', 'a non-university email cannot become a user');
select throws_ok($$ insert into auth.users (id, email) values (gen_random_uuid(), 'x@uottawa.ca.evil.com') $$,
  'email_domain_not_allowed', 'a look-alike domain is rejected');
select throws_ok($$ insert into auth.users (id, phone) values (gen_random_uuid(), '15555550100') $$,
  'email_domain_not_allowed', 'a user without an email (phone sign-up) is rejected');
select lives_ok($$ insert into auth.users (id, email, email_confirmed_at) values (gen_random_uuid(), 'Mixed.Case@UOttawa.ca', now()) $$,
  'an @uottawa.ca email is accepted (case-insensitive)');
select is((select count(*)::int from auth.users where email ilike '%gmail%' or email ilike '%evil%'), 0,
  'no rejected user was created');
select tests.create_user('kid', false);
select tests.create_user('adult', false);
select tests.create_user('ana');
select is((select s.slug from public.profiles p join public.schools s on s.id = p.school_id where p.id = tests.uid('kid')),
  'uottawa', 'profile is created with the school from the email domain');

-- Under 18: locked for good, DOB not stored ---------------------------------------
select tests.as_user('kid');
select is(public.submit_date_of_birth((current_date - interval '17 years')::date, true), 'age_blocked',
  'under-18 DOB returns age_blocked');
select is(public.submit_date_of_birth(date '1990-01-01', true), 'age_blocked',
  'retrying with an adult date stays age_blocked');
select is((select count(*)::int from public.profile_private), 0, 'minor''s DOB is not stored');
select throws_ok($$ select public.complete_onboarding() $$, 'not_allowed', 'age-blocked user cannot finish onboarding');
select is((select count(*)::int from public.profiles where id = tests.uid('ana')), 0,
  'age-blocked user cannot see other students');

-- Adult: DOB set once ------------------------------------------------------------
select tests.as_user('adult');
select throws_ok($$ select public.submit_date_of_birth(date '2000-05-05', false) $$, 'terms_not_accepted',
  'terms must be accepted');
select throws_ok($$ select public.submit_date_of_birth(current_date + 1, true) $$, 'invalid_date_of_birth',
  'future DOB rejected');
select is(public.submit_date_of_birth(date '2000-05-05', true), 'ok', 'adult DOB accepted');
select throws_ok($$ select public.submit_date_of_birth(date '1999-05-05', true) $$, 'date_of_birth_already_set',
  'DOB cannot be changed');
select is((select date_of_birth from public.profile_private), date '2000-05-05', 'owner can read own DOB');
select tests.as_user('ana');
select is((select count(*)::int from public.profile_private where user_id <> auth.uid()), 0, 'nobody can read someone else''s DOB');

-- Column protection ----------------------------------------------------------------
select throws_like($$ insert into public.profile_private values (auth.uid(), '1990-01-01', now()) $$,
  '%permission denied%', 'clients cannot write profile_private directly');
select throws_like($$ update public.profiles set is_suspended = true where id = auth.uid() $$,
  '%permission denied%', 'clients cannot change is_suspended');
select throws_like($$ update public.profiles set onboarded_at = now() where id = auth.uid() $$,
  '%permission denied%', 'clients cannot change onboarded_at');
select throws_like($$ update public.profiles set age_blocked_at = null where id = auth.uid() $$,
  '%permission denied%', 'clients cannot clear age_blocked_at');
select lives_ok($$ update public.profiles set display_name = 'Ana B' where id = auth.uid() $$,
  'clients can edit their own display name');

-- 18+ trigger re-checks every write, even from the server --------------------------
select tests.as_service();
select throws_ok(format($$ insert into public.profile_private values (%L, %L, now()) $$,
  tests.uid('adult') , (current_date - interval '10 years')::date), 'under_18',
  'trigger rejects an under-18 DOB on any write');

-- Deleting an age-blocked account keeps only an email hash; re-sign-up blocked --------
delete from auth.users where id = tests.uid('kid');
select is((select count(*)::int from public.age_blocked_emails), 1, 'email hash kept after deleting a minor');
select throws_ok($$ insert into auth.users (id, email) values (gen_random_uuid(), ' KID@uottawa.ca') $$,
  'email_not_allowed', 'the same email cannot sign up again (any case/spacing)');
select lives_ok($$ insert into auth.users (id, email, email_confirmed_at) values (gen_random_uuid(), 'adult2@uottawa.ca', now()) $$,
  'other emails are unaffected');

select * from finish();
rollback;
