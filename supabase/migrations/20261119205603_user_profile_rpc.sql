-- =============================================================================
-- F7 — get_user_profile: everything a profile screen needs about one person.
--
-- Returns no row unless the caller may see them (can_see_user: same school, both
-- active, no block either way; suspended users are hidden). Friendship state uses
-- friendship_state(), so a decline is never revealed to the declined person.
-- photo_path is only a path: the photo itself stays behind Storage RLS + signed URLs,
-- and the app shows it on the profile screen only (hard rule 6).
-- =============================================================================

create function public.get_user_profile(p_user_id uuid)
returns table (
  user_id uuid,
  display_name text,
  program text,
  year smallint,
  avatar jsonb,
  photo_path text,
  verified boolean,
  friendship text,          -- 'self' | 'none' | 'friends' | 'request_sent' | 'request_received'
  incoming_request_id uuid  -- set when friendship = 'request_received' (to accept / decline)
)
language sql stable security definer set search_path = ''
as $$
  select
    p.id,
    p.display_name,
    p.program,
    p.year,
    p.avatar,
    p.photo_path,
    p.verified_at is not null,
    case when p.id = auth.uid() then 'self' else public.friendship_state(auth.uid(), p.id) end,
    (
      select f.id from public.friendships f
      where f.requester_id = p.id and f.addressee_id = auth.uid() and f.status = 'pending'
    )
  from public.profiles p
  where auth.uid() is not null
    and p.id = p_user_id
    and public.can_see_user(auth.uid(), p.id)
$$;

revoke execute on function public.get_user_profile(uuid) from public, anon;
grant execute on function public.get_user_profile(uuid) to authenticated;
