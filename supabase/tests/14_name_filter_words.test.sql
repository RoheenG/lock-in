-- L6 follow-up: the bigger word list (LDNOOBW), v→u, stretched letters, and real names that must pass.
begin;
select no_plan();
select tests.create_user('ana');
select tests.as_user('ana');

-- Blocked: tricks
select ok(not public.name_text_allowed('fvck'), 'v for u');
select ok(not public.name_text_allowed('Cvnt'), 'v for u, whole word');
select ok(not public.name_text_allowed('fuuuuuck'), 'stretched letters');
select ok(not public.name_text_allowed('SHIIIIT'), 'stretched letters, whole word');
select ok(not public.name_text_allowed('phuck'), 'common misspelling');
select ok(not public.name_text_allowed('fuk off'), 'common misspelling, short');

-- Blocked: from the imported lists
select ok(not public.name_text_allowed('Bollocks'), 'English list');
select ok(not public.name_text_allowed('Wank'), 'English list');
select ok(not public.name_text_allowed('Pouffiasse'), 'French list');
select ok(not public.name_text_allowed('Enfoiré'), 'French list with an accent');

-- Allowed: real names / surnames / programs left out of the list on purpose
select ok(public.name_text_allowed('Peter Butt'), 'Peter (= péter without accent), Butt (surname)');
select ok(public.name_text_allowed('Lolita Hooker'), 'Lolita, Hooker');
select ok(public.name_text_allowed('Shota Poon'), 'Shota, Poon');
select ok(public.name_text_allowed('Marie Gerber'), 'Gerber');
select ok(public.name_text_allowed('Quim Santorum'), 'Quim, Santorum');
select ok(public.name_text_allowed('Gender and Sexuality Studies'), 'a real program');
select ok(public.name_text_allowed('Victor Ava Vu'), 'v→u does not create a banned word from normal names');
select ok(public.name_text_allowed('Aaaron Bass'), 'squeezing letters does not create a banned word');
select ok(public.name_text_allowed('Jessica Massey'), 'ass inside a word is fine');

-- The bigger list is used by the trigger too.
select throws_ok($$ update public.profiles set display_name = 'Fvck Face' where id = auth.uid() $$,
  '22023', 'name_not_allowed', 'trigger uses the new checks');

select * from finish();
rollback;
