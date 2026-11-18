# Lock In

A campus study app for university students (starting with uOttawa). Tap **Lock In** to show
you're studying in a building + floor; friends and classmates can see it and join you.

- Product rules, stack and conventions: [CLAUDE.md](CLAUDE.md) (read it — also for humans!)
- Tasks and who's doing what: [ISSUES.md](ISSUES.md)
- Later ideas (not v1): [ROADMAP.md](ROADMAP.md)
- Report review process: [MODERATION.md](MODERATION.md)
- Third-party licenses: [LICENSES.md](LICENSES.md)

## What works today

- Email one-time-code sign-in, restricted to allowed university domains (server-side auth hook).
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

**Option B — the shared hosted project `lock-in-dev` (already set up; sign-in works).**
Ask RoheenG to invite you under **Organization → Team** on supabase.com, then use its URL and
anon key in step 4. This is how it was set up (repeat for a new project, e.g. production):

1. Create the project at supabase.com.
2. Link it and push the migrations and the Edge Function:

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
   **3600** s.
4. **Authentication → Emails → SMTP Settings → custom SMTP via Resend** (the built-in mailer is
   heavily rate-limited):

   | Field    | Value                                                   |
   | -------- | ------------------------------------------------------- |
   | Host     | `smtp.resend.com`                                       |
   | Port     | `465`                                                   |
   | Username | `resend`                                                |
   | Password | your **Resend API key** (keep it only in the dashboard) |
   | Sender   | an address on a domain verified in Resend               |

5. **Email templates (6-digit code, no links).** Lock In signs people in with a code typed in
   the app, so **both** templates must show `{{ .Token }}` — new accounts get "Confirm sign up",
   returning users get "Magic Link". In **Authentication → Emails → Templates**:

   | Dashboard template  | Subject                       | Paste the whole file                     |
   | ------------------- | ----------------------------- | ---------------------------------------- |
   | **Confirm sign up** | `Your Lock In code: welcome!` | `supabase/templates/confirm_signup.html` |
   | **Magic Link**      | `Your Lock In sign-in code`   | `supabase/templates/magic_link.html`     |

   For each: open it → set the subject → switch the body to the source view → delete
   everything → paste the file → **Save**.

6. **Test:** sign in from the app with a new @uottawa.ca address and a returning one (both
   emails show a 6-digit code, no link), then try a gmail address — the app must say
   "Use your university email" and no user may appear in **Authentication → Users**.

Locally none of this is needed: `supabase/config.toml` already uses the templates, OTP
length 6 and no hook (restart with `npm run db:stop && npm run db:start` after editing them).

### 4. Environment variables

```bash
cp .env.example .env
```

Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. `.env` is gitignored —
never commit it, and never put the service role key in it.

### 5. Run on your phone

```bash
npm start
```

Scan the QR code with the Camera app (iOS) or Expo Go (Android). The map works in Expo Go
with no API key (a Google Maps key is only needed for real Android builds — ISSUES.md R1). Phone and computer must be on
the same network (or run `npx expo start --tunnel`).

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

| Command                 | What it does                                  |
| ----------------------- | --------------------------------------------- |
| `npm start`             | Expo dev server                               |
| `npm run web`           | Quick browser preview (no maps / Alerts)      |
| `npm run check`         | Typecheck + dependency check + formatting     |
| `npm run check:deps`    | Imported packages are declared + installed    |
| `npm run format`        | Format everything with Prettier               |
| `npm run db:start/stop` | Start/stop local Supabase                     |
| `npm run db:reset`      | Re-apply migrations + seed locally            |
| `npm run db:new <name>` | Create a migration file                       |
| `npm run db:test`       | Run the database (RLS/RPC) tests              |
| `npm run db:types`      | Regenerate TypeScript types from the local DB |
