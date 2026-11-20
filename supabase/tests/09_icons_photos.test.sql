-- H5: public icon + friends-only photo + default lock-in visibility.
-- Rule: the real photo (path AND file) is only ever returned to the owner and their
-- accepted friends. Everyone else (classmates, search, requests, non-friend
-- profiles, blocked, signed out) gets the public icon.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cy','dan','eve','fay']) h;
select tests.create_user('kid', false);

-- ana ↔ bob friends · ana ↔ dan friends (dan will be blocked) · ana ↔ eve friends (eve suspended)
-- cy = classmate (same course, not a friend) · fay → ana pending request
insert into public.friendships (requester_id, addressee_id, status) values
  (tests.uid('ana'), tests.uid('bob'), 'accepted'),
  (tests.uid('ana'), tests.uid('dan'), 'accepted'),
  (tests.uid('eve'), tests.uid('ana'), 'accepted'),
  (tests.uid('fay'), tests.uid('ana'), 'pending');
insert into public.courses (school_id, code, display_code)
  values ('00000000-0000-4000-8000-000000000001', 'SEG3102', 'SEG 3102');
insert into public.user_courses (user_id, course_id)
  select tests.uid(h), (select id from public.courses where code = 'SEG3102') from unnest(array['ana','cy']) h;

-- Photo row + file for ana (as the app does: upload into own folder, then upsert the row).
select tests.as_user('ana');
insert into public.profile_photos (user_id, path) values (auth.uid(), auth.uid() || '/photo-1.jpg');
select tests.as_service();
insert into storage.objects (bucket_id, name, owner)
  values ('profile-photos', tests.uid('ana') || '/photo-1.jpg', tests.uid('ana'));

create function pg_temp.photo_rows(p_viewer text) returns int language plpgsql as $$
declare n int;
begin
  perform tests.as_user(p_viewer);
  select count(*) into n from public.profile_photos where user_id = tests.uid('ana');
  perform tests.as_service();
  return n;
end $$;
create function pg_temp.photo_files(p_viewer text) returns int language plpgsql as $$
declare n int;
begin
  perform tests.as_user(p_viewer);
  select count(*) into n from storage.objects
  where bucket_id = 'profile-photos' and name like tests.uid('ana') || '/%';
  perform tests.as_service();
  return n;
end $$;
create function pg_temp.profile_photo(p_viewer text) returns text language plpgsql as $$
declare v text;
begin
  perform tests.as_user(p_viewer);
  select photo_path into v from public.get_user_profile(tests.uid('ana'));
  perform tests.as_service();
  return v;
end $$;

-- schema ------------------------------------------------------------------------------
select hasnt_column('public', 'profiles', 'photo_path', 'profiles no longer holds the photo path (anyone could read it)');
select is((select count(*)::int from public.profile_icons), 24, '24 preset icons');
select ok((select icon is not null from public.profiles where id = tests.uid('ana')), 'onboarded users have an icon');
select is((select default_visibility::text from public.profiles where id = tests.uid('ana')), 'friends',
  'default lock-in visibility is Friends');

-- who CAN see the photo: owner + accepted friends --------------------------------------
select is(pg_temp.photo_rows('ana'), 1, 'owner reads own photo row');
select is(pg_temp.photo_rows('bob'), 1, 'a friend reads the photo row');
select is(pg_temp.photo_files('ana'), 1, 'owner can read own photo file');
select is(pg_temp.photo_files('bob'), 1, 'a friend can read the photo file');
select is(pg_temp.profile_photo('ana'), tests.uid('ana') || '/photo-1.jpg', 'own profile returns the photo');
select is(pg_temp.profile_photo('bob'), tests.uid('ana') || '/photo-1.jpg', 'a friend''s profile view returns the photo');

-- who CANNOT: classmate, pending requester, not onboarded, signed out -------------------
select is(pg_temp.photo_rows('cy'), 0, 'a classmate (not a friend) cannot read the photo row');
select is(pg_temp.photo_files('cy'), 0, 'a classmate cannot read the photo file');
select is(pg_temp.profile_photo('cy'), null, 'a classmate gets no photo on the profile (icon only)');
select is((select icon from public.get_user_profile(tests.uid('ana'))), null::text, 'sanity: service role is not a viewer');
select tests.as_user('cy');
select isnt((select icon from public.get_user_profile(tests.uid('ana'))), null, 'a classmate still gets the public icon');
select tests.as_service();
select is(pg_temp.photo_rows('fay'), 0, 'someone with a pending request cannot read the photo');
select is(pg_temp.photo_files('fay'), 0, 'someone with a pending request cannot read the file');
select is(pg_temp.photo_rows('kid'), 0, 'a user who is not onboarded cannot read the photo');
set local role anon;
select throws_ok($$ select * from public.profile_photos $$, '42501', null, 'signed out: no access to photo rows');
select is((select count(*)::int from storage.objects where bucket_id = 'profile-photos'), 0, 'signed out: no photo files');
select tests.as_service();

-- lists: search, requests, map, join requests -------------------------------------------
select tests.as_user('bob');
select is((select photo_path from public.search_people('Ana')), tests.uid('ana') || '/photo-1.jpg', 'search: a friend gets the photo');
select is((select photo_path from public.get_my_friends() where user_id = tests.uid('ana')),
  tests.uid('ana') || '/photo-1.jpg', 'friends list carries the photo');
select tests.as_user('cy');
select is((select photo_path from public.search_people('Ana')), null, 'search: a non-friend gets no photo');
select isnt((select icon from public.search_people('Ana')), null, 'search: a non-friend gets the icon');
select tests.as_user('ana');
select is((select icon from public.get_friend_requests() where user_id = tests.uid('fay')),
  (select icon from public.profiles where id = tests.uid('fay')), 'requests carry the icon');

select tests.as_user('ana');
select public.start_lock_in((select id from public.buildings where short_name = 'STEM'), '3', 60, 'classmates',
  (select id from public.courses where code = 'SEG3102'));
select tests.as_user('bob');
select is((select photo_path from public.campus_activity where user_id = tests.uid('ana')),
  tests.uid('ana') || '/photo-1.jpg', 'map: a friend gets the photo');
select tests.as_user('cy');
select is((select count(*)::int from public.campus_activity where user_id = tests.uid('ana')), 1,
  'map: the classmate sees the classmates session');
select is((select photo_path from public.campus_activity where user_id = tests.uid('ana')), null,
  'map: a classmate gets no photo (Classmates mode = icon)');
select isnt((select icon from public.campus_activity where user_id = tests.uid('ana')), null, 'map: classmate gets the icon');
select public.request_to_join((select session_id from public.campus_activity where user_id = tests.uid('ana')));
select tests.as_user('ana');
select is((select other_photo_path from public.get_my_invites() where other_user_id = tests.uid('cy')), null,
  'a join request from a classmate shows their icon, not a photo');

-- blocked / suspended / unfriended lose the photo ---------------------------------------
select tests.as_service();
update public.profiles set is_suspended = true where id = tests.uid('eve');
select is(pg_temp.photo_rows('eve'), 0, 'a suspended friend cannot read the photo');
select is(pg_temp.photo_files('eve'), 0, 'a suspended friend cannot read the file');
select is(pg_temp.photo_files('dan'), 1, 'dan (a friend) can read the file before the block');
insert into public.blocks values (tests.uid('ana'), tests.uid('dan'));
select is(pg_temp.photo_rows('dan'), 0, 'blocked: no photo row');
select is(pg_temp.photo_files('dan'), 0, 'blocked: no photo file');
select tests.as_user('ana');
select is((select count(*)::int from public.get_blocked_users() where user_id = tests.uid('dan') and icon is not null), 1,
  'blocked list shows the icon');
delete from public.friendships where tests.uid('bob') in (requester_id, addressee_id);
select tests.as_service();
select is(pg_temp.photo_rows('bob'), 0, 'unfriended: no photo row');
select is(pg_temp.photo_files('bob'), 0, 'unfriended: no photo file');

-- writes: only your own photo row, inside your own folder --------------------------------
select tests.as_user('cy');
select throws_ok($$ insert into public.profile_photos (user_id, path) values (tests.uid('ana'), tests.uid('ana') || '/x.jpg') $$,
  '42501', null, 'cannot add a photo row for someone else');
update public.profile_photos set path = tests.uid('ana') || '/evil.jpg' where user_id = tests.uid('ana');
select tests.as_user('ana');
select is((select path from public.profile_photos where user_id = auth.uid()), auth.uid() || '/photo-1.jpg',
  'someone else cannot change my photo');
select throws_ok($$ update public.profile_photos set path = tests.uid('cy') || '/x.jpg' where user_id = auth.uid() $$,
  '23514', null, 'photo path must be inside my own folder');
delete from public.profile_photos where user_id = auth.uid();
select is((select count(*)::int from public.profile_photos where user_id = auth.uid()), 0, 'owner can remove the photo');

-- icon + default visibility: own row only, valid values only -----------------------------
update public.profiles set icon = 'frog', default_visibility = 'classmates' where id = auth.uid();
select is((select icon || '/' || default_visibility from public.profiles where id = auth.uid()), 'frog/classmates',
  'owner can change icon and default visibility');
select throws_ok($$ update public.profiles set icon = 'not_an_icon' where id = auth.uid() $$, '23503', null,
  'only preset icons are allowed');
select throws_ok($$ update public.profiles set avatar = '{}' where id = auth.uid() $$, '42501', null,
  'the old avatar JSON can no longer be written');
select tests.as_user('cy');
update public.profiles set icon = 'cat' where id = tests.uid('ana');
select tests.as_service();
select is((select icon from public.profiles where id = tests.uid('ana')), 'frog', 'cannot change someone else''s icon');

-- onboarding requires an icon ------------------------------------------------------------
insert into public.profile_private (user_id, date_of_birth, accepted_terms_at)
  values (tests.uid('kid'), date '2000-01-01', now());
update public.profiles set display_name = 'Kid', program = 'SEG', year = 1 where id = tests.uid('kid');
select tests.as_user('kid');
select throws_ok($$ select public.complete_onboarding() $$, 'icon_missing', 'onboarding needs an icon');
update public.profiles set icon = 'star' where id = auth.uid();
select lives_ok($$ select public.complete_onboarding() $$, 'with an icon, onboarding completes');

-- the icon catalogue is public, read-only ------------------------------------------------
select tests.as_service();
set local role anon;
select is((select count(*)::int from public.profile_icons), 24, 'icons are readable before sign-in');
select throws_ok($$ insert into public.profile_icons (id, sort_order) values ('hack', 99) $$, '42501', null,
  'clients cannot add icons');

select * from finish();
rollback;
