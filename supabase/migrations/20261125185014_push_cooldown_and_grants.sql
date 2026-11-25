-- =============================================================================
-- Checkup 2026-11-25 fixes (Younes-SEG), see ISSUES → Checkup.
--
-- C1: notification spam. Sending a friend request (or invite / join request), cancelling it and
--     sending it again pushed the same person every time. Now one sender can push one receiver
--     at most once per kind every 6 hours. The request/invite itself still works; only the
--     extra phone notification is skipped (they still see it in the app).
-- C4: signed-out users could call three harmless helpers. Only signed-in users / the server can now.
-- =============================================================================

-- C1 --------------------------------------------------------------------------
create table public.push_cooldowns (
  sender_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('friend_request', 'invite', 'join_request')),
  sent_at timestamptz not null default now(),
  primary key (sender_id, receiver_id, kind)
);
alter table public.push_cooldowns enable row level security;
-- No policies: server-only (the notify_* triggers below).
revoke all on public.push_cooldowns from anon, authenticated;

-- true (and remembers it) if sender may push receiver for this kind now; false while cooling down.
create function public.claim_push_slot(p_sender uuid, p_receiver uuid, p_kind text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare v_claimed boolean;
begin
  insert into public.push_cooldowns as c (sender_id, receiver_id, kind, sent_at)
  values (p_sender, p_receiver, p_kind, now())
  on conflict (sender_id, receiver_id, kind) do update
    set sent_at = now()
    where c.sent_at <= now() - interval '6 hours'
  returning true into v_claimed;
  return coalesce(v_claimed, false);
end $$;

revoke execute on function public.claim_push_slot(uuid, uuid, text) from public, anon, authenticated;

create or replace function public.notify_friendship()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare v_name text;
begin
  -- New request (insert, or a declined pair re-requested → back to pending).
  if new.status = 'pending' and (tg_op = 'INSERT' or old.status is distinct from 'pending'
                                 or old.requester_id is distinct from new.requester_id) then
    if not public.claim_push_slot(new.requester_id, new.addressee_id, 'friend_request') then
      return new;  -- C1: already pushed them recently
    end if;
    select coalesce(display_name, 'Someone') into v_name from public.profiles where id = new.requester_id;
    perform public.send_push(new.addressee_id, 'friend_requests',
      v_name || ' sent you a friend request',
      v_name || ' t''a envoyé une demande d''ami',
      jsonb_build_object('screen', 'friends'));
  -- Accepted → tell the person who asked. (Declines are never notified.)
  elsif tg_op = 'UPDATE' and new.status = 'accepted' and old.status = 'pending' then
    select coalesce(display_name, 'Someone') into v_name from public.profiles where id = new.addressee_id;
    perform public.send_push(new.requester_id, 'friend_requests',
      v_name || ' accepted your friend request',
      v_name || ' a accepté ta demande d''ami',
      jsonb_build_object('screen', 'profile', 'userId', new.addressee_id));
  end if;
  return new;
end $$;

create or replace function public.notify_invite()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare v_name text;
begin
  if new.status <> 'pending' then return new; end if;
  if not public.claim_push_slot(new.from_user, new.to_user,
       case when new.kind = 'invite' then 'invite' else 'join_request' end) then
    return new;  -- C1: already pushed them recently
  end if;
  select coalesce(display_name, 'Someone') into v_name from public.profiles where id = new.from_user;
  if new.kind = 'invite' then
    perform public.send_push(new.to_user, 'invites',
      v_name || ' invited you to lock in',
      v_name || ' t''invite à étudier',
      jsonb_build_object('screen', 'invites'));
  else
    perform public.send_push(new.to_user, 'join_requests',
      v_name || ' wants to join you',
      v_name || ' veut te rejoindre',
      jsonb_build_object('screen', 'invites'));
  end if;
  return new;
end $$;

revoke execute on function public.notify_friendship(), public.notify_invite() from public, anon, authenticated;

-- C4 --------------------------------------------------------------------------
-- current_school_id() and photo_owner() are used in RLS / Storage policies for signed-in users;
-- email_sha256() only inside security definer functions (they run as the owner).
revoke execute on function public.current_school_id() from public, anon;
grant execute on function public.current_school_id() to authenticated, service_role;
revoke execute on function public.photo_owner(text) from public, anon;
grant execute on function public.photo_owner(text) to authenticated, service_role;
revoke execute on function public.email_sha256(text) from public, anon, authenticated;
grant execute on function public.email_sha256(text) to service_role;
