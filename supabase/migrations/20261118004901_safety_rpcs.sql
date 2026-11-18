-- =============================================================================
-- B5 — Safety RPCs: blocked-users list and rate-limited reports
--
-- Blocking/unblocking stay plain INSERT/DELETE on public.blocks (RLS + the
-- apply_block trigger). Reports now go ONLY through submit_report(), so the
-- rate limit can't be skipped by inserting into the table directly.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- get_blocked_users: people the caller has blocked, newest first.
-- RLS hides blocked profiles from the blocker, so the Settings "Blocked users"
-- list needs this to show a name + avatar (never the photo) next to Unblock.
-- Suspended users stay hidden (hard rule 9).
-- ---------------------------------------------------------------------------
create function public.get_blocked_users()
returns table (user_id uuid, display_name text, avatar jsonb, blocked_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.avatar, b.created_at
  from public.blocks b
  join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = auth.uid()
    and not p.is_suspended
  order by b.created_at desc
$$;

-- ---------------------------------------------------------------------------
-- submit_report: file a report about another user at your school.
-- Does NOT require being able to see them: "block, then report" is a normal
-- flow, and a block hides them. Max 10 reports per reporter per 24 hours.
-- Returns the new report id.
-- ---------------------------------------------------------------------------
create function public.submit_report(
  p_reported_id uuid,
  p_reason public.report_reason,
  p_details text default null,
  p_session_id uuid default null
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_details text := nullif(btrim(coalesce(p_details, '')), '');
  v_id uuid;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.is_active_user(v_uid) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_reported_id is null or p_reported_id = v_uid then
    raise exception 'invalid_reported_user' using errcode = '22023';
  end if;
  if p_reason is null then
    raise exception 'invalid_reason' using errcode = '22023';
  end if;
  if char_length(v_details) > 1000 then
    raise exception 'details_too_long' using errcode = '22023';
  end if;

  -- Same school only. Same error whether they don't exist or are elsewhere,
  -- so this can't be used to probe for user ids.
  if not exists (
    select 1 from public.profiles
    where id = p_reported_id and school_id = public.current_school_id()
  ) then
    raise exception 'user_not_found' using errcode = '22023';
  end if;

  -- A linked session must belong to the person being reported.
  if p_session_id is not null and not exists (
    select 1 from public.lock_in_sessions where id = p_session_id and user_id = p_reported_id
  ) then
    raise exception 'invalid_session' using errcode = '22023';
  end if;

  -- Rate limit. The advisory lock serialises one reporter's calls so two
  -- parallel requests can't both slip under the limit.
  perform pg_advisory_xact_lock(hashtextextended('submit_report:' || v_uid::text, 0));
  if (
    select count(*) from public.reports
    where reporter_id = v_uid and created_at > now() - interval '24 hours'
  ) >= 10 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;

  insert into public.reports (reporter_id, reported_id, reason, details, session_id)
  values (v_uid, p_reported_id, p_reason, v_details, p_session_id)
  returning id into v_id;

  return v_id;
end $$;

revoke execute on function
  public.get_blocked_users(),
  public.submit_report(uuid, public.report_reason, text, uuid)
from public, anon;
grant execute on function
  public.get_blocked_users(),
  public.submit_report(uuid, public.report_reason, text, uuid)
to authenticated;

-- Reports are written only through submit_report() from now on.
-- (The core schema granted INSERT on specific columns, so revoke those too.)
drop policy "file a report" on public.reports;
revoke insert (reporter_id, reported_id, reason, details, session_id)
  on public.reports from authenticated;
revoke insert on public.reports from anon, authenticated;
