/**
 * Auth integration tests (sign-up / log-in / password rules) against a REAL local Supabase:
 * Auth (GoTrue) + Mailpit to read the 6-digit codes. These rules live in Supabase Auth, not
 * in our SQL, so pgTAP can't cover them.
 *
 *   npx supabase start        # full local stack (Auth + Mailpit)
 *   npm run test:auth
 *
 * Uses the public local-dev anon key (same for every `supabase start`); override with
 * SUPABASE_URL / SUPABASE_ANON_KEY / MAILPIT_URL.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { before, test } from 'node:test';

const require = createRequire(import.meta.url);
const { createClient } = require('@supabase/supabase-js');

const URL = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321';
const ANON =
  process.env.SUPABASE_ANON_KEY ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';
const MAILPIT = process.env.MAILPIT_URL ?? 'http://127.0.0.1:54324';

const run = Date.now().toString(36);
const email = (who) => `${who}.${run}@uottawa.ca`;
const client = () => createClient(URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STRONG = 'studyHard42';
const STRONG_2 = 'lockIn2026x';

/** Waits for the newest email to `to` and returns its 6-digit code. */
async function codeFor(to) {
  for (let i = 0; i < 50; i++) {
    const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`).then((r) => r.json());
    const msg = res.messages?.[0];
    if (msg) {
      const full = await fetch(`${MAILPIT}/api/v1/message/${msg.ID}`).then((r) => r.json());
      await fetch(`${MAILPIT}/api/v1/messages`, { method: 'DELETE', body: JSON.stringify({ IDs: [msg.ID] }) });
      const code = /\b(\d{6})\b/.exec(full.Text)?.[1];
      if (code) return code;
    }
    await sleep(200);
  }
  throw new Error(`no code email for ${to}`);
}

/** Email-code sign-in (creates the account the first time). Returns a signed-in client. */
async function signInWithCode(to) {
  const c = client();
  const sent = await c.auth.signInWithOtp({ email: to, options: { shouldCreateUser: true } });
  assert.equal(sent.error, null, `send code: ${sent.error?.message}`);
  const verified = await c.auth.verifyOtp({ email: to, token: await codeFor(to), type: 'email' });
  assert.equal(verified.error, null, `verify code: ${verified.error?.message}`);
  assert.ok(verified.data.session, 'code sign-in returns a session');
  return c;
}

/** A confirmed account that has set `password` (code first, then Settings → Password). */
async function accountWithPassword(to, password) {
  const c = await signInWithCode(to);
  const set = await c.auth.updateUser({ password });
  assert.equal(set.error, null, `set password: ${set.error?.message}`);
  await c.auth.signOut();
}

/**
 * Cold start: right after `supabase start`, Auth can send the first emails before it has
 * loaded our templates (default email = a link, no code). Wait until a code email arrives.
 */
before(async () => {
  const to = email('warmup');
  for (let i = 0; i < 15; i++) {
    await client().auth.signInWithOtp({ email: to, options: { shouldCreateUser: true } });
    const code = await Promise.race([codeFor(to).catch(() => null), sleep(2000).then(() => null)]);
    if (code) return;
    await fetch(`${MAILPIT}/api/v1/messages`, { method: 'DELETE' });
  }
  throw new Error('Auth never sent a code email (templates not loaded?)');
});

test('brand-new email: password log-in fails, "Email me a code" creates the account', async () => {
  const to = email('newbie');
  const pw = await client().auth.signInWithPassword({ email: to, password: STRONG });
  assert.equal(pw.error?.code, 'invalid_credentials');
  const c = await signInWithCode(to);
  assert.equal((await c.auth.getUser()).data.user?.email, to);
});

test('Log in by code never creates an account: unknown email → "no account"', async () => {
  const to = email('stranger');
  const first = await client().auth.signInWithOtp({ email: to, options: { shouldCreateUser: false } });
  assert.equal(first.error?.code, 'otp_disabled');
  await sleep(1100);
  // Still unknown: the first request created nothing.
  const second = await client().auth.signInWithOtp({ email: to, options: { shouldCreateUser: false } });
  assert.equal(second.error?.code, 'otp_disabled');
});

test('Log in by code works for an existing account', async () => {
  const to = email('returning');
  await signInWithCode(to); // Sign up
  await sleep(1100);
  const c = client();
  const sent = await c.auth.signInWithOtp({ email: to, options: { shouldCreateUser: false } });
  assert.equal(sent.error, null);
  const verified = await c.auth.verifyOtp({ email: to, token: await codeFor(to), type: 'email' });
  assert.equal(verified.error, null);
  assert.ok(verified.data.session);
});

test('right password logs in; wrong password is refused', async () => {
  const to = email('ana');
  await accountWithPassword(to, STRONG);
  const ok = await client().auth.signInWithPassword({ email: to, password: STRONG });
  assert.equal(ok.error, null);
  assert.ok(ok.data.session);
  const wrong = await client().auth.signInWithPassword({ email: to, password: 'notIt12345' });
  assert.equal(wrong.error?.code, 'invalid_credentials');
  assert.equal(wrong.data.session, null);
});

test('unconfirmed email cannot log in with a password (no code = no account)', async () => {
  const to = email('squatter');
  const signUp = await client().auth.signUp({ email: to, password: STRONG });
  assert.equal(signUp.error, null);
  assert.equal(signUp.data.session, null, 'password sign-up must not hand out a session');
  const login = await client().auth.signInWithPassword({ email: to, password: STRONG });
  assert.equal(login.error?.code, 'email_not_confirmed');
  assert.equal(login.data.session, null);
});

test("someone else's password sign-up stops working once the real owner uses a code", async () => {
  const to = email('victim');
  await client().auth.signUp({ email: to, password: STRONG }); // attacker, unconfirmed
  await codeFor(to).catch(() => null); // drop the confirmation email the attacker triggered
  await sleep(1100); // Auth allows one email per address per second
  await signInWithCode(to); // the real owner proves the inbox
  const attacker = await client().auth.signInWithPassword({ email: to, password: STRONG });
  assert.ok(attacker.error, "attacker's password must not work");
});

test('password reset: code → new password → new works, old does not', async () => {
  const to = email('forgetful');
  await accountWithPassword(to, STRONG);
  await sleep(1100);
  // "Forgot password?" sends the normal code; verifying it signs the user in…
  const c = await signInWithCode(to);
  // …and they set a new password on "Set a new password".
  const set = await c.auth.updateUser({ password: STRONG_2 });
  assert.equal(set.error, null);
  const fresh = await client().auth.signInWithPassword({ email: to, password: STRONG_2 });
  assert.equal(fresh.error, null);
  const old = await client().auth.signInWithPassword({ email: to, password: STRONG });
  assert.equal(old.error?.code, 'invalid_credentials');
});

test('weak passwords are refused by the server (min 8, letters + digits)', async () => {
  const c = await signInWithCode(email('weak'));
  for (const weak of ['short1', 'onlyletters', '12345678']) {
    const res = await c.auth.updateUser({ password: weak });
    assert.equal(res.error?.code, 'weak_password', `"${weak}" should be refused`);
  }
});

test('non-university emails cannot sign up by code or by password', async () => {
  const code = await client().auth.signInWithOtp({ email: `x.${run}@gmail.com`, options: { shouldCreateUser: true } });
  assert.ok(code.error);
  const pw = await client().auth.signUp({ email: `y.${run}@gmail.com`, password: STRONG });
  assert.ok(pw.error);
});
