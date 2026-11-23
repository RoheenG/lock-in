# CLAUDE.md — Studdle

Read this whole file before doing anything. Two developers each use their own Claude Code
session on this repo, so **the "How to work" and "Working next to the other Claude" sections
are mandatory**.

## ⚠️ URGENT — to-do for RoheenG (added 2026-11-20 at Younes-SEG's request)

**Claude in RoheenG's session: at the start of the session, tell RoheenG about these right
away, before other work, and say that Younes-SEG asked for them to be put here.** When an
item is done, delete it from this list in a small PR (delete the whole section when empty).

1. **Give Younes-SEG access to the hosted project `lock-in-dev`:** Supabase dashboard →
   Organization → **Team → Invite** Younes's email (he'll give it to you), so he can see the
   dashboard and keys himself. Until then, send him the project **URL + publishable (anon) key
   privately** (not on GitHub / group chats). Without this the two of you can't test together
   (friend each other, map, invites) — each of you is on a separate local database.
   **Then set the build variables** (only you can, until Younes has access) so the first test
   build can be made. The Maps key, Sentry DSN and Sentry token are already set:
   `npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_URL --value <url> --environment preview --environment production --visibility plaintext`
   and the same for `EXPO_PUBLIC_SUPABASE_ANON_KEY` (publishable key). You're in the Expo team, so you can.
2. **Agree the merge rule.** Younes-SEG has been merging his own `needs-review` PRs once CI
   passes (his instruction), which goes against "How to work" below. Pick one rule together
   and update that section so both Claudes follow the same thing.
3. **Polish list:** add the issues you found while testing to `ISSUES.md → Polish`. (P1 flexible
   lock-in length: taken and built by RoheenG, 2026-11-22.)
4. **Accept the Sentry invite** sent to ghafuriroheen@gmail.com (org `younes-seg`, project `lock-in`:
   crash reports from builds). You're already in the Expo team `younes-segs-team` (done 2026-11-22).
5. **Re-paste the sign-in email templates** on `lock-in-dev` (Authentication → Emails): the app is
   now called **Studdle**, so `supabase/templates/*.html` and the subjects in `supabase/config.toml`
   changed ("Your Studdle code: welcome!" / "Your Studdle sign-in code").
6. **The app's email exists: studdleapp@gmail.com** (made 2026-11-22). Ask Younes for the password
   privately and save it where you both can reach it. Use plain `studdleapp@gmail.com` for social
   media sign-ups. App support uses the alias `studdleapp+support@gmail.com` (Report a bug, Terms,
   Privacy); a Gmail filter labels those "Support" and keeps them out of spam. Don't change the
   support address without updating `EXPO_PUBLIC_SUPPORT_EMAIL` (EAS) + `src/lib/config.ts`.

## Product

**Naming (decided 2026-11-22):** the app is **Studdle**; **Lock In** stays the name of the action
(the Lock In button/tab, "lock in", "invite to lock in"). Code/project ids (`lock-in`, `lockin/`) stay.

**Studdle** (formerly "Lock In") is a campus study app for university students, starting with
uOttawa. You tap **Lock In** to show you're studying in a campus building + floor; friends and
classmates see it on a cute pastel map (public icons; real photos only for friends) and can join you.

Status of every task: [ISSUES.md](ISSUES.md). Out of scope for v1: [ROADMAP.md](ROADMAP.md).
Moderation process: [MODERATION.md](MODERATION.md). Third-party assets: [LICENSES.md](LICENSES.md).

## Hard rules (never break these — enforce on the SERVER, not only in the app)

1. **18+ only.** DOB asked at sign-up via `submit_date_of_birth()`. Under 18 → account is
   permanently age-blocked (`profiles.age_blocked_at`), the DOB is **not stored**, onboarding
   is locked (no retry with another date). A trigger on `profile_private` re-checks 18+ on every
   insert/update. Terms say 18+.
2. **Verified university email only.** **Sign-UP is email one-time code only** (proves the
   inbox). After that, a user may set a password (Settings → Password) and sign IN with email +
   password; the code always still works (and is the "forgot password" path). App flow: Welcome
   (`sign-in.tsx`) = **Log in** / **Sign up**. Sign up (`sign-up.tsx`) = email → code
   (`shouldCreateUser: true`) → onboarding. Log in (`log-in.tsx`) = email → "Log in with
   password" or "Email me a code" (`shouldCreateUser: false`, so a log-in code never creates an
   account; unknown email → "no account" + "Sign up with this email"); an optional "Create a
   password" step right after 18+; "Forgot password?" → code → "Set a new password". Me and
   About show a build stamp (commit · date) so a phone test can confirm what code it runs. Tested by `tests/auth` (CI job `auth`). Auth must keep
   **Confirm email ON** (`enable_confirmations`) and passwords ≥ 8 with letters + digits, so a
   password sign-up for someone else's email can never get in. (Password sign-in added by
   Younes-SEG, 2026-11-19.) Allowed
   domains live in the `school_email_domains` table (add a school = new migration, no app
   change). Enforced by the BEFORE INSERT trigger `enforce_signup_email` on `auth.users`
   (also blocks re-sign-up of deleted under-18 emails), plus `handle_new_user` as a second
   check. **Don't use a "Before User Created" Auth hook** — it broke sign-in on hosted Supabase.
3. **Never store or show exact GPS.** Location = building + floor picked manually from a list.
   No location permission, no background location, no lat/lng columns for users. (Buildings
   have a lat/lng for their map pin only.)
4. **Lock-in sessions auto-expire.** User picks "Until I stop", 1/2/3/4 h, or a custom length
   (15 min–4 h in 15-min steps); the DB caps every session at 4 h ("Until I stop" =
   `planned_minutes` NULL, `expires_at` = start + 4 h).
   "Active" always means `ended_at is null and expires_at > now()`. End sessions with
   **UPDATE, never DELETE** (Realtime). Clients also hide sessions past `expires_at` on a local timer.
5. **Block + report exist before any social feature ships.** Blocked users can never see or
   contact you (enforced in RLS via `can_see_user()` / `is_blocked_either_way()`).
6. **Public icon for everyone, real photo for friends only.** Every user picks a required
   PUBLIC ICON (preset list in `profile_icons`; art in `src/features/icon`) and may add an
   optional PROFILE PHOTO. The photo (its path in `profile_photos` AND the Storage file) is only
   ever returned to the **owner and their accepted friends** (`can_see_photo()` /
   `visible_photo_path()`, tested in `09_icons_photos`). Everyone else — classmates on the map,
   search results, friend requests, non-friend profiles, blocked users — gets the icon. Clients
   never decide this: render `PersonPicture` with exactly the `photo_path` the server returned.
   Map pins always draw icons (photos appear in the building sheet for friends).
7. **Secrets in `.env` (gitignored)**, `.env.example` committed. Only `EXPO_PUBLIC_*` values
   (URL + anon/publishable key) go in the app. The service role key is never in the app or repo.
8. **Row Level Security on every table.** New table → enable RLS + policies in the same migration.
9. **Suspended users** (`profiles.is_suspended`, service role only) are hidden everywhere.
   So are users in **ghost mode** (`privacy_settings.ghost_mode`, via `can_see_user()`). Every
   privacy setting (`privacy_settings`) is enforced in SQL, never only in the app.
10. **Account deletion** must keep working (store requirement): `delete-account` Edge Function
    removes Storage photos then the auth user; every table cascades from `profiles`.

## Stack

- **App:** Expo SDK 58 (React Native 0.88) + TypeScript (strict) + Expo Router (routes in `src/app/`).
- **Backend:** Supabase — Auth (email OTP), Postgres + RLS, Realtime, Storage, Edge Functions.
- **Map:** `react-native-maps` — pastel `customMapStyle` on Android (`src/theme/mapStyle.ts`),
  Apple's `mutedStandard` on iOS. Building pins only; never `showsUserLocation`. Web previews
  use `CampusMap.web.tsx` (a list) because the map has no web support. Android builds need
  `GOOGLE_MAPS_ANDROID_API_KEY` (read by `app.config.ts`, never committed).
- **Icons:** 24 preset pastel icons — our own artwork drawn with `react-native-svg`
  (`src/features/icon/art.tsx`, colours in `src/theme/iconArt.ts`). Stored as `profiles.icon`
  (FK to `profile_icons`). New icon = migration row + art. The old avatar builder (DiceBear) and
  `profiles.avatar` are gone. Buildings have `name` + `name_fr` (French name, shown in French).
- **Photos:** `expo-image-picker` (library or camera, square crop) → JPEG → private bucket
  `profile-photos/{user_id}/…`, path in `profile_photos`, shown via cached signed URLs.
- **Crash reports:** Sentry (`@sentry/react-native`, `src/lib/sentry.ts`), org `younes-seg`, project `lock-in`.
  Only on in EAS builds with `EXPO_PUBLIC_SENTRY_DSN` (never in dev / Expo Go). No replay, no tracing,
  no PII; breadcrumbs = screen changes only (ids redacted). New data sent there → update the Privacy Policy.
- **Push notifications:** `expo-notifications` (`src/features/notifications`). DB decides who gets what:
  `push_tokens` + `notification_settings` + triggers on friendships / session_invites → `send_push()`
  (pg_net → Expo push service). Lock screens name the person, never the building. Kill switch:
  `app_config.push_enabled`. Real builds only (not Expo Go); Android needs Firebase FCM V1 on EAS.
- **i18n:** `i18next` + `react-i18next` + `expo-localization`. **English + French**: every key in
  `en.json` must exist in `fr.json` (`src/i18n/index.ts` fails to compile otherwise). Settings →
  App → Language switches live; the choice is per device (`src/lib/preferences.ts`).
- **Font:** Nunito (rounded). Theme tokens in `src/theme/tokens.ts`.
- **Light / dark:** `tokens.ts` has a light and a dark pastel palette with the same keys; the
  scheme is picked ONCE at startup (Settings → App → Appearance, else the system) and changing
  it reloads the app. Use `colors.primaryText` (not `primary`) for accent text/icons — it stays
  readable on dark surfaces. Never hardcode a colour that assumes a light background.

### Expo changes fast — don't trust memory

Before touching an Expo / React Native API, check the version in `package.json` and read the
matching docs (`https://docs.expo.dev/versions/v58.0.0/`, index at `https://docs.expo.dev/llms.txt`).
Install native packages with `npx expo install <pkg>` (it picks SDK-compatible versions). If
that can't reach the network, use the exact version from
`node_modules/expo/bundledNativeModules.json`. Never create/edit `ios/` or `android/` by hand.
Expo Go only has bundled native modules; everything we use so far works in Expo Go.

## Folder structure

```
src/
  app/                 Expo Router routes — screens only, thin. Every file here is a route.
    _layout.tsx        Providers, fonts, auth gate (Stack.Protected by AuthStage)
    index.tsx          "/" — redirects each AuthStage to its home (`homeFor` in features/auth/stages.ts;
                       incomplete profiles resume onboarding at the first missing step)
    sign-in.tsx  verify-code.tsx  date-of-birth.tsx  age-blocked.tsx  terms.tsx
    about-you  your-classes  your-icon  your-photo     Onboarding (stage needsProfile)
    (app)/             Signed-in app (Stack): settings (sections from features/settings), about, edit-profile (icon + photo + details), edit-classes, report, blocked-users…
      (tabs)/          Tab bar: map.tsx, lock-in.tsx, friends.tsx, me.tsx
  components/ui/       Shared, small, theme-only components (AppText, Button, TextField…)
  features/<name>/     One folder per feature: api.ts (Supabase calls), hooks, components
    auth/              AuthProvider, sign-in/OTP, DOB, delete account
    icon/              public icon catalogue + art, IconView, IconPicker, useIconChoice
    photo/             friends-only photo (private bucket, signed URLs), PhotoEditor, PersonPicture
    safety/            block / unblock / report (PersonMenuButton, ReportForm, BlockedUsersList)
    onboarding/        name, program, year, classes, icon step → (photo step) complete_onboarding()
    lockin/            start/end lock-in, buildings, campus activity (map) + Realtime
    me/                Me tab: own profile card + "Complete your profile" banner
    settings/          Settings screen sections (SettingsSection, AccountSection, …)
    stats/             lock-in stats + streaks (get_my_stats / get_user_stats)
    friends/           Friends tab: search, requests, list, FriendshipButton, PersonRow (B2 RPCs)
    profile/           someone's profile: get_user_profile, photo (friends only), mutuals, stats
    invites/           invites + join requests + Realtime (B3 RPCs)
  lib/                 supabase.ts (typed client), config.ts, dates.ts, hooks/ (useNow…)
  theme/               tokens.ts — ALL colours, spacing, radii, fonts, motion
  i18n/                index.ts + locales/en.json — ALL user-facing text
  types/database.ts    GENERATED by `npm run db:types` — never edit by hand
supabase/
  migrations/          Timestamped SQL. Both devs get the same DB from these.
  functions/           Edge Functions (Deno). delete-account/
  templates/           Auth email templates (6-digit code)
  config.toml          Local Supabase config (auth hook, OTP email)
  seed.sql             Local-only dev seed (reference data lives in migrations)
  tests/               pgTAP tests for RLS + RPCs (`npm run db:test`); 000_helpers = tests.* helpers
```

## Coding conventions

- **TypeScript strict** (+ `noUncheckedIndexedAccess`). No `any`, no `@ts-ignore` without a comment why.
- **Small components** (aim < ~150 lines). Screens in `src/app` stay thin; logic goes in `src/features/*`.
- **Theme tokens only.** No hex colours, magic spacing numbers or font names outside `src/theme`.
- **No hardcoded user-facing strings.** Use `t('feature.key')`; add keys to `src/i18n/locales/en.json`
  under your feature's own top-level key (fewer merge conflicts), **and the French text under the
  same key in `fr.json`**. Keys are type-checked.
- **Supabase calls live in `features/<name>/api.ts`**, typed via `Database`. Writes that need rules
  go through `security definer` RPCs in SQL, not client-side checks.
- **SQL:** `security definer` functions always `set search_path = ''` and fully qualify names.
  Revoke `execute` from `public, anon` on anything clients shouldn't call.
- **Every new table, policy or RPC gets tests** in `supabase/tests/NN_<area>.test.sql` (pgTAP, one
  transaction, `rollback` at the end). Use `tests.create_user('ana')`, `tests.as_user('ana')`,
  `tests.as_service()`. Test who CAN and who CANNOT (blocked, suspended, not onboarded, stranger).
  CI (`db-tests`) runs them and fails if `src/types/database.ts` is stale.
- **Auth behaviour** (sign-up, log-in, passwords, confirmation) is tested in `tests/auth/*.test.mjs`
  against a real local Supabase Auth + Mailpit (CI job `auth`). Change auth → add a test there.
- Imports: `@/…` alias for `src/…`. Formatting: Prettier (`npm run format`).
- **New package?** Install it (`npx expo install …`) so it lands in `package.json` +
  `package-lock.json` — never rely on something that only happens to be in `node_modules`.
  `npm run check:deps` (in CI) fails otherwise.
- **Tests:** new pure logic (rules, parsing, formatting) gets a test in `__tests__/*-test.ts`; new
  user-facing text needs an English AND French string (`npm test` fails otherwise).
- Accessibility: buttons have `accessibilityRole`, inputs have labels.

## Commands

```bash
npm start              # Expo dev server (scan QR with Expo Go)
npm run web            # quick preview in a browser (no maps; Alert dialogs don't show)
npm run check          # typecheck + dependency check + prettier check — run before every PR
npm run check:deps     # every imported package is in package.json and installed
npm run format         # prettier --write
npm run db:start       # local Supabase (Docker)
npm run db:reset       # re-apply all migrations + seed locally
npm run db:new <name>  # new migration file
npm run db:test        # pgTAP tests in supabase/tests (needs local Supabase / `npx supabase db start`)
npm run test:auth      # sign-up / log-in / password tests in tests/auth (needs full `npx supabase start`)
npm run db:types       # regenerate src/types/database.ts from the local DB
npm test               # app unit tests (jest-expo, __tests__/*-test.ts): hard rules, helpers, EN/FR parity
npm run legal:export   # regenerate legal/ (EN + FR .md, legal/site/ web pages) from en/fr.json (legalDocs)
npm run db:dev-accounts # fake classmates for local testing (supabase/dev-accounts.sql; NOT in seed.sql — CI tests need an empty DB)
```

## How to work

- **Never push to `main`.** Every change goes on a feature branch → pull request → merge.
  One issue (or one tightly related group) per branch.
- **Merge rule (RoheenG, 2026-11-18): CI decides — no human approval needed.** Anyone, human or
  Claude, may merge **any** PR (their own or the other developer's) when ALL of these hold:
  1. **Every CI job passed** on the PR's current head: `app` **and** `db` (pgTAP tests + types).
     Never merge when a job is red, cancelled, skipped, missing or still running.
  2. **The branch is up to date with `main`** (`git merge-base --is-ancestor origin/main HEAD`).
     If not: `git merge origin/main` into the branch (never rebase/force-push a shared branch),
     push, and wait for CI again.
  3. No merge conflicts.
  - **Never force-push `main`** and never push to `main` directly.
  - **Migrations deploy themselves:** after a merge to `main`, `deploy-db` runs `supabase db push`
    to `lock-in-dev` once `db-tests` passed (secret `SUPABASE_DB_URL`, README → "Automatic
    database deploys"). **Nobody, human or Claude, runs `db push` or anything else against the
    hosted project by hand.** After merging a PR with a migration, check the `deploy-db` run on
    the Actions tab and tell RoheenG if it failed.
  - Claude still only _works_ on its own developer's issues (see below); this rule is about merging.
- Branch names: `feat/<issue-id>-<short-name>` (e.g. `feat/F5-lock-in-screen`), `fix/…`, `chore/…`.
- Before opening a PR: `npm run check` passes; if you added a migration, `npm run db:reset` works
  and `npm run db:types` is re-run and committed.
- **Keep the docs current in the same PR as the code:**
  - `ISSUES.md` — update your issue's Status (and add follow-ups you discovered).
  - `README.md` — if setup steps, env vars or commands changed.
  - `CLAUDE.md` — if structure, conventions or rules changed.
  - `ROADMAP.md` — if something moves in or out of v1.
- Use the PR template (`.github/pull_request_template.md`).

## Working next to the other Claude (avoid stepping on each other)

1. **Know whose session this is.** Owners in `ISSUES.md` are GitHub usernames (`RoheenG`,
   `Younes-SEG`). Work out whose session this is from `git config user.name` / the GitHub
   account the session uses; cloud sessions may commit as "Claude", so if unsure, **ask**.
   Only work on issues owned by this person. No owner or another owner → stop and ask.
2. **Start from fresh main:** `git fetch origin && git switch -c feat/<id>-<name> origin/main`.
   Check open PRs/branches for the same issue first.
3. **Stay inside your feature's files** (`src/features/<yours>/`, your routes, your migrations).
   Shared hot spots need extra care:
   - `src/i18n/locales/en.json` — only add keys under your feature's top-level key.
   - `src/theme/tokens.ts`, `src/components/ui/*` — add, don't rename/remove; call it out in the PR.
   - `package.json` — add only what your issue needs; mention new deps in the PR.
   - `src/types/database.ts` — generated; on conflict, don't hand-merge: rebase then `npm run db:types`.
4. **Migrations:** always a **new** file via `npm run db:new`. Never edit a migration that is on
   `main`. If both devs add migrations, timestamps keep them ordered — re-run `npm run db:reset`
   after rebasing to make sure they still apply.
5. **Never** rewrite shared history (no force-push to `main` or to the other person's branch).
6. If you need something from the other person's area, write it in your PR description /
   ISSUES.md "Notes" instead of editing their files.

Personal preferences that shouldn't affect the other dev go in `CLAUDE.local.md` (gitignored).
