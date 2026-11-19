-- DEV TEST ACCOUNTS: local database only. They have a password ("lockin-dev") so the
-- dev-only "Dev accounts" panel on the sign-in screen can sign in without an email code.
-- Real accounts never have a password: email code stays the only real sign-in method.
-- NOT in seed.sql on purpose: CI and the pgTAP tests expect an empty database.
-- Load it locally with `npm run db:dev-accounts` (again after every `npm run db:reset`).
-- Safe to re-run (fixed ids + on conflict do nothing).

do $$
declare
  v_school constant uuid := '00000000-0000-4000-8000-000000000001';
  v_pass constant text := extensions.crypt('lockin-dev', extensions.gen_salt('bf'));
  r record;
begin
  for r in
    select * from (values
      ('d0000000-0000-4000-8000-00000000000a'::uuid, 'ana.dev@uottawa.ca', 'Ana', 'Software Engineering', 2,
        '{"v":1,"base":"pink","skin":"tone2","face":"smile","hair":"bob","hairColor":"black","outfit":"hoodie","outfitColor":"berry","hat":null,"accessory":"round"}'::jsonb,
        array['SEG3102', 'CSI2110']),
      ('d0000000-0000-4000-8000-00000000000b'::uuid, 'bob.dev@uottawa.ca', 'Bob', 'Computer Science', 3,
        '{"v":1,"base":"sky","skin":"tone4","face":"grin","hair":"short","hairColor":"darkBrown","outfit":"tee","outfitColor":"navy","hat":"cap","accessory":null}'::jsonb,
        array['CSI2110', 'MAT1341']),
      ('d0000000-0000-4000-8000-00000000000c'::uuid, 'cy.dev@uottawa.ca', 'Cy', 'Biomedical Science', 1,
        '{"v":1,"base":"mint","skin":"tone3","face":"chill","hair":"curly","hairColor":"auburn","outfit":"sweater","outfitColor":"mint","hat":null,"accessory":null}'::jsonb,
        array['BIO1130']),
      ('d0000000-0000-4000-8000-00000000000d'::uuid, 'dee.dev@uottawa.ca', 'Dee', 'Software Engineering', 2,
        '{"v":1,"base":"butter","skin":"tone5","face":"wink","hair":"locs","hairColor":"black","outfit":"overalls","outfitColor":"sky","hat":"beanie","accessory":"sunglasses"}'::jsonb,
        array['SEG3102'])
    ) as t(id, email, name, program, year, avatar, courses)
  loop
    -- Token columns must be '' (not NULL) or the auth server can't read the row.
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', r.id, 'authenticated', 'authenticated', r.email, v_pass, now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
    ) on conflict (id) do nothing;
    -- Re-running restores the dev password (e.g. after testing Settings → Password as them).
    update auth.users set encrypted_password = v_pass where id = r.id;

    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), r.id, r.id::text, 'email',
            jsonb_build_object('sub', r.id::text, 'email', r.email, 'email_verified', true), now(), now(), now())
    on conflict do nothing;

    insert into public.profile_private (user_id, date_of_birth, accepted_terms_at)
    values (r.id, date '2003-05-01', now()) on conflict do nothing;

    update public.profiles
    set display_name = r.name, program = r.program, year = r.year, avatar = r.avatar,
        onboarded_at = coalesce(onboarded_at, now())
    where id = r.id;

    insert into public.courses (school_id, code, display_code)
    select v_school, c, substr(c, 1, 3) || ' ' || substr(c, 4) from unnest(r.courses) c
    on conflict (school_id, code) do nothing;

    insert into public.user_courses (user_id, course_id)
    select r.id, co.id from public.courses co where co.school_id = v_school and co.code = any (r.courses)
    on conflict do nothing;
  end loop;

  -- Ana + Bob and Ana + Dee are friends; Bob -> Dee is a pending request.
  insert into public.friendships (requester_id, addressee_id, status) values
    ('d0000000-0000-4000-8000-00000000000a', 'd0000000-0000-4000-8000-00000000000b', 'accepted'),
    ('d0000000-0000-4000-8000-00000000000a', 'd0000000-0000-4000-8000-00000000000d', 'accepted'),
    ('d0000000-0000-4000-8000-00000000000b', 'd0000000-0000-4000-8000-00000000000d', 'pending')
  on conflict do nothing;
end $$;
