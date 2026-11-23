-- =============================================================================
-- Push notifications (Younes-SEG): friend requests, accepted requests, invites, join requests.
--
-- * push_tokens: one row per device (Expo push token), owned by the signed-in user. Written
--   only through register_push_token() / unregister_push_token(). Deleted with the account.
-- * notification_settings: the 3 on/off switches in Settings → Notifications (no row = all on).
-- * Triggers on friendships / session_invites call send_push(), which posts to Expo's push
--   service with pg_net (async, never blocks or fails the user's action).
-- * Lock-screen privacy: messages name the person, never the building/floor (rule 3 spirit).
--   Declines are never notified (they stay hidden, like everywhere else).
-- * Kill switch: app_config key 'push_enabled' = false stops all sending.
-- =============================================================================

create extension if not exists pg_net;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.push_tokens (
  token text primary key check (token ~ '^Expo(nent)?PushToken\[[^\]]+\]$'),
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  locale text not null default 'en' check (locale in ('en', 'fr')),
  updated_at timestamptz not null default now()
);
create index push_tokens_user_idx on public.push_tokens (user_id);

create table public.notification_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  friend_requests boolean not null default true,
  invites boolean not null default true,
  join_requests boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;
alter table public.notification_settings enable row level security;

-- Tokens: owner can see and delete their own devices; writes go through the RPCs.
create policy "read own push tokens" on public.push_tokens
  for select to authenticated using (user_id = (select auth.uid()));
create policy "delete own push tokens" on public.push_tokens
  for delete to authenticated using (user_id = (select auth.uid()));
revoke insert, update on public.push_tokens from anon, authenticated;

-- Settings: owner only.
create policy "read own notification settings" on public.notification_settings
  for select to authenticated using (user_id = (select auth.uid()));
create policy "insert own notification settings" on public.notification_settings
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "update own notification settings" on public.notification_settings
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke delete on public.notification_settings from anon, authenticated;

insert into public.app_config (key, value) values ('push_enabled', 'true'::jsonb)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Register / unregister this device
-- ---------------------------------------------------------------------------
-- A device that signs into another account moves to that account (one owner per token).
create function public.register_push_token(p_token text, p_platform text, p_locale text default 'en')
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if p_token is null or p_token !~ '^Expo(nent)?PushToken\[[^\]]+\]$' then
    raise exception 'invalid_push_token' using errcode = '22023';
  end if;
  if p_platform not in ('ios', 'android') then
    raise exception 'invalid_platform' using errcode = '22023';
  end if;
  insert into public.push_tokens (token, user_id, platform, locale, updated_at)
  values (p_token, v_uid, p_platform, case when p_locale = 'fr' then 'fr' else 'en' end, now())
  on conflict (token) do update
    set user_id = excluded.user_id, platform = excluded.platform,
        locale = excluded.locale, updated_at = now();
end $$;

create function public.unregister_push_token(p_token text)
returns void
language sql security definer set search_path = ''
as $$
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
$$;

revoke execute on function public.register_push_token(text, text, text), public.unregister_push_token(text)
from public, anon;
grant execute on function public.register_push_token(text, text, text), public.unregister_push_token(text)
to authenticated;

-- ---------------------------------------------------------------------------
-- Building + sending messages
-- ---------------------------------------------------------------------------
-- Expo push messages for one recipient, one per device, in each device's language.
-- Empty when: push is off, the recipient turned this kind off, or the recipient isn't an
-- active user (suspended / not onboarded / deleted). Pure (no side effects) so tests can call it.
create function public.push_messages(
  p_user uuid, p_kind text, p_body_en text, p_body_fr text, p_data jsonb
)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'to', t.token,
           'title', 'Studdle',
           'body', case when t.locale = 'fr' then p_body_fr else p_body_en end,
           'data', p_data,
           'sound', 'default',
           'channelId', 'default'
         ) order by t.token), '[]'::jsonb)
  from public.push_tokens t
  left join public.notification_settings s on s.user_id = p_user
  where t.user_id = p_user
    and coalesce((select value from public.app_config where key = 'push_enabled'), 'true'::jsonb) = 'true'::jsonb
    and public.is_active_user(p_user)
    and case p_kind
          when 'friend_requests' then coalesce(s.friend_requests, true)
          when 'invites' then coalesce(s.invites, true)
          when 'join_requests' then coalesce(s.join_requests, true)
          else false
        end
$$;

create function public.send_push(p_user uuid, p_kind text, p_body_en text, p_body_fr text, p_data jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_messages jsonb := public.push_messages(p_user, p_kind, p_body_en, p_body_fr, p_data);
begin
  if jsonb_array_length(v_messages) = 0 then return; end if;
  perform net.http_post(
    url := 'https://exp.host/--/api/v2/push/send',
    body := v_messages,
    headers := '{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb
  );
exception when others then
  -- Never let a notification problem fail the friend request / invite itself.
  raise warning 'send_push failed: %', sqlerrm;
end $$;

revoke execute on function
  public.push_messages(uuid, text, text, text, jsonb), public.send_push(uuid, text, text, text, jsonb)
from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create function public.notify_friendship()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare v_name text;
begin
  -- New request (insert, or a declined pair re-requested → back to pending).
  if new.status = 'pending' and (tg_op = 'INSERT' or old.status is distinct from 'pending'
                                 or old.requester_id is distinct from new.requester_id) then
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

create trigger friendships_notify
  after insert or update of status, requester_id on public.friendships
  for each row execute function public.notify_friendship();

create function public.notify_invite()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare v_name text;
begin
  if new.status <> 'pending' then return new; end if;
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

create trigger session_invites_notify
  after insert on public.session_invites
  for each row execute function public.notify_invite();

revoke execute on function public.notify_friendship(), public.notify_invite() from public, anon, authenticated;
