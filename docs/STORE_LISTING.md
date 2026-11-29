# Store listing: App Store + Google Play

Everything we paste into App Store Connect and Play Console, in English and French, plus how the
screenshots are made, the privacy questionnaires, and the App Review demo account.

- **Limits are checked by a test:** every block under a heading with "(max N)" must be at most N
  characters (`__tests__/store-listing-test.ts`). Edit the text here, then run `npm test`.
- **Beta copy:** "Free for everyone during the beta" matches `app_config.plus_free_for_all`. Remove
  it from the promotional text when Studdle+ goes on sale (promotional text can change without an
  app update).
- **Don't use "uOttawa" or "University of Ottawa" in the name, subtitle or keywords** (Apple 2.3.7 and
  trademark rules). Saying in the description that we start there is fine, it's a fact.

## Basics (both stores)

| Field                           | Value                                                                       |
| ------------------------------- | --------------------------------------------------------------------------- |
| Primary category                | Education                                                                   |
| Secondary category (Apple only) | Social Networking                                                           |
| Age rating                      | 18+ (Apple: "Unrestricted web access" No; user-generated content Yes)       |
| Support URL                     | https://younes-seg.github.io/studdle-legal/ (or a support page) + the email |
| Support email                   | studdleapp+support@gmail.com                                                |
| Privacy Policy URL              | https://younes-seg.github.io/studdle-legal/en/privacy.html (FR: `fr/…html`) |
| Copyright (Apple)               | © 2026 Studdle                                                              |
| Languages                       | English (Canada) primary, French (Canada) second localization               |
| Price                           | Free (in-app purchases only after the beta, see `docs/PREMIUM.md`)          |

---

## English

#### App name (max 30)

```text
Studdle: Study with Friends
```

#### Subtitle, Apple (max 30)

```text
See who's studying on campus
```

#### Short description, Google Play (max 80)

```text
See where friends and classmates are studying on campus, and lock in together.
```

#### Promotional text, Apple (max 170)

```text
Tap Lock In, pick your building and floor, and see which friends and classmates are studying near you. Free for everyone during the beta.
```

#### Keywords, Apple (max 100)

Comma-separated, no spaces after commas. Words already in the name ("Studdle", "study", "friends")
are indexed anyway, so they're not repeated.

```text
campus,classmates,university,library,focus,streak,study group,study buddy,student,exam,homework
```

#### Description (max 4000)

```text
Studdle shows you who's studying on campus right now, so you never have to study alone.

Tap Lock In, pick your building and floor, and your friends can see where you are. Your classmates can find you too, if you let them. See a friend at the library? Ask to join and study together.

WHAT YOU CAN DO
• Lock In: share the building and floor where you're studying. Sessions end when you stop, or on their own after 4 hours at most.
• See who's locked in: a cute campus map with your friends and classmates.
• Study together: invite friends, or ask to join someone's session.
• Find your classmates: see who takes the same courses as you.
• Hit your weekly goal: set a weekly study goal and keep your streak going week after week. You also see your time per course and your best study hours.
• Make it yours: pick a public icon, and add a real photo that only your friends see.

PRIVACY FIRST
• No GPS, ever. You pick the building and floor yourself.
• Your photo is for friends only. Everyone else sees your icon.
• Ghost mode hides you from everyone, any time.
• You choose who sees each session: just you, friends, or friends and classmates.
• Block and report are always one tap away.

FOR UNIVERSITY STUDENTS
Studdle is for university students aged 18 and over. You sign up with your university email address. We're starting at the University of Ottawa, with more schools to come.

Free for everyone during the beta.

Questions or ideas? studdleapp+support@gmail.com
```

#### What's new, first release (max 4000)

```text
Welcome to the Studdle beta! Lock in, see who's studying on campus, and build your streak. Tell us what you think: studdleapp+support@gmail.com
```

---

## Français

Écrit en français d'ici (ton étudiant, Québec / Ontario), pas traduit de l'anglais. **Inclusif** : on
reformule de façon neutre (« ta gang », « le monde de tes cours », « quelqu'un », « les personnes »)
plutôt que d'écrire au masculin ou d'utiliser le point médian. « Lock In » reste le nom du bouton.

#### Nom de l'app (max 30)

```text
Studdle : étudie avec ta gang
```

#### Sous-titre, Apple (max 30)

```text
Vois qui étudie sur le campus
```

#### Description courte, Google Play (max 80)

```text
Vois où ta gang étudie sur le campus et va la rejoindre.
```

#### Texte promotionnel, Apple (max 170)

```text
Appuie sur Lock In, choisis ton pavillon et ton étage, et vois qui de ta gang étudie pas loin. C'est gratuit pour tout le monde pendant la bêta.
```

#### Mots-clés, Apple (max 100)

Les mots du nom (« Studdle », « étudie », « gang ») sont déjà indexés.

```text
campus,université,bibli,bibliothèque,étude,révision,examens,groupe d'étude,concentration,motivation
```

#### Description (max 4000)

```text
Étudier dans son coin, c'est plate. Avec Studdle, tu vois qui de ta gang est en train d'étudier sur le campus, et où.

Appuie sur Lock In, choisis ton pavillon et ton étage, et ta gang sait où te trouver. Le monde de tes cours aussi, si tu veux. Quelqu'un est déjà à la bibli? Demande à te joindre en un clic.

CE QUE TU PEUX FAIRE
• Lock In : indique où tu étudies (pavillon et étage). Ta session s'arrête quand tu veux, ou toute seule après 4 heures max.
• Qui étudie en ce moment : une petite carte du campus avec ta gang et le monde de tes cours.
• Étudier en groupe : invite du monde à te rejoindre, ou demande à te joindre à une session.
• Le monde de tes cours : vois qui suit les mêmes cours que toi.
• Ton objectif de la semaine : fixe-toi un nombre d'heures d'étude par semaine et garde ta série en vie, semaine après semaine. Tu vois aussi ton temps par cours et tes heures les plus productives.
• Ton profil : une icône que tout le monde voit, et une vraie photo que juste ta gang peut voir.

TA VIE PRIVÉE, ON Y TIENT
• Pas de GPS, jamais. C'est toi qui choisis le pavillon et l'étage.
• Ta photo est visible seulement par les personnes que t'as acceptées comme amies. Les autres voient ton icône.
• Le mode fantôme te rend invisible quand tu veux.
• Pour chaque session, c'est toi qui décides qui la voit : juste toi, ta gang, ou ta gang et le monde de tes cours.
• Bloquer ou signaler quelqu'un, ça se fait en un clic.

POUR LA COMMUNAUTÉ ÉTUDIANTE
Studdle est réservé aux personnes de 18 ans et plus qui étudient à l'université. Tu t'inscris avec ton adresse courriel universitaire. On commence à l'Université d'Ottawa, et d'autres campus vont suivre.

C'est gratuit pour tout le monde pendant la bêta.

Une question, une idée? Écris-nous : studdleapp+support@gmail.com
```

#### Nouveautés, première version (max 4000)

```text
Bienvenue dans la bêta de Studdle! Lance un Lock In, vois qui étudie sur le campus et garde ta série en vie. Dis-nous ce que t'en penses : studdleapp+support@gmail.com
```

---

## Screenshots

Made by `python3 scripts/make-store-screenshots.py` (needs Pillow and `npm ci` for the Nunito fonts)
from raw phone screenshots. Headlines and colours: `assets/store/screens.json` (EN + FR) and the light
palette in `src/theme/tokens.ts`.

| Output                                      | Size        | Upload to                                               |
| ------------------------------------------- | ----------- | ------------------------------------------------------- |
| `assets/store/out/ios/<en\|fr>/*.png`       | 1320 × 2868 | App Store Connect → iPhone 6.9" Display (en-CA / fr-CA) |
| `assets/store/out/play/<en\|fr>/*.png`      | 1080 × 1920 | Play Console → Phone screenshots (en-CA / fr-CA)        |
| `assets/store/feature-graphic-<en\|fr>.png` | 1024 × 500  | Play Console → Feature graphic                          |

Apple scales the 6.9" set down for smaller iPhones, so one set is enough. `raw/` and `out/` are
gitignored (they can contain your own photo); the feature graphics are committed.

### How to capture

1. Run the app against your **local** Supabase (never lock-in-dev or production for fake data):
   `npm run db:start`, then in `.env` set `EXPO_PUBLIC_SUPABASE_URL=http://<your laptop's LAN IP>:54321`
   and the local anon key (`npx supabase status`), then `npm start` and open it in Expo Go on your
   phone (same Wi-Fi).
2. Sign up in the app with any `@uottawa.ca` address (the code is in Mailpit at http://127.0.0.1:54324),
   finish onboarding with a nice name (e.g. "Roheen", Software Engineering, year 3) and **add a profile
   photo** (yours, or someone who agreed to be in the store).
3. Load the demo data: `npm run db:dev-accounts`, then `npm run db:store-demo -- your@uottawa.ca`.
   This makes 9 people locked in across 7 buildings (3 at Morisset), you friends with Ana, Bob, Maya and
   Leo, a pending request from Zoé, a 10 h weekly goal with a **6-week streak**, and this week's goal
   **in progress** (always under 10 h, whatever the day). Re-run it right before
   capturing (sessions are "started X minutes ago").
4. Phone settings: Light appearance, 100% battery or charging, a clean time like 9:41 if your phone
   allows it, Do Not Disturb on (no notification banners).
5. Capture with the phone's screenshot buttons, AirDrop / copy them to
   `assets/store/raw/en/` with exactly these names, then switch **Settings → App → Language → Français**
   and capture the same 5 into `assets/store/raw/fr/` (any you skip fall back to the English one).
6. `python3 scripts/make-store-screenshots.py`, look at `assets/store/out/`, upload.

| File                | Screen to capture                                                                                                                                                        | Headline                  | Titre FR                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | ---------------------------------- |
| `01-map.png`        | **Map tab**, zoomed so Morisset (3 faces incl. a friend's photo if you have one) + 4–5 other pins show                                                                   | See who's locked in       | Vois qui étudie en ce moment       |
| `02-together.png`   | **Map → tap Morisset**: the sheet with Maya, Ana, Dee and "Ask to join"                                                                                                  | Study together, not alone | À plusieurs, c'est plus motivant   |
| `03-photo.png`      | **Me → Edit profile**, top: your icon and your photo side by side, "Show my private photo to friends" on                                                                 | Your photo, friends only  | Ta vraie photo? Juste pour ta gang |
| `04-streak.png`     | **Me → Stats**: the streak card ("6 week streak 🔥") and, just below, the weekly goal card in progress (e.g. "3 h 20 to go · 4 days left"); scroll so both are on screen | Hit your weekly goal      | Atteins ton objectif de la semaine |
| `05-classmates.png` | **Friends → search "Noor"** (or open Noor's profile): a classmate who shares CSI 2110                                                                                    | Find your classmates      | Trouve le monde de tes cours       |

Tips: iPhone screenshots are 1320 × 2868 on a Pro Max (other sizes are fine, the frame scales them);
crop nothing. Android captures work too. Don't show real students' names or photos without their OK.

---

## App Privacy (Apple) and Data safety (Google)

Based on what the app really does (Privacy Policy sections 1–5, migrations, `src/lib/sentry.ts`).
**Tracking: none** (no ads, no data brokers, no cross-app tracking, no IDFA). Nothing is sold.

### Apple: App Store Connect → App Privacy

"Do you or your third-party partners collect data from this app?" **Yes.** For every type below:
**Used for tracking: No.**

| Apple data type                   | What it is in Studdle                                             | Linked to user | Purpose           |
| --------------------------------- | ----------------------------------------------------------------- | -------------- | ----------------- |
| Contact Info → Email Address      | University email (sign-in, 18+ student check)                     | Yes            | App Functionality |
| Contact Info → Name               | Display name                                                      | Yes            | App Functionality |
| User Content → Photos or Videos   | Optional profile photo (friends only)                             | Yes            | App Functionality |
| User Content → Other User Content | Program, year, courses, icon, lock-ins, reports you send          | Yes            | App Functionality |
| Location → Coarse Location        | The building + floor **you pick** (no GPS, no coordinates stored) | Yes            | App Functionality |
| Identifiers → User ID             | Account id (also RevenueCat app user id once Plus is sold)        | Yes            | App Functionality |
| Identifiers → Device ID           | Push notification token (only if notifications are allowed)       | Yes            | App Functionality |
| Diagnostics → Crash Data          | Sentry crash reports, no identity, no IP                          | **No**         | App Functionality |
| Other Data → Other Data Types     | Date of birth (18+ check, private; not kept if under 18)          | Yes            | App Functionality |

Not collected: health, financial info, contacts (address book), browsing / search history, sensitive
info, precise location, audio, usage data for analytics, advertising data.
**When Studdle+ goes on sale, add:** Purchases → Purchase History (Linked, App Functionality).

Judgment call: **location**. Studdle never reads the phone's location, but a building + floor is
where you are, so declaring **Coarse Location** (user-provided) is the honest, review-safe answer.

### Google: Play Console → App content → Data safety

- Does your app collect or share user data? **Yes.** Is all data encrypted in transit? **Yes** (HTTPS / TLS).
- Can users request deletion? **Yes**: in the app (Settings → Delete my account) and by email.
  **Delete account URL** (required): the Privacy Policy's deletion section,
  `https://younes-seg.github.io/studdle-legal/en/privacy.html` (section 6).
- Shared with third parties? **No.** Supabase, Sentry, Expo push and Google/Apple are service providers
  processing data for us, which Google doesn't count as "sharing".

| Google category → type                      | Collected                               | Required / optional          | Purposes                              |
| ------------------------------------------- | --------------------------------------- | ---------------------------- | ------------------------------------- |
| Personal info → Name                        | Yes                                     | Required                     | App functionality, Account management |
| Personal info → Email address               | Yes                                     | Required                     | App functionality, Account management |
| Personal info → User IDs                    | Yes                                     | Required                     | App functionality, Account management |
| Personal info → Other info                  | Yes (DOB, program, year, courses)       | Required                     | App functionality, Account management |
| Location → Approximate location             | Yes (building + floor you pick, no GPS) | Optional                     | App functionality                     |
| Photos and videos → Photos                  | Yes                                     | Optional                     | App functionality                     |
| App activity → Other user-generated content | Yes (lock-ins, reports)                 | Optional                     | App functionality                     |
| App info and performance → Crash logs       | Yes                                     | Required (in release builds) | App functionality                     |
| Device or other IDs                         | Yes (push token)                        | Optional                     | App functionality                     |

Not collected: financial info (until Studdle+ is sold: then Financial info → Purchase history),
health, messages, audio, files, calendar, contacts, web browsing, precise location.
**Data safety extras:** target audience 18+ only (not for children); no independent security review.

---

## App Review demo account (plan, not built yet)

Apple (guideline 2.1) and Google ("App access") need a working sign-in for reviewers. Ours needs a
`@uottawa.ca` email and an emailed code, which reviewers can't receive. Plan:

1. **One review email, never in the repo or the store text shown to users.** Use an inbox we control,
   e.g. `studdleapp+review@gmail.com`. Only its **SHA-256 hash** goes in a migration (we already have
   `email_sha256()`), so the address isn't readable in the code.
2. **Server allowlist:** new table `public.review_accounts (email_hash text primary key, school_id uuid)`,
   RLS on with no policies (server only). `enforce_signup_email` and `handle_new_user` accept a sign-up
   whose email hash is in that table, **only that one**, and put it in a separate school, "Studdle
   Review" (with copies of the buildings). Because `can_see_user()` requires the same school, the
   reviewer and its demo classmates are **invisible to real students** and real students are invisible
   to them. Tests in pgTAP: a normal non-university email is still refused; the review email can sign
   up; it can't see or be seen by uOttawa users.
3. **Password sign-in:** we sign up once with that email (the code arrives in our inbox), finish
   onboarding as an adult (DOB = a fixed adult date), set a password in Settings → Password. Reviewers
   then use **Log in → Log in with password**: no code needed.
4. **Demo content in the review school:** 4–5 demo students with a few lock-ins, one friendship and
   one pending request, so the map and friends screens aren't empty. Loaded by a **manual GitHub
   Actions workflow** (production environment, reviewer approval) running a SQL file, never by hand
   against the hosted project.
5. **Where the credentials go:** App Store Connect → App Review Information → Sign-in required (email
   - password + a note: "University-only app; this is a review account in an isolated demo campus").
     Play Console → App content → App access → "All or some functionality is restricted" → the same
     credentials. Change the password after each review cycle; never post it anywhere else.
6. **Account deletion test:** reviewers may delete the account. Keep the steps (1–4) in a script so we
   can recreate it in minutes.

Owner: RoheenG (ISSUES **R3**). Build it right before the first external review.
