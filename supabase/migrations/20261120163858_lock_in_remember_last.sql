-- =============================================================================
-- H8 — The Lock In screen remembers my LAST visibility + course instead of a
-- "Default visibility" setting (RoheenG, 2026-11-20).
--
-- Nothing new to store: both come from my most recent lock_in_sessions row
-- (server-side, per user, survives reinstalls; RLS already lets me read my own
-- sessions). The Settings default added in H5 is removed.
-- =============================================================================
alter table public.profiles drop column default_visibility;
