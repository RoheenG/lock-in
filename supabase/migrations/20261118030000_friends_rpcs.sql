-- =============================================================================
-- B2 — Friends RPCs, people search, mutuals
--
-- Friendship writes go only through these functions (clients have no INSERT/UPDATE
-- on friendships). One row per pair (friendships_pair_uidx). Rules:
-- * You can only befriend people you can see: same school, both active, no block.
-- * Declines are private: the person who was declined keeps seeing "request sent"
--   and can't re-send; only the decliner can later send a request the other way.
-- * Max 50 pending outgoing requests (anti-spam).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Tighten deletes: the declined person must not be able to delete the "declined"
-- row (that would let them re-send). Everyone else can delete their own pairs.
-- ---------------------------------------------------------------------------
drop policy "parties delete friendship" on public.friendships;
create policy "parties delete friendship" on public.friendships
  for delete to authenticated
  using (
    (select auth.uid()) in (requester_id, addressee_id)
    and (status <> 'declined' or addressee_id = (select auth.uid()))
  );

-- ---------------------------------------------------------------------------
-- send_friend_request
-- ---------------------------------------------------------------------------
create function public.send_friend_request(p_user_id uuid)
returns public.friendships
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.friendships;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if p_user_id is null or p_user_id = v_uid then
    raise exception 'invalid_user' using errcode = '22023';
  end if;
  if not public.is_active_user(v_uid) or not public.can_see_user(v_uid, p_user_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select * into v_row from public.friendships
  where least(requester_id, addressee_id) = least(v_uid, p_user_id)
    and greatest(requester_id, addressee_id) = greatest(v_uid, p_user_id)
  for update;

  if v_row.id is not null then
    if v_row.status = 'accepted' then
      return v_row;                                   -- already friends
    elsif v_row.status = 'pending' and v_row.requester_id = v_uid then
      return v_row;                                   -- already sent
    elsif v_row.status = 'pending' then               -- they asked me first → accept
      update public.friendships set status = 'accepted', responded_at = now()
      where id = v_row.id returning * into v_row;
      return v_row;
    elsif v_row.requester_id = v_uid then             -- I was declined
      raise exception 'request_declined' using errcode = '42501';
    else                                              -- I declined them; now I ask
      update public.friendships
      set requester_id = v_uid, addressee_id = p_user_id, status = 'pending',
          created_at = now(), responded_at = null
      where id = v_row.id returning * into v_row;
      return v_row;
    end if;
  end if;

  if (select count(*) from public.friendships where requester_id = v_uid and status = 'pending') >= 50 then
    raise exception 'too_many_pending_requests' using errcode = '22023';
  end if;

  insert into public.friendships (requester_id, addressee_id)
  values (v_uid, p_user_id)
  returning * into v_row;
  return v_row;
end $$;

-- ---------------------------------------------------------------------------
-- respond_friend_request: only the addressee, only while pending.
-- ---------------------------------------------------------------------------
create function public.respond_friend_request(p_request_id uuid, p_accept boolean)
returns public.friendships
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.friendships;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;

  update public.friendships
  set status = case when p_accept then 'accepted' else 'declined' end::public.friendship_status,
      responded_at = now()
  where id = p_request_id and addressee_id = v_uid and status = 'pending'
    and not public.is_blocked_either_way(requester_id, addressee_id)
  returning * into v_row;

  if v_row.id is null then raise exception 'request_not_found' using errcode = '22023'; end if;
  return v_row;
end $$;

-- ---------------------------------------------------------------------------
-- remove_friend: unfriend, or cancel a request I sent. (A request sent TO me is
-- declined with respond_friend_request instead.)
-- ---------------------------------------------------------------------------
create function public.remove_friend(p_user_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  delete from public.friendships
  where least(requester_id, addressee_id) = least(v_uid, p_user_id)
    and greatest(requester_id, addressee_id) = greatest(v_uid, p_user_id)
    and (status = 'accepted' or (status = 'pending' and requester_id = v_uid));
end $$;

-- ---------------------------------------------------------------------------
-- Relationship of `other` as seen by the caller. A decline is shown to the
-- declined person as 'request_sent' (never reveal it) and to the decliner as 'none'.
-- ---------------------------------------------------------------------------
create function public.friendship_state(p_viewer uuid, p_other uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select case
      when f.status = 'accepted' then 'friends'
      when f.requester_id = p_viewer then 'request_sent'          -- pending or declined
      when f.status = 'pending' then 'request_received'
      else 'none'                                                -- I declined them
    end
    from public.friendships f
    where least(f.requester_id, f.addressee_id) = least(p_viewer, p_other)
      and greatest(f.requester_id, f.addressee_id) = greatest(p_viewer, p_other)
  ), 'none')
$$;
revoke execute on function public.friendship_state(uuid, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- search_people: by name, same school, visible users only (can_see_user covers
-- school, active, suspended, age-blocked and blocks both ways). ≥ 2 characters.
-- ---------------------------------------------------------------------------
create function public.search_people(p_query text)
returns table (
  user_id uuid, display_name text, program text, year smallint, avatar jsonb, friendship text
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_q text := btrim(coalesce(p_query, ''));
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if char_length(v_q) < 2 then return; end if;
  -- Escape LIKE wildcards so "%" or "_" in the query match literally.
  v_q := replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_');

  return query
  select p.id, p.display_name, p.program, p.year, p.avatar, public.friendship_state(v_uid, p.id)
  from public.profiles p
  where p.id <> v_uid
    and p.display_name ilike '%' || v_q || '%'
    and public.can_see_user(v_uid, p.id)
  order by (p.display_name ilike v_q || '%') desc, p.display_name
  limit 20;
end $$;

-- ---------------------------------------------------------------------------
-- get_my_friends / get_friend_requests: lists with name + avatar (never photo).
-- ---------------------------------------------------------------------------
create function public.get_my_friends()
returns table (
  user_id uuid, display_name text, program text, year smallint, avatar jsonb, friends_since timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.program, p.year, p.avatar, coalesce(f.responded_at, f.created_at)
  from public.friendships f
  join public.profiles p
    on p.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where f.status = 'accepted'
    and auth.uid() in (f.requester_id, f.addressee_id)
    and public.can_see_user(auth.uid(), p.id)
  order by p.display_name
$$;

create function public.get_friend_requests()
returns table (
  request_id uuid, direction text, user_id uuid, display_name text, program text,
  year smallint, avatar jsonb, sent_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  -- Incoming: pending requests to me. Outgoing: pending or declined requests I
  -- sent (a decline looks like "still pending" to me).
  select f.id,
         case when f.addressee_id = auth.uid() then 'incoming' else 'outgoing' end,
         p.id, p.display_name, p.program, p.year, p.avatar, f.created_at
  from public.friendships f
  join public.profiles p
    on p.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where ((f.addressee_id = auth.uid() and f.status = 'pending')
      or (f.requester_id = auth.uid() and f.status in ('pending', 'declined')))
    and public.can_see_user(auth.uid(), p.id)
  order by f.created_at desc
$$;

-- ---------------------------------------------------------------------------
-- Mutuals (profile screen). Empty unless the caller can see the user.
-- ---------------------------------------------------------------------------
create function public.get_mutual_friends(p_user_id uuid)
returns table (user_id uuid, display_name text, avatar jsonb)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.avatar
  from public.profiles p
  where public.can_see_user(auth.uid(), p_user_id)
    and p.id not in (auth.uid(), p_user_id)
    and public.are_friends(auth.uid(), p.id)
    and public.are_friends(p_user_id, p.id)
    and public.can_see_user(auth.uid(), p.id)
  order by p.display_name
$$;

create function public.get_mutual_courses(p_user_id uuid)
returns table (course_id uuid, display_code text)
language sql stable security definer set search_path = ''
as $$
  select c.id, c.display_code
  from public.courses c
  where public.can_see_user(auth.uid(), p_user_id)
    and p_user_id <> auth.uid()
    and public.is_enrolled(auth.uid(), c.id)
    and public.is_enrolled(p_user_id, c.id)
  order by c.display_code
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
revoke execute on function
  public.send_friend_request(uuid), public.respond_friend_request(uuid, boolean),
  public.remove_friend(uuid), public.search_people(text), public.get_my_friends(),
  public.get_friend_requests(), public.get_mutual_friends(uuid), public.get_mutual_courses(uuid)
from public, anon;
grant execute on function
  public.send_friend_request(uuid), public.respond_friend_request(uuid, boolean),
  public.remove_friend(uuid), public.search_people(text), public.get_my_friends(),
  public.get_friend_requests(), public.get_mutual_friends(uuid), public.get_mutual_courses(uuid)
to authenticated;
