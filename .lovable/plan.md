# Privacy policy page for WordFlood

## What you get

A full privacy policy at `wordflood.app/privacy`, in the same tropical card style as the Contact page, covering the website, the iPhone and Android apps, and Google AdMob. It names WordFlood as the owner and nocodecharlie@gmail.com as the contact. This is the public address to give Apple, Google Play and AdMob as your Privacy Policy URL.

Links to it:
- Website: a "Privacy Policy" link beside "Contact WordFlood" under the leaderboard, and on the Contact page.
- Phone app: the existing Privacy screen keeps its short summary and gains a "Read the full privacy policy" link that opens `wordflood.app/privacy`.

## Sections of the policy

1. Who we are and what this policy covers (website, iPhone app, Android app), with an effective date.
2. Playing without an account: nothing about you is saved; submitted words are sent to a public dictionary service to check them.
3. Accounts: email address, password in protected form, chosen username, saved scores and their times. Username and scores appear on the public leaderboard; email is never shown.
4. What is kept on your device: the sign-in session (browser storage on the website, encrypted storage in the apps) and a few small app preferences.
5. Website visit statistics: what is recorded (pages, referrer, country, browser, operating system, device type, time on page, page speed, errors, clicks), that it uses no cookies and does not identify you, how long it is kept (90 days detailed, one year of daily summaries), the Global Privacy Control exception, and the one strictly necessary hosting cookie.
6. Advertising in the mobile apps (Google AdMob): worded so it is true now, while ads are off, and stays true once they are on. Covers what Google's ad software may collect (advertising ID, IP address and rough location, device and app details, ad interactions), that ads are only shown between rounds or under the board, that WordFlood requests non-personalized, child-appropriate ads, the consent prompt shown where the law asks for one, Apple's tracking permission, how to reset or switch off the advertising ID on iPhone and Android, and links to Google's own policy pages. States that the website shows no ads.
7. Other services that receive data: hosting and database provider, the dictionary service (the word only), Google Fonts on the website, Google AdMob in the apps, and the Apple and Google stores for downloads.
8. Children's privacy: WordFlood is for all ages; children can play without an account and without giving any information; an account for a child under 13 (or the local age of consent) must be created by a parent or guardian; ads are non-personalized and child-directed; how a parent can ask to see or remove a child's data.
9. How we use information and what we do not do: no selling of personal information, no use beyond running the game, leaderboards and ads.
10. How long we keep data, and security.
11. Your rights: access, correction, deletion, objection, with short notes for Europe/UK (GDPR) and California (CCPA/CPRA).
12. Data removal: delete your account and all scores yourself from the Account screen in the app, or email nocodecharlie@gmail.com from the account's email address with the subject "Delete my data"; what gets deleted and a 30-day response time.
13. International transfers, changes to this policy, and contact details.

## Things to know before approving

- Ads are switched off today. The policy describes AdMob so you can submit to the stores and AdMob now; when ads are switched on, they must be set to non-personalized and child-directed to match what the policy promises. I will save that rule to the project so it is applied then.
- Choosing "all ages" puts the app under children's privacy rules (such as COPPA in the US), which are strict about collecting an email from a child. The policy handles this by asking a parent or guardian to create accounts for children under 13. The sign-up screens do not ask for age today; adding that is not part of this plan.
- I can write an accurate description of what the app does, but I cannot confirm it meets every country's rules. Have someone who knows the rules where your players live read it before you rely on it.
- The 30-day response time and the parent-creates-the-account rule are my wording; tell me if you want different terms.

## Technical details

- New `src/routes/privacy.tsx` with its own `head()` (title, description, og tags), content as a typed sections array rendered inside the same card layout as `src/routes/contact.tsx`; headings with ids, `mailto:` links, external links with `rel="noopener noreferrer"`.
- Add the "Privacy Policy" link in `src/pages/Index.tsx` beside the Contact link and in `src/routes/contact.tsx`.
- `expo/app/privacy.tsx`: add a link opening `https://wordflood.app/privacy` with `expo-web-browser` (already installed); fix the "Word Flood" spelling to "WordFlood" in that screen's text. No new API operations, no database change.
- If `expo/store.config.json` has a privacy policy URL field, set it to `https://wordflood.app/privacy`.
- Analytics wording follows the project's actual settings (visitor analytics on, click tracking on, no cookie banner; the site's only custom event is error reporting).
- Record in `AGENTS.md`: AdMob requests must be tagged child-directed and non-personalized when ads are enabled.
- Checks: build entry, phone typecheck, open `/privacy` in the browser at desktop and phone widths, confirm the links from the homepage, Contact page and phone Privacy screen.
