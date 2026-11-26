# Production + first beta (TestFlight / Play closed testing)

Two Supabase projects, never mixed:

| Project              | Used by                                                   | Deployed by                                       |
| -------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| `lock-in-dev`        | local dev against hosted, EAS `development`/`preview`     | `deploy-db` — automatically on every merge        |
| `studdle-prod` (new) | EAS `production` builds: TestFlight, Play testing, stores | `deploy-prod` — **manually**, from GitHub Actions |

Same migrations, same auth rules, same email templates. Production only ever gets migrations
that already ran on `lock-in-dev` (they're on `main`, and `deploy-db` already applied them).
Nobody runs `supabase db push` or `functions deploy` against production by hand (CLAUDE.md).

---

## Part A — Create the production Supabase project (RoheenG, dashboard)

1. **supabase.com → New project**
   - Organization: the same one as `lock-in-dev` (invite Younes-SEG to the org first).
   - Name: `studdle-prod`. **Region: Canada (Central)** (`ca-central-1`).
   - Database password: generate a strong one, store it in a shared password manager. It's needed
     once, for the connection string in Part C.
   - Plan: Free works for a closed beta, but **free projects pause after 7 days without
     activity** and have no automatic backups. Upgrade to **Pro** before real users rely on it
     (daily backups, no pausing).
2. **Authentication → Sign In / Providers**
   - **Email**: on. Turn **off** every other provider (phone, anonymous, all OAuth).
   - **Confirm email: ON** (required: users can set passwords; see CLAUDE.md hard rule 2).
   - **Email OTP length: 6**, **Email OTP expiration: 3600** seconds.
   - Secure email change: on.
3. **Authentication → Passwords** (or Policies): minimum length **8**, require **letters and digits**.
   On Pro, also turn on **leaked password protection**.
4. **Authentication → Emails → SMTP Settings → custom SMTP (Resend)**, same as lock-in-dev:
   host `smtp.resend.com`, port `465`, user `resend`, password = a **new Resend API key** made just
   for production, sender = an address on the domain verified in Resend (Resend can't send from a
   `@gmail.com` address). Sender name: `Studdle`.
5. **Authentication → Emails → Templates** (code only, no links):

   | Template            | Subject                       | Body: paste the whole file               |
   | ------------------- | ----------------------------- | ---------------------------------------- |
   | **Confirm sign up** | `Your Studdle code: welcome!` | `supabase/templates/confirm_signup.html` |
   | **Magic Link**      | `Your Studdle sign-in code`   | `supabase/templates/magic_link.html`     |

6. **Authentication → Rate limits**: keep the defaults for the beta, **but see "Before launch" below**: the
   default is only **30 emails/hour for the whole project** (ISSUES C2).
7. **Do NOT** add a "Before User Created" Auth hook (it broke sign-in; the domain check is the
   `enforce_signup_email` trigger from the migrations).
8. **Project Settings → API**: copy the **Project URL** and the **publishable (anon) key**. They go
   into EAS in Part D. **Never** copy the service-role / secret key anywhere.
9. **Account security:** turn on **MFA** on both developers' supabase.com accounts.

Everything else comes from the migrations in Part C:

- tables, RLS, RPCs and triggers;
- the `profile-photos` bucket and its policies;
- the Realtime publication;
- the `pg_cron` expiry job;
- `pg_net` for push;
- school email domains and buildings.

## Part B — GitHub "production" environment (RoheenG, github.com)

1. Repo **Settings → Environments → New environment** → `production`.
2. **Required reviewers:** add RoheenG (and Younes-SEG). Every production deploy then waits for
   one of you to click **Approve**.
3. **Deployment branches:** "Selected branches" → `main` only.
4. **Environment secrets** (Add secret):
   - `SUPABASE_PROD_DB_URL`
     - Where: the production project → **Connect** → **Session pooler** → URI.
     - Put the database password in it, and URL-encode `@ : / ? # %` if they appear.
   - `SUPABASE_PROD_PROJECT_REF`: the project ref, i.e. the `xxxx` in `https://xxxx.supabase.co`.
   - `SUPABASE_ACCESS_TOKEN`
     - Where: supabase.com → Account → **Access tokens** → New token. Name it `github deploy-prod`.
     - Only used to deploy the `delete-account` Edge Function.

## Part C — First deploy

1. GitHub → **Actions → deploy-prod → Run workflow** (branch `main`), type `production`, then
   approve the run.
2. It does three things:
   - previews the migrations (dry run);
   - applies every migration;
   - deploys `delete-account`.
3. Check in the dashboard:
   - **Table Editor** shows `profiles`, `buildings` (9 uOttawa rows) and `school_email_domains` (`uottawa.ca`);
   - **Storage** shows `profile-photos`;
   - **Edge Functions** shows `delete-account`.
4. Smoke test from a preview build pointed at production, or from the SQL editor: sign up with a
   `@uottawa.ca` address, get the 6-digit code, finish onboarding, lock in, delete the account.

Later releases: merge as usual (lock-in-dev updates by itself). When a build is about to go to
testers, run **deploy-prod** once so production has the same migrations **before** the build
that needs them is installed.

## Part D — EAS environment variables (RoheenG or Younes-SEG, expo.dev)

**Production** environment, the one TestFlight and Play builds use:

- set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the **production** project;
- keep `EXPO_PUBLIC_SUPPORT_EMAIL`, `EXPO_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN` and `GOOGLE_MAPS_ANDROID_API_KEY` as they are.

```bash
npx eas-cli env:set production --name EXPO_PUBLIC_SUPABASE_URL --value https://<prod-ref>.supabase.co --visibility plaintext
npx eas-cli env:set production --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <prod publishable key> --visibility plaintext
```

**Development** environment, used by dev-client builds: create the same variables as `preview`, which points at lock-in-dev.

---

## Part E — Studdle+ billing (SP7: RevenueCat + webhook)

> **Not needed for the first beta.** The beta is free for everyone (`app_config.plus_free_for_all = true`,
> no store shown). Do this part when you switch Plus on after the beta.

Who has Plus is decided by the **database** (`plus_entitlements`, `has_plus()`), fed by RevenueCat
through the `plus-webhook` Edge Function. The app never decides it. Do this once per Supabase project
(`lock-in-dev`, then `studdle-prod`):

1. **RevenueCat** (free until about USD 2.5k / month): create a project `Studdle`, add the iOS app
   (`com.studdleapp.studdle`, App Store Connect in-app purchase key) and the Android app (same package,
   Play service-account JSON).
2. **Products:** in App Store Connect and Play Console create the subscriptions
   `studdle_plus_monthly` (CAD 2.99) and `studdle_plus_yearly` (CAD 19.99), both with a **7-day free
   trial**. In RevenueCat: entitlement id **`plus`** (exactly this, the database checks it), attach
   both products, and an offering `default` with the monthly + yearly packages.
3. **Webhook secret:** make a long random value (e.g. `openssl rand -hex 32`). Supabase dashboard →
   **Edge Functions → Secrets** → add `PLUS_WEBHOOK_AUTH` = that value. Until it is set (16+ characters)
   the function refuses every call.
4. **Deploy the function:** production gets it from **deploy-prod** (Part C). `lock-in-dev`: once, from
   a laptop logged in to Supabase (`npx supabase link --project-ref <dev-ref>`), then
   `npx supabase functions deploy plus-webhook` (same as `delete-account` in the README).
5. **RevenueCat → Project → Integrations → Webhooks → Add:**
   URL `https://<project-ref>.supabase.co/functions/v1/plus-webhook`, **Authorization header value** = the
   same secret as step 3. Send a test event: the function answers 200 with `"outcome": "ignored"`.
6. **App keys** (for the app part of SP7, next PR): the RevenueCat **public** SDK keys (iOS `appl_…`,
   Android `goog_…`) go into EAS as `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.
   They are public by design. Never put the RevenueCat **secret** API key anywhere in the repo or app.

Beta = test purchases: TestFlight and Play closed-testing purchases are sandbox purchases, nobody is
charged, and they still give Plus (the database stores `environment = SANDBOX`).

## Beta checklist

### Accounts and credentials (only a person can do these)

- [ ] **Apple Developer Program** ($99/yr): enroll as an individual, or as an organization (needs a D-U-N-S number, which takes days).
- [ ] **App Store Connect → My Apps → +**:
  - name `Studdle`;
  - bundle ID `com.studdleapp.studdle` (EAS can register it on the first build);
  - SKU `studdle`;
  - primary language English (Canada).
- [ ] First iOS build: `npx eas-cli build -p ios --profile production`. Log in with the Apple ID when asked; EAS creates the certificate, profile and push key.
- [ ] `npx eas-cli submit -p ios --profile production` uploads to TestFlight. Then:
  - add **Internal testers** (up to 100 App Store Connect users, no review needed);
  - for **External testers**, fill in Test Information (beta description, feedback email = support alias, privacy policy URL) and wait for Beta App Review (about a day).
- [ ] **Google Play Console** ($25 one-time): create app `Studdle`, package `com.studdleapp.studdle`.
  - New personal developer accounts must run a **closed test with at least 12 testers for 14 days** before production access.
- [ ] First Android build: `npx eas-cli build -p android --profile production` (.aab). **Upload this first .aab by hand** in Play Console → Testing → **Closed testing** → create a track, add testers (email list or Google Group).
- [ ] Play Console → Setup → API access: create a **service account**, then upload its JSON key to EAS (`npx eas-cli credentials -p android`). After that, `eas submit -p android` works.
- [x] **Firebase** (Android push, ISSUES N1): done 2026-11-24. Separate free project `studdle-b94c7` (not `lock-in-515423`, which has billing on), `google-services.json` committed, FCM V1 key uploaded to EAS.
- [~] **Google Maps key** (ISSUES L5): upload key done 2026-11-24; **Play's app-signing SHA-1 still to add** once Play is set up. Restrict the key to `com.studdleapp.studdle` plus the SHA-1 from `npx eas-cli credentials -p android`. Do this for **both** the upload key and Play's app-signing key; the latter is under Play Console → App integrity.
- [x] **Privacy Policy URL** (ISSUES L3): online at https://younes-seg.github.io/studdle-legal/ (`en/privacy.html`, `fr/privacy.html`). Paste it into App Store Connect, Play Console and the TestFlight test info.
- [ ] **Store questionnaires.** Answer from `legal/privacy.md`:
  - **Apple App Privacy:** contact info (email); user content (photos); identifiers (user ID); usage data (crash data via Sentry). Not used for tracking. Linked to the user, except crash data.
  - **Play Data safety:** same answers; data is encrypted in transit and users can request deletion (in-app account deletion).
  - **Age rating:** 18+ / Mature (user-generated content, users can meet in person). Answer honestly.
- [ ] **Account deletion** is required by both stores and already in the app: Settings → Delete my account (bottom of Settings).
- [x] **Legal review** (ISSUES L1): self-review done 2026-11-24 (not a lawyer). Also see ISSUES L6 (Apple content filter).

### Code / config (already done, or done by Claude)

- [x] App id `com.studdleapp.studdle`; EAS profiles `development` / `preview` / `production`;
      `eas submit` targets TestFlight and Play closed testing (`alpha`, draft).
- [x] Icon (iOS light + dark, Android adaptive + themed) and splash (light/dark).
- [x] Settings complete: account, privacy and ghost mode (server-enforced), notifications, French, dark mode, support, legal.
- [x] Crash reports (Sentry, no personal data); push notifications (needs Apple and Firebase above).
- [x] `ITSAppUsesNonExemptEncryption = false` (only standard HTTPS).

### Before launch (public release, not needed for a small beta)

- [ ] **Sign-in email limits** (ISSUES C2). Every sign-up and every log-in code is an email, and the
      project sends at most **30 per hour in total** by default. On launch day, students would get "too
      many requests". Before launch, in the **production** project:
  - Authentication → Rate limits → **Rate limit for sending emails**: raise it (e.g. 300/hour).
  - The email provider has its own cap: **Resend free = 100 emails/day, 3,000/month**. Expect at
    least 1 email per sign-up plus 1 per code log-in. Move to a paid Resend plan (or another SMTP
    provider) before you advertise the app.
  - Recheck both after the first big push (e.g. a class announcement or club fair).
- [ ] **Play's app-signing SHA-1 on both Google keys** once Play App Signing is on (Play Console →
      App integrity): add it to the Maps key (`lock-in-515423` → "Lock In Android Maps") **and** the
      Firebase key (`studdle-b94c7` → "Android key (auto created by Firebase)"), next to the
      upload-key SHA-1. Otherwise store installs show a blank map and can't register for
      notifications.

### Before each beta build

1. `main` is green; **deploy-prod** has run, so production has the same migrations.
2. EAS `production` variables point at production.
3. `npx eas-cli build -p all --profile production`, then `npx eas-cli submit -p ios` and `npx eas-cli submit -p android`.
4. On a test phone:
   - sign up (code email arrives, Studdle template), 18+ step, onboarding, lock in, map, friends, invites, push, Settings;
   - check French + dark mode;
   - delete the account.
