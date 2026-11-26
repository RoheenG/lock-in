-- =============================================================================
-- SP7 — Studdle+ entitlements, decided by the SERVER (RoheenG, 2026-11-26)
--
-- Purchases happen in the App Store / Google Play through RevenueCat. RevenueCat
-- calls our Edge Function `plus-webhook`, which hands each event to
-- apply_plus_event() (service role only). The app never writes any of this.
--
-- * plus_entitlements: one row per user who has (or had) Plus. Owner can READ it.
--   expires_at null = never expires (lifetime / manual grant).
-- * has_plus(uid): the one check every Plus feature uses in SQL (RLS / RPCs).
-- * get_my_plus(): what the app shows (Plus or not, until when, renews or not).
-- * plus_events: ids of handled webhook events, so a retried event is applied once.
--
-- RevenueCat's app_user_id is the Supabase user id (the app calls Purchases.logIn).
-- Store sandbox purchases (TestFlight, Play testing) count too: the beta is
-- invite-only and uses test purchases (docs/PREMIUM.md, question 4).
-- Tests: supabase/tests/16_plus.test.sql
-- =============================================================================

create table public.plus_entitlements (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  expires_at timestamptz,
  will_renew boolean not null default true,
  is_trial boolean not null default false,
  product_id text,
  store text,
  environment text,
  -- Time of the newest RevenueCat event applied (older, late events are ignored).
  last_event_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.plus_entitlements enable row level security;
create policy "read own plus" on public.plus_entitlements
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.plus_entitlements from anon;
revoke insert, update, delete on public.plus_entitlements from authenticated;

create trigger plus_entitlements_touch_updated_at before update on public.plus_entitlements
  for each row execute function public.touch_updated_at();

create table public.plus_events (
  id text primary key,
  type text not null,
  user_id uuid references public.profiles (id) on delete set null,
  outcome text not null,
  received_at timestamptz not null default now()
);
alter table public.plus_events enable row level security;  -- no policies: server only
revoke all on public.plus_events from anon, authenticated;

-- ---------------------------------------------------------------------------
-- has_plus: THE check. Active = a row whose expires_at is null or in the future.
-- ---------------------------------------------------------------------------
create function public.has_plus(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.plus_entitlements
    where user_id = p_uid and (expires_at is null or expires_at > now())
  )
$$;
revoke execute on function public.has_plus(uuid) from public, anon, authenticated;

create function public.get_my_plus()
returns table (is_plus boolean, expires_at timestamptz, will_renew boolean, is_trial boolean, store text)
language sql stable security definer set search_path = ''
as $$
  select
    public.has_plus(auth.uid()),
    e.expires_at,
    coalesce(e.will_renew, false),
    coalesce(e.is_trial, false),
    e.store
  from (select auth.uid() as uid) me
  left join public.plus_entitlements e on e.user_id = me.uid
  where me.uid is not null
$$;
revoke execute on function public.get_my_plus() from public, anon;
grant execute on function public.get_my_plus() to authenticated;

-- ---------------------------------------------------------------------------
-- apply_plus_event: one RevenueCat webhook event (the `event` object) → entitlements.
-- Returns what happened: applied | duplicate | ignored | unknown_user | stale.
-- ---------------------------------------------------------------------------
create function public.plus_event_user(p_id text)
returns uuid language sql stable security definer set search_path = ''
as $$
  select p.id from public.profiles p
  where p_id ~ '^[0-9a-fA-F-]{36}$' and p.id = p_id::uuid
$$;
revoke execute on function public.plus_event_user(text) from public, anon, authenticated;

create function public.apply_plus_event(p_event jsonb)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_id text := p_event ->> 'id';
  v_type text := upper(coalesce(p_event ->> 'type', ''));
  v_user uuid := public.plus_event_user(p_event ->> 'app_user_id');
  v_at timestamptz := coalesce(
    to_timestamp((p_event ->> 'event_timestamp_ms')::double precision / 1000), now());
  v_expires timestamptz := to_timestamp((p_event ->> 'expiration_at_ms')::double precision / 1000);
  v_ents jsonb := p_event -> 'entitlement_ids';
  v_from uuid;
  v_to uuid;
  v_outcome text;
begin
  if v_id is null or v_type = '' then
    raise exception 'bad_event' using errcode = '22023';
  end if;
  if exists (select 1 from public.plus_events where id = v_id) then
    return 'duplicate';
  end if;

  if v_type = 'TEST' then
    v_outcome := 'ignored';                     -- the dashboard's "send test event"
  elsif jsonb_typeof(v_ents) = 'array' and not v_ents ? 'plus' then
    v_outcome := 'ignored';                     -- some other entitlement
  elsif v_type = 'TRANSFER' then
    -- Purchases moved between app users (e.g. restore on another account).
    v_from := public.plus_event_user(p_event -> 'transferred_from' ->> 0);
    v_to := public.plus_event_user(p_event -> 'transferred_to' ->> 0);
    if v_to is null then
      v_outcome := 'unknown_user';
    else
      insert into public.plus_entitlements as e
        (user_id, expires_at, will_renew, is_trial, product_id, store, environment, last_event_at)
      select v_to, f.expires_at, f.will_renew, f.is_trial, f.product_id, f.store, f.environment, v_at
      from public.plus_entitlements f where f.user_id = v_from
      on conflict (user_id) do update set
        expires_at = excluded.expires_at, will_renew = excluded.will_renew, is_trial = excluded.is_trial,
        product_id = excluded.product_id, store = excluded.store, environment = excluded.environment,
        last_event_at = excluded.last_event_at;
      delete from public.plus_entitlements where user_id = v_from and v_from <> v_to;
      v_user := v_to;
      v_outcome := 'applied';
    end if;
  elsif v_user is null then
    v_outcome := 'unknown_user';                -- anonymous RevenueCat id, or deleted account
  elsif exists (select 1 from public.plus_entitlements where user_id = v_user and last_event_at > v_at) then
    v_outcome := 'stale';                       -- arrived after a newer event
  elsif v_type in ('INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION',
                   'NON_RENEWING_PURCHASE', 'SUBSCRIPTION_EXTENDED', 'TEMPORARY_ENTITLEMENT_GRANT') then
    insert into public.plus_entitlements as e
      (user_id, expires_at, will_renew, is_trial, product_id, store, environment, last_event_at)
    values (
      v_user, v_expires, v_type <> 'NON_RENEWING_PURCHASE' and v_expires is not null,
      upper(coalesce(p_event ->> 'period_type', '')) = 'TRIAL',
      p_event ->> 'product_id', p_event ->> 'store', p_event ->> 'environment', v_at)
    on conflict (user_id) do update set
      expires_at = excluded.expires_at, will_renew = excluded.will_renew, is_trial = excluded.is_trial,
      product_id = excluded.product_id, store = excluded.store, environment = excluded.environment,
      last_event_at = excluded.last_event_at;
    v_outcome := 'applied';
  elsif v_type = 'CANCELLATION' then
    -- Auto-renew turned off (or refund): access stays until expires_at.
    update public.plus_entitlements set will_renew = false,
      expires_at = coalesce(v_expires, expires_at), last_event_at = v_at
    where user_id = v_user;
    v_outcome := 'applied';
  elsif v_type = 'EXPIRATION' then
    update public.plus_entitlements set will_renew = false, is_trial = false,
      expires_at = least(coalesce(expires_at, now()), coalesce(v_expires, now()), now()),
      last_event_at = v_at
    where user_id = v_user;
    v_outcome := 'applied';
  else
    v_outcome := 'ignored';                     -- BILLING_ISSUE, SUBSCRIBER_ALIAS, …: no change
  end if;

  insert into public.plus_events (id, type, user_id, outcome) values (v_id, v_type, v_user, v_outcome);
  return v_outcome;
end $$;
revoke execute on function public.apply_plus_event(jsonb) from public, anon, authenticated;
grant execute on function public.apply_plus_event(jsonb) to service_role;
