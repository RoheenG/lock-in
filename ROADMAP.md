# Roadmap

v1 scope is in [ISSUES.md](ISSUES.md). Everything below is **out of scope for v1** — don't build
it yet. If something moves into v1, update this file and ISSUES.md in the same PR.

## After v1

| Idea                      | Notes / constraints to remember                                                                                                                                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open drop-in sessions     | Public "anyone can join" sessions. Needs extra moderation + block checks.                                                                                                                                                     |
| Messaging / session chats | Needs report-message flow, rate limits, block enforcement in RLS, moderation tooling first.                                                                                                                                   |
| Vouches                   | Lightweight "studied with them" endorsements. Abuse risk → design with moderation.                                                                                                                                            |
| Cosmetics store           | Icon packs (`profile_icons.pack`), profile frames, map pin styles. Check every asset license. **Studdle+ SP4, after the beta: [docs/PREMIUM.md](docs/PREMIUM.md).**                                                           |
| Subscription              | App Store / Play billing. Account deletion must still work. **Full proposal (Studdle+, SP1–SP8): [docs/PREMIUM.md](docs/PREMIUM.md), decided 2026-11-26: **after the beta** (beta is free for everyone; ISSUES.md SP1–SP8).** |
| Study spot busy meter     | Aggregated counts only, never individual locations. Minimum-count threshold for privacy. **Studdle+ SP6, after the beta (quiet spot finder + student-added spots): [docs/PREMIUM.md](docs/PREMIUM.md).**                      |
| Phone app blocker         | Screen Time (iOS) / Usage Access (Android) APIs; needs a dev build, not Expo Go.                                                                                                                                              |
| Weekly "Wrapped" card     | Shareable stats image. Public icon only, no real photo by default.                                                                                                                                                            |
| More schools              | Add a `schools` row + `school_email_domains` row(s) + buildings in a new migration. No app code.                                                                                                                              |
| Moderation dashboard      | v1 uses the Supabase dashboard + SQL (see MODERATION.md).                                                                                                                                                                     |
