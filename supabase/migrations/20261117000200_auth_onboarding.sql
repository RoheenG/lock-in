-- =============================================================================
-- Lock In — sign-up rules, onboarding RPCs, Storage and Realtime
-- =============================================================================

-- Shared helper: the school that owns an email's domain (null if not allowed).
create function public.school_for_email(p_email text)
returns uuid language sql stable security definer set search_path = ''
as $$
  select d.school_id
  from public.school_email_domains d
  where d.domain = lower(split_part(btrim(p_email), '@', 2))
    and btrim(p_email) ~* '^[^@\s]+@[^@\s]+$'
$$;
revoke execute on function public.school_for_email(text) from public, anon, authenticated;

create function public.email_sha256(p_email text)
returns text language sql immutable set search_path = ''
as $$ select encode(sha256(convert_to(lower(btrim(p_email)), 'UTF8')), 'hex') $$;

-- ---------------------------------------------------------------------------
-- Auth hook: "Before User Created". Runs before Supabase Auth creates a user,
-- so a non-university email gets a clear error and no account is ever made.
-- Enabled in supabase/config.toml (local) and in Dashboard → Auth → Hooks (prod).
-- ---------------------------------------------------------------------------
create function public.hook_before_user_created(event jsonb)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_email text := event -> 'user' ->> 'email';
begin
  if v_email is null or v_email = '' then
    return jsonb_build_object('error', jsonb_build_object(
      'http_code', 400,
      'message', 'Sign up with your university email address.'));
  end if;

  if public.school_for_email(v_email) is null then
    return jsonb_build_object('error', jsonb_build_object(
      'http_code', 403,
      'message', 'Lock In is only open to verified university emails (for now: @uottawa.ca).'));
  end if;

  if exists (select 1 from public.age_blocked_emails where email_sha256 = public.email_sha256(v_email)) then
    return jsonb_build_object('error', jsonb_build_object(
      'http_code', 403,
      'message', 'This email can''t be used to sign up for Lock In.'));
  end if;

  return '{}'::jsonb;
end $$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Triggers on auth.users
-- ---------------------------------------------------------------------------

-- Create the profile row (school taken from the email domain).
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_school uuid := public.school_for_email(new.email);
begin
  if v_school is null then
    -- Defence in depth: the auth hook should already have rejected this.
    raise exception 'email_domain_not_allowed' using errcode = '42501';
  end if;
  insert into public.profiles (id, school_id, verified_at)
  values (new.id, v_school, new.email_confirmed_at);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Mark the profile verified once the email code is confirmed, and refuse
-- changing the account email to a domain outside the user's school.
create function public.handle_user_updated()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.email is distinct from old.email
     and public.school_for_email(new.email) is distinct from
         (select school_id from public.profiles where id = new.id) then
    raise exception 'email_domain_not_allowed' using errcode = '42501';
  end if;
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    update public.profiles set verified_at = new.email_confirmed_at where id = new.id;
  end if;
  return new;
end $$;

create trigger on_auth_user_updated
  after update of email, email_confirmed_at on auth.users
  for each row execute function public.handle_user_updated();

-- If an age-blocked account is deleted, remember a hash of the email so it
-- cannot sign up again and retry. The DOB itself was never stored.
create function public.handle_user_deleted()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles where id = old.id and age_blocked_at is not null) then
    insert into public.age_blocked_emails (email_sha256)
    values (public.email_sha256(old.email))
    on conflict do nothing;
  end if;
  return old;
end $$;

create trigger on_auth_user_deleted
  before delete on auth.users
  for each row execute function public.handle_user_deleted();

-- ---------------------------------------------------------------------------
-- Onboarding RPCs
-- ---------------------------------------------------------------------------

-- Step 1: date of birth. Returns 'ok' or 'age_blocked'.
-- Under 18 → the account is locked permanently and the DOB is NOT stored.
-- The DOB can only be set once (no retrying with another date).
create function public.submit_date_of_birth(p_date_of_birth date, p_accept_terms boolean)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_today date;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;

  select * into v_profile from public.profiles where id = v_uid for update;
  if v_profile.age_blocked_at is not null then return 'age_blocked'; end if;
  if exists (select 1 from public.profile_private where user_id = v_uid) then
    raise exception 'date_of_birth_already_set' using errcode = '42501';
  end if;
  if not coalesce(p_accept_terms, false) then
    raise exception 'terms_not_accepted' using errcode = '22023';
  end if;

  select (now() at time zone s.timezone)::date into v_today
  from public.schools s where s.id = v_profile.school_id;

  if p_date_of_birth is null or p_date_of_birth < date '1900-01-01' or p_date_of_birth > v_today then
    raise exception 'invalid_date_of_birth' using errcode = '22023';
  end if;

  if p_date_of_birth + interval '18 years' > v_today then
    update public.profiles set age_blocked_at = now() where id = v_uid;
    return 'age_blocked';
  end if;

  insert into public.profile_private (user_id, date_of_birth, accepted_terms_at)
  values (v_uid, p_date_of_birth, now());
  return 'ok';
end $$;

-- Add a course by code ("seg 3102", "SEG3102" → SEG 3102). Creates the course
-- for the school if it's new. Max 12 courses per user.
create function public.add_my_course(p_code text)
returns public.courses language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '\s+', '', 'g'));
  v_school uuid;
  v_course public.courses;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if v_code !~ '^[A-Z]{3}[0-9]{4}$' then
    raise exception 'invalid_course_code' using errcode = '22023';
  end if;
  select school_id into v_school from public.profiles
  where id = v_uid and age_blocked_at is null and not is_suspended;
  if v_school is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if (select count(*) from public.user_courses where user_id = v_uid) >= 12 then
    raise exception 'too_many_courses' using errcode = '22023';
  end if;

  insert into public.courses (school_id, code, display_code)
  values (v_school, v_code, substr(v_code, 1, 3) || ' ' || substr(v_code, 4))
  on conflict (school_id, code) do update set code = excluded.code
  returning * into v_course;

  insert into public.user_courses (user_id, course_id)
  values (v_uid, v_course.id) on conflict do nothing;
  return v_course;
end $$;

-- Final step: checks required fields and marks onboarding done.
create function public.complete_onboarding()
returns void language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_p public.profiles;
begin
  select * into v_p from public.profiles where id = v_uid;
  if v_p.id is null or v_p.age_blocked_at is not null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profile_private where user_id = v_uid) then
    raise exception 'date_of_birth_missing' using errcode = '22023';
  end if;
  if v_p.display_name is null or v_p.program is null or v_p.year is null then
    raise exception 'profile_incomplete' using errcode = '22023';
  end if;
  update public.profiles set onboarded_at = coalesce(onboarded_at, now()) where id = v_uid;
end $$;

revoke execute on function
  public.submit_date_of_birth(date, boolean), public.add_my_course(text), public.complete_onboarding()
from public, anon;
grant execute on function
  public.submit_date_of_birth(date, boolean), public.add_my_course(text), public.complete_onboarding()
to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: private bucket for real profile photos (profile screen only).
-- Path: {user_id}/<file>. Account deletion removes them (delete-account function).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Owner of a photo = first folder of its path, or null if it isn't a uuid.
create function public.photo_owner(p_name text)
returns uuid language sql immutable set search_path = ''
as $$
  select case when split_part(p_name, '/', 1) ~ '^[0-9a-f-]{36}$'
              then split_part(p_name, '/', 1)::uuid end
$$;

create policy "upload own photo" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'profile-photos' and public.photo_owner(name) = (select auth.uid()));
create policy "update own photo" on storage.objects
  for update to authenticated
  using (bucket_id = 'profile-photos' and public.photo_owner(name) = (select auth.uid()));
create policy "delete own photo" on storage.objects
  for delete to authenticated
  using (bucket_id = 'profile-photos' and public.photo_owner(name) = (select auth.uid()));
create policy "view visible users' photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'profile-photos'
         and public.can_see_user((select auth.uid()), public.photo_owner(name)));

-- ---------------------------------------------------------------------------
-- Realtime: live lock-ins and invites. Realtime applies the RLS policies above.
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.lock_in_sessions, public.session_invites;
