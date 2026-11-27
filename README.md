# Studdle

A campus study app for university students (starting with uOttawa). Tap **Lock In** to show
you're studying in a building + floor; friends and classmates can see it and join you.

- Product rules, stack and conventions: [CLAUDE.md](CLAUDE.md) (read it — also for humans!)
- Tasks and who's doing what: [ISSUES.md](ISSUES.md)
- Later ideas (not v1): [ROADMAP.md](ROADMAP.md)
- Report review process: [MODERATION.md](MODERATION.md)
- Third-party licenses: [LICENSES.md](LICENSES.md)

## What works today

- Welcome screen with **Log in** (password or email code) and **Sign up** (email code), restricted
  to allowed university domains (server-side `enforce_signup_email` trigger).
- Date-of-birth step: 18+ only. Under 18 locks the account for good and the date isn't stored.
- Account deletion (removes profile photo files and all data).
- Full v1 database schema with Row Level Security, Storage bucket and Realtime publication.

## Setup for a new developer

### 1. Tools

- **Node.js 20+** (22 recommended) and npm
- **Git**
- **Docker Desktop** (only needed to run Supabase locally)
- **Expo Go** app on your phone (App Store / Play Store)

### 2. Clone and install

```bash
git clone https://github.com/RoheenG/lock-in.git
```

```bash
cd lock-in
```

```bash
npm install
```

The Supabase CLI is a dev dependency, so `npx supabase …` (or the `npm run db:*` scripts) just work.

### 3. Supabase — pick ONE

**Option A — local Supabase (recommended for development, free, isolated):**

```bash
npm run db:start
```

This starts Postgres, Auth, Storage, Realtime and Edge Functions in Docker and applies every
file in `supabase/migrations/` plus the auth hook and email templates from `supabase/config.toml`.
It prints an `API URL` and an anon/publishable key — use them in step 4.

- Sign-in emails don't really get sent locally: open **Mailpit** at http://127.0.0.1:54324 to
  read the 6-digit code.
- To use the local backend from your phone, replace `127.0.0.1` in the URL with your computer's
  LAN IP (e.g. `http://192.168.1.20:54321`) and keep the phone on the same Wi-Fi.
- Reset the DB to a clean state any time: `npm run db:reset`.
- Fake classmates for testing (Ana, Bob, Cy, Dee, with classes, icons and some friendships):
  `npm run db:dev-accounts` (re-run after every reset). In a dev build pointed at the local DB,
  the sign-in screen shows a **Dev accounts** panel to sign in as them without a code. They
  have a dev password; real accounts never do, and the panel never appears in production.

**Option B — the shared hosted project `lock-in-dev` (already set up; sign-in works).**
Ask RoheenG to invite you under **Organization → Team** on supabase.com, then use its URL and
anon key in step 4. This is how it was set up (repeat for a new project, e.g. production):

1. Create the project at supabase.com.
2. Link it and push the migrations and the Edge Function (first time only — after that,
   merges deploy migrations automatically, see "Automatic database deploys"):

   ```bash
   npx supabase link --project-ref YOUR_PROJECT_REF
   ```

   ```bash
   npx supabase db push
   ```

   ```bash
   npx supabase functions deploy delete-account
   ```

   The university-email rule needs **no dashboard step**: it is the `enforce_signup_email`
   trigger on `auth.users`, created by the migrations. **Do not add a "Before User Created"
   Auth hook** — on hosted Supabase it failed with `25P01 SET LOCAL can only be used in
transaction blocks` and broke sign-in.

3. **Authentication → Sign In / Providers:** keep **Email** on and turn off every other
   provider (phone, OAuth, anonymous). Under Email: **Email OTP length = 6**, OTP expiry
   **3600** s, **Confirm email = ON** (required now that users can set a password: without it,
   anyone could sign up with someone else's email + a password).
   **Authentication → Passwords** (or Policies): minimum length **8**, require **letters and
   digits**. Same as `supabase/config.toml` locally.
4. **Authentication → Emails → SMTP Settings → custom SMTP via Resend** (the built-in mailer is
   heavily rate-limited):

   | Field    | Value                                                   |
   | -------- | ------------------------------------------------------- |
   | Host     | `smtp.resend.com`                                       |
   | Port     | `465`                                                   |
   | Username | `resend`                                                |
   | Password | your **Resend API key** (keep it only in the dashboard) |
   | Sender   | an address on a domain verified in Resend               |

5. **Email templates (6-digit code, no links).** Studdle signs people in with a code typed in
   the app, so **both** templates must show `{{ .Token }}` — new accounts get "Confirm sign up",
   returning users get "Magic Link". In **Authentication → Emails → Templates**:

   | Dashboard template  | Subject                       | Paste the whole file                     |
   | ------------------- | ----------------------------- | ---------------------------------------- |
   | **Confirm sign up** | `Your Studdle code: welcome!` | `supabase/templates/confirm_signup.html` |
   | **Magic Link**      | `Your Studdle sign-in code`   | `supabase/templates/magic_link.html`     |

   For each: open it → set the subject → switch the body to the source view → delete
   everything → paste the file → **Save**.

6. **Test:** sign in from the app with a new @uottawa.ca address and a returning one (both
   emails show a 6-digit code, no link), then try a gmail address — the app must say
   "Use your university email" and no user may appear in **Authentication → Users**.

Locally none of this is needed: `supabase/config.toml` already uses the templates, OTP
length 6 and no hook (restart with `npm run db:stop && npm run db:start` after editing them).

> **⚠️ Required on EVERY hosted Supabase project (lock-in-dev, production, any new one):**
> **Authentication → Sign In / Providers → Email → Confirm email = ON**, and **Authentication →
> Passwords: minimum length 8, letters + digits**. Users can set a password after signing up,
> so without "Confirm email" anyone could sign up with _another student's_ @uottawa.ca address
> plus a password and be signed in without ever receiving the code. The auth test suite
> (`npm run test:auth`) checks this locally; it can't see the hosted dashboard, so set it by hand.
> (Set on lock-in-dev by RoheenG, 2026-11-20.)

### 4. Environment variables

```bash
cp .env.example .env
```

Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (and optionally
`EXPO_PUBLIC_SUPPORT_EMAIL`, where Settings → Report a bug sends email; it's public, not a secret; and
the RevenueCat public keys for Studdle+, see `docs/PRODUCTION.md` → Part E). `.env` is gitignored —
never commit it, and never put the service role key in it.

### 5. Run on your phone

```bash
npm start
```

Scan the QR code with the Camera app (iOS) or Expo Go (Android). The map works in Expo Go
with no API key (a Google Maps key is only needed for real Android builds — ISSUES.md R1). Phone and computer must be on
the same network (or run `npx expo start --tunnel`).

## Automatic database deploys (lock-in-dev)

Merging a PR that changes `supabase/migrations/` deploys those migrations to the hosted project
**automatically** — nobody runs `supabase db push` by hand any more.

How it works (`.github/workflows/deploy-db.yml`):

1. A merge to `main` runs the `db-tests` workflow (pgTAP tests on a fresh database).
2. **Only if `db-tests` passes**, `deploy-db` starts. If that merge changed
   `supabase/migrations/`, it shows a dry run, then runs
   `supabase db push --remote=$SUPABASE_DB_URL --skip-vault --yes`. Otherwise it does nothing.
3. One deploy runs at a time. To retry a failed deploy: **Actions → deploy-db → Run workflow**
   (a manual run pushes any pending migrations).

### One-time setup: the `SUPABASE_DB_URL` secret

1. **Get the connection string** — Supabase dashboard → project **lock-in-dev** → **Connect**
   (top bar) → **Session pooler** → copy the **URI**. It looks like
   `postgresql://postgres.<project-ref>:[YOUR-PASSWORD]@aws-0-<region>.pooler.supabase.com:5432/postgres`.
   Replace `[YOUR-PASSWORD]` with the database password (Project Settings → Database → reset it
   if you don't have it). If the password has special characters (`@ : / ? # %`),
   URL-encode them (e.g. `@` → `%40`).
2. **Add it to GitHub** — <https://github.com/RoheenG/lock-in/settings/secrets/actions> (repo →
   **Settings** → left sidebar **Secrets and variables** → **Actions** → **Repository secrets** tab
   → **New repository secret**). Name: `SUPABASE_DB_URL`, Secret: the URI → **Add secret**.
3. Done. Never put this string in the repo, in `.env.example`, in chat or in a PR. The workflow
   only reads it from an env var and GitHub masks it in logs.

If the secret is missing, `deploy-db` fails with "Repository secret SUPABASE_DB_URL is not set"
(the merge itself is unaffected — fix the secret, then **Run workflow**).

## Builds and beta (EAS): TestFlight + Play closed testing

Real builds are made by Expo's cloud build service (EAS). Config: `eas.json`. EAS project
`@younes-segs-team/lock-in`. **App id: `com.studdleapp.studdle`** (iOS bundle id + Android package;
final once the first store upload exists).

| Profile       | What for                                                        | Backend (EAS env)                                            | Install            |
| ------------- | --------------------------------------------------------------- | ------------------------------------------------------------ | ------------------ |
| `development` | Dev client: Expo Go-like, but with push + our own native config | `development` → **lock-in-dev**                              | internal link / QR |
| `preview`     | Quick internal test builds (Android APK)                        | `preview` → **lock-in-dev**                                  | internal link / QR |
| `production`  | TestFlight + Play **closed testing** + stores                   | `production` → **production project** (`docs/PRODUCTION.md`) | TestFlight / Play  |

`npm start` still opens **Expo Go** (`--go`); `npm run start:dev-client` serves a development build.
Versions are managed by EAS (`appVersionSource: remote`, `autoIncrement` on production).

**Environment variables per EAS environment** (Expo dashboard → project → Environment variables, or
`npx eas-cli env:create … --environment <development|preview|production>`):

| Variable                             | development / preview         | production         | Visibility |
| ------------------------------------ | ----------------------------- | ------------------ | ---------- |
| `EXPO_PUBLIC_SUPABASE_URL`           | lock-in-dev URL               | **production** URL | plaintext  |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY`      | lock-in-dev key               | **production** key | plaintext  |
| `EXPO_PUBLIC_SUPPORT_EMAIL`          | support alias                 | support alias      | plaintext  |
| `EXPO_PUBLIC_SENTRY_DSN`             | DSN                           | DSN                | plaintext  |
| `SENTRY_AUTH_TOKEN`                  | token                         | token              | secret     |
| `GOOGLE_MAPS_ANDROID_API_KEY`        | key                           | key                | sensitive  |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY`     | RevenueCat public iOS key     | same               | plaintext  |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | RevenueCat public Android key | same               | plaintext  |

(Status 2026-11-23: all set for `preview` + `production`, with `production` still pointing at
lock-in-dev — switch it to the production project before the first TestFlight build; add the
`development` environment.)

**Build:**

```bash
npx eas-cli build --profile development --platform ios        # dev client (register iPhones first: npx eas-cli device:create)
npx eas-cli build --profile preview --platform android        # APK for quick testers
npx eas-cli build --profile production --platform all         # store builds (iOS .ipa, Android .aab)
```

**Ship to testers:**

```bash
npx eas-cli submit --profile production --platform ios        # → App Store Connect → TestFlight
npx eas-cli submit --profile production --platform android    # → Play Console "Closed testing" (alpha), as a draft
```

- **iOS / TestFlight:** needs the Apple Developer Program. EAS creates the certificates, provisioning
  profiles and the push key on the first iOS build (log in with the Apple account when asked).
  `ITSAppUsesNonExemptEncryption: false` (only standard HTTPS) skips the export-compliance question.
- **Android / Play:** Google requires the **first** `.aab` to be uploaded **by hand** in Play Console;
  after that `eas submit` works with a Google service-account key uploaded to EAS.
- Full checklist of account steps: `docs/PRODUCTION.md` → "Beta checklist".

## Push notifications

Friend requests (and accepted ones), invites and join requests. The database sends them (triggers →`
send_push()` → Expo push service via `pg_net`), respecting Settings → Notifications, blocks and
suspensions. Only in real EAS builds: Expo Go can't receive push.

- **Android:** needs a Firebase project with an Android app `com.studdleapp.studdle`. Put its`
google-services.json` at the repo root + `android.googleServicesFile` in `app.json`, and upload a
  Firebase service-account key to EAS (`npx eas-cli credentials` → Android → Google Service Account →
  FCM V1). See ISSUES N1.
- **iPhone:** needs the Apple Developer account; EAS creates the push key during the first iOS build.
- **Turn everything off:** `update app_config set value = 'false' where key = 'push_enabled';`

## Android builds: Google Maps key

Only needed for **real Android builds** (EAS / Play Store). Expo Go and iOS (Apple Maps) need no
key. Without it an Android build shows a blank map, so `app.config.ts` stops an Android EAS build
(other than a `development` profile) that has no key.

1. Google Cloud Console → create/choose a project → **APIs & Services → Library** → enable
   **Maps SDK for Android**.
2. **Credentials → Create credentials → API key**. Restrict it: _Application restrictions_ →
   **Android apps** → add the app's package name (`android.package` in `app.json` — not chosen
   yet, see ISSUES.md R1) and the SHA-1 of the signing certificate (`npx eas-cli credentials`
   shows it); _API restrictions_ → **Maps SDK for Android** only.
3. Give it to builds as `GOOGLE_MAPS_ANDROID_API_KEY` — never commit it:
   - EAS: Expo dashboard → your project → **Environment variables** → add
     `GOOGLE_MAPS_ANDROID_API_KEY` (visibility _Sensitive_) for the build environments.
   - Local `npx expo run:android`: put it in your `.env` (see `.env.example`).

`app.config.ts` writes it into the Android manifest at build time via Expo's
`android.config.googleMaps.apiKey`, which keeps it out of the public config shipped with updates.

## Daily workflow

After every `git pull` (or switching branches), install anything new — otherwise you'll see
errors like "Unable to resolve react-native-maps":

```bash
npm install
```

If `npm run check` says a route like `"/your-photo"` isn't assignable to `Href` even though the
file exists, your local typed-routes cache (`.expo/types`, gitignored) is stale — start the dev
server once (`npm start`, then stop it) to regenerate it. CI never has this cache, so it's local only.

Start new work from fresh `main`:

```bash
git fetch origin
```

```bash
git switch -c feat/F5-lock-in-screen origin/main
```

…work…, then before pushing:

```bash
npm run check
```

Push your branch and open a pull request. **Never push to `main`.** Full rules in
[CLAUDE.md → How to work](CLAUDE.md#how-to-work).

### Database changes

```bash
npm run db:new add_something
```

Write SQL in the new file (enable RLS + policies for any new table), add tests for it in
`supabase/tests/` (see the existing files and CLAUDE.md), then:

```bash
npm run db:reset
```

```bash
npm run db:types
```

```bash
npm run db:test
```

Commit the migration and the regenerated `src/types/database.ts` together.

## Scripts

| Command                                     | What it does                                                                       |
| ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `npm start`                                 | Expo dev server                                                                    |
| `npm run web`                               | Quick browser preview (no maps / Alerts)                                           |
| `npm run check`                             | Typecheck + dependency check + formatting                                          |
| `npm run check:deps`                        | Imported packages are declared + installed                                         |
| `npm run format`                            | Format everything with Prettier                                                    |
| `npm run db:start/stop`                     | Start/stop local Supabase                                                          |
| `npm run db:reset`                          | Re-apply migrations + seed locally                                                 |
| `npm run db:new <name>`                     | Create a migration file                                                            |
| `npm run db:test`                           | Run the database (RLS/RPC) tests                                                   |
| `npm run db:types`                          | Regenerate TypeScript types from the local DB                                      |
| `npm run db:dev-accounts`                   | Add fake classmates (Ana, Bob, Cy, Dee) to the local DB                            |
| `npm run db:store-demo -- you@uottawa.ca`   | Store screenshot data around your local account (docs/STORE_LISTING.md)            |
| `python3 scripts/make-store-screenshots.py` | Framed store screenshots + Play feature graphic (docs/STORE_LISTING.md)            |
| `npm test`                                  | App unit tests (jest-expo): hard rules, helpers, English/French in sync            |
| `npm run legal:export`                      | Regenerate `legal/` (EN + FR Markdown + `legal/site/` web pages) from the app text |

### Legal pages (public copy)

The Privacy Policy + Terms are public at https://younes-seg.github.io/studdle-legal/ (repo
[Younes-SEG/studdle-legal](https://github.com/Younes-SEG/studdle-legal), GitHub Pages; the store
listings link there). After changing `legalDocs` in `en.json` / `fr.json`: `npm run legal:export`,
copy `legal/site/*` into a clone of that repo, commit and push. Pages updates in about a minute.
