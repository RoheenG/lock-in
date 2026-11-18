-- =============================================================================
-- B1 — Lock-in RPCs, campus activity view, expiry job
--
-- Sessions are only ever written through these functions (clients have no
-- INSERT/UPDATE/DELETE on lock_in_sessions). Sessions end with UPDATE, never
-- DELETE, so Realtime can deliver the change under RLS.
-- "Active" always means: ended_at is null and expires_at > now().
-- =============================================================================

-- ---------------------------------------------------------------------------
-- start_lock_in: closes any previous session, then starts a new one.
-- ---------------------------------------------------------------------------
create function public.start_lock_in(
  p_building_id uuid,
  p_floor text,
  p_planned_minutes int,
  p_visibility public.session_visibility,
  p_course_id uuid default null,
  p_note_type public.session_note_type default null
)
returns public.lock_in_sessions
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_session public.lock_in_sessions;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.is_active_user(v_uid) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_planned_minutes is null or p_planned_minutes not in (60, 120, 180, 240) then
    raise exception 'invalid_session_length' using errcode = '22023';
  end if;
  if p_visibility is null then
    raise exception 'invalid_visibility' using errcode = '22023';
  end if;
  if p_visibility = 'classmates' and p_course_id is null then
    raise exception 'classmates_needs_course' using errcode = '22023';
  end if;
  if p_course_id is not null and not public.is_enrolled(v_uid, p_course_id) then
    raise exception 'not_enrolled_in_course' using errcode = '22023';
  end if;

  -- Close whatever is still open (expired ones end at their expiry time).
  update public.lock_in_sessions
  set ended_at = least(now(), expires_at)
  where user_id = v_uid and ended_at is null;

  -- Building/floor/school are checked by the validate_lock_in_session trigger.
  insert into public.lock_in_sessions
    (user_id, building_id, floor, course_id, note_type, visibility, planned_minutes, expires_at)
  values
    (v_uid, p_building_id, p_floor, p_course_id, p_note_type, p_visibility, p_planned_minutes,
     now() + make_interval(mins => p_planned_minutes))
  returning * into v_session;

  return v_session;
end $$;

-- ---------------------------------------------------------------------------
-- end_lock_in: ends the caller's open session (if any). Returns it, or null.
-- ---------------------------------------------------------------------------
create function public.end_lock_in()
returns public.lock_in_sessions
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_session public.lock_in_sessions;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;

  update public.lock_in_sessions
  set ended_at = least(now(), expires_at)
  where user_id = v_uid and ended_at is null
  returning * into v_session;

  return v_session;
end $$;

revoke execute on function
  public.start_lock_in(uuid, text, int, public.session_visibility, uuid, public.session_note_type),
  public.end_lock_in()
from public, anon;
grant execute on function
  public.start_lock_in(uuid, text, int, public.session_visibility, uuid, public.session_note_type),
  public.end_lock_in()
to authenticated;

-- ---------------------------------------------------------------------------
-- campus_activity: every ACTIVE session the caller may see, with the person's
-- name + avatar (never the photo). security_invoker = true means the existing
-- RLS policies on lock_in_sessions / profiles / courses decide visibility:
-- own sessions, friends, classmates-by-course; never across a block, never
-- suspended or age-blocked users. The map groups these rows by building.
-- ---------------------------------------------------------------------------
create view public.campus_activity
with (security_invoker = true)
as
select
  s.id as session_id,
  s.user_id,
  p.display_name,
  p.avatar,
  s.building_id,
  s.floor,
  s.course_id,
  c.display_code as course_display_code,
  s.note_type,
  s.visibility,
  s.started_at,
  s.expires_at
from public.lock_in_sessions s
join public.profiles p on p.id = s.user_id
left join public.courses c on c.id = s.course_id
where s.ended_at is null
  and s.expires_at > now();

revoke all on public.campus_activity from public, anon;
grant select on public.campus_activity to authenticated;

-- ---------------------------------------------------------------------------
-- Expiry job (tidy-up only; "active" never depends on it running).
-- Also expires pending invites whose time is up.
-- ---------------------------------------------------------------------------
create function public.close_expired_lock_ins()
returns void
language sql security definer set search_path = ''
as $$
  update public.lock_in_sessions
  set ended_at = expires_at
  where ended_at is null and expires_at <= now();

  update public.session_invites
  set status = 'expired', responded_at = now()
  where status = 'pending' and expires_at <= now();
$$;

revoke execute on function public.close_expired_lock_ins() from public, anon, authenticated;

create extension if not exists pg_cron;

select cron.schedule(
  'close-expired-lock-ins',
  '7 * * * *', -- hourly, at minute 7
  $$ select public.close_expired_lock_ins() $$
);
