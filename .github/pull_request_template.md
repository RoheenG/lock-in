## Issue

<!-- e.g. F5 — Lock In screen -->

## What changed

## How I tested it

<!-- device / Expo Go, local Supabase, SQL checks… -->

## Merging

<!-- CLAUDE.md → Merge rule: anyone may merge once ALL CI jobs (app + db) are green on the latest
commit and the branch is up to date with main. Never merge red/skipped/running CI. -->

- [ ] Adds a migration → after merging, check the `deploy-db` run (Actions) pushed it to lock-in-dev

## Checklist

- [ ] `npm run check` passes
- [ ] Hard rules in CLAUDE.md still hold (18+, uni email, no GPS, expiry, block/report, avatars on map, no secrets)
- [ ] New tables have RLS + policies + tests in `supabase/tests/`; migration is a **new** file; `npm run db:reset` works
- [ ] `src/types/database.ts` regenerated if the schema changed
- [ ] No hardcoded user-facing strings (all in `src/i18n/locales/en.json`) and no raw colours/spacing
- [ ] ISSUES.md status updated (and README / CLAUDE.md / ROADMAP.md if affected)
- [ ] New dependencies / shared-file changes called out below

## Notes for the other dev
