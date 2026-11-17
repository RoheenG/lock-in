// Edge Function: delete-account
//
// Permanently deletes the calling user (App Store / Play requirement).
// 1. Removes every file in profile-photos/{user_id}/ via the Storage API
//    (Supabase blocks deleting Storage objects with plain SQL).
// 2. Deletes the auth user. Every app table references auth.users / profiles
//    with ON DELETE CASCADE, so all their rows go with it.
//    (Reports they FILED are kept with reporter_id = null for moderation.)
//
// Called from the app with: supabase.functions.invoke('delete-account')
// Uses plain fetch against the Auth/Storage REST APIs: no dependencies to
// download at cold start. SUPABASE_URL, SUPABASE_ANON_KEY and
// SUPABASE_SERVICE_ROLE_KEY are injected by Supabase — never ship the
// service role key in the app.

const PHOTO_BUCKET = 'profile-photos';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const admin = (path: string, init: RequestInit = {}) =>
  fetch(`${SUPABASE_URL}${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
    },
  });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return json(401, { error: 'not_authenticated' });

  // Who is calling? (validates the user's JWT with Supabase Auth)
  const me = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: ANON_KEY, Authorization: authHeader },
  });
  if (!me.ok) return json(401, { error: 'not_authenticated' });
  const userId: string | undefined = (await me.json())?.id;
  if (!userId) return json(401, { error: 'not_authenticated' });

  // 1. Storage photos (in pages until the folder is empty).
  for (let page = 0; page < 50; page++) {
    const list = await admin(`/storage/v1/object/list/${PHOTO_BUCKET}`, {
      method: 'POST',
      body: JSON.stringify({ prefix: `${userId}/`, limit: 100, offset: 0 }),
    });
    if (!list.ok) return json(500, { error: 'storage_list_failed' });
    const files: { name: string }[] = await list.json();
    if (files.length === 0) break;
    const removed = await admin(`/storage/v1/object/${PHOTO_BUCKET}`, {
      method: 'DELETE',
      body: JSON.stringify({ prefixes: files.map((f) => `${userId}/${f.name}`) }),
    });
    if (!removed.ok) return json(500, { error: 'storage_remove_failed' });
  }

  // 2. Auth user → cascades to every app table.
  const deleted = await admin(`/auth/v1/admin/users/${userId}`, { method: 'DELETE' });
  if (!deleted.ok) return json(500, { error: 'delete_failed' });

  return json(200, { deleted: true });
});
