# CLAUDE.md — Lock In

Read this whole file before doing anything. Two developers each use their own Claude Code
session on this repo, so **the "How to work" and "Working next to the other Claude" sections
are mandatory**.

## Product

**Lock In** (working name) is a campus study app for university students, starting with
uOttawa. You tap **Lock In** to show you're studying in a campus building + floor; friends and
classmates see it on a cute pastel map (avatars, not photos) and can join you.

Status of every task: [ISSUES.md](ISSUES.md). Out of scope for v1: [ROADMAP.md](ROADMAP.md).
Moderation process: [MODERATION.md](MODERATION.md). Third-party assets: [LICENSES.md](LICENSES.md).

## Hard rules (never break these — enforce on the SERVER, not only in the app)

1. **18+ only.** DOB asked at sign-up via `submit_date_of_birth()`. Under 18 → account is
   permanently age-blocked (`profiles.age_blocked_at`), the DOB is **not stored**, onboarding
   is locked (no retry with another date). A trigger on `profile_private` re-checks 18+ on every
   insert/update. Terms say 18+.
2. **Verified university email only.** Email one-time code is the only sign-in method. Allowed
   domains live in the `school_email_domains` table (add a school = new migration, no app
   change). Enforced by the BEFORE INSERT trigger `enforce_signup_email` on `auth.users`
   (also blocks re-sign-up of deleted under-18 emails), plus `handle_new_user` as a second
   check. **Don't use a "Before User Created" Auth hook** — it broke sign-in on hosted Supabase.
3. **Never store or show exact GPS.** Location = building + floor picked manually from a list.
   No location permission, no background location, no lat/lng columns for users. (Buildings
   have a lat/lng for their map pin only.)
4. **Lock-in sessions auto-expire.** User picks 1/2/3/4 h; the DB caps every session at 4 h.
   "Active" always means `ended_at is null and expires_at > now()`. End sessions with
   **UPDATE, never DELETE** (Realtime). Clients also hide sessions past `expires_at` on a local timer.
5. **Block + report exist before any social feature ships.** Blocked users can never see or
   contact you (enforced in RLS via `can_see_user()` / `is_blocked_either_way()`).
6. **Map shows avatars, never real photos.** The real profile photo appears only on the
   profile screen.
7. **Secrets in `.env` (gitignored)**, `.env.example` committed. Only `EXPO_PUBLIC_*` values
   (URL + anon/publishable key) go in the app. The service role key is never in the app or repo.
8. **Row Level Security on every table.** New table → enable RLS + policies in the same migration.
9. **Suspended users** (`profiles.is_suspended`, service role only) are hidden everywhere.
10. **Account deletion** must keep working (store requirement): `delete-account` Edge Function
    removes Storage photos then the auth user; every table cascades from `profiles`.

## Stack

- **App:** Expo SDK 58 (React Native 0.88) + TypeScript (strict) + Expo Router (routes in `src/app/`).
- **Backend:** Supabase — Auth (email OTP), Postgres + RLS, Realtime, Storage, Edge Functions.
- **Map:** `react-native-maps` — pastel `customMapStyle` on Android (`src/theme/mapStyle.ts`),
  Apple's `mutedStandard` on iOS. Building pins only; never `showsUserLocation`. Web previews
  use `CampusMap.web.tsx` (a list) because the map has no web support. Android builds need
  `GOOGLE_MAPS_ANDROID_API_KEY` (read by `app.config.ts`, never committed).
- **Avatars:** DiceBear **Avataaars** (`@dicebear/core@9` + `@dicebear/avataaars@9.4.x`, rendered
  with `react-native-svg`). Avatar = JSON on `profiles.avatar`: base colour, face, hair, outfit,
  hat, accessory. Note: `@dicebear/core@10` does **not** work with avataaars 9.x — keep both on 9.
- **i18n:** `i18next` + `react-i18next` + `expo-localization`. English now, French later.
- **Font:** Nunito (rounded). Theme tokens in `src/theme/tokens.ts`.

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
    index.tsx          "/" — redirects each AuthStage to its home (features/auth/stages.ts)
    sign-in.tsx  verify-code.tsx  date-of-birth.tsx  age-blocked.tsx  terms.tsx
    about-you  your-classes  your-photo  your-avatar   Onboarding (stage needsProfile)
    (app)/             Signed-in app (Stack): settings, about, edit-avatar, report, blocked-users…
      (tabs)/          Tab bar: map.tsx, lock-in.tsx, friends.tsx, me.tsx
  components/ui/       Shared, small, theme-only components (AppText, Button, TextField…)
  features/<name>/     One folder per feature: api.ts (Supabase calls), hooks, components
    auth/              AuthProvider, sign-in/OTP, DOB, delete account
    photo/             real profile photo (private bucket, signed URLs, profile screen only)
    safety/            block / unblock / report (PersonMenuButton, ReportForm, BlockedUsersList)
    onboarding/        name, program, year, classes, avatar step → complete_onboarding()
    avatar/            avatar JSON (config.ts), Avataaars mapping (render.ts), AvatarView, builder
    lockin/            start/end lock-in, buildings, campus activity (map) + Realtime
    stats/             lock-in stats + streaks (get_my_stats / get_user_stats)
    friends/           requests, search, friends list, mutuals (B2 RPCs)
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
  under your feature's own top-level key (fewer merge conflicts). Keys are type-checked.
- **Supabase calls live in `features/<name>/api.ts`**, typed via `Database`. Writes that need rules
  go through `security definer` RPCs in SQL, not client-side checks.
- **SQL:** `security definer` functions always `set search_path = ''` and fully qualify names.
  Revoke `execute` from `public, anon` on anything clients shouldn't call.
- **Every new table, policy or RPC gets tests** in `supabase/tests/NN_<area>.test.sql` (pgTAP, one
  transaction, `rollback` at the end). Use `tests.create_user('ana')`, `tests.as_user('ana')`,
  `tests.as_service()`. Test who CAN and who CANNOT (blocked, suspended, not onboarded, stranger).
  CI (`db-tests`) runs them and fails if `src/types/database.ts` is stale.
- Imports: `@/…` alias for `src/…`. Formatting: Prettier (`npm run format`).
- **New package?** Install it (`npx expo install …`) so it lands in `package.json` +
  `package-lock.json` — never rely on something that only happens to be in `node_modules`.
  `npm run check:deps` (in CI) fails otherwise.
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
npm run db:types       # regenerate src/types/database.ts from the local DB
```

## How to work

- **Never push to `main`.** Every change goes on a feature branch → pull request → merge.
  One issue (or one tightly related group) per branch.
- **Merge rule — label every PR `needs-review` or `auto-merge-ok`:**
  - **`needs-review`** if the PR changes ANY of these "protected" areas. It may only be merged
    after the **other developer approves it** on GitHub (RoheenG's PRs → Younes-SEG approves;
    Younes-SEG's PRs → RoheenG approves). Nobody, human or Claude, merges it before that.
    - `supabase/**` (migrations, RLS, functions, templates, config)
    - auth / sign-up: `src/features/auth/**`, `src/app/_layout.tsx` (auth gate),
      `src/app/index.tsx`, `sign-in.tsx`, `verify-code.tsx`, `date-of-birth.tsx`,
      `age-blocked.tsx`, `terms.tsx`
    - safety: `src/features/safety/**` (block, report)
    - session visibility: anything that changes who can see a lock-in session —
      `src/features/lockin/api.ts`, `useCampusActivity.ts`, the visibility options in
      `LockInForm.tsx`
  - **`auto-merge-ok`** if it touches none of the above. The author (or the author's Claude)
    may merge it **once CI passes** — no approval needed.
  - **Unsure? Use `needs-review`.** Re-check the label whenever you push more commits.
  - Check before merging: `git diff --name-only origin/main...HEAD`.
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
