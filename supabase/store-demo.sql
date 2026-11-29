-- STORE SCREENSHOT DATA: LOCAL database only (never lock-in-dev / production).
-- Fills the app with believable activity around YOUR local account so you can capture the
-- App Store / Play screenshots (docs/STORE_LISTING.md → "Screenshots to capture").
--
-- 1. Sign up in the app against your LOCAL Supabase (code email in Mailpit, http://127.0.0.1:54324),
--    finish onboarding (any name; add a profile photo of yourself or a consenting friend).
-- 2. npm run db:dev-accounts                       (Ana, Bob, Cy, Dee)
-- 3. npm run db:store-demo -- you@uottawa.ca        (this file; re-run any time, it resets the demo)
--
-- What it does: 6 more students; you take SEG 3102, CSI 2110, MAT 1341; friends with Ana, Bob,
-- Maya and Leo (Zoe sent you a request); 9 people locked in right now across 7 buildings (3 at
-- Morisset); ~7 weeks of lock-ins and a 10 h weekly goal: a 6-week streak, this week in progress.
-- It ENDS your open session and REPLACES your past lock-ins (local test data only).

select set_config('demo.me', :'me_email', false);

do $$
declare
  v_school constant uuid := '00000000-0000-4000-8000-000000000001';
  v_pass constant text := extensions.crypt('lockin-dev', extensions.gen_salt('bf'));
  v_me uuid;
  r record;
  k int;
begin
  select id into v_me from auth.users where email = lower(current_setting('demo.me'));
  if v_me is null then
    raise exception 'No local account for %. Sign up in the app first (step 1).', current_setting('demo.me');
  end if;
  if not exists (select 1 from public.profiles where id = 'd0000000-0000-4000-8000-00000000000a') then
    raise exception 'Run npm run db:dev-accounts first (step 2).';
  end if;

  -- 6 more students (same shape as dev-accounts.sql) -----------------------------------------
  for r in
    select * from (values
      ('d0000000-0000-4000-8000-0000000000e1'::uuid, 'maya.dev@uottawa.ca', 'Maya', 'Psychology', 2, 'owl', array['MAT1341']),
      ('d0000000-0000-4000-8000-0000000000e2'::uuid, 'leo.dev@uottawa.ca', 'Leo', 'Mechanical Engineering', 3, 'koala', array['MAT1341']),
      ('d0000000-0000-4000-8000-0000000000e3'::uuid, 'zoe.dev@uottawa.ca', 'Zoé', 'Software Engineering', 2, 'cat', array['SEG3102']),
      ('d0000000-0000-4000-8000-0000000000e4'::uuid, 'sam.dev@uottawa.ca', 'Sam', 'Economics', 1, 'penguin', array['ECO1102']),
      ('d0000000-0000-4000-8000-0000000000e5'::uuid, 'noor.dev@uottawa.ca', 'Noor', 'Computer Science', 2, 'hamster', array['CSI2110']),
      ('d0000000-0000-4000-8000-0000000000e6'::uuid, 'theo.dev@uottawa.ca', 'Théo', 'Mathematics', 1, 'whale', array['MAT1341'])
    ) as t(id, email, name, program, year, icon, courses)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', r.id, 'authenticated', 'authenticated', r.email, v_pass, now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
    ) on conflict (id) do nothing;
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), r.id, r.id::text, 'email',
            jsonb_build_object('sub', r.id::text, 'email', r.email, 'email_verified', true), now(), now(), now())
    on conflict do nothing;
    insert into public.profile_private (user_id, date_of_birth, accepted_terms_at)
    values (r.id, date '2004-02-14', now()) on conflict do nothing;
    update public.profiles
    set display_name = r.name, program = r.program, year = r.year, icon = r.icon,
        onboarded_at = coalesce(onboarded_at, now())
    where id = r.id;
    insert into public.courses (school_id, code, display_code)
    select v_school, c, substr(c, 1, 3) || ' ' || substr(c, 4) from unnest(r.courses) c
    on conflict (school_id, code) do nothing;
    insert into public.user_courses (user_id, course_id)
    select r.id, co.id from public.courses co where co.school_id = v_school and co.code = any (r.courses)
    on conflict do nothing;
  end loop;

  -- Your classes ----------------------------------------------------------------------------
  insert into public.courses (school_id, code, display_code) values
    (v_school, 'SEG3102', 'SEG 3102'), (v_school, 'CSI2110', 'CSI 2110'), (v_school, 'MAT1341', 'MAT 1341')
  on conflict (school_id, code) do nothing;
  insert into public.user_courses (user_id, course_id)
  select v_me, id from public.courses where school_id = v_school and code in ('SEG3102', 'CSI2110', 'MAT1341')
  on conflict do nothing;

  -- Friends: Ana, Bob, Maya, Leo; Zoé → you is pending ------------------------------------------
  delete from public.friendships where v_me in (requester_id, addressee_id);
  insert into public.friendships (requester_id, addressee_id, status) values
    ('d0000000-0000-4000-8000-00000000000a', v_me, 'accepted'),
    ('d0000000-0000-4000-8000-00000000000b', v_me, 'accepted'),
    ('d0000000-0000-4000-8000-0000000000e1', v_me, 'accepted'),
    (v_me, 'd0000000-0000-4000-8000-0000000000e2', 'accepted'),
    ('d0000000-0000-4000-8000-0000000000e3', v_me, 'pending');

  -- Who's locked in right now (ends everyone's open session first) ---------------------------
  update public.lock_in_sessions set ended_at = now()
  where ended_at is null and (user_id = v_me or user_id::text like 'd0000000-0000-4000-8000-%');
  for r in
    select * from (values
      ('d0000000-0000-4000-8000-00000000000a'::uuid, 'MRT', '3', 'friends'::public.session_visibility, 'SEG3102', 'together'::public.session_note_type, 35),
      ('d0000000-0000-4000-8000-0000000000e1'::uuid, 'MRT', '3', 'friends', null, 'silent', 50),
      ('d0000000-0000-4000-8000-00000000000d'::uuid, 'MRT', '2', 'classmates', 'SEG3102', null, 20),
      ('d0000000-0000-4000-8000-00000000000b'::uuid, 'STEM', '4', 'friends', 'CSI2110', null, 70),
      ('d0000000-0000-4000-8000-0000000000e2'::uuid, 'CRX', '2', 'friends', 'MAT1341', 'together', 15),
      ('d0000000-0000-4000-8000-0000000000e3'::uuid, 'UCU', '1', 'classmates', 'SEG3102', null, 40),
      ('d0000000-0000-4000-8000-0000000000e5'::uuid, 'FSS', '5', 'classmates', 'CSI2110', 'silent', 25),
      ('d0000000-0000-4000-8000-0000000000e6'::uuid, 'DMS', '6', 'classmates', 'MAT1341', null, 55),
      ('d0000000-0000-4000-8000-00000000000c'::uuid, 'TBT', '1', 'friends', null, null, 10)
    ) as t(uid, building, floor, vis, course, note, minutes_ago)
  loop
    insert into public.lock_in_sessions (user_id, building_id, floor, visibility, course_id, note_type, planned_minutes, started_at, expires_at)
    select r.uid, b.id, r.floor, r.vis, (select id from public.courses where school_id = v_school and code = r.course),
           r.note, 120, now() - make_interval(mins => r.minutes_ago), now() - make_interval(mins => r.minutes_ago) + interval '2 hours'
    from public.buildings b where b.short_name = r.building;
  end loop;

  -- Your history: 48 days of lock-ins ending yesterday + 45 min today ----------------------------
  -- Past weeks: ~13 h each (the 10 h goal is reached → a multi-week streak). THIS week is kept
  -- under the goal on purpose (≤ 6 × 89 min + 45 min < 10 h), so the goal card shows "in progress".
  delete from public.lock_in_sessions where user_id = v_me;
  for k in 1..48 loop
    insert into public.lock_in_sessions (user_id, building_id, floor, visibility, course_id, planned_minutes, started_at, expires_at, ended_at)
    select v_me, b.id, '2', 'friends', c.id, 240, st, st + interval '4 hours',
           st + make_interval(mins => case
             when (now() at time zone 'America/Toronto')::date - k >= date_trunc('week', now() at time zone 'America/Toronto')::date
             then 50 + (k * 13) % 40     -- this week: 50–89 min a day
             else 60 + (k * 37) % 120    -- past weeks: 60–179 min a day
           end)
    from (select (((now() at time zone 'America/Toronto')::date - k) + make_time(10 + (k * 5) % 9, 0, 0))
                 at time zone 'America/Toronto' as st) x,
         public.buildings b, public.courses c
    where b.short_name = (array['MRT', 'STEM', 'CRX', 'MRT'])[1 + k % 4]
      and c.school_id = v_school and c.code = (array['SEG3102', 'CSI2110', 'MAT1341'])[1 + k % 3];
  end loop;
  insert into public.lock_in_sessions (user_id, building_id, floor, visibility, planned_minutes, started_at, expires_at, ended_at)
  select v_me, id, '3', 'friends', 60, now() - interval '3 hours', now() - interval '2 hours', now() - interval '2 hours 15 minutes'
  from public.buildings where short_name = 'MRT';

  -- Weekly goal (10 h) since 6 weeks ago → a 6-week streak, this week in progress (SP9) --------
  delete from public.weekly_goals where user_id = v_me;
  insert into public.weekly_goals (user_id, week_start, minutes, created_at)
  values (v_me, date_trunc('week', now() at time zone 'America/Toronto')::date - 42, 600, now() - interval '42 days');

  raise notice 'Store demo ready for % (pull to refresh / reopen the tabs).', current_setting('demo.me');
end $$;
