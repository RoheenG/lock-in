-- Hard rules 3, 5, 6, 9: who can see whom. Sessions: private = owner only;
-- friends = friends; classmates = friends + people enrolled in THAT course.
-- Never across a block, never suspended users. Map rows carry the public icon; the photo path only for friends (09_icons_photos).
begin;
select no_plan();

select tests.create_user(h) from unnest(array['ana','fri','cls','oth','str','blk','sus']) h;
insert into public.friendships (requester_id, addressee_id, status) values
  (tests.uid('ana'), tests.uid('fri'), 'accepted'),
  (tests.uid('ana'), tests.uid('blk'), 'accepted'),
  (tests.uid('ana'), tests.uid('sus'), 'accepted');
insert into public.courses (school_id, code, display_code)
  select id, 'SEG3102', 'SEG 3102' from public.schools where slug = 'uottawa';
insert into public.courses (school_id, code, display_code)
  select id, 'CSI2110', 'CSI 2110' from public.schools where slug = 'uottawa';
insert into public.user_courses
  select tests.uid(h), (select id from public.courses where code = 'SEG3102') from unnest(array['ana','cls']) h;
insert into public.user_courses values (tests.uid('oth'), (select id from public.courses where code = 'CSI2110'));

-- A session for `who` with given visibility (written as the server would).
create function pg_temp.session(who text, vis public.session_visibility, course text default null)
returns uuid language sql as $$
  update public.lock_in_sessions set ended_at = now() where user_id = tests.uid(who) and ended_at is null;
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, expires_at, course_id)
  select tests.uid(who), b.id, '2', vis, 60, now() + interval '1 hour',
         (select id from public.courses where code = course)
  from public.buildings b where b.short_name = 'MRT'
  returning id $$;
create function pg_temp.sees(viewer text, owner text) returns boolean language plpgsql as $$
declare r boolean;
begin
  perform tests.as_user(viewer);
  select exists (select 1 from public.campus_activity where user_id = tests.uid(owner)) into r;
  perform tests.as_service();
  return r;
end $$;
grant execute on all functions in schema pg_temp to authenticated;

-- friends visibility -----------------------------------------------------------
select pg_temp.session('ana', 'friends');
select ok(pg_temp.sees('fri', 'ana'), 'friends: a friend sees it');
select ok(not pg_temp.sees('cls', 'ana'), 'friends: a classmate who is not a friend does not');
select ok(not pg_temp.sees('str', 'ana'), 'friends: a stranger does not');
select ok(pg_temp.sees('ana', 'ana'), 'owner always sees their own session');

-- classmates visibility --------------------------------------------------------
select pg_temp.session('ana', 'classmates', 'SEG3102');
select ok(pg_temp.sees('cls', 'ana'), 'classmates: someone enrolled in that course sees it');
select ok(pg_temp.sees('fri', 'ana'), 'classmates: friends see it too');
select ok(not pg_temp.sees('oth', 'ana'), 'classmates: someone in a different course does not');
select ok(not pg_temp.sees('str', 'ana'), 'classmates: a stranger does not');
select throws_ok($$ select pg_temp.session('ana', 'classmates') $$, '23514', null,
  'classmates visibility requires a course (check constraint)');

-- private visibility -----------------------------------------------------------
select pg_temp.session('ana', 'private');
select ok(pg_temp.sees('ana', 'ana'), 'private: owner sees it');
select ok(not pg_temp.sees('fri', 'ana'), 'private: friends do not');
select ok(not pg_temp.sees('cls', 'ana'), 'private: classmates do not');

-- blocks (both directions) ------------------------------------------------------
select pg_temp.session('ana', 'friends');
insert into public.blocks values (tests.uid('blk'), tests.uid('ana'));
select ok(not pg_temp.sees('blk', 'ana'), 'blocker no longer sees the blocked person''s session');
select tests.as_user('ana');
select is((select count(*)::int from public.profiles where id = tests.uid('blk')), 0, 'blocked person cannot see the blocker''s profile');
select is((select count(*)::int from public.friendships where tests.uid('blk') in (requester_id, addressee_id)), 0,
  'blocking removed the friendship');
select tests.as_service();

-- suspended users are hidden everywhere --------------------------------------------
select pg_temp.session('sus', 'friends');
update public.profiles set is_suspended = true where id = tests.uid('sus');
select ok(not pg_temp.sees('ana', 'sus'), 'a suspended friend''s session is hidden');
select tests.as_user('ana');
select is((select count(*)::int from public.profiles where id = tests.uid('sus')), 0, 'a suspended profile is hidden');
select tests.as_service();

-- ended / expired sessions --------------------------------------------------------
update public.lock_in_sessions set ended_at = now() where user_id = tests.uid('ana') and ended_at is null;
select ok(not pg_temp.sees('fri', 'ana'), 'an ended session leaves the map');
select tests.as_user('fri');
select ok(exists (select 1 from public.lock_in_sessions where user_id = tests.uid('ana') and ended_at is not null),
  'a just-ended session stays readable 10 min so Realtime can deliver the "ended" update');
select tests.as_service();
insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at)
  select tests.uid('ana'), id, '1', 'friends', 60, now() - interval '2 hours', now() - interval '1 hour'
  from public.buildings where short_name = 'CRX';
select ok(not pg_temp.sees('fri', 'ana'), 'an expired (never ended) session is not on the map');

-- icon, no GPS ------------------------------------------------------------------
select hasnt_column('public', 'campus_activity', 'avatar', 'map rows no longer carry the old avatar JSON');
select has_column('public', 'campus_activity', 'icon', 'map rows carry the public icon');
select is((select count(*)::int from information_schema.columns
           where table_schema = 'public' and column_name ~* '^(lat|lng|latitude|longitude|location|gps)$'
             and table_name <> 'buildings'), 0,
  'no table except buildings has a location column (hard rule 3)');

-- RLS is on for every public table -------------------------------------------------------
select is((select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity), 0,
  'row level security is enabled on every public table');

-- not-onboarded users can't see anyone --------------------------------------------------
select tests.create_user('newbie', false);
select tests.as_user('newbie');
select is((select count(*)::int from public.profiles where id <> auth.uid()), 0, 'a not-onboarded user sees no other profiles');
select tests.as_service();

select * from finish();
rollback;
