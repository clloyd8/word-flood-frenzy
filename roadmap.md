# Roadmap

## Phone app (iPhone and Android)

- [x] Phone app added beside the website, on the same backend
- [x] Game, rules and leaderboard (Daily, All Time) screens
- [x] Backend operations for the leaderboard, a player's own scores and saving a score
- [x] Ad placements reserved and switched off (banner under the board, full-screen point between rounds)
- [x] Sign in / Sign up on the existing accounts, with scores saved from the phone (a guest's last score is saved after sign-in)
- [x] Personal Best on the phone leaderboard
- [x] In-app account deletion and a privacy summary screen
- [ ] Turn on Google AdMob. Waits on: AdMob app IDs and ad unit IDs for iPhone and Android, consent prompts. Ad requests must be child-directed and non-personalized, as the privacy policy says.
- [ ] Store listing. Waits on: the decision to submit to the App Store and Google Play.

## Website contact page

- [x] /contact page shows the contact email address (no form, no email sending)

## Privacy policy

- [x] Public privacy policy at /privacy (website, phone apps, AdMob, children, data removal by email), linked from the homepage, Contact page and the phone Privacy screen

## Username-only sign-up

- [x] Sign-up and sign-in with username and password only on the website and phone app (older accounts still sign in with their email)
- [x] Usernames unique whatever the capitals, and inappropriate or reserved names refused by the backend
- [x] Privacy policy and phone Privacy screen updated: no email collected

## Website sign-in and returning to play

- [x] Stop repeated sign-in subscriptions and save pending scores outside the sign-in callback
- [x] Pause during sign-in and while away; resume with a full letter interval on website and phone
- [x] Verified signed-in New Game (real restored session), Play Again, tab return and sign-in pauses; score-saving regression tests and mocked browser checks pass
- [x] Phone pause checked in Quick view and typechecks/lint pass; native background-and-return remains unverified because simulator relaunch failed
