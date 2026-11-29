# Studdle+ (paid plan): proposal

**Status: BETA FIRST, EVERYTHING FREE (RoheenG + Younes-SEG, 2026-11-26).** The first beta has no paywall; Plus is switched on once students keep coming back. Built so far (SP1, SP2, SP7, SP8 text) is free for everyone via `app_config.plus_free_for_all`. Open question 3 and the store-account owner are still open (below). Written 2026-11-25 by Younes-SEG's Claude after
a discussion with Younes-SEG. **RoheenG: please read and agree or comment** (answer the open
questions at the bottom) before anyone builds it. After both agree, each feature becomes an ISSUES.md
task (IDs SP1–SP8 below) and the matching ROADMAP.md rows move into scope.

## The golden rule: the core stays free

Studdle only works if many students use it. A map nobody is on is worthless. **Free forever:**

- Lock In, the map, friends, invites and join requests (the network has to grow).
- **Safety and privacy:** block, report, Ghost mode, every privacy setting, account deletion. Never
  paid. Paywalling safety is wrong, and Apple and Google can reject an app that does it.

**Never sell anything "creepy"** (agreed by Younes-SEG): no "see who viewed your profile", no "see
people who hid from you", nothing that pays to see _more about people_ than they chose to share.
Paid features are about **you** (your stats, your focus, your looks) and **places**, not other people.

## Features

| ID  | Feature                                     | Free                                       | Studdle+                                                                                                                 | Size                             |
| --- | ------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| SP1 | **Deeper stats**                            | Today, this week, streak (exists today)    | Full history, monthly / term charts, time per course, best study hours and buildings, weekly goal ("10 h this week")     | Small–medium                     |
| SP2 | **Streak freezes**                          | —                                          | 1 per month: a missed **week** doesn't break your streak (SP9: the streak is weekly, the goal + streak are free)         | Small                            |
| SP3 | **Study methods + focus tools** (see below) | The "Study methods" guide + Pomodoro timer | All methods built into your lock-in, goals, end-of-session recap, review reminders                                       | Medium                           |
| SP4 | **Looks**                                   | The 24 current icons                       | Exclusive icon packs (seasonal, animated, campus), profile color, Plus badge / ring around your icon                     | Small per pack (art is the work) |
| SP5 | **Study groups**                            | Be _in_ groups, get group invites          | _Create_ saved groups ("SEG3102 crew"), invite the whole group in one tap, see when anyone in it locks in                | Medium–large                     |
| SP6 | **Quiet spot finder** (see below)           | Browse study spots and add your own        | Live "how busy is it right now" per building / floor, quietest spot right now, filters (outlets, silent, group-friendly) | Medium–large                     |
| SP7 | **Purchase page + billing**                 | —                                          | The paywall screen, 7-day trial, restore purchases, manage / cancel                                                      | Medium                           |
| SP8 | **Legal + store setup**                     | —                                          | Terms + Privacy Policy subscription section (EN + FR), store listings, bank / tax info                                   | Small (people do most of it)     |

The Free/Plus split in each row is a suggestion. Open question 3 is about it.

### SP3: study methods + focus tools

A **"Study methods"** screen explains popular methods in plain language (EN + FR). You **pick one**
when you lock in, and the app helps you do it:

| Method                     | What it is                                        | How the app helps                                              |
| -------------------------- | ------------------------------------------------- | -------------------------------------------------------------- |
| Pomodoro                   | 25 min focus / 5 min break, longer break every 4  | Timer inside the lock-in, gentle buzz at each switch           |
| 52 / 17                    | 52 min focus / 17 min break                       | Same timer, other lengths                                      |
| Flowtime                   | Work until you lose focus, then a break that fits | Count-up timer, suggests a break length                        |
| Active recall / "blurting" | Close the notes, write everything you remember    | End-of-session prompt: "Write what you remember", kept private |
| Feynman technique          | Explain it like you're teaching a friend          | Prompt to explain the topic in a few sentences, private        |
| Spaced repetition          | Review the same topic after 1, 3, 7… days         | Optional review reminders for a course (push notification)     |
| Time blocking              | Plan the session in blocks                        | Plan 2–4 blocks before you lock in; the timer follows them     |

- Notes and recall answers are **private** (only you, like DOB). They're never shown to friends or classmates.
- The method can be shown as a small tag on your lock-in ("🍅 Pomodoro"), only if you want.
- Written from scratch, not copied from websites (copyright).

### SP6: quiet spot finder

- **Spots = a building + floor + a short description** (e.g. "Morisset 3rd floor, silent zone,
  outlets at the windows"). That fits hard rule 3: **no GPS**, spots hang off the existing buildings list.
- **Starter list:** collected from uOttawa's public pages (library study spaces, learning centres,
  group-study rooms), **written in our own words**, with a link to the official page. Collected at
  build time and double-checked, never invented.
- **Students can add spots** and rate how quiet a spot is (1–5). Because that's user content, it
  goes through the same safety as the rest:
  - the word filter (L6) on names and descriptions;
  - a report button, and moderation (MODERATION.md);
  - new spots are "pending" until a few people confirm them or a moderator approves them;
  - rate limits.
- **Live busyness (Plus)** = counts of active lock-ins per building / floor, **never who**. Hide
  small numbers (e.g. "fewer than 3") so nobody can be singled out. Ghost and private lock-ins are
  never counted.

### SP5: study groups

- A group = a name + up to ~12 friends; only friends can be added. Block and report apply, and
  blocking someone removes them from your groups.
- "Invite the group" sends the normal invite to each member. The C1 notification cooldown and
  invite limits still apply.
- Group members see each other's lock-ins only as their own visibility settings allow. **Groups
  never widen visibility.**

## Is it all doable? Yes.

Nothing here breaks a hard rule, and the riskiest parts (user content, counts about people) reuse
safety pieces we already have: the word filter, report + block, moderation, visibility rules.
Suggested order:

1. **Beta first, everything free (decided 2026-11-26, replaces "beta waits for billing").** Waiting for
   billing and three features would delay getting real students on the app, which is what we most need
   to learn from. Streak freezes (SP2) and deeper stats (SP1) ship free in the beta; the purchase page
   and billing (SP7) are built but hidden while `app_config.plus_free_for_all = true`. Switch Plus on
   (a migration setting it to `false`, plus RevenueCat + store setup, PRODUCTION.md Part E) once
   retention shows people coming back.
2. **SP1, SP2, SP4**: quick wins that make Plus worth buying on day one.
3. **SP3**: study methods.
4. **SP5 + SP6**: the bigger ones.

## How billing works (SP7)

- **Digital subscriptions must use Apple's and Google's in-app purchases.** No Stripe or card forms
  in the app (store rule).
- **RevenueCat** (`react-native-purchases`) handles both stores. It's free until about USD 2.5k of
  revenue a month. Needs a real build (not Expo Go).
- RevenueCat webhook → a Supabase Edge Function → an `entitlements` table. The **server** decides who
  has Plus (RLS / RPCs check something like `has_plus()`), same as every other rule. The app only
  shows or hides things.
- Stores keep **15%** (small-business programs). They collect sales tax in Canada.
- Account deletion keeps working. Deleting the account does **not** cancel the store subscription,
  so the app must say so and link to the store's "manage subscriptions" page. Apple requires a
  "Restore purchases" button and links to the Terms + Privacy Policy on the purchase page.

## Price (suggestion)

**CAD 2.99 / month or CAD 19.99 / year**, with a 7-day free trial. Students are price-sensitive; the
yearly plan is where the money is. (Younes-SEG's Command project discussed USD 4.99 / month.)

## Open questions (both founders decide)

1. Name: **"Studdle+"**? Price and trial OK?
2. Who pays for and owns the store accounts (Apple USD 99 / year, Google USD 25 once) and gets the payouts (bank + tax info)?
3. The Free/Plus line for SP3 (which methods are free?) and SP6 (is the spot list free and only "live busyness" Plus?).
4. Build before or after the first outside beta? **Younes-SEG (2026-11-25): Studdle+ is there from the
   beginning, and the beta is invite-only.** Store betas (TestFlight, Play closed testing) are invite-only
   by design, and purchases there run in **test mode**: testers can buy Plus, but nobody is charged. Real
   payments start at the public store release. **Superseded 2026-11-26: RoheenG + Younes-SEG agreed on beta first,
   everything free** (see "Suggested order" above). Plus comes after the beta, once people come back.
5. **RoheenG (2026-11-26) on 1:** yes: **Studdle+**, CAD 2.99 / month or CAD 19.99 / year, 7-day free trial.
6. **RoheenG (2026-11-26) on 2:** not decided yet ("shared / decide later"). Needed before SP8
   (store listings, bank and tax info), not before building SP7.
7. Question 3 (free/Plus line for SP3 and SP6) is still open; decide before building those two.

**IDs:** these were M1–M8 in the first draft; renamed SP1–SP8 because ISSUES.md already has M1
(map pin photos).
