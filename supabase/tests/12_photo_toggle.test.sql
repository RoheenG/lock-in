-- P6: "Show my private photo to friends" (privacy_settings.photo_visible_to_friends).
-- ON (default): owner + accepted friends get the photo. OFF: friends get the icon like
-- everyone else, everywhere a photo is returned; the owner still sees their own photo.
begin;
select no_plan();
select tests.create_user(h) from unnest(array['ana','bob','cy']) h;
-- ana ↔ bob friends · cy = stranger at the same school
insert into public.friendships (requester_id, addressee_id, status)
  values (tests.uid('ana'), tests.uid('bob'), 'accepted');

select tests.as_user('ana');
insert into public.profile_photos (user_id, path) values (auth.uid(), auth.uid() || '/photo-1.jpg');
select public.start_lock_in((select id from public.buildings where short_name = 'STEM'), '2', 60, 'friends', null);
select tests.as_service();
insert into storage.objects (bucket_id, name, owner)
  values ('profile-photos', tests.uid('ana') || '/photo-1.jpg', tests.uid('ana'));
-- bob invites ana (so ana appears in bob's invites list)
select tests.as_user('bob');
select public.send_invite(tests.uid('ana'));
select tests.as_service();

-- Every place a photo can come back to `viewer` for ana, as one row of paths.
create function pg_temp.seen_by(p_viewer text)
returns table (row_path text, files int, profile text, friends text, search text, map text, invites text)
language plpgsql as $$
begin
  perform tests.as_user(p_viewer);
  return query select
    (select path from public.profile_photos where user_id = tests.uid('ana')),
    (select count(*)::int from storage.objects
       where bucket_id = 'profile-photos' and name like tests.uid('ana') || '/%'),
    (select photo_path from public.get_user_profile(tests.uid('ana'))),
    (select photo_path from public.get_my_friends() where user_id = tests.uid('ana')),
    (select photo_path from public.search_people('Ana') where user_id = tests.uid('ana')),
    (select photo_path from public.campus_activity where user_id = tests.uid('ana')),
    (select other_photo_path from public.get_my_invites() where other_user_id = tests.uid('ana') limit 1);
  perform tests.as_service();
end $$;

-- default ON ------------------------------------------------------------------------------
select is((select photo_visible_to_friends from public.privacy_settings where user_id = tests.uid('ana')), null,
  'no settings row yet (defaults apply)');
select results_eq($$ select * from pg_temp.seen_by('bob') $$,
  $$ values (tests.uid('ana') || '/photo-1.jpg', 1, tests.uid('ana') || '/photo-1.jpg', tests.uid('ana') || '/photo-1.jpg',
             tests.uid('ana') || '/photo-1.jpg', tests.uid('ana') || '/photo-1.jpg', tests.uid('ana') || '/photo-1.jpg') $$,
  'default ON: a friend gets the photo everywhere (row, file, profile, friends list, search, map, invites)');

-- OFF -------------------------------------------------------------------------------------
select tests.as_user('ana');
insert into public.privacy_settings (user_id, photo_visible_to_friends) values (auth.uid(), false);
select tests.as_service();
select results_eq($$ select * from pg_temp.seen_by('bob') $$,
  $$ values (null::text, 0, null::text, null::text, null::text, null::text, null::text) $$,
  'OFF: a friend gets no photo anywhere (row, file, profile, friends list, search, map, invites)');
select tests.as_user('bob');
select isnt((select icon from public.get_user_profile(tests.uid('ana'))), null, 'OFF: the friend still gets the icon');
select is((select count(*)::int from public.campus_activity where user_id = tests.uid('ana')), 1,
  'OFF: the friend still sees ana on the map (icon pin)');
select tests.as_service();
select is((select row_path from pg_temp.seen_by('ana')), tests.uid('ana') || '/photo-1.jpg', 'OFF: the owner still reads their photo row');
select is((select files from pg_temp.seen_by('ana')), 1, 'OFF: the owner still reads their photo file');
select is((select profile from pg_temp.seen_by('ana')), tests.uid('ana') || '/photo-1.jpg', 'OFF: the owner''s own profile still shows the photo');
select is((select row_path from pg_temp.seen_by('cy')), null, 'a stranger never gets the photo');

-- nobody else can flip it -------------------------------------------------------------------
select tests.as_user('bob');
update public.privacy_settings set photo_visible_to_friends = true where user_id = tests.uid('ana');
select tests.as_service();
select is((select photo_visible_to_friends from public.privacy_settings where user_id = tests.uid('ana')), false,
  'a friend cannot turn my photo sharing back on');

-- back ON -----------------------------------------------------------------------------------
select tests.as_user('ana');
update public.privacy_settings set photo_visible_to_friends = true where user_id = auth.uid();
select tests.as_service();
select is((select map from pg_temp.seen_by('bob')), tests.uid('ana') || '/photo-1.jpg', 'ON again: the friend gets the photo back');
select is((select row_path from pg_temp.seen_by('cy')), null, 'ON: a stranger still never gets the photo');

select * from finish();
rollback;
