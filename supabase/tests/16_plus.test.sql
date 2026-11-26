-- SP7: Studdle+ entitlements. Only the server (RevenueCat webhook → apply_plus_event)
-- writes them; a user can read only their own; has_plus() is the one check.
begin;
select no_plan();
-- Paid mode (the beta runs with plus_free_for_all = true; see 19_plus_free_for_all).
update public.app_config set value = 'false'::jsonb where key = 'plus_free_for_all';
select tests.create_user(h) from unnest(array['ana','bob']) h;

-- A RevenueCat event for `who` (handle), `kind`, expiring in `hours` (null = no expiry).
create function pg_temp.ev(p_id text, p_kind text, p_who text, p_hours int default 720,
                           p_at_minutes int default 0, p_extra jsonb default '{}')
returns jsonb language sql as $$
  select jsonb_build_object(
    'id', p_id, 'type', p_kind, 'app_user_id', tests.uid(p_who)::text,
    'entitlement_ids', jsonb_build_array('plus'), 'product_id', 'studdle_plus_monthly',
    'store', 'APP_STORE', 'environment', 'SANDBOX', 'period_type', 'NORMAL',
    'event_timestamp_ms', (extract(epoch from now() + make_interval(mins => p_at_minutes)) * 1000)::bigint,
    'expiration_at_ms', case when p_hours is null then null
      else (extract(epoch from now() + make_interval(hours => p_hours)) * 1000)::bigint end
  ) || p_extra
$$;
create function pg_temp.my_plus(p_who text) returns boolean language plpgsql as $$
declare v boolean;
begin
  perform tests.as_user(p_who);
  select is_plus into v from public.get_my_plus();
  perform tests.as_service();
  return v;
end $$;

-- nobody has Plus at first ------------------------------------------------------------------
select is(pg_temp.my_plus('ana'), false, 'free by default');
select ok(not public.has_plus(tests.uid('ana')), 'has_plus: false by default');

-- clients can't call the server-only functions or write entitlements ------------------------
select tests.as_user('ana');
select throws_ok($$ select public.apply_plus_event(pg_temp.ev('x1', 'INITIAL_PURCHASE', 'ana')) $$,
  '42501', null, 'a user cannot call apply_plus_event');
select throws_ok($$ select public.has_plus(tests.uid('bob')) $$, '42501', null,
  'a user cannot call has_plus for someone else');
select throws_ok($$ insert into public.plus_entitlements (user_id) values (auth.uid()) $$, '42501', null,
  'a user cannot give themselves Plus');
select throws_ok($$ select * from public.plus_events $$, '42501', null, 'the event log is server-only');
set local role anon;
select throws_ok($$ select * from public.get_my_plus() $$, '42501', null, 'signed out: no get_my_plus');
select tests.as_service();

-- purchase → Plus --------------------------------------------------------------------------
select is(public.apply_plus_event(pg_temp.ev('e1', 'INITIAL_PURCHASE', 'ana', 720, 0,
  '{"period_type":"TRIAL"}')), 'applied', 'initial purchase (trial) applied');
select is(pg_temp.my_plus('ana'), true, 'ana has Plus after buying');
select tests.as_user('ana');
select is((select is_trial from public.get_my_plus()), true, 'shows it is the free trial');
select is((select will_renew from public.get_my_plus()), true, 'renews');
select is((select count(*)::int from public.plus_entitlements), 1, 'ana sees only her own row');
select tests.as_user('bob');
select is((select count(*)::int from public.plus_entitlements), 0, 'bob cannot see ana''s plan');
select is(pg_temp.my_plus('bob'), false, 'bob is still free');

-- duplicates, stale and foreign events ----------------------------------------------------------
select is(public.apply_plus_event(pg_temp.ev('e1', 'EXPIRATION', 'ana')), 'duplicate',
  'the same event id is applied once (RevenueCat retries)');
select is(public.apply_plus_event(pg_temp.ev('e0', 'EXPIRATION', 'ana', 0, -60)), 'stale',
  'an older event arriving late is ignored');
select is(pg_temp.my_plus('ana'), true, '…so ana keeps Plus');
select is(public.apply_plus_event(pg_temp.ev('t1', 'TEST', 'ana')), 'ignored', 'dashboard test event ignored');
select is(public.apply_plus_event(pg_temp.ev('o1', 'INITIAL_PURCHASE', 'bob', 720, 0,
  '{"entitlement_ids":["other"]}')), 'ignored', 'another entitlement does not give Plus');
select is(public.apply_plus_event(pg_temp.ev('a1', 'INITIAL_PURCHASE', 'bob', 720, 0,
  '{"app_user_id":"$RCAnonymousID:abc"}')), 'unknown_user', 'anonymous RevenueCat id: no one gets Plus');
select is(pg_temp.my_plus('bob'), false, 'bob is still free');
select throws_ok($$ select public.apply_plus_event('{"type":"RENEWAL"}') $$, '22023', null, 'event without id rejected');

-- cancel keeps access until it expires; expiration ends it ---------------------------------------
select is(public.apply_plus_event(pg_temp.ev('e2', 'CANCELLATION', 'ana', 720, 1)), 'applied', 'cancellation applied');
select is(pg_temp.my_plus('ana'), true, 'cancelled: Plus until the paid period ends');
select tests.as_user('ana');
select is((select will_renew from public.get_my_plus()), false, 'cancelled: does not renew');
select tests.as_service();
select is(public.apply_plus_event(pg_temp.ev('e3', 'EXPIRATION', 'ana', -1, 2)), 'applied', 'expiration applied');
select is(pg_temp.my_plus('ana'), false, 'expired: back to free');
select is(public.apply_plus_event(pg_temp.ev('e4', 'RENEWAL', 'ana', 720, 3)), 'applied', 'resubscribe');
select is(pg_temp.my_plus('ana'), true, 'renewed: Plus again');
select tests.as_user('ana');
select is((select is_trial from public.get_my_plus()), false, 'renewal is not a trial');
select tests.as_service();

-- a time that has passed is not Plus, even without an EXPIRATION event -------------------------
update public.plus_entitlements set expires_at = now() - interval '1 minute' where user_id = tests.uid('ana');
select is(pg_temp.my_plus('ana'), false, 'past expires_at = not Plus');

-- transfer (restore purchases on another account) -----------------------------------------------
select is(public.apply_plus_event(pg_temp.ev('e5', 'RENEWAL', 'ana', 720, 4)), 'applied', 'ana renews');
select is(public.apply_plus_event(pg_temp.ev('e6', 'TRANSFER', 'ana', 720, 5, jsonb_build_object(
  'transferred_from', jsonb_build_array(tests.uid('ana')::text),
  'transferred_to', jsonb_build_array(tests.uid('bob')::text)))), 'applied', 'transfer applied');
select is(pg_temp.my_plus('bob'), true, 'transfer: bob gets Plus');
select is(pg_temp.my_plus('ana'), false, 'transfer: ana loses it');

-- lifetime grant (no expiry) and account deletion ------------------------------------------------
select is(public.apply_plus_event(pg_temp.ev('e7', 'NON_RENEWING_PURCHASE', 'ana', null, 6)), 'applied',
  'lifetime / one-off grant applied');
select is(pg_temp.my_plus('ana'), true, 'no expiry = Plus');
delete from auth.users where id = tests.uid('ana');
select is((select count(*)::int from public.plus_entitlements where user_id not in (select id from public.profiles)), 0,
  'deleting the account removes the entitlement row');
select is((select count(*)::int from public.plus_events where id = 'e7' and user_id is null), 1,
  'the event log keeps no link to a deleted account');

select * from finish();
rollback;
