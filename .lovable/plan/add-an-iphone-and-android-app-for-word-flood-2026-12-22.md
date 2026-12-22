# Add an iPhone and Android app for Word Flood

## What you get

A native Word Flood app for iPhone and Android, living beside the website in this project. It plays the same game, uses the same accounts, and feeds the same leaderboard: someone who signed up on wordflood.app signs in on the phone with the same email and password, and scores from both places appear in one ranking.

The website keeps working exactly as it does today.

## Screens in the phone app

- Game: the 6x6 board, Start Game and How To Play, the 3-2-1 countdown, score and word counters, flood bar, tap to select and unselect letters, Clear and Submit, red shake on an invalid word, flood animation and game over.
- Game over: Play Again, Share Score (the phone's own share sheet, linking to https://wordflood.app), and Sign in to save score for guests.
- Leaderboard: Daily (shown first), All Time and Personal Best.
- Sign in / Sign up: username, email and password, with no email confirmation, as on the website.
- Rules: the same rules and scoring table.

Look and feel follows the website: tropical sunset-to-sea background, the WF logo, Play font for text and a bolder face for the board letters.

Game rules stay identical: a new letter every 1.25 seconds, paused while a word is being checked or the rules are open, words of 3+ letters checked against the same dictionary, never more than four consonants in a row, and the same scoring (3 letters 30, 4 letters 50, 5 letters 70, 6 letters 95, 7 letters 125, 8 letters 160).

## Build order

1. Add the phone app to the project and connect it to the existing Lovable Cloud backend. No new accounts system and no new tables.
2. Add the sign-in and sign-up screens on the existing accounts, with the session kept on the phone so players stay signed in.
3. Add the leaderboard and score saving through the existing scores and profiles data. The current anti-cheat checks on scores apply to phone scores too.
4. Build the game screen, reusing the website's letter, word and scoring logic so both versions behave the same.
5. Save a guest's last score automatically once they sign in or sign up, as on the website.
6. Add the ad placements described below, switched off.
7. Check the app in the phone preview: play a round, sign up, save a score, see it on the leaderboard on both phone and website.

## Getting ready for Google AdMob

Ads are not switched on in this step. The app is built so that turning them on later is a small change rather than a rework:

- Two reserved placements: a banner slot under the board, and a full-screen ad point between games (after game over, before the next round). Both are empty and invisible until ads are enabled.
- One on/off switch for ads, so they can be enabled per platform.
- No ad ever appears during a round, so gameplay timing is unaffected.

What I could confirm: Lovable's documentation says phone apps can use add-on packages, including ones that need a full device build. It does not specifically confirm AdMob, so I have not verified that the AdMob package builds and runs here. Because of that, the first task when you decide to turn ads on is a test build with a Google test ad, before anything is promised to players.

What turning ads on will need from you later:
- A Google AdMob account, with an app entry and ad unit IDs for iPhone and for Android.
- A privacy page and consent prompts (the tracking permission prompt on iPhone, and a consent message for players in Europe).

Ads will not show in the in-editor phone preview; they only appear in a simulator or installed build.

## Not included in this step

- Publishing to the App Store and Google Play. That needs paid Apple and Google developer accounts and is a separate step once you are happy with the app.
- Before store submission, Apple requires apps with sign-up to let people delete their account from inside the app. That screen is not part of this step and would be added then.
- Sign in with Google or Apple. The website uses email and password only, so the phone app matches it.

## Technical details

- Scaffold `expo:word-flood` with `add_artifact`; Lovable Cloud generates `expo/integrations/supabase/client.ts` against the existing instance.
- Install `expo-backend-api`, then `supabase-auth-expo` (Supabase Auth owns sessions here). Mount `LovableApiGate` in `expo/app/_layout.tsx`.
- New typed operations under `src/routes/api/public/`, declared with `apiHandlers` and zod:
  - `listLeaderboard` (GET, `public: true`): input `period: "daily" | "allTime"`, top 10 of `scores` joined to `profiles.username`.
  - `listMyScores` (GET, signed in): caller's top 5.
  - `submitScore` (POST, signed in): `{ score }`; `user_id` comes from the verified caller, never from input. Existing RLS and the `validate_score_insert` trigger stay the authority.
- Phone code reads and writes data only through the generated `expo/lib/api.gen.ts`; the phone's Supabase client is used for sign-in only.
- Port `src/utils/wordUtils.ts` and `src/utils/scoreUtils.ts` to the phone app unchanged in behaviour, and port the `useGameState` timing (1250 ms spawn, pause on validating/rules/countdown).
- Ad readiness: `expo/lib/ads.ts` with an `ADS_ENABLED` flag and `showInterstitial()` no-op, plus an `AdBanner` component that renders nothing while disabled. `react-native-google-mobile-ads` is not installed now, since it needs a native build and AdMob app IDs in the app config.
- No database migration. No change to existing web routes or components.
- Publish the project after the new operations exist and before any device or store build, so installed apps reach them.
