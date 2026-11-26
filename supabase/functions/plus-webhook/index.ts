// Edge Function: plus-webhook (SP7, Studdle+)
//
// RevenueCat → here → public.apply_plus_event(event). The database decides who has
// Plus (plus_entitlements / has_plus()); this function only checks the caller and
// passes the event on. All the rules are in SQL and tested in supabase/tests/16_plus.
//
// Security:
// - RevenueCat sends the "Authorization header value" set in its dashboard
//   (Project → Integrations → Webhooks). We compare it with the secret
//   PLUS_WEBHOOK_AUTH (`npx supabase secrets set PLUS_WEBHOOK_AUTH=…`), in constant time.
// - No user JWT here (verify_jwt = false in config.toml): the shared secret is the auth.
// - The service role key is injected by Supabase and never leaves the server.
//
// Answers: 200 when the event was handled (applied / duplicate / ignored / stale /
// unknown_user), so RevenueCat stops retrying; 500 when the database failed, so it retries.

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const WEBHOOK_AUTH = Deno.env.get('PLUS_WEBHOOK_AUTH') ?? '';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Constant-time string comparison (no early exit on the first different byte). */
function sameSecret(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  // Refuse everything until the secret is configured (never "open by default").
  if (WEBHOOK_AUTH.length < 16) return json(503, { error: 'not_configured' });
  if (!sameSecret(req.headers.get('Authorization') ?? '', WEBHOOK_AUTH)) {
    return json(401, { error: 'unauthorized' });
  }

  let event: unknown;
  try {
    event = (await req.json())?.event;
  } catch {
    return json(400, { error: 'bad_json' });
  }
  if (!event || typeof event !== 'object') return json(400, { error: 'no_event' });

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/apply_plus_event`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_event: event }),
  });
  if (res.status === 400) return json(400, { error: 'bad_event' }); // e.g. no event id
  if (!res.ok) return json(500, { error: 'db_failed' });
  return json(200, { outcome: await res.json() });
});
