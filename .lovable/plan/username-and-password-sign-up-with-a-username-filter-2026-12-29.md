# Username and password sign-up, with a username filter

## What players will see

- **Sign Up** (website and phone app) asks for two things only: a username and a password. The email field is removed.
- **Sign In** asks for username and password.
- A short hint under the username field: "Other users can see your username. Don't use your real name."
- Usernames must be 3 to 20 characters, using letters, numbers and underscores only, and must be unique regardless of capitalization (if "Honeybee" is taken, "honeybee" is too).
- An inappropriate or taken username is refused straight away with a plain message ("That username isn't allowed. Try another." / "That username is taken."), before the account is created.
- The phone app's account screen shows the username only, no email line.

## Things to know before approving

- **No forgotten-password recovery.** With no email on file, there is nowhere to send a reset link. The app has no reset feature today, so nothing is removed, but a player who forgets their password can only start a new account. The sign-up screen will say "Remember your password. It can't be recovered."
- **The four existing accounts** (Wordshark, Honeybee and two named ChuckTheTruck) were made with an email. They keep working: typing that email in the username box on Sign In still signs them in. Their emails are not changed or removed.
- **Duplicate username.** Two accounts are both called ChuckTheTruck, which the new uniqueness rule can't allow. The one that has never signed in and has no scores will be renamed ChuckTheTruck2; the one with 34 scores keeps the name.
- **Data removal by email** can no longer be verified by the sender's address. The privacy policy will ask the player to state their username, and will point to in-app account deletion as the quickest route.

## How the username filter works (no AI)

- A fixed block list of profanity, slurs, sexual terms, drug terms and hate terms, plus reserved names (admin, moderator, wordflood, support, official and similar).
- Before checking, the username is simplified so common tricks don't get through: lower-cased, underscores and digits used as letter stand-ins converted (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s), repeated letters collapsed.
- Strong terms are blocked anywhere inside the name; milder or ambiguous terms only as a whole name, with a small allow list for innocent words that contain a blocked one (for example, "Scunthorpe", "classic", "assassin").
- The check runs in the backend, so it can't be skipped by a modified app, and it also applies to any later username change.
- No list catches everything. The list lives in the backend, so words can be added later without a new app release.

## Technical details

Database (one migration):

- Rename the unused duplicate profile, then add a unique index on `lower(username)` on `public.profiles`.
- New private table `public.blocked_username_terms` (term, match kind: `contains` or `exact`) and `public.allowed_username_terms`, RLS on, no public policies, seeded in the same migration.
- `public.username_problem(text)` returns `null`, `'format'`, `'blocked'` or `'taken'`; does the normalisation and list matching in SQL.
- `BEFORE INSERT OR UPDATE OF username` trigger on `public.profiles` raising a named error when `username_problem` is not null; because `handle_new_user` inserts the profile, a bad username aborts the sign-up itself. Existing rows are not re-checked unless changed.
- `handle_new_user` trims the username from sign-up metadata.

Sign-in mechanics:

- Accounts still need an email internally, so one is derived from the lower-cased username: `<username>@players.wordflood.app` (never shown, never mailed). Build step: confirm the auth service accepts this address; confirm email auto-confirm is on (memory says it is) and set it if not.
- Sign In: input containing `@` is used as an email as-is (existing accounts); otherwise it is turned into the derived address. Usernames can't contain `@`, so the two never collide.
- Shared helper for format check and derived address: `src/lib/username.ts` and `expo/lib/username.ts`, with tests in both (format limits, derived address, `@` passthrough).

Username check before sign-up:

- New operation `src/routes/api/public/username-check.ts` (POST `{ username }` → `{ ok, reason }`), calling `username_problem` with the server client; validated with Zod, returns no other data. Regenerate `expo/lib/api.gen.ts`. Used by both the website form and the phone app; the trigger remains the real gate, and its error is mapped to the same friendly messages.

Screens:

- Website: `src/components/auth/SignUpForm.tsx`, `SignInForm.tsx` (keep the existing modal look).
- Phone: `expo/app/account.tsx`; leave the skill-owned `expo/lib/supabase-auth.ts` untouched and pass it the derived address.
- Text updates: `src/routes/privacy.tsx` (no email collected for new accounts; children's section no longer mentions a parent's email; data-removal steps ask for the username), `expo/app/privacy.tsx`, store description in `expo/store.config.json` if it mentions email.
- Update project memory (registration flow, privacy policy) and the roadmap.

Checks:

- Database tests through the check operation: clean name passes; blocked word, leetspeak variant, reserved name, too short, bad characters and taken name (different capitals) are each refused; allow-listed innocent word passes.
- In the browser and phone Quick view: sign up with a new username and password, sign out, sign in again, save a score and see the username on the leaderboard; try a blocked and a taken username and see the messages; sign in to an existing account with its email. Remove the test account afterwards through in-app deletion.
- Build log, phone typecheck, both test suites.

## Optional ideas

- A "Report this username" link on the leaderboard that opens an email to you.
- Letting signed-in players change their username (the filter already covers it).