# Moderation (v1)

v1 has no admin app. Two developers review reports by hand in the Supabase dashboard using the
**service role** (never from the app). Keep this process small, consistent and written down.

## What users can do in the app

- **Block** anyone: instantly and permanently hidden both ways (profiles, sessions, invites,
  photos, search) until they unblock. Removes the friendship and cancels pending invites.
- **Report** anyone with a reason (`harassment`, `spam`, `inappropriate_avatar_or_photo`,
  `fake_account`, `underage`, `safety_concern`, `other`) + optional details (≤ 1000 chars),
  optionally linked to a lock-in session. Reporters only ever see their own reports.
  Max 10 reports per person per 24 h (`submit_report()`); someone hitting that limit is worth
  a look too.

## Review routine

1. **At least once a day**, open the queue (SQL editor):

   ```sql
   select r.id, r.created_at, r.reason, r.details, r.reported_id, p.display_name,
          (select count(*) from public.reports x where x.reported_id = r.reported_id) as total_reports
   from public.reports r join public.profiles p on p.id = r.reported_id
   where r.status in ('open', 'reviewing')
   order by (r.reason in ('underage', 'safety_concern')) desc, r.created_at;
   ```

2. **Priority:** `underage` and `safety_concern` first, same day.
3. Mark what you're looking at so you don't both review it:
   `update public.reports set status = 'reviewing' where id = '…';`
4. Look at the reported profile (name, program, icon, photo in Storage `profile-photos/{id}/`).
   Don't open more personal data than needed. Never look at `profile_private` unless the report
   is `underage`.
5. Decide and record:

   | Situation                                | Action                                                                       |
   | ---------------------------------------- | ---------------------------------------------------------------------------- |
   | Not a violation                          | `status = 'dismissed'`                                                       |
   | Inappropriate photo                      | Delete the Storage file + delete the user's `profile_photos` row; `actioned` |
   | Spam / harassment / fake account (clear) | `is_suspended = true` on the profile; `actioned`                             |
   | Credible underage report                 | Suspend; ask for proof of age by email; delete if not confirmed              |
   | Immediate danger                         | Tell the reporter to contact campus security / 911; suspend                  |

   ```sql
   update public.profiles set is_suspended = true where id = '…';
   update public.reports set status = 'actioned', reviewed_at = now(),
          reviewer_notes = 'suspended: repeated harassment' where reported_id = '…' and status <> 'dismissed';
   ```

6. A suspended user is hidden everywhere (RLS). Unsuspend with `is_suspended = false`.
7. Always fill `reviewer_notes` — it's our only audit trail.

## Word filter (names + programs)

The server rejects offensive display names and programs (ISSUES L6, Apple guideline 1.2): table `public.banned_terms`, function `public.name_text_allowed()`, trigger `profiles_check_text`. It sees
through case, accents, simple l33t (`5h1t`), split letters (`f.u.c.k`), v for u (`fvck`) and
stretched letters (`fuuuck`). Most words come from the LDNOOBW English + French lists (LICENSES.md); real
names and everyday words were removed on purpose (Butt, Hooker, Peter/péter, Gerber, "sexuality"…). Users see "That name
isn't allowed".

- **Add a word:** new migration (`npm run db:new ban_<word>`) with
  `insert into public.banned_terms (term, whole_word) values ('word', true);` (lowercase a–z only).
  `whole_word = true` unless the word never appears inside real names ("cock" is whole-word because of
  "Hancock"). Add a line to `supabase/tests/13_name_filter.test.sql`.
- **A real name is blocked by mistake:** a migration that sets `whole_word = true` or deletes the term.
- The filter doesn't check photos. Those are friends-only, and the report button covers them.

## Rules for us

- Two-person rule for permanent deletions of someone else's account (both devs agree).
- Never share report contents or reporter identity with the reported user.
- Deleted reporters: their reports stay (with `reporter_id = null`) so they can still be reviewed.
- Before launch: add a contact email for appeals to the Terms, and review this file.
