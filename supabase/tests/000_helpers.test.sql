-- =============================================================================
-- Test helpers (runs first; NOT rolled back so later files can use them).
-- Only exists in local/CI test databases: `npx supabase test db`.
--
--   tests.create_user('ana')            onboarded adult ana@uottawa.ca, returns id
--   tests.create_user('kid', false)     signed up but not onboarded (no DOB yet)
--   tests.uid('ana')                    id by handle
--   tests.as_user('ana')                act as ana (role authenticated + JWT sub)
--   tests.as_service()                  back to the test runner (postgres)
-- =============================================================================
begin;
select plan(1);

create schema if not exists tests;
grant usage on schema tests to anon, authenticated;

-- security definer: called while acting as a user, who can't read auth.users.
create or replace function tests.uid(p_handle text)
returns uuid language sql stable security definer set search_path = ''
as $$ select id from auth.users where email = p_handle || '@uottawa.ca' $$;

create or replace function tests.create_user(p_handle text, p_onboard boolean default true)
returns uuid language plpgsql
as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, email, email_confirmed_at) values (v_id, p_handle || '@uottawa.ca', now());
  if p_onboard then
    insert into public.profile_private (user_id, date_of_birth, accepted_terms_at)
    values (v_id, date '2000-01-01', now());
    update public.profiles
    set display_name = initcap(p_handle), program = 'Software Engineering', year = 3,
        avatar = '{"base":"mint"}', onboarded_at = now()
    where id = v_id;
  end if;
  return v_id;
end $$;

create or replace function tests.as_user(p_handle text)
returns void language plpgsql
as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', tests.uid(p_handle), 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

create or replace function tests.as_service()
returns void language plpgsql
as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
end $$;

grant execute on all functions in schema tests to anon, authenticated;

select has_function('tests', 'as_user', array['text'], 'test helpers installed');
select * from finish();
commit;
