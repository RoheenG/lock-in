-- H8: the Lock In screen remembers my last visibility + course, read from my own most
-- recent session. Only I can read it (even for a private "Just me" session).
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob']) h;
insert into public.friendships (requester_id, addressee_id, status) values (tests.uid('ana'), tests.uid('bob'), 'accepted');
insert into public.courses (school_id, code, display_code)
  values ('00000000-0000-4000-8000-000000000001', 'STA2391', 'STA 2391');
insert into public.user_courses (user_id, course_id)
  values (tests.uid('ana'), (select id from public.courses where code = 'STA2391'));

select hasnt_column('public', 'profiles', 'default_visibility', 'the Settings default is gone (H8)');

create function pg_temp.last_choice() returns text language sql as $$
  select s.visibility::text || '/' || coalesce(c.code, '-')
  from public.lock_in_sessions s left join public.courses c on c.id = s.course_id
  where s.user_id = auth.uid() order by s.started_at desc limit 1
$$;

select tests.as_user('ana');
select is(pg_temp.last_choice(), null, 'never locked in: nothing to remember');
select public.start_lock_in((select id from public.buildings where short_name = 'MRT'), '2', 60, 'classmates',
  (select id from public.courses where code = 'STA2391'));
select public.end_lock_in();
select is(pg_temp.last_choice(), 'classmates/STA2391', 'remembers Friends + classmates and the course after it ended');
-- (inside one test transaction now() never moves, so backdate the first session)
select tests.as_service();
update public.lock_in_sessions set started_at = started_at - interval '1 day', expires_at = expires_at - interval '1 day',
  ended_at = ended_at - interval '1 day' where user_id = tests.uid('ana');
select tests.as_user('ana');
select public.start_lock_in((select id from public.buildings where short_name = 'MRT'), '2', 60, 'private');
select public.end_lock_in();
select is(pg_temp.last_choice(), 'private/-', 'the most recent session wins (Just me, no course)');

-- nobody else can read my sessions' choices: a private session is never visible to a friend
select tests.as_user('bob');
select is((select count(*)::int from public.lock_in_sessions
           where user_id = tests.uid('ana') and visibility = 'private'), 0,
  'a friend cannot read my private session');

select * from finish();
rollback;
