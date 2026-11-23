-- =============================================================================
-- S6 follow-up (RoheenG, 2026-11-23): invites show the building in the app's language.
-- get_my_invites() also returns buildings.name_fr; the app picks it when in French.
-- Same rows and rules as before (recreated from 20261120155506), one extra column.
-- =============================================================================

drop function public.get_my_invites();
create function public.get_my_invites()
returns table (
  invite_id uuid,
  direction text,                   -- 'incoming' | 'outgoing'
  kind public.invite_kind,
  status public.invite_status,
  other_user_id uuid,
  other_display_name text,
  other_icon text,
  other_photo_path text,
  session_id uuid,
  building_id uuid,
  building_name text,
  building_name_fr text,           -- French name (S6); null if none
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
    p.id, p.display_name, p.icon, public.visible_photo_path(p.id),
    i.session_id, s.building_id, b.name, b.name_fr, s.floor,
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
revoke execute on function public.get_my_invites() from public, anon;
grant execute on function public.get_my_invites() to authenticated;
