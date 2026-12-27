# 750-point speed ramp

## Product behavior

- Keep the opening pace at one new letter every 1.25 seconds on the website, iPhone app, and Android app.
- After every 750 points, make new letters arrive 0.10 seconds faster. The first increase happens when the score reaches 750, then at 1,500, 2,250, and so on.
- Use the chosen gentle ramp with a 0.65-second minimum delay:

| Score | Delay between new letters |
| --- | --- |
| 0–749 | 1.25 seconds |
| 750–1,499 | 1.15 seconds |
| 1,500–2,249 | 1.05 seconds |
| 2,250–2,999 | 0.95 seconds |
| 3,000–3,749 | 0.85 seconds |
| 3,750–4,499 | 0.75 seconds |
| 4,500+ | 0.65 seconds |

- Apply a new speed to the next letter as soon as a valid word moves the score into a new tier. Invalid words do not affect speed.
- Reset the delay to 1.25 seconds for every new game. Keep all existing pauses during the countdown, word validation, and rules display.
- Add the same explanation to the website and phone rules: letters begin every 1.25 seconds, arrive 0.10 seconds faster after every 750 points, and never arrive faster than every 0.65 seconds.
- Do not change scoring, word validation, board size, leaderboards, accounts, or the database.

## Technical changes

1. Add a small timing helper to `src/utils/` for web and `expo/lib/game/` for mobile. Both will use the same constants and formula: `1250 - floor(score / 750) * 100` milliseconds, clamped to a minimum of `650`.
2. On the website, pass the current score from `src/pages/Index.tsx` through `src/components/GameGrid.tsx` into `src/hooks/useGameState.tsx`. Replace the fixed 1,250 ms timer value with the score-derived delay, preserving the existing last-letter timestamp and pause behavior.
3. In `expo/lib/game/useGame.ts`, derive the delay from the hook's existing score state and use it in the spawn effect and its dependencies. The shared Expo code covers both iPhone and Android.
4. Update `src/components/game/RulesDialog.tsx` and `expo/app/rules.tsx` with matching speed-rule text.
5. Add focused timing tests beside the web and mobile game utilities. Cover 0, 749, 750, 1,500, 4,500, and a score above 4,500 so both the thresholds and minimum delay are protected.

## Verification

- Run the web timing test and the existing mobile game tests, then run the project and mobile type checks and lint checks.
- In the web preview, play through a 750-point crossing and confirm the next letters use the shorter delay; confirm a new game returns to 1.25 seconds.
- In phone Quick view, check the same threshold and reset behavior and open the rules screen to confirm the new explanation.
- Check the website rules dialog as well, including its mobile-height scrolling behavior.
- Do not claim a native iPhone or Android device check unless a device check is actually performed; store-installed apps will need an updated app release to receive the change.
