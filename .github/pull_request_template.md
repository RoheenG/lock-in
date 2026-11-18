## Issue

<!-- e.g. F5 — Lock In screen -->

## What changed

## How I tested it

<!-- device / Expo Go, local Supabase, SQL checks… -->

## Merge label

<!-- needs-review = touches supabase/, auth/sign-up, features/safety or session visibility → the
other developer must approve first. auto-merge-ok = none of those → may merge once CI passes.
See CLAUDE.md → Merge rule. Run: git diff --name-only origin/main...HEAD -->

- [ ] `needs-review`
- [ ] `auto-merge-ok`

## Checklist

- [ ] `npm run check` passes
- [ ] Hard rules in CLAUDE.md still hold (18+, uni email, no GPS, expiry, block/report, avatars on map, no secrets)
- [ ] New tables have RLS + policies; migration is a **new** file; `npm run db:reset` works
- [ ] `src/types/database.ts` regenerated if the schema changed
- [ ] No hardcoded user-facing strings (all in `src/i18n/locales/en.json`) and no raw colours/spacing
- [ ] ISSUES.md status updated (and README / CLAUDE.md / ROADMAP.md if affected)
- [ ] New dependencies / shared-file changes called out below

## Notes for the other dev
