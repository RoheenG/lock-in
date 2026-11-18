-- =============================================================================
-- B3 — Invites ("come lock in with me") and join requests
--
-- Writes go only through these functions (clients have no INSERT/UPDATE/DELETE
-- on session_invites). Rules:
-- * Invites: friends only (no block, both active). An attached session must be
--   the sender's own active session. Max 10 pending per sender. Re-sending to
--   the same person returns the existing pending invite.
-- * Join requests: only for an active session the requester can see (same rule
--   as the map: friends, or classmates enrolled in the session's course).
-- * Expiry: tied to the session (or 2 h without one, from the existing trigger).
--   Ending a session now expires its pending invites/requests immediately.
-- =============================================================================

-- Can `viewer` see `session` live? Same rule as the "read visible live sessions"
-- RLS policy (minus the 10-minute grace for ended sessions): active, not private,
-- visible user, and friends or enrolled in the course for "classmates".
create function public.can_see_session(p_viewer uuid, p_session_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.lock_in_sessions s
    where s.id = p_session_id
      and s.ended_at is null and s.expires_at > now()
      and s.visibility <> 'private'
      and s.user_id <> p_viewer
      and public.can_see_user(p_viewer, s.user_id)
      and (
        public.are_friends(p_viewer, s.user_id)
        or (s.visibility = 'classmates' and public.is_enrolled(p_viewer, s.course_id))
      )
  )
$$;
revoke execute on function public.can_see_session(uuid, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- send_invite: "come lock in with me", optionally tied to my current session.
-- ---------------------------------------------------------------------------
create function public.send_invite(p_to_user uuid, p_session_id uuid default null)
returns public.session_invites
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.session_invites;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if p_to_user is null or p_to_user = v_uid then raise exception 'invalid_user' using errcode = '22023'; end if;
  if not public.is_active_user(v_uid) or not public.can_see_user(v_uid, p_to_user)
     or not public.are_friends(v_uid, p_to_user) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_session_id is not null and not exists (
    select 1 from public.lock_in_sessions
    where id = p_session_id and user_id = v_uid and ended_at is null and expires_at > now()
  ) then
    raise exception 'session_not_active' using errcode = '22023';
  end if;

  select * into v_row from public.session_invites
  where from_user = v_uid and to_user = p_to_user and kind = 'invite'
    and status = 'pending' and expires_at > now()
    and session_id is not distinct from p_session_id
  limit 1;
  if v_row.id is not null then return v_row; end if;

  if (select count(*) from public.session_invites
      where from_user = v_uid and status = 'pending' and expires_at > now()) >= 10 then
    raise exception 'too_many_pending_invites' using errcode = '22023';
  end if;

  insert into public.session_invites (from_user, to_user, kind, session_id)
  values (v_uid, p_to_user, 'invite', p_session_id)
  returning * into v_row;
  return v_row;
end $$;

-- ---------------------------------------------------------------------------
-- request_to_join: ask the owner of a session I can see if I can join.
-- ---------------------------------------------------------------------------
create function public.request_to_join(p_session_id uuid)
returns public.session_invites
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_row public.session_invites;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if not public.is_active_user(v_uid) or not public.can_see_session(v_uid, p_session_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select user_id into v_owner from public.lock_in_sessions where id = p_session_id;

  select * into v_row from public.session_invites
  where from_user = v_uid and session_id = p_session_id and kind = 'join_request' and status = 'pending'
  limit 1;
  if v_row.id is not null then return v_row; end if;

  if (select count(*) from public.session_invites
      where from_user = v_uid and status = 'pending' and expires_at > now()) >= 10 then
    raise exception 'too_many_pending_invites' using errcode = '22023';
  end if;

  insert into public.session_invites (from_user, to_user, kind, session_id)
  values (v_uid, v_owner, 'join_request', p_session_id)
  returning * into v_row;
  return v_row;
end $$;

-- ---------------------------------------------------------------------------
-- respond_invite: receiver accepts/declines a pending invite/request. Returns the
-- row; its status is 'expired' (not accepted/declined) if it was already too late.
-- ---------------------------------------------------------------------------
create function public.respond_invite(p_invite_id uuid, p_accept boolean)
returns public.session_invites
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.session_invites;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;

  select * into v_row from public.session_invites
  where id = p_invite_id and to_user = v_uid and status = 'pending'
    and not public.is_blocked_either_way(from_user, to_user)
  for update;
  if v_row.id is null then raise exception 'invite_not_found' using errcode = '22023'; end if;

  -- Too late: record it as expired and return it (raising would roll the update back).
  -- Callers check the returned status.
  if v_row.expires_at <= now() then
    update public.session_invites set status = 'expired', responded_at = now()
    where id = v_row.id returning * into v_row;
    return v_row;
  end if;

  update public.session_invites
  set status = case when p_accept then 'accepted' else 'declined' end::public.invite_status,
      responded_at = now()
  where id = v_row.id
  returning * into v_row;
  return v_row;
end $$;

-- ---------------------------------------------------------------------------
-- cancel_invite: sender withdraws a pending invite/request.
-- ---------------------------------------------------------------------------
create function public.cancel_invite(p_invite_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  update public.session_invites set status = 'cancelled', responded_at = now()
  where id = p_invite_id and from_user = auth.uid() and status = 'pending';
end $$;

-- ---------------------------------------------------------------------------
-- get_my_invites: pending invites/requests in both directions (and anything
-- answered in the last 24 h, so the sender sees accepted/declined), with the
-- other person's name + avatar (never photo) and the session's building/floor.
-- A pending row past expires_at is reported as 'expired'.
-- ---------------------------------------------------------------------------
create function public.get_my_invites()
returns table (
  invite_id uuid,
  direction text,                   -- 'incoming' | 'outgoing'
  kind public.invite_kind,
  status public.invite_status,
  other_user_id uuid,
  other_display_name text,
  other_avatar jsonb,
  session_id uuid,
  building_id uuid,
  building_name text,
  floor text,
  created_at timestamptz,
  expires_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select
    i.id,
    case when i.to_user = auth.uid() then 'incoming' else 'outgoing' end,
    i.kind,
    case when i.status = 'pending' and i.expires_at <= now() then 'expired'::public.invite_status else i.status end,
    p.id, p.display_name, p.avatar,
    i.session_id, s.building_id, b.name, s.floor,
    i.created_at, i.expires_at
  from public.session_invites i
  join public.profiles p
    on p.id = case when i.to_user = auth.uid() then i.from_user else i.to_user end
  left join public.lock_in_sessions s on s.id = i.session_id
  left join public.buildings b on b.id = s.building_id
  where auth.uid() in (i.from_user, i.to_user)
    and public.can_see_user(auth.uid(), p.id)
    and (i.status = 'pending' or i.responded_at > now() - interval '24 hours')
  order by i.created_at desc
$$;

-- ---------------------------------------------------------------------------
-- Ending a session (end_lock_in, a new start, or the expiry job) expires its
-- pending invites and join requests right away.
-- ---------------------------------------------------------------------------
create function public.expire_invites_for_ended_session()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.session_invites
  set status = 'expired', responded_at = now()
  where session_id = new.id and status = 'pending';
  return new;
end $$;

create trigger lock_in_sessions_expire_invites
  after update of ended_at on public.lock_in_sessions
  for each row when (old.ended_at is null and new.ended_at is not null)
  execute function public.expire_invites_for_ended_session();

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
revoke execute on function
  public.send_invite(uuid, uuid), public.request_to_join(uuid), public.respond_invite(uuid, boolean),
  public.cancel_invite(uuid), public.get_my_invites()
from public, anon;
grant execute on function
  public.send_invite(uuid, uuid), public.request_to_join(uuid), public.respond_invite(uuid, boolean),
  public.cancel_invite(uuid), public.get_my_invites()
to authenticated;
