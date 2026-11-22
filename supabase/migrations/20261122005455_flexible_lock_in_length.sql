-- =============================================================================
-- P1 — Flexible lock-in length (RoheenG, 2026-11-22)
--
-- Before: exactly 1 / 2 / 3 / 4 h. Now:
-- * planned_minutes = NULL → "Until I stop": the session ends when you tap End, or at
--   the 4 h cap (expires_at = start + 4 h), whichever comes first. Hard rule 4 holds:
--   every session still auto-expires.
-- * planned_minutes = 15…240 in 15-minute steps → custom length (1–4 h still work).
-- The table-level 4 h cap (expires_at <= started_at + 4 h) is unchanged.
-- =============================================================================

alter table public.lock_in_sessions alter column planned_minutes drop not null;
alter table public.lock_in_sessions drop constraint lock_in_sessions_planned_minutes_check;
alter table public.lock_in_sessions add constraint lock_in_sessions_planned_minutes_check
  check (planned_minutes is null or (planned_minutes between 15 and 240 and planned_minutes % 15 = 0));

create or replace function public.start_lock_in(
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
  -- NULL = "until I stop" (capped at 4 h). Otherwise 15–240 min in 15-min steps.
  if p_planned_minutes is not null
     and (p_planned_minutes not between 15 and 240 or p_planned_minutes % 15 <> 0) then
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
     now() + make_interval(mins => coalesce(p_planned_minutes, 240)))
  returning * into v_session;

  return v_session;
end $$;
