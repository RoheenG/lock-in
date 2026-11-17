# Roadmap

v1 scope is in [ISSUES.md](ISSUES.md). Everything below is **out of scope for v1** — don't build
it yet. If something moves into v1, update this file and ISSUES.md in the same PR.

## After v1

| Idea                      | Notes / constraints to remember                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| Open drop-in sessions     | Public "anyone can join" sessions. Needs extra moderation + block checks.                        |
| Messaging / session chats | Needs report-message flow, rate limits, block enforcement in RLS, moderation tooling first.      |
| Vouches                   | Lightweight "studied with them" endorsements. Abuse risk → design with moderation.               |
| Cosmetics store           | Extra avatar parts / backgrounds. Check every asset license (LICENSES.md).                       |
| Subscription              | App Store / Play billing. Account deletion must still work.                                      |
| Study spot busy meter     | Aggregated counts only, never individual locations. Minimum-count threshold for privacy.         |
| Phone app blocker         | Screen Time (iOS) / Usage Access (Android) APIs; needs a dev build, not Expo Go.                 |
| Weekly "Wrapped" card     | Shareable stats image. Avatars only, no real photo by default.                                   |
| More schools              | Add a `schools` row + `school_email_domains` row(s) + buildings in a new migration. No app code. |
| French translation        | Add `src/i18n/locales/fr.json` with the same keys. All strings are already in `en.json`.         |
| Push notifications        | For invites / friend requests (v1 shows them in-app via Realtime).                               |
| Moderation dashboard      | v1 uses the Supabase dashboard + SQL (see MODERATION.md).                                        |
