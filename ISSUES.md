# Issues — v1

How to use this file (humans and Claude):

- **Owner** = GitHub username of who does it. Only work on your own issues.
- **Status:** `Todo` → `In progress` → `In review` (PR open) → `Done` (merged).
- Update your row **in the same PR** as the work. Add follow-ups as new rows at the bottom.
- Branch: `feat/<ID>-<short-name>`. One issue per PR where possible.
- **BE** = Backend (SQL migrations, RPCs, RLS, Edge Functions). **FE** = Frontend (Expo app).
- "Needs" = must be merged first (FE can start against the planned RPC signature and wire up
  once the BE PR merges).

## Board

| ID  | Type | Task                                                       | Needs      | Owner      | Branch                           | Status    |
| --- | ---- | ---------------------------------------------------------- | ---------- | ---------- | -------------------------------- | --------- |
| S0  | Both | Scaffold, docs, schema, sign-in + 18+                      | —          | Claude     | `main` (initial push)            | Done      |
| B1  | BE   | Lock-in RPCs + expiry job                                  | —          | RoheenG    | `feat/B1-lock-in-rpcs`           | Done      |
| B2  | BE   | Friends RPCs, people search, mutuals                       | —          | RoheenG    | `feat/B2-friends-rpcs`           | Done      |
| B3  | BE   | Invites + join-request RPCs                                | B1, B2     | RoheenG    | `feat/B3-invites-rpcs`           | Done      |
| B4  | BE   | Stats + streak RPCs                                        | B1         | RoheenG    | `feat/B4-stats`                  | Done      |
| B5  | BE   | Safety RPCs (blocked list, report)                         | —          | Younes-SEG | `feat/B5-safety-rpcs`            | Done      |
| B6  | BE   | RLS test suite (pgTAP) + CI job                            | —          | RoheenG    | `feat/B6-rls-tests`              | Done      |
| B7  | BE   | Verify uOttawa building coords + floors                    | —          | RoheenG    | `feat/B7-F8-map-fixes`           | Done      |
| F1  | FE   | Onboarding: details + classes                              | —          | Younes-SEG | `feat/F1-onboarding`             | Done      |
| F2  | FE   | Onboarding: optional profile photo                         | F1         | Younes-SEG | `feat/F2-profile-photo`          | Done      |
| F3  | FE   | Avatar builder (replaced by H5 icons)                      | F1         | Younes-SEG | `feat/F3-avatar-builder`         | Done      |
| F4  | FE   | Tab shell + Settings screen                                | —          | RoheenG    | `feat/F4-tabs-settings`          | Done      |
| F5  | FE   | Lock In screen (picker, timer, end)                        | B1, F4     | RoheenG    | `feat/F5-lock-in-screen`         | Done      |
| F6  | FE   | Block + report UI                                          | B5, F4     | Younes-SEG | `feat/F6-block-report`           | Done      |
| F7  | FE   | Friends screen + user profile screen                       | B2, F6     | Younes-SEG | `feat/F7-friends-profile`        | Done      |
| F8  | FE   | Map + building sheet (live)                                | B1, F3, F6 | RoheenG    | `feat/F8-map`                    | Done      |
| F9  | FE   | Invites screen + in-app alerts                             | B3, F7     | Younes-SEG | `feat/F9-invites`                | Done      |
| F10 | FE   | Stats screen + profile stats                               | B4         | RoheenG    | `feat/F10-stats-screen`          | Done      |
| R1  | BE   | Google Maps API key for Android builds                     | F8         | RoheenG    | `feat/R1-google-maps-key`        | Done      |
| H1  | BE   | Sign-up email trigger (hook broke on hosted)               | —          | RoheenG    | `fix/domain-trigger`             | Done      |
| H2  | FE   | Resume onboarding for incomplete profiles                  | F1         | RoheenG    | `fix/resume-onboarding`          | Done      |
| H3  | FE   | Clear login: password / code, reset, tests                 | #32        | RoheenG    | `feat/clear-login`               | Done      |
| H4  | FE   | Welcome (Log in / Sign up) + build stamp                   | H3         | RoheenG    | `feat/welcome-login`             | Done      |
| H5  | Both | Public icon + friends-only photo, default vis              | H4         | RoheenG    | `feat/H5-icons-photos`           | Done      |
| H6  | BE   | Drop the unused `profiles.avatar` column                   | H5         | RoheenG    | `feat/H6-S6-cleanup`             | Done      |
| H7  | Both | 8 more icons (24) + evenly spaced picker                   | H5         | RoheenG    | `feat/H7-more-icons`             | Done      |
| H8  | Both | Lock In visibility UX + remember last choice               | H5         | RoheenG    | `feat/H8-lockin-visibility-ux`   | Done      |
| S1  | FE   | Settings: Account section                                  | —          | RoheenG    | `feat/S1-settings-account`       | Done      |
| S2  | Both | Settings: Privacy & safety (server-enforced)               | S1         | RoheenG    | `feat/S2-settings-privacy`       | Done      |
| S3  | FE   | Settings: Notifications (placeholders)                     | S1         | RoheenG    | `feat/S3-settings-notifications` | Done      |
| S4  | FE   | Settings: App — language (fr) + appearance                 | S1         | RoheenG    | `feat/S4-settings-app`           | Done      |
| S5  | FE   | Settings: Support + Legal                                  | S1         | RoheenG    | `feat/S5-settings-support-legal` | Done      |
| S6  | BE   | French building names (buildings.name_fr)                  | S4         | RoheenG    | `feat/H6-S6-cleanup`             | Done      |
| L1  | —    | Real Privacy Policy + support email (launch)               | S5         | RoheenG    | —                                | Done      |
| BR1 | FE   | Brand: Studdle app icon (light/dark) + splash              | —          | RoheenG    | `feat/brand-icon-splash`         | Done      |
| R2  | Both | Beta setup: app id, EAS profiles, production Supabase plan | —          | RoheenG    | `chore/release-setup`            | Done      |
| R3  | Both | App Review demo account (isolated review school)           | R2         | RoheenG    | —                                | Todo      |
| R4  | —    | Store listing: copy EN/FR, screenshots, privacy answers    | R2         | RoheenG    | `chore/store-listing`            | In review |
| M1  | FE   | Map pins: friends' photos (others: icon)                   | H5         | RoheenG    | `feat/map-pin-photos`            | Done      |

**Split (vertical slices = fewer conflicts):**

- **RoheenG — "Lock In + Map":** B1, B4, B7, F4, F5, F8, F10, R1, + B2, B3, B6
- **Younes-SEG — "People + Safety":** ~~B2, B3~~ (reassigned to RoheenG on 2026-11-18 so they
  don't block F7/F9), ~~B6~~ (taken by RoheenG on 2026-11-18 — no overlap with F7/F9), B5, F1, F2, F3, F6, F7, F9

**Ship order rule:** F6 (block + report) must be merged before F7, F8 or F9 reach testers.

## Details

### S0 — Scaffold (done — pushed straight to main as the initial commit)

Expo SDK 58 + Router + TS strict, theme, i18n, Supabase client, full schema with RLS, auth hook
(domain check), 18+ DOB flow, age-blocked lock, delete-account Edge Function, docs.
Verified against a local Supabase stack: hook rejects non-uottawa emails (403), OTP sign-in,
DOB rules, column protection, Storage folder policies, account deletion incl. photos.

### B1 — Lock-in RPCs + expiry job (BE)

- `start_lock_in(building_id, floor, planned_minutes, visibility, course_id?, note_type?)`:
  closes any open/expired session (`ended_at = least(now(), expires_at)`), validates
  `planned_minutes in (60,120,180,240)`, course must be one of the user's courses,
  `classmates` requires a course, sets `expires_at = now() + planned_minutes`. Returns the row.
- `end_lock_in()`: `UPDATE … set ended_at = now()` on the open session. **Never DELETE.**
- `get_campus_activity()`: per building → count + visible people (id, name, avatar, floor, course
  display code, started_at) using the same visibility rule as RLS. No photos.
- `pg_cron` hourly job: `ended_at = expires_at` for sessions past expiry (tidy-up only; "active"
  never depends on it). Enable the `pg_cron` extension in the migration.
- Test: Realtime delivers the "ended" UPDATE to friends (RLS keeps ended rows visible 10 min).
- **Built** (`20261118000100_lock_in_rpcs.sql`): `start_lock_in`, `end_lock_in`, view
  `campus_activity` (security invoker — RLS decides; name + avatar, never photo),
  `close_expired_lock_ins()` on `pg_cron` hourly at :07 (also expires pending invites).
  App side: `src/features/lockin/api.ts` (`startLockIn`, `endLockIn`, `fetchMyActiveSession`,
  `fetchBuildings`, `fetchCampusActivity`, `subscribeToLockIns`, `isSessionActive`).

### B2 — Friends RPCs, people search, mutuals (BE)

- `send_friend_request(user_id)`: same school, no block, both active. If the other person
  already sent one → accept it. If you were declined → error `request_declined`. If the other
  person was the one who declined → reset to pending in your direction.
- `respond_friend_request(id, accept)`: addressee only. `remove_friend(user_id)`.
- `search_people(query)`: same school, active, not blocked, not suspended, `ilike` on name,
  limit 20; returns id, name, program, year, avatar, friendship status.
- `get_mutuals(user_id)`: mutual friends + mutual courses (only if `can_see_user`).
- **Built** (`20261118030000_friends_rpcs.sql`): `send_friend_request`, `respond_friend_request`,
  `remove_friend` (unfriend / cancel mine), `search_people` (≥ 2 chars, 20 max, LIKE wildcards
  escaped, returns `friendship` = none / friends / request_sent / request_received),
  `get_my_friends`, `get_friend_requests` (incoming + outgoing), `get_mutual_friends`,
  `get_mutual_courses` (two functions instead of one `get_mutuals`, for typed results). Declines
  are private: the declined person keeps seeing "request sent" and can't resend or delete the
  row (delete policy tightened); the decliner can still send later. Max 50 pending outgoing.
  Client: `src/features/friends/api.ts`.

### B3 — Invites + join requests (BE)

- `send_invite(to_user, session_id?)` (friends only), `request_to_join(session_id)` (must be able
  to see the session), `respond_invite(id, accept)`, `cancel_invite(id)`.
- Expiry: tied to the session's `expires_at`, else 2 h (trigger already exists). Mark
  `expired` lazily in reads + in B1's cron job. Rate limit: max 10 pending invites per sender.

- **Built** (`20261118031000_invites_rpcs.sql`): `send_invite(to, session?)` (friends only; an
  attached session must be my active one; re-send returns the same invite), `request_to_join(session)`
  (only sessions I can see — new helper `can_see_session`, same rule as the map), `respond_invite`
  (returns the row; status `expired` if too late instead of an error), `cancel_invite`,
  `get_my_invites()` (both directions + answered in the last 24 h, with name/avatar and building/floor).
  Max 10 pending per sender. New trigger: ending a session expires its pending invites/requests.
  Client: `src/features/invites/api.ts` (incl. `subscribeToInvites` for Realtime).

### B4 — Stats + streak (BE)

- `get_my_stats()` / `get_user_stats(user_id)` (only if `can_see_user`): total hours, current
  daily streak (**replaced by the weekly goal streak, SP9, 2026-11-27**) and longest streak (days in the school timezone with ≥ 1 session; a session counts
  `least(coalesce(ended_at, now()), expires_at) - started_at`), hours this week (Mon–Sun),
  last 7 days per-day minutes, member since.
- **Built** (`20261118000200_stats.sql`): `get_user_stats(user_id)` / `get_my_stats()`. A day
  counts for streaks at ≥ 5 min total; a session counts toward the day it started; running
  sessions count up to now; current streak stays alive until the end of today if you studied
  yesterday. Client: `src/features/stats/api.ts` (`fetchMyStats`, `fetchUserStats`) — F7's
  profile screen can use `fetchUserStats`.

### B5 — Safety RPCs (BE)

- `get_blocked_users()`: blocker sees id + name + avatar of people they blocked (RLS hides
  blocked profiles otherwise).
- `submit_report(reported_id, reason, details?, session_id?)` with a rate limit (e.g. 10/day).
- Block/unblock already work as plain inserts/deletes on `blocks` (RLS + trigger).
- **Built** (`20261118004901_safety_rpcs.sql`): `get_blocked_users()` → `user_id, display_name,
avatar, blocked_at` (suspended users left out). `submit_report(...)` → report id; same school
  only (does **not** need `can_see_user`, so "block then report" works), linked session must
  belong to the reported user, details trimmed, ≤ 1000 chars, max 10 per reporter per 24 h.
  Direct INSERT on `reports` is now revoked, so the RPC is the only way in.
  Errors (`raise exception` message): `not_authenticated`, `not_allowed`, `invalid_reported_user`,
  `invalid_reason`, `details_too_long`, `user_not_found`, `invalid_session`, `rate_limited`.
  App-side `src/features/safety/api.ts` comes with F6.

### B6 — RLS test suite + CI (BE)

- pgTAP tests in `supabase/tests/` run by `npx supabase test db`: visibility (friends,
  classmates-by-course, private, blocked, suspended, age-blocked), column protection,
  18+ trigger, domain hook, invite expiry, friendship pair uniqueness.
- Add a GitHub Actions job that runs them with `supabase start`.

- **Built:** 133 pgTAP tests in `supabase/tests/` (000 helpers, 01 sign-up + 18+, 02 visibility,
  03 lock-ins + stats, 04 friends, 05 invites, 06 safety + deletion), `npm run db:test`, and the
  `db-tests` workflow (fresh DB from migrations → tests → generated types must match). Proven to
  catch regressions: loosening the live-sessions policy turns 6 visibility tests red.

### B7 — Verify buildings (BE/data)

- Every building in `20261117000300_seed_uottawa.sql` has `needs_verification = true` and a
  `TODO(verify)`. Check pin coordinates (main entrance or centre) and the real floor labels
  (basement / ground naming!). Fix in a **new** migration; set `needs_verification = false`.
- Add other popular study buildings if wanted (e.g. Health Sciences library, Hamelin, Vanier).

- **Coordinates fixed** (`20261118231000_building_coordinates.sql`): all 9 pins now use the
  OpenStreetMap building centres matched by name + address (Morisset was ~430 m off). Test
  `07_buildings` keeps every pin inside the main campus. **Still to do on campus:** confirm each
  pin, and the real floor labels (basement/ground naming) → then set `needs_verification = false`
  in a new migration.

### F1 — Onboarding: details + classes (FE)

- Screens after DOB: name, program, year (1–8) → classes (type "SEG 3102", chips, uses
  `add_my_course`, delete via `user_courses`) → call `complete_onboarding()`.
- Add `needsProfile` to `AuthStage` (status.onboarded false) and gate it in `_layout.tsx`.
- **Built:** stage `needsProfile` → routes `/about-you` (name, program, year chips) and
  `/your-classes` (course-code chips, add/remove, Finish → `complete_onboarding()`, gate opens
  the map). Classes are optional. Code in `src/features/onboarding/`. No schema change.
- F3 added the avatar step (`/your-avatar`), which now calls `completeOnboarding()`. F2 (photo)
  goes between `/your-classes` and `/your-avatar`.

### F2 — Optional profile photo (FE)

- `expo-image-picker` → resize/compress → upload to `profile-photos/{uid}/avatar-<ts>.jpg` →
  set `profiles.photo_path`; delete the old file. Skip button. Show via signed URL, profile screen only.
- **Built:** `src/features/photo/` + onboarding step `/your-photo` (classes → photo → avatar).
  Library only (no camera), square crop, resized to 640 px JPEG (re-encoding drops EXIF/GPS),
  path `{uid}/photo-<ts>.jpg`. Change / remove / skip. `photoUrl(path)` gives a 1 h signed URL
  for F7's profile screen. No schema change.

### F3 — Avatar builder (FE)

- `@dicebear/core@9` + `@dicebear/avataaars@9.4.x` + `react-native-svg` (render the SVG string).
- `AvatarView` (size prop) + builder with tabs: base colour (pastel list from theme), face, hair,
  outfit, hat, accessory. Store JSON on `profiles.avatar`, e.g.
  `{ "v": 1, "base": "lavender", "face": "smile", "hair": "bob", "outfit": "hoodie", "hat": null, "accessory": "round" }`.
  Map our keys → Avataaars options in one file so the JSON stays stable if we change kits.
- `AvatarStack` (overlapping avatars + "+3") for the map.
- **Built:** `src/features/avatar/`. JSON v1 =
  `{ v, base, skin, face, hair, hairColor, outfit, outfitColor, hat, accessory }` (our keys;
  `config.ts` lists them, `parseAvatar()` turns anything — incl. `{}` — into a valid avatar).
  `render.ts` is the only file that knows Avataaars (no randomness, cached SVGs). Colours in
  `avatarColors` in `tokens.ts`. `AvatarView` (avatar, size, label?) · `AvatarBuilder`
  (live preview + tabs: Colours, Face, Hair, Outfit, Hat, Glasses; tiles preview each choice).
  Onboarding step `/your-avatar` (Finish) and `/(app)/edit-avatar` (change it later).
- **For RoheenG — done 2026-11-18 (`feat/F8-real-avatars`):** swap `MiniAvatar`'s body for
  `<AvatarView avatar={avatar} size={size} />` (props match, `AvatarStack` keeps working), and
  add a "Your avatar" row on the Me tab → `router.push('/edit-avatar')`.

### F4 — Tab shell + Settings (FE)

- `(app)` becomes tabs: Map, Lock In, Friends, Me. Settings (from Me): blocked users (F6),
  terms, about/credits (Avataaars attribution), sign out, **delete account** (move the existing
  `DeleteAccountButton` here).

### F5 — Lock In screen (FE)

- Building list → floor chips → optional course (my courses) → note (silent / together) →
  visibility (Private / Friends / Classmates — Classmates disabled without a course) →
  length (1/2/3/4 h) → big bouncy **Lock In** button (spring + haptics) → live timer + End.
- Restore the open session on app start. Hide/end locally when `expires_at` passes.
- **Built:** `src/features/lockin/` (`useLockIn`, `LockInForm`, `LockInButton`, `ActiveSession`),
  shared `ChipGroup` in the UI kit, `useNow` hook, `formatDuration` / `formatClockTime`.
  Strings under `lockIn.*`. Haptics via `expo-haptics` (skipped on web).

### F6 — Block + report UI (FE)

- Block / unblock from any profile; blocked users list in Settings.
- Report screen: reason list + details + submit; confirmation. Also reachable from map sheet rows.
- **Built:** `src/features/safety/` (api, `useSafetyActions`, `PersonMenuButton` "⋯" →
  Report / Block, `ReportButton` + `BlockButton` for F7's profile, `ReportForm`,
  `BlockedUsersList`). Routes `/(app)/report` (params `userId`, `name`, `sessionId?`) and
  `/(app)/blocked-users`. Settings has a "Privacy & safety → Blocked users" row; every map
  sheet row (not yours) has "⋯". Block asks first, then the map refetches.
- Blocked list shows avatars (`AvatarView`). Campus security number confirmed (Younes-SEG).

### F7 — Friends + profile screen (FE)

- Friends tab: search (B2), incoming/outgoing requests (accept/decline/cancel), friend list.
- `profile/[id]`: real photo (only here), verified badge, program/year, classes, mutual friends +
  classes, stats (F10), actions: add friend, invite, block, report.
- **Built:** new RPC `get_user_profile(user_id)` (migration `20261119205603`, tests in
  `supabase/tests/08_user_profile.test.sql`): one row only if `can_see_user`, with
  `friendship` ('self' | 'none' | 'friends' | 'request_sent' | 'request_received', declines
  hidden) + `incoming_request_id`. Friends tab = `FriendsScreen` (debounced search ≥ 2 chars,
  requests in/out, friends list). `FriendshipButton` = Add · Requested (cancel) · Accept /
  Decline · Friends (unfriend). `PersonRow` (avatar only) → `/(app)/profile/[id]`:
  `ProfileView` (photo — the only place it's shown — with avatar badge, verified mark,
  classes with shared ones highlighted, mutual friends, `StatsView`, Report + Block). Your
  own id redirects to the Me tab. Invite button: placeholder for F9.

### F8 — Map + building sheet (FE)

- `react-native-maps`, pastel `customMapStyle` (Android/Google) — check current SDK docs for the
  iOS provider/style options. Building pins with `AvatarStack` + "Morisset · 5 locked in".
- Tap → sheet: avatar, name, floor, course, time so far, "ask to join" (F9). **Avatars only.**
- Realtime subscription on `lock_in_sessions`; drop rows with `ended_at` set or past `expires_at`
  (local timer). No location permission anywhere.
- **Built:** `src/app/(app)/(tabs)/map.tsx` + `src/features/lockin/` (`useCampusActivity`,
  `CampusMap` native / `CampusMap.web` list fallback, `BuildingPin`, `AvatarStack`,
  `BuildingSheet`, temporary `MiniAvatar`). Pastel style in `src/theme/mapStyle.ts` (Android;
  iOS uses Apple's `mutedStandard`). Realtime refetch (debounced) + 15 s expiry tick.
- **Before testers:** F6 must merge (ship-order rule), F3's `AvatarView` should replace
  `MiniAvatar`, and F9 adds "Ask to join" in `BuildingSheet`.
- **Fixes after iPhone test:** map fits all pins on load (`fitToCoordinates`, padding for the
  header/tab bar); pins whose labels would overlap at the current zoom merge into one cluster
  label ("CRX + FSS · 3 locked in") — tap to zoom in (`clusterPins.ts`, `pinLabels.ts`).

### R1 — Google Maps key for Android builds (follow-up from F8)

- Expo Go needs no key. A real Android build (EAS) does: create a restricted Google Maps SDK for
  Android key, add the `react-native-maps` config plugin with `androidGoogleMapsApiKey` read
  from an env var in an `app.config.ts` (never commit the key), and document it in README.
- **Built:** `app.config.ts` reads `GOOGLE_MAPS_ANDROID_API_KEY` (`.env` / EAS env var) into
  `android.config.googleMaps.apiKey` (kept out of the public config) and fails Android EAS
  builds without it. README → "Android builds: Google Maps key".
- **Decided:** app id `com.studdleapp.studdle` (RoheenG, 2026-11-23; was `com.studdleapp.app` from #55, never uploaded to a store); the key is in EAS. Restricting it
  to the package + SHA-1 after the first build is ISSUES L5.

### F9 — Invites (FE)

- Invite a friend from their profile / your active session; ask to join from the map sheet.
- Invites screen (received / sent), accept / decline / cancel; in-app banner via Realtime on
  `session_invites`. Accepting an invite pre-fills the Lock In screen with that building.
- **Built:** `/(app)/invites` (`InvitesList`: received / sent, Accept · Decline · Cancel, live,
  answered ones faded for 24 h). Profile: **Invite to lock in** (friends only; attaches your
  active session if you're locked in, else an open invite). Map sheet rows: **Ask to join**.
  `InviteBanner` in `(app)/_layout.tsx`: slides in for NEW incoming invites/requests while the app
  is open, tap → Invites. Accepting an invite → `/lock-in?buildingId=…&floor=…` and `LockInForm`
  pre-fills (new optional `initialBuildingId` / `initialFloor` props). Friends tab: **Invites**
  row with the pending count. `subscribeToInvites` now uses a unique channel name per subscriber
  (banner + screen listen at once).

### F10 — Stats (FE)

- Stats screen: total hours, current streak, longest streak, this week's hours, 7-day bars,
  member since. Same numbers on profile screens.
- **Built:** `src/app/(app)/stats.tsx` (Me → Stats) using `StatsView` from
  `src/features/stats/components/` (streak card, 4 tiles, tap-to-read 7-day bars labelled with the
  server's school-timezone `today`). F7 can drop `<StatsView stats={await fetchUserStats(id)} />`
  into the profile screen.

## Notes between devs

- **H6 + S6 (RoheenG):** `profiles.avatar` is dropped. `buildings.name_fr` holds French names;
  `fetchBuildings()` returns `name` in the app's language. When you add a building, add its
  `name_fr` in the same migration. Invites show it too: `get_my_invites()` returns
  `building_name_fr` and the app picks it in French (`fix/S6-invites-french`).

- **S4 (RoheenG): French + dark mode.** Younes-SEG, when you add a string to `en.json`, add the
  same key to `fr.json` too (it won't compile otherwise). For colours, use `colors.primaryText`
  for accent text/icons; `colors.primary` is for fills/borders. Both palettes live in
  `src/theme/tokens.ts`; the scheme is chosen at startup (changing it reloads the app).

- **S2 Privacy & safety (RoheenG):** `privacy_settings` (one row per user, owner-only RLS; no
  row = defaults). All enforced in SQL, tested in `11_privacy_settings`:
  - **Ghost mode** → `can_see_user()` is false for everyone else (so map, search, profiles,
    friends lists, requests, invites all hide me); turning it on ends my visible lock-in
    (UPDATE); new non-private lock-ins raise `ghost_mode`. Private timers still work.
  - **Friend requests from** everyone/nobody → new requests to me raise `not_accepting_requests`
    (trigger on `friendships`); accepting a request I sent still works.
  - **Show me in search** → `search_people` skips me. **Show my classes** everyone/friends →
    `user_courses` RLS + `get_mutual_courses`. **Stats are now friends-only** (`can_see_stats`),
    and the toggle turns them off for friends too.
  - Younes-SEG: `friends` gained the `not_accepting_requests` error code (FriendshipButton).

- **H8 (RoheenG phone test):** Lock In visibility options are now "Just me" / "Friends only" /
  "Friends + classmates" (enum values unchanged: private / friends / classmates). "Friends +
  classmates" is always tappable: without a course it shows "Pick a course above…" and scrolls
  to + highlights the Course row. The screen pre-selects my LAST visibility + course (read from
  my most recent `lock_in_sessions` row — server-side, survives reinstalls). The H5 Settings
  "Default visibility" and `profiles.default_visibility` are removed.

- **H5 (RoheenG design change, 2026-11-20) — replaces the avatar builder (F3) and changes F2's
  photo rule.** Younes-SEG, heads-up, this touched your F2/F3/F7 files at RoheenG's request:
  - Every user has a required **public icon** (`profiles.icon`, 16 presets in `profile_icons`,
    our own art in `src/features/icon`). Onboarding: … → classes → **Pick your icon** → optional
    **Add a photo (only friends see it)** (library or camera) → Finish. `complete_onboarding()`
    now raises `icon_missing`. Existing accounts got a stable icon from their id.
  - The **real photo is friends-only**, server-side: the path moved from `profiles.photo_path`
    (dropped — anyone who could see the profile could read it) to `profile_photos` (RLS: owner +
    accepted friends). Storage reads use the same rule. Every list RPC / `campus_activity` now
    returns `icon` + `photo_path` (= `visible_photo_path()`, null unless friends) instead of
    `avatar`; `get_friend_requests` / `get_blocked_users` return the icon only. In the app use
    `PersonPicture` (photo if the server gave one, else icon) or `IconView` (icon only, e.g. pins).
  - Settings → **Default visibility when I lock in** (`profiles.default_visibility`, default
    Friends); the Lock In screen pre-selects it (Classmates waits for a course).
  - `features/avatar`, `/your-avatar`, `/edit-avatar`, DiceBear deps and `avatarColors` /
    `avatarSizes` tokens are removed. `profiles.avatar` is no longer written (column grant
    revoked); H6 drops it.

- **H4 (RoheenG, phone test):** the first screen is now a Welcome with **Log in** / **Sign up**.
  Log-in codes use `shouldCreateUser: false`, so they never create accounts; an unknown email
  gets "There's no Lock In account for this email yet" + "Sign up with this email" (this tells
  someone whether an address has an account — accepted trade-off, rate-limited by Auth). The
  Me tab and About show "Build <commit> · <date>" (`app.config.ts` → `extra.build`) — check it
  matches `main` before reporting a phone bug. Younes-SEG: `auth.logInWithPassword` /
  `auth.newHereHint` keys were removed (moved to the new `welcome` key).

- **H2 (RoheenG, phone test):** an account could reach the map with an incomplete profile and
  get stuck ("Finish setting up your profile" on Lock In, nothing to tap). Now `AuthStage` is
  `needsProfile` when NOT onboarded OR name/program/year is missing, and `homeFor()` resumes at
  the first missing step (details → `/about-you`, else `/your-classes`). Lock In's `not_allowed`
  is a button (re-check account → onboarding, or Edit profile). Me tab has a profile card +
  "Complete your profile" banner (no classes / default avatar), and `/edit-profile` +
  `/edit-classes` reuse F1's `DetailsForm` / `ClassesStep` (Younes-SEG: no changes to your files).

- **H1 (hotfix, both devs):** the "Before User Created" Auth hook failed on the hosted project
  (`25P01 SET LOCAL can only be used in transaction blocks`) and was deleted. The rule now lives
  in the `enforce_signup_email` BEFORE INSERT trigger on `auth.users`; the hook function is
  dropped. Never re-add the hook. The app maps Auth's `500 Database error saving new user` to
  "Use your university email".

- **B3 → F9 (Younes-SEG):** use `@/features/invites` — `sendInvite(friendId, mySessionId?)`,
  `requestToJoin(sessionId)` (map sheet rows have `session_id`), `respondToInvite` (returns the
  status: show "expired" when it returns `'expired'`), `cancelInvite`, `fetchMyInvites`, and
  `subscribeToInvites` for the in-app banner (refetch in the callback). Typed `InvitesError.code`.

- **B2 → F7 (Younes-SEG):** everything the Friends tab + profile screen need is in
  `@/features/friends` (`searchPeople`, `sendFriendRequest`, `respondToFriendRequest`,
  `removeFriend`, `fetchMyFriends`, `fetchFriendRequests`, `fetchMutuals`) with typed error codes
  (`FriendsError.code`). Show `request_sent` as "Requested" — it also covers a private decline.

- **F8 → F3/F6/F9 (Younes-SEG):** ~~the map uses a temporary `MiniAvatar`~~ — done: the map now
  uses F3's `AvatarView` (2026-11-18). Earlier note: (initials on the
  avatar's `base` colour) in `src/features/lockin/components/MiniAvatar.tsx` — swap its body
  for your `AvatarView` when F3 lands (props `avatar`, `name`, `size`). `BuildingSheet.tsx` has
  a comment where "Ask to join" (F9) and "Report" (F6) go on each row.

- **F10 → F7 (Younes-SEG):** for profile stats, use `fetchUserStats(userId)` +
  `<StatsView stats={…} />` from `@/features/stats` — no extra work needed.

- **F4 → F6/F7 (Younes-SEG):** Settings is `src/app/(app)/settings.tsx` — add your "Blocked
  users" row there (a comment marks the spot). The Friends tab is a placeholder at
  `src/app/(app)/(tabs)/friends.tsx`, and Me (`(tabs)/me.tsx`) is waiting for your profile
  header. Use `ListGroup`/`ListRow` from `@/components/ui`, and `<Screen centered={false}>` for
  list screens. Push full-screen pages (profile, report…) as files in `src/app/(app)/` so they
  open over the tabs.

- ~~**B1 → B3:** ending a session left its invites pending~~ — fixed in B3 (trigger expires them).
- **B1 → F5/F8 testing before F1 lands:** `start_lock_in` requires an onboarded user. Until the
  onboarding screens exist, onboard yourself locally in the SQL editor / psql (local DB only):
  `update profiles set display_name = 'Me', program = 'SEG', year = 3, onboarded_at = now() where id = '<your user id>';`
- **Realtime + local dev:** right after `npm run db:reset`, Realtime needs a few seconds to warm
  up before it delivers changes.

## Polish (found while testing, do after F9)

| ID  | Area     | What                                                                                        | Reported by | Owner   | Status |
| --- | -------- | ------------------------------------------------------------------------------------------- | ----------- | ------- | ------ |
| P1  | Lock In  | Flexible session length: "until I stop" + custom time                                       | Younes-SEG  | RoheenG | Done   |
| P2  | Settings | CRASH switching Appearance Dark → Light (reload inside the tap)                             | RoheenG     | RoheenG | Done   |
| P3  | Auth     | Show/hide (eye) on every password field                                                     | RoheenG     | RoheenG | Done   |
| P4  | Auth     | Forgot password: no "Password saved" screen; sign in + "Password updated" toast             | RoheenG     | RoheenG | Done   |
| P5  | Profile  | Icon picker: selecting an icon makes the photo area above jump                              | RoheenG     | RoheenG | Done   |
| P6  | Profile  | Icon + photo side by side; "Show my private photo to friends" toggle (server-enforced)      | RoheenG     | RoheenG | Done   |
| P7  | Me       | "Complete your profile" only for required fields (not the optional photo)                   | RoheenG     | RoheenG | Done   |
| P8  | Settings | "Delete my account" last on the Settings screen (below Legal + version)                     | RoheenG     | RoheenG | Done   |
| P9  | Settings | Switches flip on one tap (whole row), no half-drag                                          | RoheenG     | RoheenG | Done   |
| P10 | Settings | CRASH on Appearance → System + follow the phone's dark mode while open (part of P2)         | RoheenG     | RoheenG | Done   |
| P11 | Map      | Map follows dark mode (iOS dark map, dark Google style); recheck pin/card contrast          | RoheenG     | RoheenG | Done   |
| P12 | Map      | Cuter pins: purple map-pin + soft label, friendly short names, "Morisset + UCU" when merged | RoheenG     | RoheenG | Done   |
| P13 | Map      | Start zoomed in (most buildings separate), tighter fit padding                              | RoheenG     | RoheenG | Done   |
| P14 | Lock In  | Sticky Lock In button above the tab bar; disabled until building + floor                    | RoheenG     | RoheenG | Done   |

### P2 + P10 — Appearance crash

- Cause: Settings reloaded the app (`DevSettings.reload()`) synchronously inside the tap handler,
  while React was still committing that tap's state update; any switch (Dark → Light, → System)
  could crash. Fix: `applyAppearance` saves, then reloads after `config.appearanceReloadDelayMs`
  with Expo's `reloadAppAsync` (works in Expo Go, dev and store builds); rapid taps collapse into
  one reload. In System mode the app also follows the phone's light/dark switch while open
  (`useFollowSystemAppearance`, foreground only, ignores iOS's snapshot flicker).
  Tests: `__tests__/appearance-test.ts`.

### P1 — Flexible lock-in length

- Today you must pick exactly 1 / 2 / 3 / 4 h (`LockInForm`), and the DB only accepts those
  (`lock_in_sessions.planned_minutes in (60,120,180,240)` + the check in `start_lock_in`).
- Wanted: lock in and out whenever you like. Keep the quick 1–4 h buttons, add:
  - **"Until I stop"** (default?): no planned end; you tap End when done.
  - **Custom**: pick any length (e.g. 15-minute steps).
- Hard rule 4 still applies: every session auto-expires (DB cap 4 h), so "until I stop" =
  ends when you tap End **or** at the 4 h cap, whichever is first. Decide: is 4 h still the
  right cap for open sessions?
- Needs a **new migration** (relax `planned_minutes` to a range, e.g. 15–240, or nullable for
  "until I stop" with `expires_at = started_at + 4 h`) + update `start_lock_in`, the timer UI
  ("ends automatically at…" when there's no planned end), pgTAP tests in `03_lockin_stats`.
- Lock-in area is RoheenG's (B1/F5): agree who does it before starting.
- **Built (RoheenG, `feat/P1-flexible-length`):** "Until I stop" (default; `planned_minutes`
  NULL, ends at End or the 4 h cap), 1–4 h, or Custom (−/+ in 15-min steps, 15 min–4 h). The
  form remembers the last length. Migration `flexible_lock_in_length`; tests in `03_lockin_stats`.

## Checkup 2026-11-25 (Younes-SEG's Claude: security + rules review before outside testers)

Passed: RLS on every table; all 58 `security definer` functions have `search_path = ''`; signed-out
users can only reach trigger functions + 3 harmless helpers; photos (Storage + `profile_photos`) only
for owner + friends; sessions / classes / invites gated by friends, blocks and visibility; DOB, blocks,
reports, push tokens owner-only; `delete-account` checks the caller's login first; no secrets in git
(Firebase `google-services.json` key is a public client key); no PII in logs; hosted Auth matches the
rules (confirm email ON, password ≥ 8 letters+digits, anonymous sign-ins OFF). `npm audit`: 6
moderate, all in build tools (glob/minimatch), none in the app at runtime.

| ID  | What                                                                                                                                                                                                                                             | Risk            | Status                                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | Notification spam: send friend request → cancel → send again (and invite → cancel → invite) pushes the same person every time. Add a cooldown (e.g. one push per sender → receiver per kind per few hours).                                      | Medium          | ✅ Done 2026-11-25: one push per sender → receiver per kind every 6 h (`push_cooldowns`, `claim_push_slot`); the request itself still works. Tests: `15_checkup_fixes`. |
| C2  | Hosted Auth sends at most **30 emails/hour for the whole project** (sign-up + log-in codes). Fine for a beta; on launch day sign-ups would fail. Raise it (Auth → Rate Limits) and check the email provider's own limit (Resend free = 100/day). | Medium (launch) | Written down: `docs/PRODUCTION.md` → **Before launch**. Fine for the beta.                                                                                              |
| C3  | Restrict the Firebase API key in `google-services.json` (Google Cloud project `studdle-b94c7` → Credentials) to Android app `com.studdleapp.studdle` + SHA-1. It's public by design, but unrestricted.                                           | Low             | ✅ Done 2026-11-25: Firebase Android key restricted to `com.studdleapp.studdle` + EAS SHA-1 (add Play's SHA-1 later, see PRODUCTION.md).                                |
| C4  | Revoke `execute` from `anon` on `current_school_id()`, `email_sha256()`, `photo_owner()` (harmless today, tidiness).                                                                                                                             | Low             | ✅ Done 2026-11-25 (signed-in users / server only).                                                                                                                     |
| C5  | The "📍 Ana is here" note after accepting an invite takes the name from the link (`joining=`), so a crafted `lockin://` link can show any name. Show the name from the server instead.                                                           | Low             | ✅ Done 2026-11-25: the link carries only the invite id; name + place come from `get_my_invites` (`useJoining`).                                                        |
| C6  | "Require current password when updating" is OFF on hosted Auth. Keep OFF for now (code-only users have no password to type), but note it if passwords become the main sign-in.                                                                   | Info            | —                                                                                                                                                                       |

## Studdle+ (paid plan): AFTER THE BETA (decided 2026-11-26)

Full plan: [docs/PREMIUM.md](docs/PREMIUM.md). **RoheenG + Younes-SEG, 2026-11-26: beta first, everything
free.** No paywall in the first beta: `app_config.plus_free_for_all = true` makes `has_plus()` true for
everyone, so streak freezes (SP2) and deeper stats (SP1) are free features, and the Studdle+ page is
hidden. Plus is switched on once students keep coming back (then: RevenueCat + store setup, SP8; flip the
switch in a migration). Price when it comes: CAD 2.99 / mo or 19.99 / yr, 7-day trial. SP3–SP6 wait
until after the beta. IDs were M1–M8 (clashed with M1 map pins).

| ID  | Feature                                                                                                                    | Status                            |
| --- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| SP1 | Deeper stats (full history, charts, time per course, weekly goal)                                                          | Done (free in beta)               |
| SP2 | Streak freezes (now per week, see SP9)                                                                                     | Done (free in beta)               |
| SP3 | Study methods guide + focus tools (Pomodoro, 52/17, Flowtime, active recall, Feynman, spaced repetition, time blocking)    | After the beta                    |
| SP4 | Icon packs, profile color, Plus badge                                                                                      | After the beta                    |
| SP5 | Study groups                                                                                                               | After the beta                    |
| SP6 | Quiet spot finder (uOttawa spots + student-added spots, live busyness as counts only)                                      | After the beta                    |
| SP7 | Purchase page + billing (RevenueCat, in-app purchases, trial, restore)                                                     | Built, hidden in beta             |
| SP8 | Terms/Privacy subscription section + store setup                                                                           | Text done; store setup after beta |
| SP9 | **Weekly goal streak** (Younes-SEG): your own weekly goal, the streak counts weeks you reach it; replaces the daily streak | In review (Younes-SEG)            |

- **SP9 weekly goal streak (Younes-SEG, `feat/SP9-weekly-goal-streak`, agreed with RoheenG 2026-11-27):**
  the **daily streak is replaced by a weekly one**. You set your own goal (1–80 h; app: 2–30 h) and split
  it however you like; every week you reach it, the streak goes up; miss it (or have no goal) and it ends.
  **Free for everyone** (goal, progress bar, streak); only freezes stay Studdle+. Rules (server, migration
  `weekly_goal_streak`): weeks are Monday → Sunday (school timezone, B4 minute rules); a goal change
  starts **next Monday** (no lowering it Sunday night), except a fresh start (no goal this week or last)
  or fixing a goal set < 1 h ago; current streak = counting weeks ending this week or last week; friends
  see only the streak (in weeks), never the goal or hours. **Freezes are now per week:** during this week
  a Plus member can freeze **last week** if it had a goal they missed and the week before counted;
  1 per month. Replaces SP2's daily freezes (`streak_freezes`, `freeze_yesterday`, `get_my_streak_freezes`
  dropped) and SP1's `study_goals` (goals carried over). Server: `weekly_goals`, `week_freezes`,
  `set_weekly_goal()` (returns the Monday it starts), `get_my_week_goal()`, `freeze_last_week()`;
  `get_user_stats` / `get_my_stats` now return `current_streak_weeks` / `longest_streak_weeks`. App: Stats →
  goal card (progress, time + days left, "From Monday: …") above the deeper stats; streak card says
  "week streak". Tests: `20_weekly_goal_streak`, `17_week_freezes`, updated `03`, `18`, `19`.
  ~~**RoheenG:** `docs/STORE_LISTING.md` still says "daily streaks"~~ ✅ done (`chore/store-listing-weekly`):
  descriptions, screenshot 4 ("Hit your weekly goal" / "Atteins ton objectif de la semaine"), capture
  list, and `store-demo.sql` (6-week streak, this week's goal always in progress).
- **SP7 server side (RoheenG, `feat/SP7-plus-server`):** `plus_entitlements` (owner reads, nobody
  writes but the server), `has_plus(uid)` (the check every Plus feature uses), `get_my_plus()` for the
  app, `plus_events` (each RevenueCat event applied once; late events ignored), and the Edge Function
  `plus-webhook` (shared-secret auth, `PLUS_WEBHOOK_AUTH`). Handles purchase, trial, renewal, cancel
  (Plus until the period ends), expiration, transfer (restore on another account) and lifetime grants.
  Tests: `16_plus`. Setup steps: `docs/PRODUCTION.md` → Part E. **Next (app side):**
  `react-native-purchases` (real builds only, not Expo Go), the purchase page (7-day trial, restore,
  Terms + Privacy links, manage subscription), and "deleting your account doesn't cancel the store
  subscription" on the delete screen.

- **SP2 streak freezes (RoheenG, `feat/SP2-streak-freezes`):** a Plus member who missed
  **yesterday** can freeze it (Stats → "Save my streak"), 2 per month (counted in the month of the
  frozen day). Only yesterday (no back-filling), only when there is a streak to save. A frozen day
  counts as a streak day (also for friends viewing your stats) but adds no minutes; freezes already
  used stay if Plus ends. Server: `streak_freezes`, `freeze_yesterday()`, `get_my_streak_freezes()`,
  `get_user_stats` counts freezes. Tests: `17_streak_freezes`.

- **SP7 app side (RoheenG, `feat/SP7-plus-app`):** `react-native-purchases` 11 (RevenueCat). Me →
  **Studdle+** page: what Plus gives now (streak freezes) and what's coming; members see their plan
  (trial / renews / ends) + "Manage or cancel subscription"; everyone else gets yearly + monthly with
  the **store's own prices**, the 7-day trial line, **Restore purchases**, auto-renew fine print and
  Terms + Privacy links (Apple 3.1.2). After buying it waits for the server (the webhook) instead of
  trusting the phone. Expo Go / web / builds without keys say where Plus can be bought instead of
  crashing. Delete-account confirm now says deleting doesn't cancel the subscription.
  **SP8 text:** Terms § 10 "Studdle+ (paid plan)" and Privacy (subscription status collected;
  RevenueCat + stores as providers), EN + FR, dated 2026-11-26. **Younes-SEG:** copy `legal/site/*`
  to `studdle-legal` after this merges (README → Legal pages). Still people-only: store products and
  RevenueCat setup (`docs/PRODUCTION.md` → Part E), who owns the store accounts.

- **SP1 deeper stats (RoheenG, `feat/SP1-deeper-stats`):** Stats screen, Plus only, **your own
  stats only** (never anyone else's): weekly goal (5–30 h or none, progress bar; server allows
  1–80 h), time per course, top buildings, best start hours, last 12 months. Same minute rules as B4
  (school timezone; "Just me" sessions count, they're yours). Free users see one card pointing to
  Studdle+. Server: `get_my_deep_stats()`, `set_weekly_goal()`, `study_goals`. Tests: `18_deep_stats`,
  `__tests__/deep-stats-test.ts`.

- **R4 store listing (RoheenG, `chore/store-listing`):** [docs/STORE_LISTING.md](docs/STORE_LISTING.md) has
  the App Store + Play text in EN + FR (limits checked by `__tests__/store-listing-test.ts`), the
  screenshot capture list, the Apple App Privacy + Google Data safety answers and the review-account
  plan (**R3**). Images: `python3 scripts/make-store-screenshots.py` (framed 1320×2868 + 1080×1920
  screenshots, EN + FR, from `assets/store/raw/`; Play feature graphic 1024×500, committed). Demo data
  for the captures: `npm run db:store-demo -- you@uottawa.ca` (local DB only).

## Before launch (legal)

- **L1 — Legal review** ✅ **Self-review done 2026-11-24 (Younes-SEG decided a self-review is enough; not a lawyer's review).** Checked against PIPEDA (openness/accountability), Quebec Law 25 (privacy officer, portability, transfers outside Quebec), Apple 1.2 + 5.1.1(v) and Google Play User Data. Added: privacy officer (the founders) + contact, 30-day answers, copy in a common format (JSON), withdraw consent, complaints to the OPC / CAI, transfer-outside-Quebec/Canada notice, a clear deletion section (in app + by email if you can't open it), retention limits (logs/crash reports ≤ 90 days, backups ≤ 30 days, under-18 scrambled email), zero tolerance + act on reports within 24 h (matches MODERATION.md: daily review), and local consumer-law protections. **If you change a retention or response time, change the text too.**
- **L6 — Apple 1.2: filter objectionable content** ✅ **Done 2026-11-24 (Younes-SEG):** server-side word filter on display names + programs (`banned_terms` + `name_text_allowed()` + trigger `profiles_check_text`; EN + FR swear words and slurs; sees through l33t, accents, split letters, v→u, stretched letters; ~360 words incl. the LDNOOBW EN + FR lists; 0 false hits on 208 common names/surnames/programs). App shows "That name isn't allowed". How to add a word: MODERATION.md → Word filter. Photos aren't auto-filtered (friends-only + report + daily review).
- ~~**L2 — Real support email**~~ — done: `studdleapp+support@gmail.com` (Gmail alias of studdleapp@gmail.com;
  filter `to:studdleapp+support@gmail.com` into a Support label). Set in EAS + `config.ts` fallback.
- **L3 — Public web copy** ✅ **Done 2026-11-25 (Younes-SEG took it over, RoheenG's earlier item):**
  public repo [Younes-SEG/studdle-legal](https://github.com/Younes-SEG/studdle-legal) with GitHub Pages:
  **https://younes-seg.github.io/studdle-legal/** (privacy: `en/privacy.html`, `fr/privacy.html`; terms: `en/terms.html`,
  `fr/terms.html`). Use these URLs in App Store Connect, Play Console and TestFlight. **After any
  `legalDocs` change:** `npm run legal:export`, then copy `legal/site/*` into that repo and push
  (README → Legal pages).
- **Fixed 2026-11-23:** the French policy was missing the crash-report (Sentry) update from #48,
  and both languages said the app never uses the camera (it does, only for "Take a photo").
- **L4 — Check before each release:** if the app starts collecting something new (push
  tokens, analytics, a new provider), update `legalDocs` + the "Last updated" date first.

- **L5 — Restrict the Maps key** ✅ **Done 2026-11-24 (Younes-SEG):** "Lock In Android Maps" (project `lock-in-515423`) = Maps SDK for Android only, Android apps only: `com.studdleapp.studdle` + its EAS SHA-1 (`06:6A:E4:…:BD:99`), and the old `com.studdleapp.app` + `A1:E0:B6:…:FF:3F` (first preview build; remove once nobody uses it). **When Play App Signing is on, add Play's app-signing SHA-1** (Play Console → App integrity) or the map is blank in store installs.

- **N1 — Push on Android needs Firebase** ✅ **Done 2026-11-24 (Younes-SEG):** separate Firebase project **`studdle-b94c7`** (free Spark plan, no billing, no Analytics/Gemini; deliberately NOT inside `lock-in-515423`, which has billing on for Maps). Android app `com.studdleapp.studdle`; `google-services.json` committed (public client config) + `android.googleServicesFile`. FCM V1 service-account key uploaded to EAS (`npx eas-cli credentials -p android` → Google Service Account); the key file is never committed (new one: Firebase → Project settings → Service accounts). iPhone push comes with the Apple Developer account.
