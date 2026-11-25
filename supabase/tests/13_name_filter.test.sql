-- L6: offensive display names / programs are rejected by the server; normal names are not.
begin;
select no_plan();
select tests.create_user('ana');

-- The list is server-only.
select tests.as_user('ana');
select throws_like($$ select * from public.banned_terms $$, '%permission denied%', 'clients cannot read the list');

-- name_text_allowed(): blocked
select ok(not public.name_text_allowed('Fuck You'), 'plain word');
select ok(not public.name_text_allowed('FUCKFACE'), 'inside a word (match-anywhere term)');
select ok(not public.name_text_allowed('f.u.c.k'), 'letters split by dots');
select ok(not public.name_text_allowed('f u c k'), 'letters split by spaces');
select ok(not public.name_text_allowed('5h1t'), 'l33t spelling');
select ok(not public.name_text_allowed('Big Shits'), 'plural of a whole-word term');
select ok(not public.name_text_allowed('Salope'), 'French');
select ok(not public.name_text_allowed('Enculé'), 'French with an accent');

-- name_text_allowed(): allowed (no false hits)
select ok(public.name_text_allowed('Ana Hancock'), 'Hancock (contains cock)');
select ok(public.name_text_allowed('Scunthorpe'), 'Scunthorpe (contains cunt)');
select ok(public.name_text_allowed('Cassidy Grape'), 'Cassidy / Grape (contain ass / rape)');
select ok(public.name_text_allowed('Pornthip'), 'Pornthip (a real Thai name)');
select ok(public.name_text_allowed('Obit Chang'), 'words are not glued together');
select ok(public.name_text_allowed('Zoë Müller-Côté'), 'accents and hyphens');
select ok(public.name_text_allowed('Computer Science'), 'a normal program');
select ok(public.name_text_allowed(null), 'null is fine (other checks handle required fields)');

-- The trigger on profiles.
select throws_ok($$ update public.profiles set display_name = 'Fuck Off' where id = auth.uid() $$,
  '22023', 'name_not_allowed', 'offensive name rejected');
select throws_ok($$ update public.profiles set program = 'Sh1t Studies' where id = auth.uid() $$,
  '22023', 'program_not_allowed', 'offensive program rejected');
select lives_ok($$ update public.profiles set display_name = 'Ana Hancock', program = 'Biology' where id = auth.uid() $$,
  'normal name + program saved');
select is((select display_name from public.profiles where id = tests.uid('ana')), 'Ana Hancock', 'name was saved');

-- Changing only another column doesn't re-check an old name (rows from before this filter).
select tests.as_service();
alter table public.profiles disable trigger profiles_check_text;
update public.profiles set display_name = 'Old Shit Name' where id = tests.uid('ana');
alter table public.profiles enable trigger profiles_check_text;
select tests.as_user('ana');
select lives_ok($$ update public.profiles set year = 2 where id = auth.uid() $$, 'other edits still work for an old name');
select throws_ok($$ update public.profiles set display_name = 'Shit 2' where id = auth.uid() $$,
  '22023', 'name_not_allowed', 'but a new offensive name is still rejected');

select * from finish();
rollback;
